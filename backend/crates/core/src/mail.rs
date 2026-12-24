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
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, ServeOptions},
    keys::{Keys, Sealed},
};

/// Longest address a mail can be sent to: RFC 5321 allows 256 octets for
/// the path, angle brackets included.
const MAX_ADDRESS_LEN: usize = 254;

/// The address an account can be mailed at, as it is stored: trimmed and
/// lowercased. The syntax (RFC 5321/5322 local part, host name labels) is
/// lettre's [`Address`], so whatever is accepted here can be sent to. On
/// top of it, our rules: the address is ASCII (anything else needs SMTPUTF8
/// from every relay on the way) and its domain is a host name on the
/// internet, not an IP literal or a name without a dot (`localhost`).
pub fn account_address(input: &str) -> Option<String> {
    let address = input.trim().to_ascii_lowercase();
    if address.len() > MAX_ADDRESS_LEN || !address.is_ascii() {
        return None;
    }
    let parsed: Address = address.parse().ok()?;
    let domain = parsed.domain();
    let host_name = domain.contains('.') && !domain.starts_with('[') && domain.parse::<std::net::IpAddr>().is_err();
    host_name.then_some(address)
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
            "foo@example.com.",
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
            "foo@例え.jp",
        ] {
            assert_eq!(account_address(bad), None, "{bad} should be refused");
        }
    }
}
