//! Outgoing email over SMTP (Mailpit in development).
//!
//! A mail about something that is being stored is queued in that transaction
//! ([`queue`]) and sent by a job, which tries again while the mail server is
//! away. [`Mailer::send`] is for what is repeated already: a job, or the
//! handler of an event.
use std::time::Duration;

use lettre::{
    Address, AsyncSmtpTransport, AsyncTransport as _, Message, Tokio1Executor,
    message::{Mailbox, MultiPart},
};
use serde::{Deserialize, Serialize};
use sqlx::{Postgres, Transaction};
use uuid::Uuid;

use crate::{
    Core,
    error::{AppError, AppResult},
    host::Host,
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, ServeOptions},
    keys::{Keys, Sealed},
};

/// Longest address a mail can be sent to: RFC 5321 allows 256 octets for
/// the path, angle brackets included.
const MAX_ADDRESS_LEN: usize = 254;

/// The one spelling of an address: trimmed, lowercased, and its domain, which
/// may be written in any alphabet, as mail servers have it
/// (`mei@とくりー.ゆき.com` is `mei@xn--y8j6b9ett.xn--w8j2f.com`; RFC 5891 and
/// [`Host`]). `None` for text whose last `@` is not followed by a domain. What
/// stands before the `@` is for the server that has the mailbox to read: only
/// its ASCII letters are lowercased.
pub fn address_spelling(input: &str) -> Option<String> {
    let (local, domain) = input.trim().rsplit_once('@')?;
    Some(format!("{}@{}", local.to_ascii_lowercase(), domain_spelling(domain)?))
}

/// A domain as it is written in an address, and no IP address: `1` alone is
/// one to the URL standard. That undoes percent-encoding too, which mail does
/// not have: `x%61.example` would become the domain of somebody else.
fn domain_spelling(domain: &str) -> Option<Host> {
    if domain.contains('%') {
        return None;
    }
    let host = Host::parse(domain)?;
    let is_ip = host.as_str().starts_with('[') || host.as_str().parse::<std::net::IpAddr>().is_ok();
    (!is_ip).then_some(host)
}

/// The address an account can be mailed at, as it is stored:
/// [`address_spelling`]. The syntax (RFC 5321/5322 local part, host name
/// labels) is lettre's [`Address`], so whatever is accepted here can be sent
/// to. On top of it, our rules: what stands before the `@` is ASCII (anything
/// else needs SMTPUTF8, RFC 6531, from every relay on the way) and the domain
/// is a host name on the internet, not an IP literal or a name without a dot
/// (`localhost`).
pub fn account_address(input: &str) -> Option<String> {
    let address = address_spelling(input)?;
    if address.len() > MAX_ADDRESS_LEN || !address.is_ascii() {
        return None;
    }
    let parsed: Address = address.parse().ok()?;
    parsed.domain().contains('.').then_some(address)
}

/// The `value_parser` of a setting that is a mailbox (`Name <address>` or the
/// address alone): its domain gets the one spelling, which every relay takes,
/// and the rest stays as it is. What is no mailbox is for `validate()` to refuse.
pub fn mailbox_setting(text: &str) -> Result<String, std::convert::Infallible> {
    let spelled = text.rfind('@').and_then(|at| {
        let start = at + 1;
        let end = text[start..].find(['>', ' ']).map_or(text.len(), |end| start + end);
        Some(format!("{}{}{}", &text[..start], domain_spelling(&text[start..end])?, &text[end..]))
    });
    Ok(spelled.unwrap_or_else(|| text.to_owned()))
}

#[derive(Clone)]
pub struct Mailer {
    transport: Option<AsyncSmtpTransport<Tokio1Executor>>,
    from: Mailbox,
}

impl Mailer {
    /// `smtp_url` empty disables sending; mails are logged instead.
    pub fn new(smtp_url: &str, from: &str) -> anyhow::Result<Self> {
        let from: Mailbox =
            from.parse().map_err(|e| anyhow::anyhow!("TOKULY_MAIL_FROM is not a valid mailbox: {e}"))?;
        let transport = if smtp_url.is_empty() {
            None
        } else {
            Some(
                AsyncSmtpTransport::<Tokio1Executor>::from_url(smtp_url)
                    .map_err(|e| anyhow::anyhow!("TOKULY_SMTP_URL is invalid: {e}"))?
                    .build(),
            )
        };
        Ok(Self { transport, from })
    }

    pub fn enabled(&self) -> bool {
        self.transport.is_some()
    }

    /// Sends a mail with both plain-text and HTML bodies.
    pub async fn send(&self, to: &str, subject: &str, text: &str, html: &str) -> AppResult<()> {
        let Some(transport) = &self.transport else {
            tracing::info!(to, subject, body = text, "mail delivery disabled; message logged");
            return Ok(());
        };
        let address = to.to_owned();
        let to: Mailbox = to.parse().map_err(|_| AppError::invalid("INVALID_EMAIL", "invalid email address"))?;
        let message = Message::builder()
            .from(self.from.clone())
            .to(to)
            .subject(subject)
            .multipart(MultiPart::alternative_plain_html(text.to_owned(), html.to_owned()))
            .map_err(|e| AppError::internal(anyhow::anyhow!("mail build: {e}")))?;
        transport.send(message).await.map_err(|e| {
            // Refused for good, or never sent: not the server being away.
            let own = e.is_permanent() || e.is_client();
            // Servers repeat the address in their answer, and errors are logged and shown to staff.
            let said = without(&format!("{:#}", anyhow::Error::new(e).context("mail send")), &address);
            if own { AppError::internal(anyhow::anyhow!(said)) } else { AppError::outage(anyhow::anyhow!(said)) }
        })?;
        Ok(())
    }
}

/// `text` with every mention of `address`, however it is capitalized, taken out.
fn without(text: &str, address: &str) -> String {
    // ASCII only, so both have the same length and the same boundaries.
    let (lower, address) = (text.to_ascii_lowercase(), address.to_ascii_lowercase());
    let mut left = String::with_capacity(text.len());
    let mut from = 0;
    for (at, found) in lower.match_indices(&address) {
        left.push_str(&text[from..at]);
        left.push_str("[the address]");
        from = at + found.len();
    }
    left.push_str(&text[from..]);
    left
}

/// How often a mail is tried: for an hour and a half, since a mail server that
/// is being restarted or that asks to come back later needs some minutes.
pub const RETRIES: Retries = Retries { tries: 12, first: Duration::from_secs(5), longest: Duration::from_secs(1800) };

/// How a process sends mails.
pub const SENDING: ServeOptions = ServeOptions { concurrency: 8, time_limit: Duration::from_secs(120) };

/// A finished mail.
#[derive(Clone, Serialize, Deserialize)]
pub struct Letter {
    pub to: String,
    pub subject: String,
    pub text: String,
    pub html: String,
}

/// Sends one [`Letter`].
struct Send;

impl Kind for Send {
    type Payload = SendJob;
    const KIND: JobKind = JobKind::worker("core.mail");
    const RETRIES: Retries = RETRIES;
}

#[derive(Serialize, Deserialize)]
struct SendJob {
    /// Whom it is about: what is left of it goes with the account
    /// ([`Core::erase_dead_letters_about`]).
    user_id: Uuid,
    letter: Sealed<Letter>,
}

const LABEL: &str = "mail.letter";

/// Queues a mail to `user_id` in the transaction it follows from.
pub async fn queue(tx: &mut Transaction<'_, Postgres>, keys: &Keys, user_id: Uuid, letter: &Letter) -> AppResult<()> {
    let job = SendJob { user_id, letter: Sealed::new(keys, LABEL, letter)? };
    jobs::enqueue(tx, Send, &job, EnqueueOptions::default()).await
}

pub(crate) fn register_sending(core: &Core) {
    let (mail, keys) = (core.mail.clone(), core.keys.clone());
    // Again after success: the same mail a second time.
    core.jobs.serve(Send, SENDING, move |job: SendJob| {
        let (mail, keys) = (mail.clone(), keys.clone());
        async move {
            let letter = job.letter.open(&keys, LABEL)?;
            mail.send(&letter.to, &letter.subject, &letter.text, &letter.html).await
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn account_addresses_are_lowercased_and_trimmed() {
        assert_eq!(account_address(" Foo@Example.COM ").as_deref(), Some("foo@example.com"));
        for good in ["a.b+tag@mail.example.jp", "o'neil@example.com", "\"a b\"@example.com", "x@a-b.example"] {
            assert_eq!(account_address(good).as_deref(), Some(good), "{good}");
        }
    }

    #[test]
    fn a_domain_in_any_alphabet_is_kept_as_mail_servers_have_it() {
        for typed in [
            "Mei@とくりー.ゆき.com",
            "mei@とくりー。ゆき。ｃｏｍ",
            "mei@XN--Y8J6B9ETT.xn--w8j2f.com",
            "mei@とくりー.ゆき.com.",
        ] {
            assert_eq!(account_address(typed).as_deref(), Some("mei@xn--y8j6b9ett.xn--w8j2f.com"), "{typed}");
        }
    }

    #[test]
    fn the_sender_in_the_settings_has_a_domain_every_relay_takes() {
        let read = |text: &str| mailbox_setting(text).unwrap();
        assert_eq!(read("とくりー <no-reply@とくりー.ゆき.com>"), "とくりー <no-reply@xn--y8j6b9ett.xn--w8j2f.com>");
        assert_eq!(read("no-reply@ゆき.com"), "no-reply@xn--w8j2f.com");
        for same in ["Tokuly <no-reply@tokuly.localhost>", "not a mailbox", ""] {
            assert_eq!(read(same), same);
        }
        assert!(Mailer::new("", &read("とくりー <no-reply@とくりー.ゆき.com>")).is_ok());
    }

    #[test]
    fn an_error_does_not_repeat_the_address() {
        let said = without("550 <Mei@Example.com>: no such user mei@example.com here. 日本", "mei@example.com");
        assert_eq!(said, "550 <[the address]>: no such user [the address] here. 日本");
    }

    #[test]
    fn addresses_mail_cannot_be_sent_to_are_refused() {
        let long_local = format!("{}@example.com", "a".repeat(65));
        let long = format!("{}@{}.com", "a".repeat(64), "b".repeat(186));
        for bad in [
            "",
            "foo",
            "foo@",
            "@example.com",
            "a b@example.com",
            "foo@.com",
            // The syntax lettre checks and a hand-written test let through.
            ".foo@example.com",
            "foo.@example.com",
            "fo..o@example.com",
            "a(b)@example.com",
            "a,b@example.com",
            "a<b>@example.com",
            "foo@-example.com",
            "foo@example-.com",
            "foo@exa..mple.com",
            long_local.as_str(),
            long.as_str(),
            // Our rules on top of the syntax.
            "foo@example",
            "foo@localhost",
            "foo@[127.0.0.1]",
            "foo@127.0.0.1",
            "foo@[IPv6:::1]",
            "ふー@example.com",
            "めい@とくりー.ゆき.com",
            "mei@とくりー.ゆき.com/x",
            "mei@とくりー.ゆき.com:25",
            "mei@とくりー",
            "mei@１２７.0.0.1",
            "mei@ex%61mple.com",
        ] {
            assert_eq!(account_address(bad), None, "{bad} should be refused");
        }
    }
}
