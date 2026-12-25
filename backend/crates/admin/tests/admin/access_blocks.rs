//! Access blocks in the console: made, listed and lifted by moderators, on
//! record, offered for the addresses of a suspended account, and a second
//! question before anybody locks themselves out.
use serde_json::{Value, json};
use tokuly_core::auth::ClientMeta;
use tokuly_proto::{admin::*, common::PageRequest};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::common::*;

const RISKS: [AccessBlockRisk; 4] = [
    AccessBlockRisk::ACCESS_BLOCK_RISK_OWN_ADDRESS,
    AccessBlockRisk::ACCESS_BLOCK_RISK_OWN_MAIL_DOMAIN,
    AccessBlockRisk::ACCESS_BLOCK_RISK_SERVER_DOMAIN,
    AccessBlockRisk::ACCESS_BLOCK_RISK_INTERNAL_ADDRESS,
];

/// An address of the documentation range of IPv6 nobody else in this module has.
fn address() -> String {
    let id = Uuid::new_v4().simple().to_string();
    let subnet = u16::from_str_radix(&id[8..12], 16).unwrap() | 0x1000;
    format!("2001:db8:{:x}:{subnet:x}::1", u16::from_str_radix(&id[..4], 16).unwrap() | 0x1000)
}

fn network(address: &str) -> String {
    format!("{}::/64", address.trim_end_matches("::1"))
}

fn wanted(target: &str) -> CreateAccessBlockRequest {
    CreateAccessBlockRequest {
        target: target.into(),
        reason: "同じ人の新しいアカウント".into(),
        duration_seconds: 7 * 86_400,
        ..Default::default()
    }
}

async fn create(app: &TestApp, staff: &TestUser, request: &CreateAccessBlockRequest) -> CreateAccessBlockResponse {
    app.call(&format!("{ACCESS_BLOCKS}/CreateAccessBlock"), Some(staff), request).await.unwrap()
}

async fn list(app: &TestApp, staff: &TestUser, ended: bool) -> Vec<AccessBlock> {
    let page = PageRequest { limit: 100, ..Default::default() };
    let request = ListAccessBlocksRequest { ended, page: page.into(), ..Default::default() };
    let response: ListAccessBlocksResponse =
        app.call(&format!("{ACCESS_BLOCKS}/ListAccessBlocks"), Some(staff), &request).await.unwrap();
    response.blocks
}

/// The audit entries about a block: action, reason, before, after.
async fn audited(app: &TestApp, id: &str) -> Vec<(String, String, Option<Value>, Option<Value>, Option<Uuid>)> {
    sqlx::query_as(
        "SELECT action, reason, before, after, target_user_id FROM admin_audit_log
         WHERE target_type = 'access_block' AND target_id = $1 ORDER BY id",
    )
    .bind(id)
    .fetch_all(&app.core.db)
    .await
    .unwrap()
}

async fn signed_in_from(app: &TestApp, user: Uuid, kind: &str, ip: &str) {
    let meta = ClientMeta { ip: ip.into(), ..Default::default() };
    app.identity.log_security_event(user, kind, &meta, "", json!({})).await;
}

async fn suspend(app: &TestApp, staff: &TestUser, user: &TestUser) {
    let request = SuspendUserRequest {
        user_id: user.id.to_string(),
        reason: "スパム行為".into(),
        permanent: true,
        ..Default::default()
    };
    let _: SuspendUserResponse = app.call(&format!("{USERS}/SuspendUser"), Some(staff), &request).await.unwrap();
}

async fn addresses(
    app: &TestApp,
    staff: &TestUser,
    user: &TestUser,
) -> Result<ListSuspendedUserAddressesResponse, tokuly_testkit::RpcError> {
    let request = ListSuspendedUserAddressesRequest { user_id: user.id.to_string(), ..Default::default() };
    app.call(&format!("{ACCESS_BLOCKS}/ListSuspendedUserAddresses"), Some(staff), &request).await
}

#[tokio::test]
async fn blocks_are_for_moderators() {
    let (app, _admin) = start().await;
    let user = app.user("user").await;
    for rpc in [
        "ListAccessBlocks",
        "CreateAccessBlock",
        "LiftAccessBlock",
        "ListSuspendedUserAddresses",
        "BlockSuspendedUserAddresses",
    ] {
        // One that takes no empty list is refused for its request before its caller.
        if rpc != "BlockSuspendedUserAddresses" {
            assert_role_gated(&app, &format!("{ACCESS_BLOCKS}/{rpc}"), &[&user]).await;
            continue;
        }
        let request = BlockSuspendedUserAddressesRequest {
            user_id: user.id.to_string(),
            addresses: vec!["203.0.113.7".into()],
            duration_seconds: 86_400,
            ..Default::default()
        };
        let refused = app
            .call::<_, BlockSuspendedUserAddressesResponse>(&format!("{ACCESS_BLOCKS}/{rpc}"), Some(&user), &request)
            .await
            .unwrap_err();
        assert_eq!(refused.reason, "FORBIDDEN");
    }
}

#[tokio::test]
async fn a_block_is_made_listed_lifted_and_on_record() {
    let (app, admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let ip = address();
    let made = create(&app, &moderator, &wanted(&ip)).await.block.into_option().expect("made");
    assert_eq!(made.target, network(&ip), "an IPv6 address means its /64");
    assert_eq!(made.kind, AccessBlockKind::ACCESS_BLOCK_KIND_NETWORK);
    assert!(!made.covers_sign_in && !made.from_suspension && made.expires_at.is_set());
    assert_eq!(made.created_by.as_option().unwrap().id, moderator.id.to_string());
    assert!(list(&app, &moderator, false).await.iter().any(|b| b.id == made.id));

    // Who made it stops being a moderator: the block stays, and stays theirs.
    let other = app.user_with_roles("mod", &["moderator"]).await;
    sqlx::query("UPDATE users SET roles = '{}' WHERE id = $1").bind(moderator.id).execute(&app.core.db).await.unwrap();
    let kept = list(&app, &other, false).await.into_iter().find(|b| b.id == made.id).expect("in force");
    assert_eq!(kept.created_by.as_option().unwrap().id, moderator.id.to_string());

    let twice = app
        .call::<_, CreateAccessBlockResponse>(&format!("{ACCESS_BLOCKS}/CreateAccessBlock"), Some(&other), &wanted(&ip))
        .await
        .unwrap_err();
    assert_eq!(twice.reason, "ALREADY_BLOCKED");

    let lift = LiftAccessBlockRequest { id: made.id.clone(), note: "まちがい".into(), ..Default::default() };
    let call = format!("{ACCESS_BLOCKS}/LiftAccessBlock");
    let lifted: LiftAccessBlockResponse = app.call(&call, Some(&other), &lift).await.unwrap();
    assert_eq!(lifted.block.as_option().unwrap().lifted_by.as_option().unwrap().id, other.id.to_string());
    let again = app.call::<_, LiftAccessBlockResponse>(&call, Some(&other), &lift).await.unwrap_err();
    assert_eq!(again.reason, "BLOCK_NOT_FOUND");
    assert!(!list(&app, &other, false).await.iter().any(|b| b.id == made.id));
    assert!(list(&app, &other, true).await.iter().any(|b| b.id == made.id));

    let entries = audited(&app, &made.id).await;
    let actions: Vec<_> = entries.iter().map(|e| (e.0.as_str(), e.1.as_str())).collect();
    assert_eq!(actions, [("access_block.created", "同じ人の新しいアカウント"), ("access_block.lifted", "まちがい")]);
    assert_eq!(entries[0].3.as_ref().unwrap()["target"], network(&ip));

    // A month after its end nothing remembers the address any more; the log still says who and why.
    assert_eq!(admin.forget_ended_blocks().await.unwrap(), 0);
    sqlx::query("UPDATE access_blocks SET lifted_at = now() - interval '31 days' WHERE id = $1::uuid")
        .bind(&made.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    assert_eq!(admin.forget_ended_blocks().await.unwrap(), 1);
    assert!(!list(&app, &other, true).await.iter().any(|b| b.id == made.id));
    let entries = audited(&app, &made.id).await;
    assert_eq!(entries.len(), 2);
    for (_, reason, before, after, _) in entries {
        assert!(!reason.is_empty());
        assert!(!format!("{before:?}{after:?}").contains("2001:db8"));
    }
}

#[tokio::test]
async fn what_cannot_be_a_block_is_refused() {
    let (app, _admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let request = |change: fn(&mut CreateAccessBlockRequest)| {
        let mut request = wanted("203.0.113.0/24");
        change(&mut request);
        request
    };
    for (request, reason) in [
        (request(|r| r.target = "だれか".into()), "BLOCK_TARGET_INVALID"),
        (request(|r| r.target = "someone@example.com".into()), "BLOCK_TARGET_INVALID"),
        (request(|r| r.target = "co.jp".into()), "BLOCK_TARGET_INVALID"),
        (request(|r| r.target = "0.0.0.0/0".into()), "BLOCK_TOO_WIDE"),
        (request(|r| r.reason = " ".into()), "REASON_REQUIRED"),
        (request(|r| r.duration_seconds = 60), "BLOCK_DURATION_INVALID"),
        (request(|r| r.duration_seconds = -1), "BLOCK_DURATION_INVALID"),
    ] {
        let refused = app
            .call::<_, CreateAccessBlockResponse>(
                &format!("{ACCESS_BLOCKS}/CreateAccessBlock"),
                Some(&moderator),
                &request,
            )
            .await
            .unwrap_err();
        assert_eq!(refused.reason, reason, "{}", request.target);
    }
}

#[tokio::test]
async fn locking_oneself_or_the_server_out_takes_a_second_yes() {
    let mut slot = None;
    let mut app = TestApp::start_with(
        MIGRATIONS,
        |cfg| {
            cfg.mail_from = "Tokuly <no-reply@mail.tokuly-instance.example>".into();
            cfg.public_url = "https://app.tokuly-web.example".into();
            cfg.trusted_proxies = vec!["198.18.7.0/24".into()];
        },
        |core, identity, router| {
            let admin = tokuly_admin::Admin::new(core.clone(), identity.clone(), Default::default()).unwrap();
            let router = admin.register(router);
            slot = Some(admin);
            router
        },
    )
    .await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let own_domain = format!("{}.example", moderator.handle.replace('_', "-"));
    sqlx::query("UPDATE users SET email = $2::citext WHERE id = $1")
        .bind(moderator.id)
        .bind(format!("me@post.{own_domain}"))
        .execute(&app.core.db)
        .await
        .unwrap();
    // The test's own address is a private one, which is a risk of its own.
    app.ip = address().parse().unwrap();
    let [own_address, own_mail, server, internal] = RISKS;
    for (target, stored, risk) in [
        (app.ip.to_string(), network(&app.ip.to_string()), own_address),
        (own_domain.clone(), own_domain.clone(), own_mail),
        ("tokuly-instance.example".into(), "tokuly-instance.example".into(), server),
        ("www.tokuly-web.example".into(), "tokuly-web.example".into(), server),
        // Private, and the CDN in front of the server.
        ("172.16.0.0/12".into(), "172.16.0.0/12".into(), internal),
        ("198.18.7.9".into(), "198.18.7.9".into(), internal),
    ] {
        let mut request = wanted(&target);
        let asked = create(&app, &moderator, &request).await;
        assert!(!asked.block.is_set(), "{target}: nothing is made yet");
        assert_eq!(asked.target, stored);
        assert_eq!(asked.needs_confirmation.iter().map(|r| r.as_known().unwrap()).collect::<Vec<_>>(), [risk]);
        // A yes to something else is none.
        request.confirmed = RISKS.iter().filter(|r| **r != risk).map(|r| (*r).into()).collect();
        assert!(!create(&app, &moderator, &request).await.block.is_set(), "{target}");
        request.confirmed = vec![risk.into()];
        assert!(create(&app, &moderator, &request).await.block.is_set(), "{target}");
    }

    // From the command line the way back in needs no account, and is on record as nobody's.
    let locked_out =
        list(&app, &moderator, false).await.into_iter().find(|b| b.target == network(&app.ip.to_string())).unwrap();
    slot.unwrap().lift_block_from_server(locked_out.id.parse().unwrap()).await.unwrap();
    assert!(!list(&app, &moderator, false).await.iter().any(|b| b.id == locked_out.id));
    assert_eq!(audited(&app, &locked_out.id).await[1].0, "access_block.lifted");
}

#[tokio::test]
async fn a_suspension_offers_the_addresses_with_a_count_of_others_only() {
    let (app, _admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let banned = app.user("banned").await;
    let (home, school, old, attacker) = (address(), address(), address(), address());
    signed_in_from(&app, banned.id, "SIGN_UP", &old).await;
    sqlx::query("UPDATE security_events SET created_at = now() - interval '31 days' WHERE user_id = $1")
        .bind(banned.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    // Somebody else tried their password: that address is not theirs.
    signed_in_from(&app, banned.id, "SIGN_IN_FAILED", &attacker).await;
    signed_in_from(&app, banned.id, "SIGN_IN", &school).await;
    signed_in_from(&app, banned.id, "SIGN_IN", &home).await;
    let classmates = [app.user("classmate").await, app.user("classmate").await];
    for mate in &classmates {
        // Twice, from another address of the same network.
        signed_in_from(&app, mate.id, "SIGN_IN", &school.replace("::1", "::2")).await;
        signed_in_from(&app, mate.id, "ACCOUNT_SWITCHED", &school).await;
    }
    signed_in_from(&app, classmates[0].id, "SIGN_IN_FAILED", &home).await;

    // Of an account in good standing nobody is shown where it signs in from.
    assert_eq!(addresses(&app, &moderator, &banned).await.unwrap_err().reason, "USER_NOT_SUSPENDED");
    suspend(&app, &moderator, &banned).await;
    let (status, _, body) = app
        .raw(
            &format!("{ACCESS_BLOCKS}/ListSuspendedUserAddresses"),
            Some(&moderator),
            &ListSuspendedUserAddressesRequest { user_id: banned.id.to_string(), ..Default::default() },
        )
        .await;
    assert_eq!(status, 200);
    for mate in &classmates {
        assert!(!body.contains(&mate.id.to_string()) && !body.contains(&mate.handle), "{body}");
    }
    let shown = addresses(&app, &moderator, &banned).await.unwrap();
    let seen: Vec<_> = shown.addresses.iter().map(|a| (a.address.clone(), a.other_accounts, a.blocked)).collect();
    assert_eq!(seen, [(network(&home), 0, false), (network(&school), 2, false)]);
    let looks: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM admin_audit_log WHERE action = 'user.addresses_viewed' AND target_user_id = $1 AND actor_id = $2",
    )
    .bind(banned.id)
    .bind(moderator.id)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert_eq!(looks, 1, "the screen loading again is the same look");

    let call = format!("{ACCESS_BLOCKS}/BlockSuspendedUserAddresses");
    let request = |addresses: Vec<String>| BlockSuspendedUserAddressesRequest {
        user_id: banned.id.to_string(),
        addresses,
        duration_seconds: 30 * 86_400,
        ..Default::default()
    };
    // Only what was offered, only for a time.
    let refused = app
        .call::<_, BlockSuspendedUserAddressesResponse>(
            &call,
            Some(&moderator),
            &request(vec![network(&home), network(&attacker)]),
        )
        .await
        .unwrap_err();
    assert_eq!(refused.reason, "ADDRESS_NOT_OFFERED");
    let mut forever = request(vec![network(&home)]);
    forever.duration_seconds = 0;
    let refused =
        app.call::<_, BlockSuspendedUserAddressesResponse>(&call, Some(&moderator), &forever).await.unwrap_err();
    assert_eq!(refused.reason, "BLOCK_DURATION_INVALID");

    let done: BlockSuspendedUserAddressesResponse =
        app.call(&call, Some(&moderator), &request(vec![network(&home)])).await.unwrap();
    let made = &done.blocks[0];
    assert!(made.from_suspension && made.expires_at.is_set() && !made.covers_sign_in);
    // Neither the block nor the log says whose address it was.
    let entries = audited(&app, &made.id).await;
    assert_eq!((entries.len(), entries[0].4), (1, None));
    let listed = list(&app, &moderator, false).await.into_iter().find(|b| b.id == made.id).unwrap();
    let text = format!("{}{entries:?}", serde_json::to_string(&listed).unwrap());
    assert!(!text.contains(&banned.id.to_string()) && !text.contains(&banned.handle), "{text}");

    // Again: what is blocked stays as it is, the rest is added.
    let both: BlockSuspendedUserAddressesResponse =
        app.call(&call, Some(&moderator), &request(vec![network(&home), network(&school)])).await.unwrap();
    assert_eq!(both.blocks.iter().map(|b| b.target.clone()).collect::<Vec<_>>(), [network(&school)]);
    let shown = addresses(&app, &moderator, &banned).await.unwrap();
    assert!(shown.addresses.iter().all(|a| a.blocked && a.blocked_until.is_set()));

    // Lifting the suspension lifts no block.
    let unsuspend = UnsuspendUserRequest { user_id: banned.id.to_string(), ..Default::default() };
    let _: UnsuspendUserResponse =
        app.call(&format!("{USERS}/UnsuspendUser"), Some(&moderator), &unsuspend).await.unwrap();
    assert!(list(&app, &moderator, false).await.iter().any(|b| b.id == made.id));
}

#[tokio::test]
async fn a_moderator_at_the_same_address_is_asked_and_staff_are_out_of_reach() {
    let (mut app, _admin) = start().await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let banned = app.user("banned").await;
    let shared = address();
    signed_in_from(&app, banned.id, "SIGN_IN", &shared).await;
    suspend(&app, &moderator, &banned).await;
    app.ip = shared.replace("::1", "::abcd").parse().unwrap();
    assert!(addresses(&app, &moderator, &banned).await.unwrap().addresses[0].risks == [RISKS[0]]);
    let call = format!("{ACCESS_BLOCKS}/BlockSuspendedUserAddresses");
    let mut request = BlockSuspendedUserAddressesRequest {
        user_id: banned.id.to_string(),
        addresses: vec![network(&shared)],
        duration_seconds: 86_400,
        covers_sign_in: true,
        ..Default::default()
    };
    let refused =
        app.call::<_, BlockSuspendedUserAddressesResponse>(&call, Some(&moderator), &request).await.unwrap_err();
    assert_eq!(refused.reason, "BLOCK_RISK_NOT_CONFIRMED");
    request.confirmed = vec![RISKS[0].into()];
    let done: BlockSuspendedUserAddressesResponse = app.call(&call, Some(&moderator), &request).await.unwrap();
    assert!(done.blocks[0].covers_sign_in);

    // A colleague's addresses are an admin's business, one's own nobody's.
    let admin = app.user_with_roles("admin", &["admin"]).await;
    let colleague = app.user_with_roles("mod", &["moderator"]).await;
    suspend(&app, &admin, &colleague).await;
    assert_eq!(addresses(&app, &moderator, &colleague).await.unwrap_err().reason, "TARGET_IS_STAFF");
    assert_eq!(addresses(&app, &moderator, &moderator).await.unwrap_err().reason, "CANNOT_SANCTION_SELF");
    assert!(addresses(&app, &admin, &colleague).await.is_ok());
}
