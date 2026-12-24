//! Changing a birthdate: what the person does alone, what a moderator decides,
//! and what applies meanwhile.
use chrono::{Months, NaiveDate, Utc};
use tokuly_identity::{
    age::{self, AgeBand},
    bots,
    maintenance::{BegunBy, BirthdateGiven, ReachNarrowed},
};
use tokuly_proto::{common::Visibility, identity::*};
use tokuly_testkit::{RpcError, TestApp, TestUser};
use uuid::Uuid;

const ACCOUNT: &str = "tokuly.identity.v1.AccountService";
const CORRECTION: BirthdateChangeRoute = BirthdateChangeRoute::BIRTHDATE_CHANGE_ROUTE_CORRECTION;
const REQUEST: BirthdateChangeRoute = BirthdateChangeRoute::BIRTHDATE_CHANGE_ROUTE_REQUEST;

async fn app() -> TestApp {
    TestApp::start(&["0001", "0100", "0400"], |_core, identity, router| identity.register(router)).await
}

/// The birthdate of someone who turned `years` a month ago.
fn aged(years: u32) -> NaiveDate {
    Utc::now().date_naive().checked_sub_months(Months::new(12 * years + 1)).unwrap()
}

/// An account with `birthdate` on record since it was made.
async fn person(app: &TestApp, birthdate: Option<NaiveDate>) -> TestUser {
    let user = app.user("person").await;
    sqlx::query("UPDATE users SET birthdate = $2 WHERE id = $1")
        .bind(user.id)
        .bind(birthdate)
        .execute(&app.core.db)
        .await
        .unwrap();
    user
}

async fn change(
    app: &TestApp,
    user: &TestUser,
    to: NaiveDate,
    reason: &str,
) -> Result<ChangeBirthdateResponse, RpcError> {
    let request = ChangeBirthdateRequest { birthdate: to.to_string(), reason: reason.into(), ..Default::default() };
    app.call(&format!("{ACCOUNT}/ChangeBirthdate"), Some(user), &request).await
}

async fn preview(app: &TestApp, user: &TestUser, to: NaiveDate) -> Result<PreviewBirthdateChangeResponse, RpcError> {
    let request = PreviewBirthdateChangeRequest { birthdate: to.to_string(), ..Default::default() };
    app.call(&format!("{ACCOUNT}/PreviewBirthdateChange"), Some(user), &request).await
}

async fn state(app: &TestApp, user: &TestUser) -> BirthdateState {
    let response: GetBirthdateResponse =
        app.call(&format!("{ACCOUNT}/GetBirthdate"), Some(user), &GetBirthdateRequest::default()).await.unwrap();
    response.state.into_option().unwrap()
}

async fn me(app: &TestApp, user: &TestUser) -> Me {
    let response: GetMeResponse =
        app.call(&format!("{ACCOUNT}/GetMe"), Some(user), &GetMeRequest::default()).await.unwrap();
    response.me.into_option().unwrap()
}

async fn privacy(app: &TestApp, user: &TestUser) -> PrivacySettings {
    tokuly_identity::settings::privacy_of(&app.core, user.id).await.unwrap()
}

async fn given(app: &TestApp, user: &TestUser) -> Vec<BirthdateGiven> {
    let events = app.events_by("identity.user.birthdate_given", user.id).await;
    events.iter().map(|event| event.data().unwrap()).collect()
}

/// Whose beginnings were told to be looked at again, one entry for each time.
async fn narrowed(app: &TestApp, account: Uuid) -> Vec<ReachNarrowed> {
    let events = app.events_by("identity.user.reach_narrowed", account).await;
    events.iter().map(|event| event.data().unwrap()).collect()
}

/// A moderator corrects it of their own accord.
async fn found(app: &TestApp, user: &TestUser, birthdate: NaiveDate) {
    let mut tx = app.core.db.begin().await.unwrap();
    app.identity.correct_birthdate_on(&mut tx, user.id, birthdate, None, "確認した").await.unwrap();
    tx.commit().await.unwrap();
}

async fn band(app: &TestApp, user: &TestUser) -> AgeBand {
    age::band(&app.core, user.id).await.unwrap()
}

/// A moderator's answer to the change that waits for `user`.
async fn decide(app: &TestApp, user: &TestUser, accept: bool) {
    let request = waiting_request(app, user).await;
    let moderator = app.user_with_roles("mod", &["moderator"]).await;
    let mut tx = app.core.db.begin().await.unwrap();
    let changed = app.identity.decide_birthdate_on(&mut tx, request, moderator.id, accept).await.unwrap();
    tx.commit().await.unwrap();
    app.identity.account_changed(changed.expect("it was waiting")).await;
}

async fn waiting_request(app: &TestApp, user: &TestUser) -> Uuid {
    sqlx::query_scalar("SELECT id FROM birthdate_changes WHERE user_id = $1 AND state = 'waiting'")
        .bind(user.id)
        .fetch_one(&app.core.db)
        .await
        .unwrap()
}

#[tokio::test]
async fn a_person_corrects_their_birthdate_once() {
    let app = app().await;
    let (first, second, third) = (aged(30), aged(31), aged(32));
    let user = person(&app, Some(first)).await;
    assert!(state(&app, &user).await.correction_left);
    let before = privacy(&app, &user).await;

    let seen = preview(&app, &user, second).await.unwrap();
    assert_eq!((seen.route, seen.limits), (CORRECTION.into(), BirthdateLimits::BIRTHDATE_LIMITS_UNSPECIFIED.into()));
    assert_eq!(me(&app, &user).await.birthdate, first.to_string(), "looking changes nothing");
    assert!(given(&app, &user).await.is_empty());

    let done = change(&app, &user, second, "").await.unwrap();
    assert_eq!(done.route, CORRECTION);
    assert_eq!(done.me.birthdate, second.to_string());
    assert!(!done.state.correction_left && done.state.waiting.is_unset());
    assert_eq!(privacy(&app, &user).await, before, "no limit turned, no setting either");
    let told = given(&app, &user).await;
    assert_eq!((told.len(), told[0].minor, told[0].replaces), (1, false, Some(AgeBand::Adult)));
    assert!(app.events_by("identity.birthdate.asked", user.id).await.is_empty(), "nobody has to decide");

    // Once: the next one is a moderator's to decide, however small.
    assert_eq!(preview(&app, &user, third).await.unwrap().route, REQUEST);
    assert_eq!(change(&app, &user, third, "  ").await.unwrap_err().reason, "BIRTHDATE_REASON_REQUIRED");
    assert_eq!(me(&app, &user).await.birthdate, second.to_string());
    assert_eq!(change(&app, &user, third, "打ちまちがい").await.unwrap().route, REQUEST);
}

/// What a person given none before gave is their first answer, and may still be corrected once.
#[tokio::test]
async fn giving_the_first_one_leaves_the_correction() {
    let app = app().await;
    let user = person(&app, None).await;
    assert!(!state(&app, &user).await.correction_left);
    assert_eq!(change(&app, &user, aged(20), "").await.unwrap_err().reason, "BIRTHDATE_NOT_SET");
    let set = |to: NaiveDate| {
        let request = SetBirthdateRequest { birthdate: to.to_string(), ..Default::default() };
        let (app, user) = (&app, &user);
        async move { app.call::<_, SetBirthdateResponse>(&format!("{ACCOUNT}/SetBirthdate"), Some(user), &request).await }
    };
    set(aged(20)).await.unwrap();
    assert_eq!(given(&app, &user).await[0].replaces, None);
    assert_eq!(set(aged(21)).await.unwrap_err().reason, "BIRTHDATE_ALREADY_SET");
    assert!(state(&app, &user).await.correction_left);
    assert_eq!(change(&app, &user, aged(21), "").await.unwrap().route, CORRECTION);
}

/// Across the minimum age, 16 and 18, in either direction, nobody moves themselves, nor closer to one from below.
#[tokio::test]
async fn a_change_across_an_age_line_is_a_moderators_to_decide() {
    use BirthdateLimits::*;
    let app = app().await;
    for (from, to, route, limits) in [
        (15, 14, CORRECTION, BIRTHDATE_LIMITS_UNSPECIFIED),
        (17, 16, CORRECTION, BIRTHDATE_LIMITS_UNSPECIFIED),
        (40, 18, CORRECTION, BIRTHDATE_LIMITS_UNSPECIFIED),
        (18, 40, CORRECTION, BIRTHDATE_LIMITS_UNSPECIFIED),
        (14, 15, REQUEST, BIRTHDATE_LIMITS_UNSPECIFIED),
        (16, 17, REQUEST, BIRTHDATE_LIMITS_UNSPECIFIED),
        (15, 16, REQUEST, BIRTHDATE_LIMITS_UNSPECIFIED),
        (17, 18, REQUEST, BIRTHDATE_LIMITS_UNSPECIFIED),
        (14, 30, REQUEST, BIRTHDATE_LIMITS_UNSPECIFIED),
        (18, 17, REQUEST, BIRTHDATE_LIMITS_UNDER_18),
        (18, 15, REQUEST, BIRTHDATE_LIMITS_UNDER_16),
        (16, 15, REQUEST, BIRTHDATE_LIMITS_UNDER_16),
        (13, 12, REQUEST, BIRTHDATE_LIMITS_TOO_YOUNG),
        (12, 13, REQUEST, BIRTHDATE_LIMITS_UNSPECIFIED),
    ] {
        let user = person(&app, Some(aged(from))).await;
        let seen = preview(&app, &user, aged(to)).await.unwrap();
        assert_eq!((seen.route, seen.limits), (route.into(), limits.into()), "{from} -> {to}");
        let refused = change(&app, &user, aged(to), "").await;
        assert_eq!(refused.is_ok(), route == CORRECTION, "{from} -> {to}");
    }
}

/// The day before a birthday is no way across it: somebody of sixteen who becomes somebody of eighteen tomorrow, or
/// of fourteen who becomes sixteen tomorrow, waits for a moderator with the limits they had, also after a refusal.
#[tokio::test]
async fn nobody_makes_themselves_an_adult_from_tomorrow() {
    let app = app().await;
    for (from, line) in [(16, 18), (14, 16)] {
        let user = person(&app, Some(aged(from))).await;
        let tomorrow = Utc::now().date_naive().succ_opt().unwrap();
        let turns = tomorrow.checked_sub_months(Months::new(12 * line)).unwrap();
        assert_eq!(change(&app, &user, turns, "").await.unwrap_err().reason, "BIRTHDATE_REASON_REQUIRED");
        assert_eq!(change(&app, &user, turns, "まちがえた").await.unwrap().route, REQUEST);
        let applies = async || -> NaiveDate {
            sqlx::query_scalar("SELECT birthdate FROM users WHERE id = $1")
                .bind(user.id)
                .fetch_one(&app.core.db)
                .await
                .unwrap()
        };
        assert_eq!(applies().await, aged(from), "tomorrow's limits are the ones of the date on record");
        decide(&app, &user, false).await;
        assert_eq!(change(&app, &user, turns, "").await.unwrap_err().reason, "BIRTHDATE_REQUEST_TOO_SOON");
        assert_eq!(applies().await, aged(from));
    }
}

/// An adult who says they are fifteen counts as fifteen to adults at once, and as nobody's fellow minor until
/// somebody looked.
#[tokio::test]
async fn while_an_adult_asks_to_be_a_minor_the_minors_limits_apply() {
    let app = app().await;
    let user = person(&app, Some(aged(30))).await;
    let asked = change(&app, &user, aged(15), "ほんとは15歳です").await.unwrap();
    assert_eq!(asked.state.waiting.birthdate, aged(15).to_string());
    assert_eq!(asked.state.waiting.reason, "ほんとは15歳です");

    let now = me(&app, &user).await;
    assert!(now.minor && now.public_posting_limited);
    assert_eq!(now.birthdate, aged(30).to_string(), "what is on record is what is shown");
    assert_eq!(band(&app, &user).await, AgeBand::Unknown);
    assert!(age::age_groups_among(&app.core, &[user.id]).await.unwrap().is_empty(), "in neither group");
    let settings = privacy(&app, &user).await;
    assert!(!settings.nearby_discoverable && !settings.share_posts_on_map);
    assert_eq!(settings.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS);
    let told = given(&app, &user).await;
    assert_eq!((told.len(), told[0].minor, told[0].replaces), (1, true, Some(AgeBand::Adult)));
    let ends = narrowed(&app, user.id).await;
    assert_eq!(ends.iter().map(|ends| ends.begun_by).collect::<Vec<_>>(), [BegunBy::Others]);

    // One at a time.
    assert_eq!(change(&app, &user, aged(14), "x").await.unwrap_err().reason, "BIRTHDATE_REQUEST_WAITING");

    // Refused: an adult again, whose settings are theirs to open.
    decide(&app, &user, false).await;
    assert_eq!(band(&app, &user).await, AgeBand::Adult);
    assert_eq!(privacy(&app, &user).await, settings);
    assert_eq!(narrowed(&app, user.id).await.len(), 1, "they had been an adult all along");
    let after = state(&app, &user).await;
    assert!(after.waiting.is_unset() && after.next_request_at.is_set());
    assert_eq!(after.birthdate, aged(30).to_string());
    assert_eq!(change(&app, &user, aged(15), "もう一度").await.unwrap_err().reason, "BIRTHDATE_REQUEST_TOO_SOON");
    sqlx::query("UPDATE birthdate_changes SET decided_at = now() - interval '31 days' WHERE user_id = $1")
        .bind(user.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    change(&app, &user, aged(15), "もう一度").await.unwrap();
    decide(&app, &user, true).await;
    assert_eq!(band(&app, &user).await, AgeBand::Child13To15);
    assert_eq!(me(&app, &user).await.birthdate, aged(15).to_string());
}

/// A minor who asks to be an adult stays one until a moderator says so, and no setting opens with it.
#[tokio::test]
async fn becoming_an_adult_opens_nothing_by_itself() {
    let app = app().await;
    let user = person(&app, Some(aged(17))).await;
    let mut tx = app.core.db.begin().await.unwrap();
    // (With the defaults of a minor, as after signing up.)
    let minors = serde_json::json!({ "defaultNoteVisibility": "VISIBILITY_FOLLOWERS", "nearbyDiscoverable": false });
    sqlx::query("UPDATE users SET privacy = privacy || $2 WHERE id = $1")
        .bind(user.id)
        .bind(minors)
        .execute(&mut *tx)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    let before = privacy(&app, &user).await;

    change(&app, &user, aged(19), "登録のときにまちがえた").await.unwrap();
    assert!(me(&app, &user).await.minor);
    assert_eq!(band(&app, &user).await, AgeBand::TeenOrAdult);
    assert!(age::age_groups_among(&app.core, &[user.id]).await.unwrap().is_empty(), "nobody's fellow minor");

    decide(&app, &user, true).await;
    let now = me(&app, &user).await;
    assert!(!now.minor);
    assert_eq!(now.birthdate, aged(19).to_string());
    assert_eq!(band(&app, &user).await, AgeBand::Adult);
    assert_eq!(privacy(&app, &user).await, before);
    let told = given(&app, &user).await;
    assert_eq!(told.iter().map(|given| given.minor).collect::<Vec<_>>(), [true, false]);
    assert!(told.iter().all(|given| given.replaces == Some(AgeBand::Teen16To17)));
    let ends = narrowed(&app, user.id).await;
    assert_eq!(ends.iter().map(|ends| ends.begun_by).collect::<Vec<_>>(), [BegunBy::Account], "with the decision");
}

/// Somebody who mistyped the year is held as too young; the way out is a moderator.
#[tokio::test]
async fn a_too_young_account_can_ask_and_nothing_else() {
    let app = app().await;
    let user = person(&app, Some(aged(8))).await;
    let user = app.sign_in(user.id).await;
    let settings = async || {
        app.call::<_, GetSettingsResponse>(
            &format!("{ACCOUNT}/GetSettings"),
            Some(&user),
            &GetSettingsRequest::default(),
        )
        .await
        .map(drop)
        .map_err(|refused| refused.reason)
    };
    assert_eq!(settings().await.unwrap_err(), "ACCOUNT_TOO_YOUNG");
    change(&app, &user, aged(28), "年をまちがえた").await.unwrap();
    assert!(me(&app, &user).await.too_young, "still, while it waits");
    assert_eq!(settings().await.unwrap_err(), "ACCOUNT_TOO_YOUNG");
    let start = Utc::now();
    decide(&app, &user, true).await;
    settings().await.unwrap();
    let answers = app.identity.answers_by(user.id).await.unwrap();
    assert!(answers.in_force() && !answers.counts(Some(start)), "what was answered while too young stays void");
}

/// A birthday others see says nothing of a change that waits.
#[tokio::test]
async fn nobody_sees_that_a_change_waits() {
    let app = app().await;
    let (user, viewer) = (person(&app, Some(aged(30))).await, app.user("viewer").await);
    sqlx::query("UPDATE users SET privacy = privacy || '{\"birthdayVisibleTo\": \"AUDIENCE_EVERYONE\"}' WHERE id = $1")
        .bind(user.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    let seen = async || app.identity.visible_birthdays(Some(viewer.id), &[user.id]).await.unwrap().remove(&user.id);
    let before = seen().await;
    assert!(before.is_some());
    change(&app, &user, aged(15) - chrono::Duration::days(40), "まちがえた").await.unwrap();
    assert_eq!(seen().await, before);
    decide(&app, &user, false).await;
    assert_eq!(seen().await, before);
}

#[tokio::test]
async fn a_moderators_correction_is_not_mixed_with_a_request() {
    let app = app().await;
    let user = person(&app, Some(aged(30))).await;
    let correct = async |to: NaiveDate| {
        let mut tx = app.core.db.begin().await.unwrap();
        let stored = app.identity.correct_birthdate_on(&mut tx, user.id, to, None, "学生証").await;
        tx.commit().await.unwrap();
        stored.map(|stored| stored.replaced).map_err(|refused| refused.reason)
    };
    assert_eq!(correct(aged(30)).await, Ok(false));
    assert!(state(&app, &user).await.correction_left, "nothing was corrected");
    assert_eq!(correct(aged(31)).await, Ok(true));
    assert!(!state(&app, &user).await.correction_left, "what a moderator found is not for the person to change");
    change(&app, &user, aged(32), "ちがう").await.unwrap();
    assert_eq!(correct(aged(33)).await, Err("BIRTHDATE_REQUEST_WAITING".into()));
}

#[tokio::test]
async fn two_changes_at_once_are_one() {
    let app = app().await;
    let user = person(&app, Some(aged(30))).await;
    let (a, b) = tokio::join!(change(&app, &user, aged(31), "x"), change(&app, &user, aged(32), "x"));
    let routes: Vec<_> = [a, b].into_iter().map(|done| done.unwrap().route.as_known().unwrap()).collect();
    assert!(routes.contains(&CORRECTION) && routes.contains(&REQUEST), "{routes:?}");

    // Two moderators decide it differently: one of them does.
    let request = waiting_request(&app, &user).await;
    let decide = async |accept: bool| {
        let mut tx = app.core.db.begin().await.unwrap();
        let changed = app.identity.decide_birthdate_on(&mut tx, request, user.id, accept).await.unwrap();
        tx.commit().await.unwrap();
        changed.is_some()
    };
    let (yes, no) = tokio::join!(decide(true), decide(false));
    assert!(yes != no);
    assert!(state(&app, &user).await.waiting.is_unset());
}

#[tokio::test]
async fn dates_and_reasons_are_checked() {
    let app = app().await;
    let user = person(&app, Some(aged(30))).await;
    assert_eq!(change(&app, &user, aged(30), "").await.unwrap_err().reason, "BIRTHDATE_UNCHANGED");
    let future = Utc::now().date_naive() + chrono::Duration::days(400);
    assert_eq!(change(&app, &user, future, "").await.unwrap_err().reason, "BIRTHDATE_INVALID");
    let long = "あ".repeat(501);
    assert_eq!(change(&app, &user, aged(15), &long).await.unwrap_err().reason, "BIRTHDATE_REASON_TOO_LONG");
    for method in ["GetBirthdate", "PreviewBirthdateChange", "ChangeBirthdate"] {
        let refused = app
            .call::<_, serde_json::Value>(&format!("{ACCOUNT}/{method}"), None, &serde_json::json!({}))
            .await
            .unwrap_err();
        assert_eq!(refused.reason, "SIGN_IN_REQUIRED", "{method}");
    }
}

/// Who changed what is in the person's own data, without the moderator's name and note, and goes with the account.
#[tokio::test]
async fn the_record_is_in_the_persons_own_data_and_erased_with_the_account() {
    let app = TestApp::start(&["0001", "0100", "0400"], |core, identity, router| {
        identity.spawn_workers();
        core.jobs.start_kind(tokuly_core::jobs::JobKind::worker("identity.export"), &core.shutdown);
        identity.register(router)
    })
    .await;
    let user = person(&app, Some(aged(30))).await;
    change(&app, &user, aged(31), "").await.unwrap();
    change(&app, &user, aged(15), "ほんとは15歳").await.unwrap();
    decide(&app, &user, false).await;
    let mut tx = app.core.db.begin().await.unwrap();
    app.identity.correct_birthdate_on(&mut tx, user.id, aged(29), None, "ないしょのメモ").await.unwrap();
    tx.commit().await.unwrap();

    let record = app.identity.birthdate_record(user.id).await.unwrap();
    let entries: Vec<_> = record.iter().map(|entry| (entry.origin.as_str(), entry.state.as_str())).collect();
    assert_eq!(entries, [("moderator", "done"), ("request", "refused"), ("correction", "done")]);
    assert_eq!((record[2].previous, record[2].birthdate), (Some(aged(30)), aged(31)));
    assert!(record[1].decided_by.is_some() && record[1].reason == "ほんとは15歳");

    let list = async || {
        let response: ListDataExportsResponse = app
            .call(&format!("{ACCOUNT}/ListDataExports"), Some(&user), &ListDataExportsRequest::default())
            .await
            .unwrap();
        response.exports.into_iter().next()
    };
    let _: RequestDataExportResponse = app
        .call(&format!("{ACCOUNT}/RequestDataExport"), Some(&user), &RequestDataExportRequest::default())
        .await
        .unwrap();
    let mut url = String::new();
    for _ in 0..200 {
        url = list().await.map(|export| export.download_url).unwrap_or_default();
        if !url.is_empty() {
            break;
        }
        tokio::time::sleep(std::time::Duration::from_millis(100)).await;
    }
    let archive: serde_json::Value = reqwest::get(&url).await.unwrap().json().await.unwrap();
    let changes = archive["data"]["birthdate_changes"].as_array().unwrap();
    assert_eq!(changes.len(), 3);
    assert_eq!(changes[2]["from"], aged(30).to_string());
    assert_eq!(changes[0]["changed_by"], "moderator");
    assert!(!archive.to_string().contains("ないしょのメモ"));

    sqlx::query("UPDATE birthdate_changes SET decided_at = now() - interval '31 days' WHERE user_id = $1")
        .bind(user.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    change(&app, &user, aged(28), "x").await.unwrap();
    sqlx::query("UPDATE users SET deletion_scheduled_at = now() - interval '1 minute' WHERE id = $1")
        .bind(user.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    app.identity.purge_deleted_accounts().await.unwrap();
    assert!(app.identity.birthdate_record(user.id).await.unwrap().is_empty());
    let left: bool = sqlx::query_scalar(
        "SELECT birthdate IS NULL AND birthdate_oldest IS NULL AND birthdate_shown IS NULL FROM users WHERE id = $1",
    )
    .bind(user.id)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert!(left);
}

/// What an account began while it counted as a minor's is looked at again when a moderator finds it was an adult's
/// then: not for a birthday, not for what the person corrects alone, and not where both dates say the same.
#[tokio::test]
async fn only_a_moderators_finding_looks_at_what_was_begun() {
    let app = app().await;
    let begun_by =
        async |user: &TestUser| narrowed(&app, user.id).await.into_iter().map(|ends| ends.begun_by).collect::<Vec<_>>();
    // (on record, found, the account's age in years, what ends)
    for (from, to, account, expected) in [
        (17, 18, 1, vec![BegunBy::Account]),
        (15, 40, 0, vec![BegunBy::Account]),
        // Eighteen by the wrong date since, and seventeen by it when the account was made.
        (18, 40, 2, vec![BegunBy::Account]),
        (20, 40, 1, vec![]),
        (14, 17, 1, vec![]),
        (17, 14, 1, vec![]),
        (40, 20, 1, vec![]),
        (18, 17, 1, vec![BegunBy::Others]),
    ] {
        let user = person(&app, Some(aged(from))).await;
        sqlx::query("UPDATE users SET created_at = now() - make_interval(years => $2) WHERE id = $1")
            .bind(user.id)
            .bind(account)
            .execute(&app.core.db)
            .await
            .unwrap();
        found(&app, &user, aged(to)).await;
        assert_eq!(begun_by(&user).await, expected, "{from} -> {to}");
        found(&app, &user, aged(to)).await;
        assert_eq!(begun_by(&user).await, expected, "the same date again");
    }

    // Eighteen since a month, and the day was a typing mistake: classmates stay.
    let user = person(&app, Some(aged(18))).await;
    sqlx::query("UPDATE users SET created_at = now() - interval '2 years' WHERE id = $1")
        .bind(user.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    assert_eq!(change(&app, &user, aged(18) - chrono::Days::new(5), "").await.unwrap().route, CORRECTION);
    assert!(begun_by(&user).await.is_empty());
}

/// A bot goes by its owner's age: it is named with them, and looked at when somebody of another age takes it over.
#[tokio::test]
async fn bots_follow_the_age_of_their_owner() {
    let app = app().await;
    let (minor, adult) = (person(&app, Some(aged(15))).await, person(&app, Some(aged(30))).await);
    let mut tx = app.core.db.begin().await.unwrap();
    let handle = format!("bot_{}", &minor.id.simple().to_string()[20..]);
    let bot = bots::create_bot_account(&mut tx, minor.id, &handle, "Bot", "").await.unwrap();
    bots::set_bot_owner(&mut tx, bot, adult.id).await.unwrap();
    bots::set_bot_owner(&mut tx, bot, adult.id).await.unwrap();
    bots::set_bot_owner(&mut tx, bot, minor.id).await.unwrap();
    tx.commit().await.unwrap();
    let told = narrowed(&app, bot).await;
    assert_eq!(told.iter().map(|ends| ends.begun_by).collect::<Vec<_>>(), [BegunBy::Account, BegunBy::Others]);
    assert!(told.iter().all(|ends| ends.account_ids == [bot]));

    found(&app, &minor, aged(30)).await;
    assert_eq!(narrowed(&app, minor.id).await[0].account_ids, [bot, minor.id]);
}
