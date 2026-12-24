//! Blocks by address and mail domain: every way to sign up, to sign in and to
//! change the mail address asks them, and none says so.
use std::{net::IpAddr, time::Duration};

use aws_lc_rs::{
    rand::SystemRandom,
    signature::{ECDSA_P256_SHA256_ASN1_SIGNING, EcdsaKeyPair, KeyPair as _},
};
use base64::{Engine as _, engine::general_purpose::URL_SAFE_NO_PAD};
use serde_json::json;
use sha2::{Digest as _, Sha256};
use tokuly_identity::{
    IdentityConfig,
    access_blocks::{self, Block, NewBlock, Target},
};
use tokuly_proto::identity::*;
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::common::{start, unique};

const AUTH: &str = "tokuly.identity.v1.AuthService";
const ACCOUNT: &str = "tokuly.identity.v1.AccountService";
const PASSWORD: &str = "correct horse battery";

fn sign_up_request(tag: &str, domain: &str) -> SignUpRequest {
    SignUpRequest {
        email: format!("{tag}@{domain}"),
        password: PASSWORD.into(),
        handle: tag.to_owned(),
        display_name: "テスト".into(),
        birthdate: "2000-04-02".into(),
        accept_terms: true,
        ..Default::default()
    }
}

fn sign_in_request(identifier: &str, password: &str) -> SignInRequest {
    SignInRequest { identifier: identifier.into(), password: password.into(), ..Default::default() }
}

/// A domain no other test of this module blocks.
fn own_domain() -> String {
    format!("{}.example", unique("d"))
}

/// An address nobody else in this module has.
fn v6(subnet: u16, host: u16) -> IpAddr {
    use rand::RngExt as _;
    static RUN: std::sync::OnceLock<u16> = std::sync::OnceLock::new();
    let run = *RUN.get_or_init(|| rand::rng().random());
    std::net::Ipv6Addr::new(0x2001, 0xdb8, run, subnet, 0, 0, 0, host).into()
}

/// The reason of a refused sign-up; the empty string when it went through.
async fn sign_up(app: &TestApp, request: &SignUpRequest) -> String {
    match app.call::<_, AuthResponse>(&format!("{AUTH}/SignUp"), None, request).await {
        Ok(_) => String::new(),
        Err(e) => e.reason,
    }
}

async fn sign_in(app: &TestApp, identifier: &str) -> String {
    let request = sign_in_request(identifier, PASSWORD);
    match app.call::<_, AuthResponse>(&format!("{AUTH}/SignIn"), None, &request).await {
        Ok(_) => String::new(),
        Err(e) => e.reason,
    }
}

async fn block(app: &TestApp, target: &str, covers_sign_in: bool) -> Block {
    let staff = app.user("staff").await;
    let new = NewBlock {
        target: &Target::parse(target).unwrap(),
        covers_sign_in,
        reason: "spam",
        from_suspension: false,
        created_by: staff.id,
        expires_at: Some(chrono::Utc::now() + chrono::Duration::hours(1)),
    };
    access_blocks::create_on(&mut app.core.db.acquire().await.unwrap(), &new).await.unwrap()
}

/// `(sign-ups, sign-ins, mail changes)` once they add up to `total` (they are
/// counted beside the answer).
async fn stopped(app: &TestApp, id: Uuid, total: i64) -> (i64, i64, i64) {
    let mut counts = (0, 0, 0);
    for _ in 0..100 {
        counts = sqlx::query_as(
            "SELECT sign_ups_stopped, sign_ins_stopped, mail_changes_stopped FROM access_blocks WHERE id = $1",
        )
        .bind(id)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        if counts.0 + counts.1 + counts.2 >= total {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    counts
}

/// An account with a password at `domain`, signed up from where the app is.
async fn member(app: &TestApp, domain: &str) -> (String, TestUser) {
    let tag = unique("m");
    assert_eq!(sign_up(app, &sign_up_request(&tag, domain)).await, "");
    let id: Uuid = sqlx::query_scalar("SELECT id FROM users WHERE handle = $1::citext")
        .bind(&tag)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    let user = app.sign_in(id).await;
    (tag, user)
}

#[tokio::test]
async fn a_blocked_sign_up_answers_as_a_closed_server_byte_for_byte() {
    let closed = start(IdentityConfig { registration_open: false, ..Default::default() }).await;
    let mut open = start(IdentityConfig::default()).await;
    let request = sign_up_request(&unique("bs"), &own_domain());
    let expected = closed.app.raw(&format!("{AUTH}/SignUp"), None, &request).await;
    assert!(expected.2.contains("sign-ups are currently closed"), "{}", expected.2);

    // By its address.
    let by_address = block(&open.app, &open.app.ip.to_string(), false).await;
    assert_eq!(open.app.raw(&format!("{AUTH}/SignUp"), None, &request).await, expected);
    // By its mail domain, a subdomain and a tag making no difference.
    open.app.ip = v6(1, 1);
    let domain = own_domain();
    let by_domain = block(&open.app, &domain, false).await;
    for address in [domain.clone(), format!("mail.{domain}"), domain.to_uppercase()] {
        let mut request = sign_up_request(&unique("bs"), &address);
        assert_eq!(open.app.raw(&format!("{AUTH}/SignUp"), None, &request).await, expected);
        request.email = format!("a.b+tag@{address}");
        assert_eq!(open.app.raw(&format!("{AUTH}/SignUp"), None, &request).await, expected);
        // Nor does anything else that is wrong with it come first.
        request.password = "password".into();
        assert_eq!(open.app.raw(&format!("{AUTH}/SignUp"), None, &request).await, expected);
    }

    // Nobody was made, so no mail went out.
    let made: i64 = sqlx::query_scalar("SELECT count(*) FROM users WHERE email LIKE $1 OR email LIKE $2")
        .bind(format!("%{domain}"))
        .bind(format!("%{}", request.email.split_once('@').unwrap().1))
        .fetch_one(&open.app.core.db)
        .await
        .unwrap();
    assert_eq!(made, 0);
    assert_eq!(stopped(&open.app, by_address.id, 1).await, (1, 0, 0));
    assert_eq!(stopped(&open.app, by_domain.id, 9).await, (9, 0, 0));

    // Anyone else signs up.
    assert_eq!(sign_up(&open.app, &sign_up_request(&unique("ok"), &own_domain())).await, "");
}

#[tokio::test]
async fn an_invitation_does_not_get_around_a_block() {
    let ext = start(IdentityConfig { registration_invite_only: true, ..Default::default() }).await;
    let inviter = ext.app.user(&unique("iv")).await;
    ext.social.invite_code("wayaround", inviter.id);
    let mut request = sign_up_request(&unique("ib"), &own_domain());
    request.invite_code = "wayaround".into();
    let made = block(&ext.app, &ext.app.ip.to_string(), false).await;
    assert_eq!(sign_up(&ext.app, &request).await, "REGISTRATION_CLOSED");
    // The block is not told from "no invitation" by the code either.
    request.invite_code = "nosuchcode".into();
    assert_eq!(sign_up(&ext.app, &request).await, "REGISTRATION_CLOSED");
    access_blocks::lift_on(&mut ext.app.core.db.acquire().await.unwrap(), made.id, None).await.unwrap();
    request.invite_code = "wayaround".into();
    assert_eq!(sign_up(&ext.app, &request).await, "");
}

#[tokio::test]
async fn one_ipv6_address_blocks_its_whole_64_and_nothing_beside_it() {
    let mut app = start(IdentityConfig::default()).await.app;
    block(&app, &v6(10, 1).to_string(), false).await;
    app.ip = v6(10, 0xffff);
    assert_eq!(sign_up(&app, &sign_up_request(&unique("n6"), &own_domain())).await, "REGISTRATION_CLOSED");
    app.ip = v6(11, 1);
    assert_eq!(sign_up(&app, &sign_up_request(&unique("n6"), &own_domain())).await, "");

    // A range of IPv4 stops an address written as IPv6. Of networks this run picked: the limit of
    // sign-ups from one address is counted across runs.
    let [near, host]: [u8; 2] = rand::random();
    block(&app, &format!("198.18.{near}.0/24"), false).await;
    app.ip = format!("::ffff:198.18.{near}.{host}").parse().unwrap();
    assert_eq!(sign_up(&app, &sign_up_request(&unique("n4"), &own_domain())).await, "REGISTRATION_CLOSED");
    app.ip = format!("198.19.{near}.{host}").parse().unwrap();
    assert_eq!(sign_up(&app, &sign_up_request(&unique("n4"), &own_domain())).await, "");
}

#[tokio::test]
async fn a_block_ends_by_itself_or_when_it_is_lifted() {
    let app = start(IdentityConfig::default()).await.app;
    let made = block(&app, &app.ip.to_string(), false).await;
    let request = || sign_up_request(&unique("ex"), &own_domain());
    assert_eq!(sign_up(&app, &request()).await, "REGISTRATION_CLOSED");
    sqlx::query("UPDATE access_blocks SET expires_at = now() - interval '1 second' WHERE id = $1")
        .bind(made.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    assert_eq!(sign_up(&app, &request()).await, "");

    // The same again is possible once the first one has ended, not before.
    let again = block(&app, &app.ip.to_string(), false).await;
    let twice = NewBlock {
        target: &again.target().unwrap(),
        covers_sign_in: true,
        reason: "again",
        from_suspension: false,
        created_by: again.created_by.unwrap(),
        expires_at: None,
    };
    let mut conn = app.core.db.acquire().await.unwrap();
    assert_eq!(access_blocks::create_on(&mut conn, &twice).await.unwrap_err().reason, "ALREADY_BLOCKED");
    access_blocks::lift_on(&mut conn, again.id, None).await.unwrap();
    assert_eq!(access_blocks::lift_on(&mut conn, again.id, None).await.unwrap_err().reason, "BLOCK_NOT_FOUND");
    assert_eq!(sign_up(&app, &request()).await, "");
}

#[tokio::test]
async fn a_blocked_sign_in_answers_as_a_wrong_password_byte_for_byte() {
    let mut app = start(IdentityConfig::default()).await.app;
    let domain = own_domain();
    let (tag, _) = member(&app, &domain).await;
    let home = app.ip;
    let call = format!("{AUTH}/SignIn");
    let wrong = app.raw(&call, None, &sign_in_request(&tag, "not the password")).await;
    assert_eq!(wrong.0, 401);

    // Signing up only: whoever has an account signs in.
    let sign_up_only = block(&app, &home.to_string(), false).await;
    assert_eq!(sign_in(&app, &tag).await, "");
    // A suspended person too gets as far as without a block: to where they read why and appeal.
    let suspend = async |at: Option<chrono::DateTime<chrono::Utc>>| {
        sqlx::query("UPDATE users SET banned_at = $2 WHERE handle = $1::citext")
            .bind(&tag)
            .bind(at)
            .execute(&app.core.db)
            .await
            .unwrap();
    };
    suspend(Some(chrono::Utc::now())).await;
    assert_eq!(sign_in(&app, &tag).await, "ACCOUNT_BANNED");
    suspend(None).await;
    access_blocks::lift_on(&mut app.core.db.acquire().await.unwrap(), sign_up_only.id, None).await.unwrap();

    let by_address = block(&app, &home.to_string(), true).await;
    assert_eq!(app.raw(&call, None, &sign_in_request(&tag, PASSWORD)).await, wrong);
    app.ip = v6(20, 1);
    assert_eq!(sign_in(&app, &tag).await, "", "elsewhere it works");

    // By the domain of the account's address, whichever name it signs in with.
    let by_domain = block(&app, &domain, true).await;
    assert_eq!(app.raw(&call, None, &sign_in_request(&tag, PASSWORD)).await, wrong);
    assert_eq!(app.raw(&call, None, &sign_in_request(&format!("{tag}@{domain}"), PASSWORD)).await, wrong);
    assert_eq!(stopped(&app, by_address.id, 1).await, (0, 1, 0));
    assert_eq!(stopped(&app, by_domain.id, 2).await, (0, 2, 0));

    // A second factor is not asked for: that would say the password was right.
    let totp = async |at: Option<chrono::DateTime<chrono::Utc>>| {
        sqlx::query("UPDATE users SET totp_enabled_at = $2 WHERE handle = $1::citext")
            .bind(&tag)
            .bind(at)
            .execute(&app.core.db)
            .await
            .unwrap();
    };
    totp(Some(chrono::Utc::now())).await;
    assert_eq!(app.raw(&call, None, &sign_in_request(&tag, PASSWORD)).await, wrong);
    totp(None).await;

    // Suspended, they read why and appeal from here too: as without a block, and only with the
    // right password. It is still no session.
    suspend(Some(chrono::Utc::now())).await;
    let refused = app.raw(&call, None, &sign_in_request(&tag, PASSWORD)).await;
    assert!(refused.0 == 403 && refused.2.contains("tokuly.identity.v1.AccountSuspended"), "{refused:?}");
    assert!(!refused.2.contains("accessToken") && !refused.2.contains("block"), "{}", refused.2);
    assert_eq!(app.raw(&call, None, &sign_in_request(&tag, "not the password")).await, wrong);
}

#[tokio::test]
async fn who_is_signed_in_stays_so() {
    let ext = start(IdentityConfig::default()).await;
    let app = &ext.app;
    let native: AuthResponse =
        app.call(&format!("{AUTH}/SignUp"), None, &sign_up_request(&unique("st"), &own_domain())).await.unwrap();
    block(app, &app.ip.to_string(), true).await;
    let refresh = RefreshTokenRequest { refresh_token: native.refresh_token.clone(), ..Default::default() };
    let refreshed: AuthResponse = app.call(&format!("{AUTH}/RefreshToken"), None, &refresh).await.unwrap();
    assert_eq!(refreshed.session_id, native.session_id);
}

#[tokio::test]
async fn a_device_login_is_refused_where_the_new_device_is_blocked() {
    let mut app = start(IdentityConfig::default()).await.app;
    let (_, user) = member(&app, &own_domain()).await;
    let home = app.ip;
    let away = v6(30, 1);
    let made = block(&app, &away.to_string(), true).await;
    for (from, expected) in
        [(away, DeviceLoginStatus::DEVICE_LOGIN_STATUS_DENIED), (home, DeviceLoginStatus::DEVICE_LOGIN_STATUS_APPROVED)]
    {
        let begun: StartDeviceLoginResponse =
            app.call(&format!("{AUTH}/StartDeviceLogin"), None, &StartDeviceLoginRequest::default()).await.unwrap();
        app.ip = home;
        let approve =
            ApproveDeviceLoginRequest { user_code: begun.user_code.clone(), approve: true, ..Default::default() };
        let _: ApproveDeviceLoginResponse =
            app.call(&format!("{AUTH}/ApproveDeviceLogin"), Some(&user), &approve).await.unwrap();
        app.ip = from;
        let poll = PollDeviceLoginRequest { device_code: begun.device_code.clone(), ..Default::default() };
        let answer: PollDeviceLoginResponse = app.call(&format!("{AUTH}/PollDeviceLogin"), None, &poll).await.unwrap();
        assert_eq!(answer.status, expected);
        assert_eq!(answer.auth.is_set(), from == home);
    }
    assert_eq!(stopped(&app, made.id, 1).await, (0, 1, 0));
}

#[tokio::test]
async fn an_address_is_not_changed_to_a_blocked_domain_and_no_mail_goes_out() {
    let app = start(IdentityConfig::default()).await.app;
    let (_, user) = member(&app, &own_domain()).await;
    let blocked = own_domain();
    let made = block(&app, &blocked, false).await;
    // Their address does not matter: they have an account.
    block(&app, &app.ip.to_string(), true).await;
    let change = |domain: &str| ChangeEmailRequest {
        new_email: format!("{}@{domain}", unique("new")),
        current_password: PASSWORD.into(),
        ..Default::default()
    };
    let links = async || {
        // The mail is written beside the answer.
        tokio::time::sleep(Duration::from_millis(200)).await;
        sqlx::query_scalar::<_, i64>("SELECT count(*) FROM email_tokens WHERE user_id = $1 AND purpose = 'change'")
            .bind(user.id)
            .fetch_one(&app.core.db)
            .await
            .unwrap()
    };
    let call = format!("{ACCOUNT}/ChangeEmail");
    let refused = app.raw(&call, Some(&user), &change(&format!("mail.{blocked}"))).await;
    assert_eq!(links().await, 0);
    let free = own_domain();
    assert_eq!(app.raw(&call, Some(&user), &change(&free)).await, refused, "both answer alike");
    assert_eq!(links().await, 1);
    assert_eq!(stopped(&app, made.id, 1).await, (0, 0, 1));

    // Blocked while the link was under way: as a link that has expired, and the address stays.
    block(&app, &free, false).await;
    let token = tokuly_core::ids::random_base62(32);
    sqlx::query("UPDATE email_tokens SET token_hash = $2 WHERE user_id = $1 AND purpose = 'change'")
        .bind(user.id)
        .bind(app.core.keys.token_hash(&token))
        .execute(&app.core.db)
        .await
        .unwrap();
    let verify = |token: &str| VerifyEmailRequest { token: token.into(), ..Default::default() };
    let call = format!("{AUTH}/VerifyEmail");
    assert_eq!(app.raw(&call, None, &verify(&token)).await, app.raw(&call, None, &verify("nosuchtoken")).await);
    let at_free: bool = sqlx::query_scalar("SELECT email LIKE $2 FROM users WHERE id = $1")
        .bind(user.id)
        .bind(format!("%@{free}"))
        .fetch_one(&app.core.db)
        .await
        .unwrap();
    assert!(!at_free);
}

/// A security key in software: one P-256 key for `http://localhost:8080`.
struct Authenticator {
    key: EcdsaKeyPair,
    id: [u8; 16],
}

impl Authenticator {
    fn new() -> Self {
        Self { key: EcdsaKeyPair::generate(&ECDSA_P256_SHA256_ASN1_SIGNING).unwrap(), id: *Uuid::new_v4().as_bytes() }
    }

    /// `clientDataJSON` for the challenge in the server's options.
    fn client_data(kind: &str, options: &str) -> Vec<u8> {
        let options: serde_json::Value = serde_json::from_str(options).unwrap();
        json!({ "type": kind, "challenge": options["challenge"], "origin": "http://localhost:8080" })
            .to_string()
            .into_bytes()
    }

    /// The relying party, `flags` (user present and verified, and what follows) and a counter of zero.
    fn data(flags: u8) -> Vec<u8> {
        let mut data = Sha256::digest(b"localhost").to_vec();
        data.push(flags);
        data.extend([0; 4]);
        data
    }

    fn register(&self, options: &str) -> String {
        let mut data = Self::data(0x45);
        data.extend([0; 16]);
        data.extend([0, 16]);
        data.extend(self.id);
        // COSE: an EC2 key for ES256 on P-256, then x and y.
        let point = self.key.public_key().as_ref();
        data.extend([0xa5, 0x01, 0x02, 0x03, 0x26, 0x20, 0x01, 0x21, 0x58, 0x20]);
        data.extend(&point[1..33]);
        data.extend([0x22, 0x58, 0x20]);
        data.extend(&point[33..65]);
        // CBOR: {"fmt": "none", "attStmt": {}, "authData": data}
        let mut attestation = b"\xa3\x63fmt\x64none\x67attStmt\xa0\x68authData\x58".to_vec();
        attestation.push(u8::try_from(data.len()).unwrap());
        attestation.extend(data);
        json!({
            "id": URL_SAFE_NO_PAD.encode(self.id), "rawId": URL_SAFE_NO_PAD.encode(self.id), "type": "public-key",
            "response": {
                "attestationObject": URL_SAFE_NO_PAD.encode(attestation),
                "clientDataJSON": URL_SAFE_NO_PAD.encode(Self::client_data("webauthn.create", options)),
            },
            "extensions": {},
        })
        .to_string()
    }

    fn sign_in(&self, options: &str, user: Uuid) -> String {
        let client_data = Self::client_data("webauthn.get", options);
        let data = Self::data(0x05);
        let signed = [data.as_slice(), &Sha256::digest(&client_data)].concat();
        let signature = self.key.sign(&SystemRandom::new(), &signed).unwrap();
        json!({
            "id": URL_SAFE_NO_PAD.encode(self.id), "rawId": URL_SAFE_NO_PAD.encode(self.id), "type": "public-key",
            "response": {
                "authenticatorData": URL_SAFE_NO_PAD.encode(data),
                "clientDataJSON": URL_SAFE_NO_PAD.encode(client_data),
                "signature": URL_SAFE_NO_PAD.encode(signature),
                "userHandle": URL_SAFE_NO_PAD.encode(user.as_bytes()),
            },
            "extensions": {},
        })
        .to_string()
    }
}

#[tokio::test]
async fn a_blocked_passkey_answers_as_one_nobody_has() {
    let app = start(IdentityConfig::default()).await.app;
    let (_, user) = member(&app, &own_domain()).await;
    let device = Authenticator::new();
    let begin = BeginPasskeyRegistrationRequest { current_password: PASSWORD.into(), ..Default::default() };
    let begun: BeginPasskeyRegistrationResponse =
        app.call(&format!("{AUTH}/BeginPasskeyRegistration"), Some(&user), &begin).await.unwrap();
    let finish = FinishPasskeyRegistrationRequest {
        challenge_id: begun.challenge_id.clone(),
        credential_json: device.register(&begun.options_json),
        ..Default::default()
    };
    let _: FinishPasskeyRegistrationResponse =
        app.call(&format!("{AUTH}/FinishPasskeyRegistration"), Some(&user), &finish).await.unwrap();

    let sign_in = async |device: &Authenticator| {
        let begun: BeginPasskeySignInResponse =
            app.call(&format!("{AUTH}/BeginPasskeySignIn"), None, &BeginPasskeySignInRequest::default()).await.unwrap();
        let request = FinishPasskeySignInRequest {
            challenge_id: begun.challenge_id.clone(),
            credential_json: device.sign_in(&begun.options_json, user.id),
            ..Default::default()
        };
        app.raw(&format!("{AUTH}/FinishPasskeySignIn"), None, &request).await
    };
    let worked = sign_in(&device).await;
    assert_eq!(worked.0, 200, "{}", worked.2);
    let last_used = async || {
        sqlx::query_scalar::<_, Option<chrono::DateTime<chrono::Utc>>>(
            "SELECT last_used_at FROM passkeys WHERE user_id = $1",
        )
        .bind(user.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
    };
    let used = last_used().await;
    assert!(used.is_some());
    let made = block(&app, &app.ip.to_string(), true).await;
    let unknown = sign_in(&Authenticator::new()).await;
    assert_eq!(unknown.0, 401);
    assert_eq!(sign_in(&device).await, unknown);
    assert_eq!(last_used().await, used, "the owner's list of passkeys does not say that it was the right one");
    assert_eq!(stopped(&app, made.id, 1).await, (0, 1, 0));
}

/// The answer to a block takes as long as the ordinary one: run by hand
/// (`--ignored --nocapture`), since a busy machine decides more than the code.
#[tokio::test]
#[ignore = "a measurement"]
async fn timing_of_blocked_answers() {
    let mut closed = start(IdentityConfig { registration_open: false, ..Default::default() }).await.app;
    let mut app = start(IdentityConfig::default()).await.app;
    let (tag, user) = member(&app, &own_domain()).await;
    block(&app, &format!("2001:db8:{:x}::/48", run_of(v6(0, 0))), true).await;
    let median = |mut times: Vec<Duration>| {
        times.sort();
        (times[times.len() / 2], times[times.len() * 9 / 10])
    };
    let (mut is_closed, mut is_blocked) = (Vec::new(), Vec::new());
    let request = sign_up_request("timing", "timing.example");
    for n in 0..400 {
        (closed.ip, app.ip) = (v6(1000 + n / 8, n), v6(1000 + n / 8, n));
        let at = std::time::Instant::now();
        assert_eq!(sign_up(&closed, &request).await, "REGISTRATION_CLOSED");
        is_closed.push(at.elapsed());
        let at = std::time::Instant::now();
        assert_eq!(sign_up(&app, &request).await, "REGISTRATION_CLOSED");
        is_blocked.push(at.elapsed());
    }
    println!("sign-up (median, 90th): closed {:?}, blocked {:?}", median(is_closed), median(is_blocked));
    let (mut wrong, mut right) = (Vec::new(), Vec::new());
    for n in 0..60 {
        for (password, times) in [("not the password", &mut wrong), (PASSWORD, &mut right)] {
            for key in [format!("rl:signin:id:{tag}"), format!("rl:signin:user:{}", user.id)] {
                app.core.cache.del(&key).await.unwrap();
            }
            app.ip = v6(3000 + n, 1);
            let request = sign_in_request(&tag, password);
            let at = std::time::Instant::now();
            let answer = app.raw(&format!("{AUTH}/SignIn"), None, &request).await;
            times.push(at.elapsed());
            assert!(answer.0 == 401 && answer.2.contains("wrong email"), "{}", answer.2);
        }
    }
    println!("sign-in (median, 90th): wrong {:?}, blocked {:?}", median(wrong), median(right));
}

fn run_of(address: IpAddr) -> u16 {
    let IpAddr::V6(address) = address else { unreachable!("made by v6") };
    address.segments()[2]
}
