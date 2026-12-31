//! The mails of accounts: queued with what they are about, sent by a job, tried
//! again while the mail server is away, and never readable in the queue.
use tokio_util::sync::CancellationToken;
use tokuly_core::{
    jobs::JobKind,
    mail::{self, Letter},
};
use tokuly_proto::identity::*;
use tokuly_testkit::{TestApp, TestUser, mail::MailServer};
use uuid::Uuid;

use crate::identity::{live_sessions, mailed_token, sign_up_request, totp_at, totp_now, unique};

const AUTH: &str = "tokuly.identity.v1.AuthService";
const ACCOUNT: &str = "tokuly.identity.v1.AccountService";
const PASSWORD: &str = "correct horse battery";
const KINDS: [&str; 3] = ["core.mail", "identity.link_mail", "identity.password_reset"];

/// The tests here share a queue, and each has a mail server of its own.
static ALONE: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

struct Scene {
    app: TestApp,
    server: MailServer,
    stop: CancellationToken,
    _alone: tokio::sync::MutexGuard<'static, ()>,
}

async fn scene() -> Scene {
    let alone = ALONE.lock().await;
    let server = MailServer::start().await;
    let url = server.url();
    let migrations = &["0001", "0100", "0400"];
    let app =
        TestApp::start_with(migrations, |cfg| cfg.smtp_url = url, |_, identity, router| identity.register(router))
            .await;
    // What a test before this one left waiting is not for this server.
    sqlx::query("DELETE FROM graphile_worker._private_jobs").execute(&app.core.db).await.unwrap();
    Scene { app, server, stop: CancellationToken::new(), _alone: alone }
}

impl Scene {
    fn work(&self) {
        for kind in KINDS {
            self.app.core.jobs.start_kind(JobKind::worker(kind), &self.stop);
        }
    }

    async fn signed_up(&self) -> (TestUser, String) {
        let tag = format!("mail{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase());
        let request = SignUpRequest {
            email: format!("{tag}@example.com"),
            password: PASSWORD.into(),
            handle: tag.clone(),
            display_name: "テスト".into(),
            birthdate: "2000-04-02".into(),
            accept_terms: true,
            ..Default::default()
        };
        let auth: AuthResponse = self.app.call(&format!("{AUTH}/SignUp"), None, &request).await.unwrap();
        let id: Uuid = auth.me.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap();
        (self.app.sign_in(id).await, format!("{tag}@example.com"))
    }

    /// Every job there is: its kind, the tries begun, its payload, and what the last try that failed said.
    async fn queue(&self) -> Vec<(String, i16, String, Option<String>)> {
        sqlx::query_as(
            "SELECT t.identifier, j.attempts, j.payload::text, j.last_error
             FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
             ORDER BY j.id",
        )
        .fetch_all(&self.app.core.db)
        .await
        .unwrap()
    }

    /// Waits until no job is left.
    async fn all_done(&self) {
        let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(30);
        loop {
            let queue = self.queue().await;
            if queue.is_empty() {
                return;
            }
            assert!(tokio::time::Instant::now() < deadline, "left: {queue:?}");
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
    }

    async fn verify(&self, mail: &str) -> bool {
        let request = VerifyEmailRequest { token: token(mail), ..Default::default() };
        let response: VerifyEmailResponse =
            self.app.call(&format!("{AUTH}/VerifyEmail"), None, &request).await.unwrap();
        response.email_change_reverted
    }

    async fn change_email(&self, user: &TestUser, to: &str) {
        let request =
            ChangeEmailRequest { new_email: to.into(), current_password: PASSWORD.into(), ..Default::default() };
        self.app.call::<_, ChangeEmailResponse>(&format!("{ACCOUNT}/ChangeEmail"), Some(user), &request).await.unwrap();
    }

    async fn change_password(&self, user: &TestUser, to: &str) {
        let request =
            ChangePasswordRequest { current_password: PASSWORD.into(), new_password: to.into(), ..Default::default() };
        self.app
            .call::<_, ChangePasswordResponse>(&format!("{ACCOUNT}/ChangePassword"), Some(user), &request)
            .await
            .unwrap();
    }

    async fn ask_for_reset(&self, email: &str) {
        let request = RequestPasswordResetRequest { email: email.into(), ..Default::default() };
        self.app
            .call::<_, RequestPasswordResetResponse>(&format!("{AUTH}/RequestPasswordReset"), None, &request)
            .await
            .unwrap();
    }
}

impl Drop for Scene {
    fn drop(&mut self) {
        self.stop.cancel();
    }
}

/// The subject line of a raw message (English mails have plain ASCII subjects).
fn subject(message: &str) -> String {
    message.lines().find_map(|l| l.strip_prefix("Subject: ")).unwrap_or_default().to_owned()
}

/// Signs up an account whose mails are in English; returns it signed in.
async fn english_account(app: &TestApp, prefix: &str) -> (String, TestUser) {
    let tag = unique(prefix);
    let mut request = sign_up_request(&tag);
    request.client = ClientInfo { locale: "en".into(), ..Default::default() }.into();
    let auth: AuthResponse = app.call("tokuly.identity.v1.AuthService/SignUp", None, &request).await.unwrap();
    let user_id: uuid::Uuid = auth.me.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap();
    (tag, app.sign_in(user_id).await)
}

/// The token of the link in a mail.
fn token(mail: &str) -> String {
    let (_, rest) = mail.split_once("?token=").expect("a link");
    rest.chars().take_while(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_')).collect()
}

#[tokio::test(flavor = "multi_thread")]
async fn each_mail_comes_once_and_its_link_works() {
    let s = scene().await;
    s.work();
    let (user, first) = s.signed_up().await;
    let verification = s.server.wait_for(&first, 1).await.remove(0);
    assert!(!s.verify(&verification).await);

    // Another address: a link there, and an undo to the one before.
    let second = first.replace("mail", "other");
    s.change_email(&user, &second).await;
    let change = s.server.wait_for(&second, 1).await.remove(0);
    assert!(!s.verify(&change).await);
    let undo = s.server.wait_for(&first, 2).await.remove(1);
    assert!(undo.contains("undo-email-change?token="));
    assert!(s.verify(&undo).await, "the undo gives the address back");

    // The password, forgotten and then changed.
    s.ask_for_reset(&first).await;
    let reset = s.server.wait_for(&first, 3).await.remove(2);
    let request = ResetPasswordRequest { token: token(&reset), new_password: PASSWORD.into(), ..Default::default() };
    s.app.call::<_, ResetPasswordResponse>(&format!("{AUTH}/ResetPassword"), None, &request).await.unwrap();
    let user = s.app.sign_in(user.id).await;
    s.change_password(&user, "a much better secret").await;
    let notice = s.server.wait_for(&first, 4).await.remove(3);
    assert!(notice.contains("/reset-password"), "for when it was not the owner");

    s.all_done().await;
    assert_eq!((s.server.sent_to(&first).len(), s.server.sent_to(&second).len()), (4, 1), "each once");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_mail_waits_for_a_server_that_is_away_and_nobody_reads_it_meanwhile() {
    let s = scene().await;
    s.server.set_away(true);
    s.work();
    let (user, email) = s.signed_up().await;
    // The server's own words, where only errors are: a try is counted when it begins, and an id can hold any digits.
    let deadline = tokio::time::Instant::now() + std::time::Duration::from_secs(30);
    let (tries, payload, error) = loop {
        let queue = s.queue().await;
        if let [(_, tries, payload, Some(error))] = &queue[..]
            && error.contains("not now for")
        {
            break (*tries, payload.clone(), error.clone());
        }
        assert!(tokio::time::Instant::now() < deadline, "the server's answer is not there: {queue:?}");
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    };
    assert_eq!((tries, s.server.asked()), (1, 1), "the first try reaches the server: {error}");
    let failed = format!("{payload} {error}");
    assert!(failed.contains(&user.id.to_string()), "what is left goes with the account: {failed}");
    assert!(!failed.contains(&email) && !failed.contains("token="), "nobody reads it in the queue: {failed}");

    s.server.set_away(false);
    s.server.wait_for(&email, 1).await;
    s.all_done().await;
    assert_eq!((s.server.asked(), s.server.sent_to(&email).len()), (2, 1), "the second try, and no third");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_link_that_was_made_void_while_its_mail_waited_is_not_sent() {
    let s = scene().await;
    let (user, email) = s.signed_up().await;
    // Somebody who knows the password wants the account at their address; the owner is faster than the mail.
    let thief = email.replace("mail", "thief");
    s.change_email(&user, &thief).await;
    s.change_password(&user, "a much better secret").await;
    s.work();
    s.all_done().await;
    assert!(s.server.sent_to(&thief).is_empty());
    assert_eq!(s.server.sent_to(&email).len(), 2, "the verification and the notice");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_link_to_confirm_an_address_the_account_left_is_not_sent() {
    let s = scene().await;
    let (user, first) = s.signed_up().await;
    let change = mailed_token(&s.app, user.id, "change", &first.replace("mail", "other")).await;
    let request = VerifyEmailRequest { token: change, ..Default::default() };
    s.app.call::<_, VerifyEmailResponse>(&format!("{AUTH}/VerifyEmail"), None, &request).await.unwrap();
    s.work();
    s.all_done().await;
    assert!(s.server.sent_to(&first).is_empty());
}

/// The process died after it had made the link and before the job was settled.
#[tokio::test(flavor = "multi_thread")]
async fn a_reset_that_runs_again_leaves_the_link_that_is_out() {
    let s = scene().await;
    let (_, email) = s.signed_up().await;
    s.ask_for_reset(&email).await;
    let again: serde_json::Value = sqlx::query_scalar(
        "SELECT j.payload::jsonb FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id
         WHERE t.identifier = 'identity.password_reset'",
    )
    .fetch_one(&s.app.core.db)
    .await
    .unwrap();
    s.work();
    s.all_done().await;
    let reset =
        |mails: Vec<String>| mails.into_iter().filter(|m| m.contains("reset-password?token=")).collect::<Vec<_>>();
    let mailed = reset(s.server.sent_to(&email));
    assert_eq!(mailed.len(), 1);

    sqlx::query("SELECT enqueue_jobs('identity.password_reset', ARRAY[$1::jsonb], ARRAY[NULL]::text[], NULL, 12)")
        .bind(again)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    s.all_done().await;
    assert_eq!(reset(s.server.sent_to(&email)).len(), 1, "no second mail");
    let request =
        ResetPasswordRequest { token: token(&mailed[0]), new_password: PASSWORD.into(), ..Default::default() };
    s.app.call::<_, ResetPasswordResponse>(&format!("{AUTH}/ResetPassword"), None, &request).await.unwrap();
}

#[tokio::test(flavor = "multi_thread")]
async fn asking_about_an_address_does_the_same_whether_or_not_it_has_an_account() {
    let s = scene().await;
    let ((one, first), (two, taken)) = (s.signed_up().await, s.signed_up().await);
    let (nobody, free) = (first.replace("mail", "nobody"), first.replace("mail", "free"));
    let added = async |before: usize| {
        let queue = s.queue().await.split_off(before);
        queue.into_iter().map(|(kind, ..)| kind).collect::<Vec<_>>()
    };
    let mut done = s.queue().await.len();
    for (address, whose) in [(&taken, "somebody's"), (&nobody, "nobody's")] {
        s.ask_for_reset(address).await;
        assert_eq!(added(done).await, ["identity.password_reset"], "{whose}");
        done += 1;
    }
    for (user, address, whose) in [(&one, &taken, "somebody's"), (&two, &free, "nobody's")] {
        s.change_email(user, address).await;
        assert_eq!(added(done).await, ["identity.link_mail"], "{whose}");
        done += 1;
    }

    s.work();
    s.all_done().await;
    let mails = [&first, &taken, &nobody, &free].map(|address| s.server.sent_to(address).len());
    assert_eq!(mails, [1, 2, 0, 1], "a verification each, one reset, one link to the free address");
    let links = s.server.sent_to(&taken).iter().filter(|mail| mail.contains("verify-email?token=")).count();
    assert_eq!(links, 1, "the one of its own sign-up");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_reset_that_waited_longer_than_its_link_would_work_is_not_offered() {
    let s = scene().await;
    let (_, email) = s.signed_up().await;
    s.ask_for_reset(&email).await;
    let late = "UPDATE graphile_worker._private_jobs SET payload = jsonb_set(payload::jsonb, '{asked_at}', to_jsonb(now() - interval '61 minutes'))::json
         WHERE task_id = (SELECT id FROM graphile_worker._private_tasks WHERE identifier = 'identity.password_reset')";
    assert_eq!(sqlx::query(late).execute(&s.app.core.db).await.unwrap().rows_affected(), 1);
    s.work();
    s.all_done().await;
    assert_eq!(s.server.sent_to(&email).len(), 1, "the verification alone");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_mail_goes_with_its_transaction() {
    let s = scene().await;
    s.work();
    let core = &s.app.core;
    let to = format!("{}@example.com", tokuly_core::ids::random_base62(12).to_ascii_lowercase());
    for (commit, subject) in [(false, "never"), (true, "once")] {
        let letter = Letter { to: to.clone(), subject: subject.into(), text: "t".into(), html: "<p>t</p>".into() };
        let mut tx = core.db.begin().await.unwrap();
        mail::queue(&mut tx, &core.keys, Uuid::now_v7(), &letter).await.unwrap();
        if commit { tx.commit().await.unwrap() } else { tx.rollback().await.unwrap() }
    }
    let mails = s.server.wait_for(&to, 1).await;
    s.all_done().await;
    assert!(mails[0].contains("Subject: once"));
    assert_eq!(s.server.sent_to(&to).len(), 1);
}

#[tokio::test(flavor = "multi_thread")]
async fn a_changed_address_is_told_to_the_old_one_which_can_undo_it() {
    let s = scene().await;
    s.work();
    let app = &s.app;
    let (tag, owner) = english_account(app, "moved").await;
    let elsewhere = app.sign_in(owner.id).await;
    let old = format!("{tag}@example.com");
    // Sent before the address changes: the job of a mail to an address given up sends nothing.
    s.server.wait_for(&old, 1).await;
    // The owner had proven the address long ago.
    let proven_at = chrono::DateTime::parse_from_rfc3339("2026-01-02T03:04:05Z").unwrap().with_timezone(&chrono::Utc);
    sqlx::query("UPDATE users SET email_verified_at = $2 WHERE id = $1")
        .bind(owner.id)
        .bind(proven_at)
        .execute(&app.core.db)
        .await
        .unwrap();
    let reset = mailed_token(app, owner.id, "reset", &old).await;

    // The change is confirmed from the new address (by whoever holds it).
    let (first, second) = (format!("{tag}@first.example"), format!("{tag}@second.example"));
    let change = mailed_token(app, owner.id, "change", &first).await;
    let done: VerifyEmailResponse = app
        .call(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            Some(&owner),
            &VerifyEmailRequest { token: change, ..Default::default() },
        )
        .await
        .unwrap();
    assert!(!done.email_change_reverted);
    // The person who opened the link stays signed in; every other device is out,
    // and a reset link to the old address is void.
    assert_eq!(live_sessions(app, owner.id).await, [owner.session_id]);
    assert_ne!(elsewhere.session_id, owner.session_id);
    let err = app
        .call::<_, ResetPasswordResponse>(
            "tokuly.identity.v1.AuthService/ResetPassword",
            None,
            &ResetPasswordRequest { token: reset, new_password: "a much better secret".into(), ..Default::default() },
        )
        .await
        .unwrap_err();
    assert_eq!(err.reason, "TOKEN_INVALID");

    // The old address is told, with an undo link.
    let notice = s.server.wait_for(&old, 2).await.pop().unwrap();
    assert_eq!(subject(&notice), "The email of your Tokuly account was changed");
    let undo_to_old = token(&notice);

    // A second change mails an undo link to the first new address; using
    // that one must not take the owner's undo away.
    let change = mailed_token(app, owner.id, "change", &second).await;
    let _: VerifyEmailResponse = app
        .call(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: change, ..Default::default() },
        )
        .await
        .unwrap();
    let undo_to_first = token(&s.server.wait_for(&first, 1).await.pop().unwrap());
    let back: VerifyEmailResponse = app
        .call(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: undo_to_first, ..Default::default() },
        )
        .await
        .unwrap();
    assert!(back.email_change_reverted);

    let back: VerifyEmailResponse = app
        .call(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: undo_to_old.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    assert!(back.email_change_reverted);
    let account = tokuly_identity::users::get(&app.core, owner.id).await.unwrap();
    assert_eq!(
        (account.email.as_deref(), account.email_verified_at),
        (Some(old.as_str()), Some(proven_at)),
        "back as it was, verified when it was"
    );
    assert!(live_sessions(app, owner.id).await.is_empty(), "an undo signs out every device");
    let again = app
        .call::<_, VerifyEmailResponse>(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: undo_to_old, ..Default::default() },
        )
        .await
        .unwrap_err();
    assert_eq!(again.reason, "TOKEN_INVALID", "an undo link works once");
    assert_eq!(app.events_by("identity.user.email_verified", owner.id).await.len(), 4);
}

#[tokio::test(flavor = "multi_thread")]
async fn an_undo_never_hands_out_an_address_nobody_proved() {
    let s = scene().await;
    s.work();
    let app = &s.app;
    // Someone signs up with the owner's address, which they cannot read...
    let owners_address = format!("{}@victim.example", unique("owner"));
    let mut request = sign_up_request(&unique("squat"));
    request.email = owners_address.clone();
    request.client = ClientInfo { locale: "en".into(), ..Default::default() }.into();
    let auth: AuthResponse = app.call("tokuly.identity.v1.AuthService/SignUp", None, &request).await.unwrap();
    let squatter: uuid::Uuid = auth.me.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap();
    s.server.wait_for(&owners_address, 1).await;
    // ...then moves the account to their own and confirms it.
    let change = mailed_token(app, squatter, "change", &format!("{}@attacker.example", unique("own"))).await;
    let _: VerifyEmailResponse = app
        .call(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: change, ..Default::default() },
        )
        .await
        .unwrap();
    // The owner of the address gets no "move it back" link: pressing it would
    // give the squatter's account the owner's address, verified.
    let undo: i64 = sqlx::query_scalar("SELECT count(*) FROM email_tokens WHERE user_id = $1 AND purpose = 'revert'")
        .bind(squatter)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert_eq!(undo, 0);
    s.all_done().await;
    let told: Vec<String> = s.server.wait_for(&owners_address, 1).await.iter().map(|m| subject(m)).collect();
    assert_eq!(told, ["Confirm your email for Tokuly"], "only the sign-up mail ever went there");
}

#[tokio::test(flavor = "multi_thread")]
async fn an_address_waiting_for_its_undo_cannot_be_taken() {
    let s = scene().await;
    s.work();
    let app = &s.app;
    let tag = unique("undo");
    let auth: AuthResponse =
        app.call("tokuly.identity.v1.AuthService/SignUp", None, &sign_up_request(&tag)).await.unwrap();
    let owner: uuid::Uuid = auth.me.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap();
    let old = format!("{tag}@example.com");
    // Sent before the address changes: the job of a mail to an address given up sends nothing.
    s.server.wait_for(&old, 1).await;
    // The account moved away from `old`; its undo link is out.
    sqlx::query("UPDATE users SET email = $2::citext, email_verified_at = now() WHERE id = $1")
        .bind(owner)
        .bind(format!("{tag}@moved.example"))
        .execute(&app.core.db)
        .await
        .unwrap();
    let undo = mailed_token(app, owner, "revert", &old).await;

    // Taking the freed address would burn the owner's undo: refused like any taken address.
    let mut grab = sign_up_request(&unique("grab"));
    grab.email = old.clone();
    let err = app.call::<_, AuthResponse>("tokuly.identity.v1.AuthService/SignUp", None, &grab).await.unwrap_err();
    assert_eq!(err.reason, "EMAIL_TAKEN");
    let other = app.user("other").await;
    let _: ChangeEmailResponse = app
        .call(
            "tokuly.identity.v1.AccountService/ChangeEmail",
            Some(&other),
            &ChangeEmailRequest { new_email: old.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    s.all_done().await;
    assert_eq!(s.server.sent_to(&old).len(), 1, "the sign-up's own: no link is sent to a reserved address");

    // Should the address be taken anyway, the undo fails without being spent.
    sqlx::query("UPDATE users SET email = $2::citext WHERE id = $1")
        .bind(other.id)
        .bind(&old)
        .execute(&app.core.db)
        .await
        .unwrap();
    let err = app
        .call::<_, VerifyEmailResponse>(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: undo.clone(), ..Default::default() },
        )
        .await
        .unwrap_err();
    assert_eq!(err.reason, "EMAIL_TAKEN");
    sqlx::query("UPDATE users SET email = NULL WHERE id = $1").bind(other.id).execute(&app.core.db).await.unwrap();
    let back: VerifyEmailResponse = app
        .call(
            "tokuly.identity.v1.AuthService/VerifyEmail",
            None,
            &VerifyEmailRequest { token: undo, ..Default::default() },
        )
        .await
        .unwrap();
    assert!(back.email_change_reverted);
}

#[tokio::test(flavor = "multi_thread")]
async fn security_changes_are_told_to_the_address_on_file() {
    let s = scene().await;
    s.work();
    let app = &s.app;
    let (tag, user) = english_account(app, "noticed").await;
    let address = format!("{tag}@example.com");
    let _: ChangePasswordResponse = app
        .call(
            "tokuly.identity.v1.AccountService/ChangePassword",
            Some(&user),
            &ChangePasswordRequest {
                current_password: "correct horse battery".into(),
                new_password: "a much better secret".into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let setup: BeginTotpSetupResponse = app
        .call("tokuly.identity.v1.AccountService/BeginTotpSetup", Some(&user), &BeginTotpSetupRequest::default())
        .await
        .unwrap();
    let _: EnableTotpResponse = app
        .call(
            "tokuly.identity.v1.AccountService/EnableTotp",
            Some(&user),
            &EnableTotpRequest {
                code: totp_at(&setup.secret, -1),
                current_password: "a much better secret".into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    let _: DisableTotpResponse = app
        .call(
            "tokuly.identity.v1.AccountService/DisableTotp",
            Some(&user),
            &DisableTotpRequest { code: totp_now(&setup.secret), ..Default::default() },
        )
        .await
        .unwrap();
    // The sign-up verification mail, then one notice per change.
    let mut subjects: Vec<String> = s.server.wait_for(&address, 4).await.iter().map(|m| subject(m)).collect();
    subjects.sort();
    assert_eq!(
        subjects,
        [
            "Confirm your email for Tokuly",
            "Two-step verification is off for your Tokuly account",
            "Two-step verification is on for your Tokuly account",
            "Your Tokuly password was changed",
        ]
    );
}

/// `cargo test -p tokuly-identity --test identity -- --ignored --nocapture mails_measured`
#[tokio::test(flavor = "multi_thread")]
#[ignore = "a measurement"]
async fn mails_measured() {
    use std::time::Instant;
    const MAILS: usize = 200;
    let s = scene().await;
    s.work();
    let core = &s.app.core;
    let letter =
        |to: &str| Letter { to: to.into(), subject: "s".into(), text: "t".repeat(400), html: "h".repeat(2000) };
    let (mut plain, mut queued, mut direct, mut by_job) = (vec![], vec![], vec![], vec![]);
    // In turns, so that what else the machine does falls on all of them.
    for n in 0..MAILS {
        for (queue, commits) in [(false, &mut plain), (true, &mut queued)] {
            let to = format!("job{n}@example.com");
            let start = Instant::now();
            let mut tx = core.db.begin().await.unwrap();
            sqlx::query("INSERT INTO feature_flags (name) VALUES ($1)")
                .bind(format!("measured-{queue}-{n}"))
                .execute(&mut *tx)
                .await
                .unwrap();
            if queue {
                mail::queue(&mut tx, &core.keys, Uuid::now_v7(), &letter(&to)).await.unwrap();
            }
            tx.commit().await.unwrap();
            commits.push(start.elapsed());
            if queue {
                let committed = Instant::now();
                while s.server.sent_to(&to).is_empty() {
                    tokio::time::sleep(std::time::Duration::from_millis(1)).await;
                }
                by_job.push(committed.elapsed());
            }
        }
        let mail = letter(&format!("direct{n}@example.com"));
        let start = Instant::now();
        core.mail.send(&mail.to, &mail.subject, &mail.text, &mail.html).await.unwrap();
        direct.push(start.elapsed());
    }
    for (what, times) in [
        ("a transaction that inserts a row", &mut plain),
        ("the same with a mail queued", &mut queued),
        ("a mail sent at once", &mut direct),
        ("commit to the mail being there", &mut by_job),
    ] {
        times.sort();
        println!("{what}: p50 {:?}, p95 {:?}", times[MAILS / 2], times[MAILS * 95 / 100]);
    }
}

/// The mail goes to the name every relay takes, whichever spelling was typed.
#[tokio::test(flavor = "multi_thread")]
async fn a_reset_asked_for_under_a_japanese_domain_reaches_the_mailbox() {
    let s = scene().await;
    let (user, _) = s.signed_up().await;
    let name = unique("mei");
    let wire = format!("{name}@xn--y8j6b9ett.xn--w8j2f.com");
    s.change_email(&user, &format!("{name}@とくりー.ゆき.com")).await;
    s.work();
    s.all_done().await;
    assert_eq!(s.server.sent_to(&wire).len(), 1, "the new address is asked to confirm");
    sqlx::query("UPDATE users SET email = $2::citext WHERE id = $1")
        .bind(user.id)
        .bind(&wire)
        .execute(&s.app.core.db)
        .await
        .unwrap();
    s.ask_for_reset(&format!("{name}@とくりー.ゆき.com")).await;
    s.all_done().await;
    assert_eq!(s.server.sent_to(&wire).iter().filter(|mail| mail.contains("reset-password?token=")).count(), 1);
}
