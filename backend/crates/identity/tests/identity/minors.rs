//! Accounts under 18: the defaults they start with, the limits while they are
//! minors, and accounts that give their birthdate after sign-up.
use chrono::{Months, NaiveDate, Utc};
use tokuly_identity::{
    age::{date_in, start_of_day},
    maintenance::BirthdateGiven,
};
use tokuly_proto::{common::Visibility, identity::*};
use tokuly_testkit::{RpcError, TestApp, TestUser};

const MIGRATIONS: &[&str] = &["0001", "0100", "0400"];

async fn app() -> TestApp {
    TestApp::start(MIGRATIONS, |_core, identity, router| identity.register(router)).await
}

fn unique(prefix: &str) -> String {
    format!("{prefix}{}", tokuly_core::ids::random_base62(8).to_ascii_lowercase())
}

/// The birthdate of someone who turns `years` today.
fn born(years: u32) -> NaiveDate {
    Utc::now().date_naive().checked_sub_months(Months::new(12 * years)).unwrap()
}

async fn sign_up(app: &TestApp, birthdate: NaiveDate) -> TestUser {
    let tag = unique("age");
    let request = SignUpRequest {
        email: format!("{tag}@example.com"),
        password: "correct horse battery".into(),
        handle: tag,
        display_name: "テスト".into(),
        birthdate: birthdate.to_string(),
        accept_terms: true,
        ..Default::default()
    };
    let auth: AuthResponse = app.call("tokuly.identity.v1.AuthService/SignUp", None, &request).await.unwrap();
    let id = auth.me.as_option().unwrap().user.as_option().unwrap().id.parse().unwrap();
    app.sign_in(id).await
}

/// A user made before sign-up asked for a birthdate.
async fn without_birthdate(app: &TestApp) -> TestUser {
    let user = app.user("old").await;
    sqlx::query("UPDATE users SET birthdate = NULL WHERE id = $1").bind(user.id).execute(&app.core.db).await.unwrap();
    user
}

async fn privacy(app: &TestApp, user: &TestUser) -> PrivacySettings {
    let response: GetSettingsResponse = app
        .call("tokuly.identity.v1.AccountService/GetSettings", Some(user), &GetSettingsRequest::default())
        .await
        .unwrap();
    response.settings.into_option().unwrap().privacy.into_option().unwrap()
}

async fn me(app: &TestApp, user: &TestUser) -> Me {
    let response: GetMeResponse =
        app.call("tokuly.identity.v1.AccountService/GetMe", Some(user), &GetMeRequest::default()).await.unwrap();
    response.me.into_option().unwrap()
}

async fn update_privacy(app: &TestApp, user: &TestUser, change: PrivacyChange) -> Result<PrivacySettings, RpcError> {
    let request = UpdateSettingsRequest { privacy_change: change.into(), ..Default::default() };
    let response: UpdateSettingsResponse =
        app.call("tokuly.identity.v1.AccountService/UpdateSettings", Some(user), &request).await?;
    Ok(response.settings.into_option().unwrap().privacy.into_option().unwrap())
}

async fn set_birthdate(app: &TestApp, user: &TestUser, birthdate: &str) -> Result<SetBirthdateResponse, RpcError> {
    let request = SetBirthdateRequest { birthdate: birthdate.into(), ..Default::default() };
    app.call("tokuly.identity.v1.AccountService/SetBirthdate", Some(user), &request).await
}

const FOF: Audience = Audience::AUDIENCE_FRIENDS_OF_FRIENDS;

#[tokio::test]
async fn an_account_signed_up_under_18_starts_with_the_defaults_for_minors() {
    let app = app().await;
    for years in [13, 15, 17] {
        let teen = sign_up(&app, born(years)).await;
        let p = privacy(&app, &teen).await;
        // Who reaches them is the reach policy's (social): other minors, and
        // adults as friends of friends.
        assert_eq!(p.discoverable_to, Audience::AUDIENCE_EVERYONE, "{years}");
        assert_eq!(p.friend_requests_from, Audience::AUDIENCE_EVERYONE, "{years}");
        assert_eq!(p.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS, "{years}");
        assert!(!p.nearby_discoverable, "{years}: off until they turn it on");
        assert!(p.share_battery && p.record_history, "{years}: the other defaults stay");
        assert!(me(&app, &teen).await.minor);
        let created = app.events_by("identity.user.created", teen.id).await;
        assert_eq!(created[0].data["minor"], true);
        let band = if years < 16 { "child13_to15" } else { "teen16_to17" };
        assert_eq!(created[0].data["band"], band, "{years}");
    }
    for years in [18, 30] {
        let adult = sign_up(&app, born(years)).await;
        let p = privacy(&app, &adult).await;
        assert_eq!(p.discoverable_to, Audience::AUDIENCE_EVERYONE, "{years}");
        assert_eq!(p.friend_requests_from, Audience::AUDIENCE_EVERYONE, "{years}");
        assert_eq!(p.default_note_visibility, Visibility::VISIBILITY_PUBLIC, "{years}");
        assert!(p.nearby_discoverable, "{years}");
        assert!(!me(&app, &adult).await.minor);
        assert_eq!(app.events_by("identity.user.created", adult.id).await[0].data["minor"], false);
    }
}

#[tokio::test]
async fn the_defaults_stay_when_a_minor_comes_of_age() {
    let app = app().await;
    let teen = sign_up(&app, born(17)).await;
    sqlx::query("UPDATE users SET birthdate = $2 WHERE id = $1")
        .bind(teen.id)
        .bind(born(19))
        .execute(&app.core.db)
        .await
        .unwrap();
    let p = privacy(&app, &teen).await;
    assert!(!me(&app, &teen).await.minor);
    assert_eq!(p.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS);
    assert!(!p.nearby_discoverable);
}

#[tokio::test]
async fn a_minor_may_choose_any_audience_and_keeps_what_was_stored() {
    let app = app().await;
    let teen = sign_up(&app, born(15)).await;
    let narrower = PrivacyChange {
        discoverable_to: Some(Audience::AUDIENCE_NOBODY.into()),
        friend_requests_from: Some(FOF.into()),
        nearby_discoverable: Some(true),
        ..Default::default()
    };
    let saved = update_privacy(&app, &teen, narrower).await.unwrap();
    assert_eq!((saved.discoverable_to, saved.friend_requests_from), (Audience::AUDIENCE_NOBODY.into(), FOF.into()));
    assert!(saved.nearby_discoverable);
    let wider = PrivacyChange { discoverable_to: Some(Audience::AUDIENCE_EVERYONE.into()), ..Default::default() };
    let saved = update_privacy(&app, &teen, wider).await.unwrap();
    assert_eq!(
        saved.discoverable_to,
        Audience::AUDIENCE_EVERYONE,
        "adults still reach them as friends of friends only"
    );
    // Stored as chosen, for every domain: the reach policy applies the age.
    let read = tokuly_identity::settings::privacy_of(&app.core, teen.id).await.unwrap();
    assert_eq!((read.discoverable_to, read.friend_requests_from), (Audience::AUDIENCE_EVERYONE.into(), FOF.into()));
}

/// Stores settings as they were saved before `discoverable_to` (with the
/// switch `discoverable` on), changed by `edit`.
async fn store_privacy_from_before(app: &TestApp, user: &TestUser, edit: impl FnOnce(&mut PrivacySettings)) {
    let mut p = tokuly_identity::settings::default_privacy();
    edit(&mut p);
    let mut json = serde_json::to_value(&p).unwrap();
    let fields = json.as_object_mut().unwrap();
    fields.remove("discoverableTo");
    fields.insert("discoverable".into(), true.into());
    sqlx::query("UPDATE users SET privacy = $2 WHERE id = $1")
        .bind(user.id)
        .bind(json)
        .execute(&app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn the_note_default_takes_followers() {
    let app = app().await;
    let adult = app.user("adult").await;
    let saved = update_privacy(
        &app,
        &adult,
        PrivacyChange { default_note_visibility: Some(Visibility::VISIBILITY_FOLLOWERS.into()), ..Default::default() },
    )
    .await
    .unwrap();
    assert_eq!(saved.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS);
}

#[tokio::test]
async fn an_account_without_a_birthdate_counts_as_a_minor_until_it_gives_one() {
    let app = app().await;
    let old = without_birthdate(&app).await;
    let before = me(&app, &old).await;
    assert!(before.birthdate.is_empty() && before.minor, "the client asks, and the limits apply meanwhile");
    // The settings show what is stored; the reach policy protects the
    // account like the youngest band meanwhile.
    let p = privacy(&app, &old).await;
    assert_eq!(p.discoverable_to, Audience::AUDIENCE_EVERYONE);
    assert_eq!(
        p.default_note_visibility,
        Visibility::VISIBILITY_PUBLIC,
        "defaults are decided when the birthdate is given"
    );
    assert!(tokuly_identity::age::is_minor(&app.core, old.id).await.unwrap());
}

#[tokio::test]
async fn a_minor_giving_the_birthdate_gets_the_defaults_for_minors_then() {
    let app = app().await;
    let old = without_birthdate(&app).await;
    // Settings chosen while the account had the defaults for adults.
    let chosen = PrivacyChange {
        share_battery: Some(false),
        discoverable_to: Some(FOF.into()),
        birthday_visible_to: Some(Audience::AUDIENCE_EVERYONE.into()),
        birthday_show_year: Some(true),
        ..Default::default()
    };
    update_privacy(&app, &old, chosen).await.unwrap();

    let birthdate = born(14);
    let response = set_birthdate(&app, &old, &birthdate.to_string()).await.unwrap();
    let me = response.me.as_option().unwrap();
    assert_eq!(me.birthdate, birthdate.to_string());
    assert!(me.minor);
    let p = response.settings.as_option().unwrap().privacy.as_option().unwrap().clone();
    assert_eq!(p.discoverable_to, FOF, "what they chose stays");
    assert_eq!(p.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS);
    assert!(!p.nearby_discoverable);
    assert!(!p.birthday_show_year, "the year of a minor is not shown to everyone");
    assert!(!p.share_battery, "their own choices stay");
    assert_eq!(privacy(&app, &old).await, p, "stored");

    let given = app.events_by("identity.user.birthdate_given", old.id).await;
    assert_eq!(given.len(), 1);
    let given: BirthdateGiven = given[0].data().unwrap();
    assert!(given.minor && given.user_id == old.id);
    assert_eq!(given.band, Some(tokuly_identity::age::AgeBand::Child13To15));
    assert_eq!(
        app.events_by("identity.user.privacy_changed", old.id).await.len(),
        2,
        "the change above, then the defaults"
    );

    let again = set_birthdate(&app, &old, "2000-01-01").await.unwrap_err();
    assert_eq!((again.code.as_str(), again.reason.as_str()), ("failed_precondition", "BIRTHDATE_ALREADY_SET"));
    assert_eq!(me_birthdate(&app, &old).await, birthdate.to_string(), "a first answer is given once");
}

/// The defaults for minors only narrow: what the account already keeps
/// tighter than them stays.
#[tokio::test]
async fn a_minor_giving_the_birthdate_keeps_what_was_narrower_than_the_defaults() {
    let app = app().await;
    let old = without_birthdate(&app).await;
    let chosen = PrivacyChange {
        discoverable_to: Some(Audience::AUDIENCE_NOBODY.into()),
        friend_requests_from: Some(Audience::AUDIENCE_NOBODY.into()),
        default_note_visibility: Some(Visibility::VISIBILITY_FRIENDS.into()),
        ..Default::default()
    };
    update_privacy(&app, &old, chosen).await.unwrap();

    let response = set_birthdate(&app, &old, &born(14).to_string()).await.unwrap();
    let p = response.settings.as_option().unwrap().privacy.as_option().unwrap().clone();
    assert_eq!(p.discoverable_to, Audience::AUDIENCE_NOBODY, "found by nobody stays");
    assert_eq!(p.friend_requests_from, Audience::AUDIENCE_NOBODY, "requests from nobody stay");
    assert_eq!(p.default_note_visibility, Visibility::VISIBILITY_FRIENDS, "notes for friends stay");
    assert!(!p.nearby_discoverable);
}

async fn me_birthdate(app: &TestApp, user: &TestUser) -> String {
    me(app, user).await.birthdate
}

#[tokio::test]
async fn an_adult_giving_the_birthdate_keeps_the_settings() {
    let app = app().await;
    let old = without_birthdate(&app).await;
    store_privacy_from_before(&app, &old, |p| p.share_battery = false).await;

    let response = set_birthdate(&app, &old, &born(25).to_string()).await.unwrap();
    assert!(!response.me.as_option().unwrap().minor);
    let p = response.settings.as_option().unwrap().privacy.as_option().unwrap().clone();
    assert_eq!(
        (p.discoverable_to, p.friend_requests_from),
        (Audience::AUDIENCE_EVERYONE.into(), Audience::AUDIENCE_EVERYONE.into()),
        "as stored"
    );
    assert!(!p.share_battery);
    let given: BirthdateGiven = app.events_by("identity.user.birthdate_given", old.id).await[0].data().unwrap();
    assert!(!given.minor);
    assert_eq!(
        app.events_by("identity.user.privacy_changed", old.id).await.len(),
        1,
        "what applies changed (the limits are lifted): search and the others read the settings again"
    );
}

#[tokio::test]
async fn set_birthdate_validates_the_answer() {
    let app = app().await;
    let old = without_birthdate(&app).await;
    for (birthdate, reason) in [("soon", "BIRTHDATE_INVALID"), ("2999-01-01", "BIRTHDATE_INVALID")] {
        assert_eq!(set_birthdate(&app, &old, birthdate).await.unwrap_err().reason, reason, "{birthdate}");
    }
    assert!(me_birthdate(&app, &old).await.is_empty());
    assert!(app.events_by("identity.user.birthdate_given", old.id).await.is_empty());
    // A signed-up account has one already.
    let adult = app.user("adult").await;
    assert_eq!(set_birthdate(&app, &adult, "2001-01-01").await.unwrap_err().reason, "BIRTHDATE_ALREADY_SET");
    let anonymous = app
        .call::<_, SetBirthdateResponse>(
            "tokuly.identity.v1.AccountService/SetBirthdate",
            None,
            &SetBirthdateRequest::default(),
        )
        .await
        .unwrap_err();
    assert_eq!(anonymous.code, "unauthenticated");
}

/// An answer under the minimum age is kept: the account is too young. It
/// signs in to read why and to delete itself, and does nothing else until
/// that birthday.
#[tokio::test]
async fn an_answer_under_the_minimum_age_makes_the_account_too_young() {
    let app = app().await;
    let child = without_birthdate(&app).await;
    let (elsewhere, bystander) = (app.sign_in(child.id).await, sign_up(&app, born(30)).await);
    let response = set_birthdate(&app, &child, &born(12).to_string()).await.unwrap();
    let answered = response.me.as_option().unwrap();
    assert!(answered.too_young && answered.minor);
    assert_eq!(answered.birthdate, born(12).to_string());
    let given: BirthdateGiven = app.events_by("identity.user.birthdate_given", child.id).await[0].data().unwrap();
    assert!(given.minor, "the defaults for minors, as for any minor");

    // The token the answer was given with is no way around it, nor is
    // another device's: they reach what a too-young account may, at once.
    for held in [&child, &elsewhere] {
        assert!(me(&app, held).await.too_young);
        let refused = app
            .call::<_, GetSettingsResponse>(
                "tokuly.identity.v1.AccountService/GetSettings",
                Some(held),
                &GetSettingsRequest::default(),
            )
            .await
            .unwrap_err();
        assert_eq!(refused.reason, "ACCOUNT_TOO_YOUNG");
    }
    assert!(privacy(&app, &bystander).await.nearby_discoverable, "nobody else is held");

    // So is a session signed in later.
    let child = app.sign_in(child.id).await;
    assert!(me(&app, &child).await.too_young);
    let refused = app
        .call::<_, GetSettingsResponse>(
            "tokuly.identity.v1.AccountService/GetSettings",
            Some(&child),
            &GetSettingsRequest::default(),
        )
        .await
        .unwrap_err();
    assert_eq!((refused.code.as_str(), refused.reason.as_str()), ("permission_denied", "ACCOUNT_TOO_YOUNG"));
    let again = set_birthdate(&app, &child, "2000-01-01").await.unwrap_err();
    assert_eq!(again.reason, "ACCOUNT_TOO_YOUNG", "no second answer");
    let deletion: RequestAccountDeletionResponse = app
        .call(
            "tokuly.identity.v1.AccountService/RequestAccountDeletion",
            Some(&child),
            &RequestAccountDeletionRequest { current_password: "correct horse battery".into(), ..Default::default() },
        )
        .await
        .unwrap();
    assert!(deletion.deletion_scheduled_at.as_option().is_some());
}

/// On the 13th birthday the account is let in.
#[tokio::test]
async fn a_too_young_account_is_let_in_on_its_birthday() {
    let app = app().await;
    let child = sign_up(&app, born(15)).await;
    let set_born = |years: u32| {
        sqlx::query("UPDATE users SET birthdate = $2 WHERE id = $1")
            .bind(child.id)
            .bind(born(years))
            .execute(&app.core.db)
    };
    set_born(12).await.unwrap();
    let young = app.sign_in(child.id).await;
    let held = me(&app, &young).await;
    assert!(held.too_young);
    let until = held.too_young_until.as_option().expect("the client is told when to look again");
    let birthday = born(12).checked_add_months(Months::new(12 * 13)).unwrap();
    let tokyo_midnight = birthday.and_hms_opt(0, 0, 0).unwrap().and_utc() - chrono::Duration::hours(9);
    assert_eq!(until.seconds, tokyo_midnight.timestamp(), "the 13th birthday, where the account is");

    set_born(13).await.unwrap();
    assert!(!me(&app, &young).await.too_young, "by the date, whatever the token");
    // (The row was changed under the server's hands here: nobody told it.)
    app.core.tokens.forget_accounts(&[child.id]).await;
    let teen = app.sign_in(child.id).await;
    let let_in = me(&app, &teen).await;
    assert!(!let_in.too_young && let_in.too_young_until.as_option().is_none());
    assert_eq!(privacy(&app, &teen).await.default_note_visibility, Visibility::VISIBILITY_FOLLOWERS);
}

/// Staff correct a birthdate in both directions, and the account's own time
/// zone moves its birthday (#2062): both hold from the next request on, for
/// a token issued before, on another server.
#[tokio::test]
async fn a_corrected_birthdate_holds_the_account_and_lets_it_go_again() {
    let (app, elsewhere) = (app().await, app().await);
    let user = sign_up(&app, born(15)).await;
    let correct = async |birthdate: NaiveDate| {
        let mut tx = app.core.db.begin().await.unwrap();
        let stored = app.identity.correct_birthdate_on(&mut tx, user.id, birthdate, None, "").await.unwrap();
        tx.commit().await.unwrap();
        app.identity.account_changed(stored.changed).await;
    };
    let settings = async || {
        elsewhere
            .call::<_, GetSettingsResponse>(
                "tokuly.identity.v1.AccountService/GetSettings",
                Some(&user),
                &GetSettingsRequest::default(),
            )
            .await
            .map(|_| ())
            .map_err(|refused| refused.reason)
    };
    settings().await.unwrap();
    correct(born(10)).await;
    assert_eq!(settings().await.unwrap_err(), "ACCOUNT_TOO_YOUNG");
    assert!(me(&elsewhere, &user).await.too_young);
    correct(born(20)).await;
    settings().await.unwrap();
    assert!(!me(&elsewhere, &user).await.too_young);
}

/// What was answered while too young is void for good, from the correction's own transaction on.
#[tokio::test]
async fn an_answer_given_while_too_young_stays_void_after_a_correction() {
    let app = app().await;
    let user = sign_up(&app, born(15)).await;
    let answers = async || app.identity.answers_of(&[user.id]).await.unwrap()[&user.id];
    let correct = async |birthdate: NaiveDate, commit: bool| {
        let mut tx = app.core.db.begin().await.unwrap();
        let stored = app.identity.correct_birthdate_on(&mut tx, user.id, birthdate, None, "").await.unwrap();
        if commit {
            tx.commit().await.unwrap();
            app.identity.account_changed(stored.changed).await;
        }
    };
    let first = Utc::now();
    assert!(answers().await.in_force() && answers().await.counts(Some(first)) && answers().await.counts(None));
    correct(born(20), true).await;
    assert!(answers().await.counts(Some(first)) && answers().await.counts(None), "never too young");

    correct(born(10), true).await;
    assert!(!answers().await.in_force() && !answers().await.may_act() && !answers().await.counts(Some(Utc::now())));
    correct(born(20), false).await;
    assert!(!answers().await.in_force(), "nothing of a correction that did not commit");
    correct(born(20), true).await;
    let after = answers().await;
    assert!(after.in_force() && !after.counts(Some(first)) && !after.counts(None));
    let second = Utc::now();
    assert!(after.counts(Some(second)));
    correct(born(40), true).await;
    assert!(answers().await.counts(Some(second)) && !answers().await.counts(Some(first)));
}

/// The birthday begins at midnight where the account is, not in UTC.
#[tokio::test]
async fn the_birthday_is_the_one_in_the_account_s_time_zone() {
    let app = app().await;
    let child = sign_up(&app, born(15)).await;
    let now = Utc::now();
    let utc_today = now.date_naive();
    // Somewhere it is already tomorrow or still yesterday, whatever the hour.
    let (zone, there) = ["Pacific/Kiritimati", "Pacific/Pago_Pago"]
        .into_iter()
        .map(|zone| (zone, date_in(zone, now)))
        .find(|&(zone, there)| there != utc_today && date_in(zone, now + chrono::Duration::minutes(10)) == there)
        .unwrap();
    // The 13th birthday is today in the later of the two: there it has begun,
    // in the other it has not.
    let birthday = there.max(utc_today);
    let birthdate = birthday.checked_sub_months(Months::new(12 * 13)).unwrap();
    let place = |time_zone: &'static str| {
        sqlx::query("UPDATE users SET birthdate = $2, time_zone = $3 WHERE id = $1")
            .bind(child.id)
            .bind(birthdate)
            .bind(time_zone)
            .execute(&app.core.db)
    };
    for time_zone in [zone, "UTC"] {
        place(time_zone).await.unwrap();
        let today = date_in(time_zone, now);
        let held = me(&app, &child).await;
        assert_eq!(held.too_young, today < birthday, "{time_zone}");
        if held.too_young {
            let until = held.too_young_until.as_option().unwrap();
            assert_eq!(until.seconds, start_of_day(birthday, time_zone).timestamp(), "{time_zone}");
        }
    }
}

/// The answer is the same at sign-up: there is no account yet to keep.
#[tokio::test]
async fn sign_up_under_the_minimum_age_stores_nothing() {
    let app = app().await;
    let tag = unique("child");
    let request = SignUpRequest {
        email: format!("{tag}@example.com"),
        password: "correct horse battery".into(),
        handle: tag,
        display_name: "テスト".into(),
        birthdate: born(12).to_string(),
        accept_terms: true,
        ..Default::default()
    };
    let err = app.call::<_, AuthResponse>("tokuly.identity.v1.AuthService/SignUp", None, &request).await.unwrap_err();
    assert_eq!((err.code.as_str(), err.reason.as_str()), ("permission_denied", "AGE_RESTRICTED"));
}

/// Strangers meet within their age group; an account without a birthdate is
/// in neither.
#[tokio::test]
async fn an_account_without_a_birthdate_is_in_no_age_group() {
    use tokuly_identity::age::{AgeGroup, age_groups_among};
    let app = app().await;
    let teen = sign_up(&app, born(15)).await;
    let adult = sign_up(&app, born(30)).await;
    let old = without_birthdate(&app).await;
    let mut tx = app.core.db.begin().await.unwrap();
    let bot = tokuly_identity::bots::create_bot_account(&mut tx, teen.id, &unique("bot"), "ボット", "").await.unwrap();
    tx.commit().await.unwrap();
    let groups = age_groups_among(&app.core, &[teen.id, adult.id, old.id, bot]).await.unwrap();
    assert_eq!(
        groups,
        [(teen.id, AgeGroup::Minors), (adult.id, AgeGroup::Adults), (bot, AgeGroup::Minors)].into_iter().collect()
    );
    assert!(tokuly_identity::age::is_minor(&app.core, old.id).await.unwrap(), "while the limits still apply");
}

#[tokio::test]
async fn two_answers_at_once_store_one_birthdate() {
    let app = app().await;
    let old = without_birthdate(&app).await;
    let (minor, adult) = (born(15).to_string(), born(30).to_string());
    let (a, b) = tokio::join!(set_birthdate(&app, &old, &minor), set_birthdate(&app, &old, &adult));
    assert_eq!([a.is_ok(), b.is_ok()].iter().filter(|ok| **ok).count(), 1, "{:?} {:?}", a.err(), b.err());
    assert_eq!(app.events_by("identity.user.birthdate_given", old.id).await.len(), 1);
    let stored = me_birthdate(&app, &old).await;
    assert!(stored == minor || stored == adult);
}

#[tokio::test]
async fn a_bot_goes_by_its_owner() {
    let app = app().await;
    let (teen, adult) = (app.user("teen").await, app.user("adult").await);
    sqlx::query("UPDATE users SET birthdate = $2 WHERE id = $1")
        .bind(teen.id)
        .bind(born(15))
        .execute(&app.core.db)
        .await
        .unwrap();
    let mut bots = Vec::new();
    for owner in [&teen, &adult] {
        let mut tx = app.core.db.begin().await.unwrap();
        let bot =
            tokuly_identity::bots::create_bot_account(&mut tx, owner.id, &unique("bot"), "ボット", "").await.unwrap();
        tx.commit().await.unwrap();
        bots.push(bot);
    }
    let minors = tokuly_identity::age::minors_among(&app.core, &[bots[0], bots[1], teen.id, adult.id]).await.unwrap();
    assert_eq!(minors, [bots[0], teen.id].into_iter().collect());
}

/// Someone without an account opens a profile only where a stranger's search
/// would find the account: an adult's with the defaults, never a minor's.
#[tokio::test]
async fn a_guest_gets_no_profile_of_a_minor_or_of_an_account_strangers_cannot_find() {
    let app = app().await;
    let adult = sign_up(&app, born(25)).await;
    let minor = sign_up(&app, born(15)).await;
    let profile = |of: &TestUser, viewer: Option<&TestUser>| {
        let request =
            GetProfileRequest { by: Some(get_profile_request::By::UserId(of.id.to_string())), ..Default::default() };
        let app = &app;
        let viewer = viewer.cloned();
        async move {
            app.call::<_, GetProfileResponse>("tokuly.identity.v1.ProfileService/GetProfile", viewer.as_ref(), &request)
                .await
        }
    };

    assert!(profile(&adult, None).await.is_ok());
    let refused: RpcError = profile(&minor, None).await.unwrap_err();
    assert_eq!(refused.reason, "USER_NOT_FOUND");
    // With an account the profile opens by its link, as before.
    assert!(profile(&minor, Some(&adult)).await.is_ok());

    // An adult who is found by friends of friends only is not a guest's to see either.
    update_privacy(&app, &adult, PrivacyChange { discoverable_to: Some(FOF.into()), ..Default::default() })
        .await
        .unwrap();
    assert_eq!(profile(&adult, None).await.unwrap_err().reason, "USER_NOT_FOUND");
}
