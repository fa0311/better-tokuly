//! Transactional emails sent by the identity domain.
use std::{future::Future, time::Duration};

use askama::Template;
use chrono::{DateTime, Utc};
use connectrpc::ErrorCode;
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use tokuly_core::{
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries},
    keys::{Sealed, random_token},
    mail::{self, Letter},
    prelude::*,
    server_locale::{self, Catalog},
};

use crate::{
    Identity,
    users::{self, UserRow},
};

/// How long [`Identity::mail_once`] holds a mail being sent: longer than a
/// send takes, much shorter than an event consumer retries.
const SENDING: Duration = Duration::from_secs(5 * 60);
/// How long a sent mail is remembered: longer than an event is retried or
/// redriven for (`tokuly_core::dead_letters` keeps them 30 days).
const SENT: Duration = Duration::from_secs(31 * 24 * 3600);

struct Mail {
    language: &'static str,
    direction: &'static str,
    subject: String,
    heading: String,
    body: String,
    button: String,
    url: String,
    footer: String,
}

impl Mail {
    fn new(catalog: &Catalog, key: &str, url: String) -> Self {
        let text = |field| catalog.text(&format!("mail.{key}.{field}")).to_owned();
        Self {
            language: catalog.language,
            direction: catalog.direction,
            subject: text("subject"),
            heading: text("heading"),
            body: text("body"),
            button: text("button"),
            url,
            footer: text("footer"),
        }
    }
}

/// A mail's HTML part: the layout of `templates/mail.html`, every value escaped.
#[derive(Template)]
#[template(path = "mail.html")]
struct HtmlPart<'a> {
    mail: &'a Mail,
}

/// A mail's text part, from the same values.
#[derive(Template)]
#[template(path = "mail.txt")]
struct TextPart<'a> {
    mail: &'a Mail,
}

/// The text and HTML parts of a mail.
fn render(mail: &Mail) -> askama::Result<(String, String)> {
    Ok((TextPart { mail }.render()?, HtmlPart { mail }.render()?))
}

impl Identity {
    async fn deliver(&self, to: &str, mail: Mail) -> AppResult<()> {
        let (text, html) = render(&mail)?;
        self.core.mail.send(to, &mail.subject, &text, &html).await
    }

    /// Sends a mail for `key` (an event's ID) once, however often and
    /// however many at once ask: `Ok(false)` when it was sent before. Asked
    /// while it is being sent, it fails, for the event to come back later.
    /// A send that failed is sent by the next attempt; one cut short (the
    /// process died) by an attempt after [`SENDING`]. Only a crash after the
    /// mail server took the mail and before it is noted sends it twice.
    pub(crate) async fn mail_once(&self, key: &str, send: impl Future<Output = AppResult<()>>) -> AppResult<bool> {
        let key = format!("identity:mailed:{key}");
        if !self.core.cache.set_nx(&key, "sending", SENDING).await? {
            return match self.core.cache.get_string(&key).await?.as_deref() {
                Some("sent") => Ok(false),
                _ => Err(AppError::unavailable("MAIL_SENDING", "this mail is being sent")),
            };
        }
        if let Err(e) = send.await {
            self.core.cache.del(&key).await?;
            return Err(e);
        }
        self.core.cache.set_string(&key, "sent", Some(SENT)).await?;
        Ok(true)
    }

    pub(crate) async fn send_data_export_mail(&self, to: &str, locale: &str, download_url: &str) -> AppResult<()> {
        self.deliver(to, Mail::new(server_locale::catalog(locale), "dataExport", download_url.to_owned())).await
    }

    /// The recovery codes of the account stopped working
    /// ([`Identity::forget_recovery_codes`]); the button leads to the
    /// two-step settings, where turning it off and on gives new ones.
    pub(crate) async fn send_recovery_codes_revoked_mail(&self, to: &str, locale: &str) -> AppResult<()> {
        self.deliver(
            to,
            Mail::new(
                server_locale::catalog(locale),
                "recoveryCodes",
                self.core.web_url(&tokuly_core::pages::SETTINGS_SECURITY),
            ),
        )
        .await
    }
}

/// A change to how the account signs in, told to its address so the owner
/// notices when it was not them.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum SecurityNotice {
    PasswordChanged,
    PasskeyAdded,
    TotpEnabled,
    TotpDisabled,
}

impl SecurityNotice {
    fn mail(self, catalog: &Catalog, url: String) -> Mail {
        let key = match self {
            Self::PasswordChanged => "security.passwordChanged",
            Self::PasskeyAdded => "security.passkeyAdded",
            Self::TotpEnabled => "security.totpEnabled",
            Self::TotpDisabled => "security.totpDisabled",
        };
        let mut mail = Mail::new(catalog, key, url);
        mail.button = catalog.text("mail.security.button").to_owned();
        mail.footer = catalog.text("mail.security.footer").to_owned();
        mail
    }
}

impl Identity {
    /// Tells the address on file about a security change, in the transaction
    /// that makes it. The button leads to the password reset, for when it was
    /// not the owner.
    pub(crate) async fn queue_security_notice(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user: &UserRow,
        notice: SecurityNotice,
    ) -> AppResult<()> {
        let Some(email) = &user.email else { return Ok(()) };
        let mail =
            notice.mail(server_locale::catalog(&user.locale), self.core.web_url(&tokuly_core::pages::RESET_PASSWORD));
        let (text, html) = render(&mail)?;
        let letter = Letter { to: email.clone(), subject: mail.subject, text, html };
        mail::queue(tx, &self.core.keys, user.id, &letter).await
    }
}

/// What a mailed link does (`email_tokens.purpose`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum Link {
    /// Confirms the account's address.
    Verify,
    /// Confirms the address the account is to have.
    Change,
    /// Sets a new password.
    Reset,
    /// Gives the account back the address it had, and signs out every device.
    Revert,
}

impl Link {
    const fn purpose(self) -> &'static str {
        match self {
            Self::Verify => "verify",
            Self::Change => "change",
            Self::Reset => "reset",
            Self::Revert => "revert",
        }
    }

    /// How long the link works.
    pub(crate) const fn lifetime(self) -> chrono::Duration {
        match self {
            Self::Verify | Self::Change => chrono::Duration::hours(24),
            Self::Reset => chrono::Duration::hours(1),
            Self::Revert => chrono::Duration::days(7),
        }
    }
}

/// Mails one link, unless it stopped working while the mail waited.
pub(crate) struct LinkMail;

impl Kind for LinkMail {
    type Payload = LinkMailJob;
    const KIND: JobKind = JobKind::worker("identity.link_mail");
    const RETRIES: Retries = mail::RETRIES;
}

#[derive(Serialize, Deserialize)]
pub(crate) struct LinkMailJob {
    user_id: Uuid,
    link: Link,
    /// Whoever reads the queue must learn neither: the token is the account.
    mailed: Sealed<Mailed>,
}

#[derive(Serialize, Deserialize)]
struct Mailed {
    to: String,
    token: String,
    /// The address the account has now, for [`Link::Revert`].
    new_email: Option<String>,
}

/// Looks for the account behind an address somebody asked to reset the
/// password of, and gives it its link.
pub(crate) struct PasswordReset;

impl Kind for PasswordReset {
    type Payload = PasswordResetJob;
    const KIND: JobKind = JobKind::worker("identity.password_reset");
}

#[derive(Serialize, Deserialize)]
pub(crate) struct PasswordResetJob {
    email: Sealed<String>,
    asked_at: DateTime<Utc>,
}

const LINK_LABEL: &str = "identity.link_mail";
const RESET_LABEL: &str = "identity.password_reset";

impl Identity {
    /// Declares how the mails of this domain are sent.
    pub(crate) fn register_mail_jobs(&self) {
        let identity = self.clone();
        // Again after success: the same link a second time.
        self.core.jobs.serve(LinkMail, mail::SENDING, move |job: LinkMailJob| {
            let identity = identity.clone();
            async move { identity.send_link(job).await }
        });

        let identity = self.clone();
        // Again after success: finds the link it made.
        self.core.jobs.serve(PasswordReset, mail::SENDING, move |job: PasswordResetJob| {
            let identity = identity.clone();
            async move { identity.offer_password_reset(job).await }
        });
    }

    /// Makes a link for `to` and queues its mail, in the transaction it
    /// follows from; returns the hash its token is stored under. Of the links
    /// that do the same only the newest works, but every undo does: a second
    /// change of the address must not take the first undo away.
    pub(crate) async fn queue_link(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        user_id: Uuid,
        link: Link,
        to: &str,
        new_email: Option<&str>,
    ) -> AppResult<String> {
        if link != Link::Revert {
            sqlx::query("DELETE FROM email_tokens WHERE user_id = $1 AND purpose = $2")
                .bind(user_id)
                .bind(link.purpose())
                .execute(&mut **tx)
                .await?;
        }
        let token = random_token(32);
        let token_hash = self.core.keys.token_hash(&token);
        sqlx::query("INSERT INTO email_tokens (token_hash, user_id, purpose, email, expires_at) VALUES ($1, $2, $3, $4::citext, $5)")
            .bind(&token_hash)
            .bind(user_id)
            .bind(link.purpose())
            .bind(to)
            .bind(Utc::now() + link.lifetime())
            .execute(&mut **tx)
            .await?;
        let mailed = Mailed { to: to.to_owned(), token, new_email: new_email.map(str::to_owned) };
        let job = LinkMailJob { user_id, link, mailed: Sealed::new(&self.core.keys, LINK_LABEL, &mailed)? };
        jobs::enqueue(tx, LinkMail, &job, EnqueueOptions::default()).await?;
        Ok(token_hash)
    }

    async fn send_link(&self, job: LinkMailJob) -> AppResult<()> {
        let mailed = job.mailed.open(&self.core.keys, LINK_LABEL)?;
        // Used, replaced by a newer one, made void by a new password, or there
        // to confirm an address that is not the account's any more.
        let locale: Option<String> = sqlx::query_scalar(
            "SELECT u.locale FROM email_tokens t JOIN users u ON u.id = t.user_id
             WHERE t.token_hash = ANY($1) AND t.user_id = $2 AND t.used_at IS NULL AND t.expires_at > now()
               AND u.deleted_at IS NULL AND (t.purpose <> 'verify' OR u.email = t.email)",
        )
        .bind(self.core.keys.token_hashes(&mailed.token))
        .bind(job.user_id)
        .fetch_optional(&self.core.db)
        .await?;
        let Some(locale) = locale else { return Ok(()) };
        if job.link == Link::Change && users::email_unavailable(&self.core, &mailed.to, Some(job.user_id)).await? {
            return Ok(());
        }
        self.deliver(&mailed.to, self.link_mail(job.link, server_locale::catalog(&locale), &mailed)).await
    }

    fn link_mail(&self, link: Link, catalog: &Catalog, mailed: &Mailed) -> Mail {
        let (key, page) = match link {
            Link::Verify | Link::Change => ("verification", tokuly_core::pages::verify_email(&mailed.token)),
            Link::Reset => ("passwordReset", tokuly_core::pages::reset_password_with(&mailed.token)),
            Link::Revert => ("emailChanged", tokuly_core::pages::undo_email_change(&mailed.token)),
        };
        let mut mail = Mail::new(catalog, key, self.core.web_url(&page));
        if link == Link::Change {
            mail.heading = catalog.text("mail.verification.changeHeading").to_owned();
        }
        if let Some(new_email) = &mailed.new_email {
            mail.body = catalog.format("mail.emailChanged.body", &[("new_email", new_email)]);
        }
        mail
    }

    /// Queues the look for the account with this address.
    pub(crate) async fn queue_password_reset(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        email: String,
    ) -> AppResult<()> {
        let email = Sealed::new(&self.core.keys, RESET_LABEL, &email)?;
        let job = PasswordResetJob { email, asked_at: Utc::now() };
        jobs::enqueue(tx, PasswordReset, &job, EnqueueOptions::default()).await
    }

    async fn offer_password_reset(&self, job: PasswordResetJob) -> AppResult<()> {
        // Nobody waits for it any more, and a link out of nowhere frightens.
        if Utc::now() - job.asked_at > Link::Reset.lifetime() {
            return Ok(());
        }
        let email = job.email.open(&self.core.keys, RESET_LABEL)?;
        let Some(user) = users::find_by_identifier(&self.core, &email).await? else { return Ok(()) };
        if user.banned_at.is_some() {
            return Ok(());
        }
        // Made since it was asked for, by this job before its process died or for
        // somebody who asked again: another one would void a link that is out.
        let offered: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM email_tokens WHERE user_id = $1 AND purpose = $2 AND created_at >= $3)",
        )
        .bind(user.id)
        .bind(Link::Reset.purpose())
        .bind(job.asked_at)
        .fetch_one(&self.core.db)
        .await?;
        if offered {
            return Ok(());
        }
        let limit = format!("reset:user:{}", user.id);
        match self.core.cache.rate_limit(&limit, 3, Duration::from_secs(3600)).await {
            Err(e) if e.code == ErrorCode::ResourceExhausted => return Ok(()),
            limited => limited?,
        }
        let mut tx = self.core.db.begin().await?;
        self.queue_link(&mut tx, user.id, Link::Reset, &email, None).await?;
        tx.commit().await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_security_notice_has_both_languages() {
        for notice in [
            SecurityNotice::PasswordChanged,
            SecurityNotice::PasskeyAdded,
            SecurityNotice::TotpEnabled,
            SecurityNotice::TotpDisabled,
        ] {
            let (ja, en) = (
                notice.mail(server_locale::catalog("ja"), String::new()),
                notice.mail(server_locale::catalog("en"), String::new()),
            );
            assert!(ja.subject.starts_with("【Tokuly】") && !ja.body.is_empty(), "{notice:?}");
            assert!(en.subject.is_ascii() && en.subject.contains("Tokuly") && !en.body.is_empty(), "{notice:?}");
        }
    }

    #[test]
    fn the_recovery_codes_mail_has_both_languages_and_leads_to_the_two_step_settings() {
        let url = "https://tokuly.test/settings/security".to_owned();
        let (ja, en) = (
            Mail::new(server_locale::catalog("ja"), "recoveryCodes", url.clone()),
            Mail::new(server_locale::catalog("en"), "recoveryCodes", url.clone()),
        );
        assert!(ja.subject.starts_with("【Tokuly】") && ja.body.contains("リカバリーコード"));
        assert!(en.subject.is_ascii() && en.body.contains("recovery codes"));
        assert!(ja.url == url && en.url == url);
    }

    #[test]
    fn html_escapes_dynamic_values() {
        let mail = Mail {
            language: "en",
            direction: "ltr",
            subject: "s".into(),
            heading: "<b>hi</b>".into(),
            body: "a & b".into(),
            button: "go".into(),
            url: "https://x.test/?a=1&b=\"2\"".into(),
            footer: "f".into(),
        };
        let (text, html) = render(&mail).unwrap();
        assert!(html.contains("&#60;b&#62;hi&#60;/b&#62;") && html.contains("a &#38; b"));
        assert!(html.contains("https://x.test/?a=1&#38;b=&#34;2&#34;"));
        assert_eq!(text, "<b>hi</b>\n\na & b\n\nhttps://x.test/?a=1&b=\"2\"\n\nf\n");
    }

    #[test]
    fn mails_render_as_before() {
        let url = "https://tokuly.test/settings/security".to_owned();
        for name in ["ja", "en"] {
            let (text, html) = render(&Mail::new(server_locale::catalog(name), "recoveryCodes", url.clone())).unwrap();
            insta::assert_snapshot!(format!("recovery_codes_revoked_{name}_text"), text);
            insta::assert_snapshot!(format!("recovery_codes_revoked_{name}_html"), html);
        }
    }
}
