//! Mini apps (`dev_mini_apps`): an application's web page that people open
//! inside Tokuly. `MiniAppService` is the owner's manifest and the person's
//! grant; `MiniAppReviewService` is staff approving a manifest or taking a mini app down.
//!
//! What runs is the approved copy (`live_*`), taken from the draft at the
//! moment of approval, so an edit is reviewed before anyone sees it. Only the
//! owner opens the draft, in developer mode. The bridge itself runs in the clients (`docs/develop/miniapps.md`): the server keeps
//! the manifest, its review and what each person granted.
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use sqlx::PgConnection;
use tokuly_core::{
    db,
    outbound::{self, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_proto::{
    common::{Image, LocalizedText},
    dev::*,
};

use crate::{
    Dev,
    apps::{AppRow, is_loopback},
    clean_name, clean_text,
    images::ImageChange,
};

const MAX_PAGE_SIZE: i64 = 100;
const MAX_URL_LEN: usize = 2000;
/// Mini apps on one page of the store; each is checked to be usable on its own.
const MAX_STORE_PAGE_SIZE: i64 = 30;
/// Characters of what a mini app says it is for.
const MAX_DESCRIPTION_LEN: usize = 200;
/// Characters of a store search.
const MAX_QUERY_LEN: usize = 50;
/// Decisions on one mini app that staff see beside it.
const DECISIONS_SHOWN: i64 = 10;
const MODERATOR: &str = "moderator";

/// The mini-app scopes: what the bridge may hand a mini app, in the words
/// people agree to. `(scope, ja, en)`.
pub const SCOPES: &[(&str, &str, &str)] = &[
    (
        "profile",
        "あなたの表示名とアイコンを見る（このアプリ専用のIDつき。ユーザー名は見えないよ）",
        "See your display name and picture, with an ID of yours for this app only (never your username)",
    ),
    (
        "friends",
        "あなたがその都度選んだともだちの表示名とアイコンを見る（ともだちリストは見えないよ）",
        "See the display name and picture of the friends you pick each time (never your friend list)",
    ),
    (
        "account",
        "このアプリのサーバーが、このアプリ専用のIDであなたを確認できるようにする（Tokulyのアカウントは使えないよ）",
        "Let this app's server recognise you by your ID for this app (it cannot use your Tokuly account)",
    ),
];

/// The scope whose sign-in the mini app's own server redeems (`StartMiniAppSignIn`).
pub(crate) const ACCOUNT: &str = "account";
/// Sign-ins one person starts per minute, across mini apps.
const SIGN_INS_PER_MINUTE: u32 = 20;

fn describe(scopes: &[String]) -> Vec<MiniAppScope> {
    SCOPES
        .iter()
        .filter(|(scope, ..)| scopes.iter().any(|asked| asked == scope))
        .map(|(scope, ja, en)| MiniAppScope {
            scope: (*scope).to_owned(),
            description: LocalizedText { ja: (*ja).to_owned(), en: (*en).to_owned(), ..Default::default() }.into(),
            ..Default::default()
        })
        .collect()
}

/// Known scopes, each once, in catalogue order (`MINI_APP_SCOPE_UNKNOWN`).
fn check_scopes(scopes: &[String]) -> AppResult<Vec<String>> {
    if let Some(unknown) = scopes.iter().find(|asked| !SCOPES.iter().any(|(scope, ..)| scope == asked)) {
        bail!(invalid, "MINI_APP_SCOPE_UNKNOWN", "{unknown:?} is not a mini-app scope");
    }
    Ok(SCOPES
        .iter()
        .filter(|(scope, ..)| scopes.iter().any(|asked| asked == scope))
        .map(|(scope, ..)| (*scope).to_owned())
        .collect())
}

/// Checks a launch URL and returns it with its origin: `https` on a domain
/// that is not Tokuly's own (nor under it), or, with `allow_loopback`, `http`
/// on a loopback address other than the one Tokuly is on. No credentials, no fragment.
pub(crate) fn launch_url(input: &str, allow_loopback: bool, tokuly_host: &str) -> AppResult<(String, String)> {
    let invalid = |why: &str| AppError::invalid("LAUNCH_URL_INVALID", format!("the launch URL {why}"));
    let input = input.trim();
    if input.is_empty() || input.len() > MAX_URL_LEN {
        return Err(invalid("must be 1-2000 characters"));
    }
    let url = url::Url::parse(input).map_err(|_| invalid("is not an absolute URL"))?;
    if !url.username().is_empty() || url.password().is_some() {
        return Err(invalid("must not contain credentials"));
    }
    if url.fragment().is_some() {
        return Err(invalid("must not have a fragment"));
    }
    match url.scheme() {
        "https" => {
            // The origin goes into the page's `frame-src`: a plain host name,
            // nothing a policy would read as a pattern, and no trailing dot
            // (the same site under another name).
            let domain = url.domain().ok_or_else(|| invalid("must name a domain"))?;
            if domain.ends_with('.') || !domain.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'.') {
                return Err(invalid("must name a plain domain"));
            }
            let tokuly = tokuly_host.to_ascii_lowercase();
            if domain == tokuly || domain.ends_with(&format!(".{tokuly}")) {
                return Err(invalid("must not be on Tokuly's own site"));
            }
        }
        "http" if allow_loopback && is_loopback(&url) => {
            // Cookies know no port: a page beside a local Tokuly would be sent Tokuly's.
            if url.host_str().is_some_and(|host| host.eq_ignore_ascii_case(tokuly_host)) {
                return Err(invalid("must not be on Tokuly's own host"));
            }
        }
        _ => return Err(invalid("must use https")),
    }
    Ok((input.to_owned(), url.origin().ascii_serialization()))
}

fn image(icon: &Option<serde_json::Value>) -> Option<Image> {
    icon.as_ref().and_then(|json| serde_json::from_value(json.clone()).ok())
}

fn icon_holder(app_id: Uuid) -> String {
    format!("dev:mini-app-icon:{app_id}")
}

/// Keeps the approved copy's icon alive while the draft's changes.
fn live_icon_holder(app_id: Uuid) -> String {
    format!("dev:mini-app-live-icon:{app_id}")
}

/// The copy of a mini app that is open, as far as grants are concerned.
struct Opened {
    app_id: Uuid,
    /// The draft, open for its owner in developer mode; otherwise the approved copy.
    draft: bool,
    origin: String,
    scopes: Vec<String>,
}

impl Opened {
    fn is_what_was_agreed(&self, origin: &str, scopes: &[String]) -> bool {
        let sorted = |scopes: &[String]| {
            let mut scopes = scopes.to_vec();
            scopes.sort();
            scopes
        };
        origin == self.origin && sorted(scopes) == sorted(&self.scopes)
    }
}

#[derive(Debug, Clone, sqlx::FromRow)]
struct MiniAppRow {
    app_id: Uuid,
    name: String,
    description: String,
    icon: Option<serde_json::Value>,
    launch_url: String,
    scopes: Vec<String>,
    revision: i32,
    review_state: String,
    review_note: String,
    submitted_at: Option<Time>,
    reviewed_at: Option<Time>,
    live_name: Option<String>,
    live_description: Option<String>,
    live_icon: Option<serde_json::Value>,
    live_launch_url: Option<String>,
    live_scopes: Option<Vec<String>>,
    /// The draft's, by its developer.
    adults_only: bool,
    /// The approved copy's.
    live_adults_only: bool,
    /// Staff's, whatever the manifest says.
    marked_adults_only: bool,
    approved_at: Option<Time>,
}

const SELECT: &str =
    "SELECT app_id, name, description, icon, launch_url, scopes, revision, review_state, review_note, submitted_at, reviewed_at,
        live_name, live_description, live_icon, live_launch_url, live_scopes,
        adults_only, live_adults_only, marked_adults_only, approved_at FROM dev_mini_apps";

impl MiniAppRow {
    fn state(&self) -> MiniAppReviewState {
        match self.review_state.as_str() {
            "in_review" => MiniAppReviewState::MINI_APP_REVIEW_STATE_IN_REVIEW,
            "approved" => MiniAppReviewState::MINI_APP_REVIEW_STATE_APPROVED,
            "rejected" => MiniAppReviewState::MINI_APP_REVIEW_STATE_REJECTED,
            "taken_down" => MiniAppReviewState::MINI_APP_REVIEW_STATE_TAKEN_DOWN,
            _ => MiniAppReviewState::MINI_APP_REVIEW_STATE_DRAFT,
        }
    }

    fn live(&self) -> Option<MiniAppManifest> {
        Some(MiniAppManifest {
            name: self.live_name.clone()?,
            description: self.live_description.clone().unwrap_or_default(),
            icon: image(&self.live_icon).into(),
            launch_url: self.live_launch_url.clone()?,
            scopes: self.live_scopes.clone()?,
            adults_only: self.live_adults_only,
            ..Default::default()
        })
    }

    fn draft(&self) -> MiniAppManifest {
        MiniAppManifest {
            name: self.name.clone(),
            description: self.description.clone(),
            icon: image(&self.icon).into(),
            launch_url: self.launch_url.clone(),
            scopes: self.scopes.clone(),
            adults_only: self.adults_only,
            ..Default::default()
        }
    }

    /// The approved copy as people open it: adults only when its developer or staff say so.
    fn shown(&self) -> Option<MiniAppManifest> {
        let live = self.live()?;
        Some(MiniAppManifest { adults_only: live.adults_only || self.marked_adults_only, ..live })
    }

    fn to_review(&self, app: PublicApp) -> MiniAppReview {
        MiniAppReview {
            app_id: self.app_id.to_string(),
            app: app.into(),
            draft: self.draft().into(),
            state: self.state().into(),
            revision: self.revision,
            review_note: self.review_note.clone(),
            submitted_at: opt_ts(self.submitted_at),
            reviewed_at: opt_ts(self.reviewed_at),
            live: self.live().into(),
            approved_at: opt_ts(self.approved_at),
            marked_adults_only: self.marked_adults_only,
            ..Default::default()
        }
    }
}

/// The `LIKE` pattern of a search by name; `None` for no search.
fn name_pattern(query: &str) -> AppResult<Option<String>> {
    let query = query.trim();
    ensure!(query.chars().count() <= MAX_QUERY_LEN, invalid, "QUERY_TOO_LONG", "a search is at most 50 characters");
    Ok((!query.is_empty()).then(|| db::like_contains(&query.to_lowercase())))
}

/// Something staff decided about a mini app, as the record keeps it.
struct Decision<'a> {
    app_id: Uuid,
    moderator: Uuid,
    /// `dev_mini_app_decisions.kind`.
    kind: &'static str,
    name: &'a str,
    launch_url: &'a str,
    reason: &'a str,
}

#[derive(sqlx::FromRow)]
struct DecisionRow {
    app_id: Uuid,
    kind: String,
    name: String,
    launch_url: String,
    reason: String,
    moderator_id: Option<Uuid>,
    decided_at: Time,
}

/// The copy `manifest` of application `app_id`'s mini app, as it is opened.
fn mini_app(app_id: Uuid, manifest: MiniAppManifest, developer: tokuly_proto::common::UserSummary) -> MiniApp {
    let origin =
        url::Url::parse(&manifest.launch_url).map(|url| url.origin().ascii_serialization()).unwrap_or_default();
    MiniApp {
        app_id: app_id.to_string(),
        name: manifest.name,
        description: manifest.description,
        icon: manifest.icon,
        launch_url: manifest.launch_url,
        origin,
        scopes: describe(&manifest.scopes),
        adults_only: manifest.adults_only,
        developer: developer.into(),
        ..Default::default()
    }
}

impl Dev {
    async fn mini_app_row(&self, app_id: Uuid) -> AppResult<Option<MiniAppRow>> {
        Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!("{SELECT} WHERE app_id = $1")))
            .bind(app_id)
            .fetch_optional(&self.core.db)
            .await?)
    }

    async fn review_for_owner(&self, app: &AppRow) -> AppResult<MiniAppReview> {
        let row =
            self.mini_app_row(app.id).await?.or_not_found("MINI_APP_NOT_FOUND", "this application has no mini app")?;
        let owner = tokuly_identity::summary(&self.core, app.owner_id).await?;
        Ok(row.to_review(app.to_public(owner)))
    }

    /// An application of `owner` that moderation has not taken down.
    async fn active_owned_app(&self, app_id: &str, owner: Uuid) -> AppResult<AppRow> {
        let app = self.owned_app(parse_id(app_id)?, owner).await?;
        ensure!(app.is_active(), precondition, "APP_DISABLED", "this application was disabled by moderation");
        Ok(app)
    }

    /// Whether `user_id` has developer mode on.
    async fn developer_mode(&self, user_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM dev_developer_modes WHERE user_id = $1)")
            .bind(user_id)
            .fetch_one(&self.core.db)
            .await?)
    }

    /// The copy of a mini app `user_id` may open: the approved one, which is
    /// everybody's, or (`draft`) the draft, which is its owner's alone and
    /// theirs only in developer mode. To anybody else a draft does not exist.
    async fn openable_mini_app(&self, app_id: &str, user_id: Uuid, draft: bool) -> AppResult<(MiniApp, Opened)> {
        let not_found = || AppError::not_found("MINI_APP_NOT_FOUND", "mini app not found");
        let app_id = Uuid::parse_str(app_id).map_err(|_| not_found())?;
        let app = self
            .find_app(app_id)
            .await?
            .filter(|app| app.is_usable(&self.identity) && (!draft || app.owner_id == user_id))
            .ok_or_else(not_found)?;
        let row = self.mini_app_row(app_id).await?.ok_or_else(not_found)?;
        let manifest = if draft {
            ensure!(
                self.developer_mode(user_id).await?,
                precondition,
                "DEVELOPER_MODE_OFF",
                "a draft opens in developer mode only"
            );
            row.draft()
        } else {
            row.shown().ok_or_else(not_found)?
        };
        if manifest.adults_only && app.owner_id != user_id && self.adults_only_hidden_from(user_id).await? {
            bail!(precondition, "MINI_APP_ADULTS_ONLY", "this mini app is for people who are 18 or older");
        }
        let developer = tokuly_identity::summary(&self.core, app.owner_id).await?;
        let scopes = manifest.scopes.clone();
        let mini_app = mini_app(app_id, manifest, developer);
        let opened = Opened { app_id, draft, origin: mini_app.origin.clone(), scopes };
        Ok((mini_app, opened))
    }

    /// Whether what is for adults only is kept from `user_id`: under 18, or no birthdate.
    async fn adults_only_hidden_from(&self, user_id: Uuid) -> AppResult<bool> {
        tokuly_identity::age::is_minor(&self.core, user_id).await
    }

    /// What `user_id` granted the opened copy. A grant given for another
    /// origin or another set of scopes counts for nothing: the person is asked again.
    async fn granted_scopes(&self, opened: &Opened, user_id: Uuid) -> AppResult<Vec<String>> {
        let grant: Option<(Vec<String>, String, Vec<String>)> = sqlx::query_as(
            "SELECT scopes, for_origin, for_scopes FROM dev_mini_app_grants WHERE app_id = $1 AND user_id = $2 AND draft = $3",
        )
        .bind(opened.app_id)
        .bind(user_id)
        .bind(opened.draft)
        .fetch_optional(&self.core.db)
        .await?;
        let Some((granted, for_origin, for_scopes)) = grant else { return Ok(Vec::new()) };
        if !opened.is_what_was_agreed(&for_origin, &for_scopes) {
            return Ok(Vec::new());
        }
        let granted: HashSet<String> = granted.into_iter().collect();
        Ok(opened.scopes.iter().filter(|scope| granted.contains(*scope)).cloned().collect())
    }

    /// The approved copies of `rows` that `user_id` comes across, in the order
    /// given. One taken down, or whose owner cannot use Tokuly, is left out as
    /// it is everywhere else: as if it did not exist. So are the mini apps of a
    /// developer they blocked or who blocked them, and those for adults only
    /// when they are not one (their own aside).
    async fn shown_to(&self, user_id: Uuid, rows: Vec<MiniAppRow>) -> AppResult<Vec<MiniApp>> {
        let mut usable = Vec::with_capacity(rows.len());
        let any_for_adults = rows.iter().filter_map(MiniAppRow::shown).any(|manifest| manifest.adults_only);
        let adults_only_hidden = any_for_adults && self.adults_only_hidden_from(user_id).await?;
        for row in rows {
            let Some(manifest) = row.shown() else { continue };
            let hidden = manifest.adults_only && adults_only_hidden;
            let app = self.find_app(row.app_id).await?.filter(|app| app.is_usable(&self.identity));
            if let Some(app) = app.filter(|app| !hidden || app.owner_id == user_id) {
                usable.push((row.app_id, manifest, app.owner_id));
            }
        }
        let owners: Vec<Uuid> = usable.iter().map(|(.., owner)| *owner).collect();
        let hidden = self.identity.hidden_among(user_id, &owners).await?;
        usable.retain(|(.., owner)| !hidden.contains(owner));
        let owners: Vec<Uuid> = usable.iter().map(|(.., owner)| *owner).collect();
        let developers = tokuly_identity::summaries(&self.core, &owners).await?;
        Ok(usable
            .into_iter()
            .filter_map(|(app_id, manifest, owner)| Some(mini_app(app_id, manifest, developers.get(&owner)?.clone())))
            .collect())
    }

    /// Puts a decision on record, in the transaction that carries it out.
    async fn record_decision(&self, tx: &mut PgConnection, decision: Decision<'_>) -> AppResult<()> {
        sqlx::query(
            "INSERT INTO dev_mini_app_decisions (app_id, kind, name, launch_url, reason, moderator_id) VALUES ($1, $2, $3, $4, $5, $6)",
        )
        .bind(decision.app_id)
        .bind(decision.kind)
        .bind(decision.name)
        .bind(decision.launch_url)
        .bind(decision.reason)
        .bind(decision.moderator)
        .execute(tx)
        .await?;
        Ok(())
    }

    /// The last decisions on each of `app_ids`, newest first, for staff.
    async fn decisions_on(&self, app_ids: &[Uuid]) -> AppResult<HashMap<Uuid, Vec<MiniAppDecision>>> {
        let rows: Vec<DecisionRow> = sqlx::query_as(
            "SELECT d.app_id, d.kind, d.name, d.launch_url, d.reason, d.moderator_id, d.decided_at
             FROM unnest($1::uuid[]) AS a (app_id)
             CROSS JOIN LATERAL (SELECT * FROM dev_mini_app_decisions WHERE app_id = a.app_id
                                 ORDER BY decided_at DESC, id DESC LIMIT $2) d
             ORDER BY d.decided_at DESC, d.id DESC",
        )
        .bind(app_ids)
        .bind(DECISIONS_SHOWN)
        .fetch_all(&self.core.db)
        .await?;
        let moderators: Vec<Uuid> = rows.iter().filter_map(|row| row.moderator_id).collect();
        let moderators = tokuly_identity::summaries(&self.core, &moderators).await?;
        let mut decisions: HashMap<Uuid, Vec<MiniAppDecision>> = HashMap::new();
        for row in rows {
            let kind = match row.kind.as_str() {
                "approved" => MiniAppDecisionKind::MINI_APP_DECISION_KIND_APPROVED,
                "rejected" => MiniAppDecisionKind::MINI_APP_DECISION_KIND_REJECTED,
                "taken_down" => MiniAppDecisionKind::MINI_APP_DECISION_KIND_TAKEN_DOWN,
                "marked_adults_only" => MiniAppDecisionKind::MINI_APP_DECISION_KIND_MARKED_ADULTS_ONLY,
                "unmarked_adults_only" => MiniAppDecisionKind::MINI_APP_DECISION_KIND_UNMARKED_ADULTS_ONLY,
                _ => MiniAppDecisionKind::MINI_APP_DECISION_KIND_UNSPECIFIED,
            };
            decisions.entry(row.app_id).or_default().push(MiniAppDecision {
                kind: kind.into(),
                reason: row.reason,
                name: row.name,
                launch_url: row.launch_url,
                moderator: row.moderator_id.and_then(|id| moderators.get(&id).cloned()).into(),
                decided_at: opt_ts(Some(row.decided_at)),
                ..Default::default()
            });
        }
        Ok(decisions)
    }

    /// The review as staff see it: with what was decided before.
    async fn review_for_staff(&self, app: &AppRow) -> AppResult<MiniAppReview> {
        let review = self.review_for_owner(app).await?;
        let decisions = self.decisions_on(&[app.id]).await?.remove(&app.id).unwrap_or_default();
        Ok(MiniAppReview { decisions, ..review })
    }

    /// Takes back everything `user_id` granted a mini app, both copies of it.
    async fn withdraw_grants(&self, app_id: Uuid, user_id: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM dev_mini_app_grants WHERE app_id = $1 AND user_id = $2")
            .bind(app_id)
            .bind(user_id)
            .execute(&self.core.db)
            .await?;
        // Its server's sign-in ends with it, after the grant is gone: a sign-in started
        // meanwhile either sees the grant gone or left its code for this to remove
        // (the store revokes by client and person:
        // the application's other tokens for this person go too, the safe side).
        self.revoke_sign_ins(app_id, user_id).await
    }

    /// The members of `candidates` who are friends of `user_id`; nobody
    /// while the server has not connected the social domain.
    async fn friends_among(&self, user_id: Uuid, candidates: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        let graph = self.social_graph.read().clone();
        match graph {
            Some(graph) => graph.friends_among(user_id, candidates).await,
            None => Ok(HashSet::new()),
        }
    }

    /// The ID `user_id` has for this mini app: a keyed hash, so mini apps
    /// cannot match people across each other or with Tokuly's IDs.
    pub(crate) fn app_user_id(&self, app_id: Uuid, user_id: Uuid) -> String {
        let mac = self.core.keys.mac("dev.mini-app.person", format!("{app_id}:{user_id}").as_bytes());
        tokuly_core::keys::b64url(&mac[..16])
    }

    /// Releases what a mini app holds, on the caller's transaction (its
    /// application is being deleted, or the mini app is).
    pub(crate) async fn release_mini_app_icons(&self, tx: &mut sqlx::PgConnection, app_id: Uuid) -> AppResult<()> {
        if let Ok(images) = self.images() {
            images.release(tx, &icon_holder(app_id)).await?;
            images.release(tx, &live_icon_holder(app_id)).await?;
        }
        Ok(())
    }
}

#[protovalidate_buffa::connect_impl]
impl MiniAppService for Dev {
    async fn get_developer_mode(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, GetDeveloperModeRequest>,
    ) -> ServiceResult<GetDeveloperModeResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            ok(GetDeveloperModeResponse { on: self.developer_mode(user_id).await?, ..Default::default() })
        })
        .await
    }

    async fn set_developer_mode(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetDeveloperModeRequest>,
    ) -> ServiceResult<SetDeveloperModeResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.core.cache.rate_limit(&format!("dev-mode:{user_id}"), 60, Duration::from_secs(3600)).await?;
            let sql = if request.on {
                "INSERT INTO dev_developer_modes (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING"
            } else {
                "DELETE FROM dev_developer_modes WHERE user_id = $1"
            };
            sqlx::query(sql).bind(user_id).execute(&self.core.db).await?;
            ok(SetDeveloperModeResponse { on: request.on, ..Default::default() })
        })
        .await
    }

    async fn list_mini_app_scopes(
        &self,
        _ctx: RequestContext,
        _request: ServiceRequest<'_, ListMiniAppScopesRequest>,
    ) -> ServiceResult<ListMiniAppScopesResponse> {
        handle(async {
            let all: Vec<String> = SCOPES.iter().map(|(scope, ..)| (*scope).to_owned()).collect();
            ok(ListMiniAppScopesResponse { scopes: describe(&all), ..Default::default() })
        })
        .await
    }

    async fn get_mini_app_review(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetMiniAppReviewRequest>,
    ) -> ServiceResult<GetMiniAppReviewResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let app = self.owned_app(parse_id(request.app_id)?, owner).await?;
            ok(GetMiniAppReviewResponse { review: self.review_for_owner(&app).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn set_mini_app_manifest(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SetMiniAppManifestRequest>,
    ) -> ServiceResult<SetMiniAppManifestResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let req = request.to_owned_message();
            let app = self.active_owned_app(&req.app_id, owner).await?;
            let name = clean_name(&req.name, 30, "MINI_APP_NAME_INVALID", "the mini app's name")?;
            let local = self.cfg.mini_app_allow_loopback || self.developer_mode(owner).await?;
            let (launch_url, _) = launch_url(&req.launch_url, local, &self.core.cfg.public_host())?;
            let scopes = check_scopes(&req.scopes)?;
            let description = req
                .description
                .as_deref()
                .map(|text| clean_text(text, MAX_DESCRIPTION_LEN, "MINI_APP_DESCRIPTION_TOO_LONG", "the description"))
                .transpose()?;
            ensure!(
                app.confidential || !scopes.iter().any(|scope| scope == ACCOUNT),
                precondition,
                "MINI_APP_SCOPE_NEEDS_SECRET",
                "`account` needs an application with a client secret: its server redeems the sign-in"
            );
            self.core.cache.rate_limit(&format!("dev-mini-app-update:{owner}"), 60, Duration::from_secs(3600)).await?;
            // Looked up before the transaction: it reads through the pool.
            let icon = ImageChange::resolve(self, owner, req.icon_asset_id.as_deref()).await?;
            let mut tx = self.core.db.begin().await?;
            // Any change is a new revision to review; a review under way is abandoned. One that was
            // taken out and put back has the mark staff gave it.
            sqlx::query(
                "INSERT INTO dev_mini_apps (app_id, name, launch_url, scopes, description, adults_only, marked_adults_only)
                 VALUES ($1, $2, $3, $4, COALESCE($5, ''), COALESCE($6, false),
                         COALESCE((SELECT kind = 'marked_adults_only' FROM dev_mini_app_decisions
                                   WHERE app_id = $1 AND kind IN ('marked_adults_only', 'unmarked_adults_only')
                                   ORDER BY decided_at DESC, id DESC LIMIT 1), false))
                 ON CONFLICT (app_id) DO UPDATE
                    SET name = EXCLUDED.name, description = COALESCE($5, dev_mini_apps.description), adults_only = COALESCE($6, dev_mini_apps.adults_only), launch_url = EXCLUDED.launch_url, scopes = EXCLUDED.scopes,
                        revision = dev_mini_apps.revision + 1, review_state = 'draft', review_note = '',
                        submitted_at = NULL, reviewed_at = NULL, reviewed_by = NULL",
            )
            .bind(app.id)
            .bind(&name)
            .bind(&launch_url)
            .bind(&scopes)
            .bind(&description)
            .bind(req.adults_only)
            .execute(&mut *tx)
            .await?;
            if let Some(icon) = icon.apply(self, &mut tx, &icon_holder(app.id)).await? {
                sqlx::query("UPDATE dev_mini_apps SET icon = $2 WHERE app_id = $1")
                    .bind(app.id)
                    .bind(icon)
                    .execute(&mut *tx)
                    .await?;
            }
            tx.commit().await?;
            ok(SetMiniAppManifestResponse { review: self.review_for_owner(&app).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn submit_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, SubmitMiniAppRequest>,
    ) -> ServiceResult<SubmitMiniAppResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            let app = self.active_owned_app(request.app_id, owner).await?;
            let row = self
                .mini_app_row(app.id)
                .await?
                .or_not_found("MINI_APP_NOT_FOUND", "this application has no mini app")?;
            match row.review_state.as_str() {
                "in_review" => {}
                "draft" => {
                    // A local address is this owner's machine: nobody else could open it.
                    ensure!(
                        launch_url(&row.launch_url, self.cfg.mini_app_allow_loopback, &self.core.cfg.public_host())
                            .is_ok(),
                        precondition,
                        "LAUNCH_URL_LOCAL",
                        "a launch URL on a local address cannot be reviewed"
                    );
                    self.core
                        .cache
                        .rate_limit(&format!("dev-mini-app-submit:{}", app.id), 10, Duration::from_secs(86_400))
                        .await?;
                    // Only the revision just read: an edit in between is a draft of its own.
                    sqlx::query(
                        "UPDATE dev_mini_apps SET review_state = 'in_review', submitted_at = now()
                         WHERE app_id = $1 AND revision = $2 AND review_state = 'draft'",
                    )
                    .bind(app.id)
                    .bind(row.revision)
                    .execute(&self.core.db)
                    .await?;
                }
                _ => bail!(precondition, "MINI_APP_UNCHANGED", "change the manifest before submitting it again"),
            }
            ok(SubmitMiniAppResponse { review: self.review_for_owner(&app).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn delete_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, DeleteMiniAppRequest>,
    ) -> ServiceResult<DeleteMiniAppResponse> {
        handle(async {
            let owner = ctx.require_session()?.user_id;
            // What moderation took down stays on record, its mini app included.
            let app = self.active_owned_app(request.app_id, owner).await?;
            let mut tx = self.core.db.begin().await?;
            let deleted =
                sqlx::query("DELETE FROM dev_mini_apps WHERE app_id = $1").bind(app.id).execute(&mut *tx).await?;
            ensure!(deleted.rows_affected() == 1, not_found, "MINI_APP_NOT_FOUND", "this application has no mini app");
            self.release_mini_app_icons(&mut tx, app.id).await?;
            tx.commit().await?;
            ok(DeleteMiniAppResponse::default())
        })
        .await
    }

    async fn get_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetMiniAppRequest>,
    ) -> ServiceResult<GetMiniAppResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            // Its own budget: every card in a chat asks, and that must not use up the consent screens'.
            self.limit_consent(user_id, "mini-app-view", 300).await?;
            let (mini_app, opened) = self.openable_mini_app(request.app_id, user_id, request.draft).await?;
            let granted_scopes = self.granted_scopes(&opened, user_id).await?;
            let mine = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM dev_mini_app_uses WHERE app_id = $1 AND user_id = $2)",
            )
            .bind(opened.app_id)
            .bind(user_id)
            .fetch_one(&self.core.db)
            .await?;
            ok(GetMiniAppResponse { mini_app: mini_app.into(), granted_scopes, mine, ..Default::default() })
        })
        .await
    }

    async fn open_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, OpenMiniAppRequest>,
    ) -> ServiceResult<OpenMiniAppResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.limit_consent(user_id, "mini-app-open", 60).await?;
            let (_, opened) = self.openable_mini_app(request.app_id, user_id, false).await?;
            sqlx::query(
                "INSERT INTO dev_mini_app_uses (app_id, user_id) VALUES ($1, $2)
                 ON CONFLICT (app_id, user_id) DO UPDATE SET used_at = now()",
            )
            .bind(opened.app_id)
            .bind(user_id)
            .execute(&self.core.db)
            .await?;
            ok(OpenMiniAppResponse::default())
        })
        .await
    }

    async fn list_my_mini_apps(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMyMiniAppsRequest>,
    ) -> ServiceResult<ListMyMiniAppsResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.limit_consent(user_id, "mini-app-mine", 120).await?;
            let page = Page::from_view(request.page.as_option(), MAX_STORE_PAGE_SIZE);
            let after: Option<(Time, Uuid)> = page.decode()?;
            let (after_at, after_id) = after.unzip();
            let mut uses: Vec<(Uuid, Time)> = sqlx::query_as(
                "SELECT app_id, used_at FROM dev_mini_app_uses
                 WHERE user_id = $1 AND ($2::timestamptz IS NULL OR (used_at, app_id) < ($2, $3))
                 ORDER BY used_at DESC, app_id DESC LIMIT $4",
            )
            .bind(user_id)
            .bind(after_at)
            .bind(after_id)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut uses, |(app_id, used_at)| (*used_at, *app_id));
            let app_ids: Vec<Uuid> = uses.iter().map(|(app_id, _)| *app_id).collect();
            let mut rows: Vec<MiniAppRow> =
                sqlx::query_as(sqlx::AssertSqlSafe(format!("{SELECT} WHERE app_id = ANY($1)")))
                    .bind(&app_ids)
                    .fetch_all(&self.core.db)
                    .await?;
            rows.sort_by_key(|row| app_ids.iter().position(|id| *id == row.app_id));
            let mini_apps = self.shown_to(user_id, rows).await?;
            ok(ListMyMiniAppsResponse { mini_apps, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn remove_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RemoveMiniAppRequest>,
    ) -> ServiceResult<RemoveMiniAppResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            if let Ok(app_id) = Uuid::parse_str(request.app_id) {
                sqlx::query("DELETE FROM dev_mini_app_uses WHERE app_id = $1 AND user_id = $2")
                    .bind(app_id)
                    .bind(user_id)
                    .execute(&self.core.db)
                    .await?;
                self.withdraw_grants(app_id, user_id).await?;
            }
            ok(RemoveMiniAppResponse::default())
        })
        .await
    }

    async fn start_mini_app_sign_in(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, StartMiniAppSignInRequest>,
    ) -> ServiceResult<StartMiniAppSignInResponse> {
        handle(async {
            let (user_id, session_id) = ctx.require_session().map(|auth| (auth.user_id, auth.session_id))?;
            ensure!(
                crate::sign_ins::is_s256_challenge(request.code_challenge),
                invalid,
                "CODE_CHALLENGE_INVALID",
                "the code challenge is not an S256 challenge"
            );
            self.core
                .cache
                .rate_limit(&format!("dev-mini-app-sign-in:{user_id}"), SIGN_INS_PER_MINUTE, Duration::from_secs(60))
                .await?;
            let (_, opened) = self.openable_mini_app(request.app_id, user_id, request.draft).await?;
            let granted = self.granted_scopes(&opened, user_id).await?;
            ensure!(
                granted.iter().any(|scope| scope == ACCOUNT),
                denied,
                "MINI_APP_SCOPE_NOT_GRANTED",
                "the person has not let this mini app's server recognise them"
            );
            // The application may have given up its secret since the manifest was approved.
            let app = self
                .find_app(opened.app_id)
                .await?
                .ok_or_else(|| AppError::not_found("MINI_APP_NOT_FOUND", "mini app not found"))?;
            ensure!(
                app.confidential,
                precondition,
                "MINI_APP_SCOPE_NEEDS_SECRET",
                "this mini app's application has no client secret"
            );
            let code = self.issue_sign_in_code(opened.app_id, user_id, session_id, request.code_challenge).await?;
            // A withdrawal deletes the grant, then the codes. Asked again now that the code is
            // in the store: either this sees the grant gone and takes the code back, or the code
            // was there before the grant went and the withdrawal removes it. Never a valid code
            // for a grant that is gone (no lock is held across the two stores).
            if !self.granted_scopes(&opened, user_id).await?.iter().any(|scope| scope == ACCOUNT) {
                self.withdraw_sign_in_code(&code).await?;
                bail!(denied, "MINI_APP_SCOPE_NOT_GRANTED", "the person has just withdrawn this mini app");
            }
            ok(StartMiniAppSignInResponse { code, ..Default::default() })
        })
        .await
    }

    async fn list_mini_apps(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMiniAppsRequest>,
    ) -> ServiceResult<ListMiniAppsResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            // A search runs as the person types (debounced by the clients).
            self.limit_consent(user_id, "mini-app-store", 120).await?;
            let pattern = name_pattern(request.query)?;
            let page = Page::from_view(request.page.as_option(), MAX_STORE_PAGE_SIZE);
            let after: Option<(Time, Uuid)> = page.decode()?;
            let (after_at, after_id) = after.unzip();
            let mut rows: Vec<MiniAppRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "{SELECT} WHERE live_name IS NOT NULL AND approved_at IS NOT NULL
                   AND ($1::text IS NULL OR lower(live_name) LIKE $1 ESCAPE '\\')
                   AND ($2::timestamptz IS NULL OR (approved_at, app_id) < ($2, $3))
                 ORDER BY approved_at DESC, app_id DESC LIMIT $4"
            )))
            .bind(pattern)
            .bind(after_at)
            .bind(after_id)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |row| (row.approved_at.unwrap_or_default(), row.app_id));
            let mini_apps = self.shown_to(user_id, rows).await?;
            ok(ListMiniAppsResponse { mini_apps, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn grant_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GrantMiniAppRequest>,
    ) -> ServiceResult<GrantMiniAppResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            self.limit_consent(user_id, "approve", 30).await?;
            let req = request.to_owned_message();
            let (_, opened) = self.openable_mini_app(&req.app_id, user_id, req.draft).await?;
            if let Some(extra) = req.scopes.iter().find(|scope| !opened.scopes.contains(scope)) {
                bail!(invalid, "MINI_APP_SCOPE_UNKNOWN", "this mini app does not ask for {extra:?}");
            }
            // Added to an earlier grant for the same approved origin and scopes;
            // one given for anything else is replaced.
            sqlx::query(
                "INSERT INTO dev_mini_app_grants (app_id, user_id, scopes, for_origin, for_scopes, draft) VALUES ($1, $2, $3, $4, $5, $6)
                 ON CONFLICT (app_id, user_id, draft) DO UPDATE
                    SET scopes = CASE
                            WHEN dev_mini_app_grants.for_origin = EXCLUDED.for_origin
                             AND dev_mini_app_grants.for_scopes @> EXCLUDED.for_scopes
                             AND dev_mini_app_grants.for_scopes <@ EXCLUDED.for_scopes
                            THEN (SELECT array_agg(DISTINCT s ORDER BY s) FROM unnest(dev_mini_app_grants.scopes || EXCLUDED.scopes) AS s)
                            ELSE EXCLUDED.scopes END,
                        for_origin = EXCLUDED.for_origin, for_scopes = EXCLUDED.for_scopes, updated_at = now()",
            )
            .bind(opened.app_id)
            .bind(user_id)
            .bind(&req.scopes)
            .bind(&opened.origin)
            .bind(&opened.scopes)
            .bind(opened.draft)
            .execute(&self.core.db)
            .await?;
            let granted_scopes = self.granted_scopes(&opened, user_id).await?;
            ok(GrantMiniAppResponse { granted_scopes, ..Default::default() })
        })
        .await
    }

    async fn revoke_mini_app_grant(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, RevokeMiniAppGrantRequest>,
    ) -> ServiceResult<RevokeMiniAppGrantResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            if let Ok(app_id) = Uuid::parse_str(request.app_id) {
                self.withdraw_grants(app_id, user_id).await?;
            }
            ok(RevokeMiniAppGrantResponse::default())
        })
        .await
    }

    async fn get_mini_app_people(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetMiniAppPeopleRequest>,
    ) -> ServiceResult<GetMiniAppPeopleResponse> {
        handle(async {
            let user_id = ctx.require_session()?.user_id;
            let req = request.to_owned_message();
            let people = parse_ids(&req.user_ids)?;
            self.core.cache.rate_limit(&format!("dev-mini-app-people:{user_id}"), 60, Duration::from_secs(60)).await?;
            let (_, opened) = self.openable_mini_app(&req.app_id, user_id, req.draft).await?;
            let granted = self.granted_scopes(&opened, user_id).await?;
            let has = |scope: &str| granted.iter().any(|granted| granted == scope);
            let others: Vec<Uuid> = people.iter().copied().filter(|id| *id != user_id).collect();
            ensure!(
                (others.len() == people.len() || has("profile")) && (others.is_empty() || has("friends")),
                denied,
                "MINI_APP_SCOPE_NOT_GRANTED",
                "the person has not granted what this needs"
            );
            if !others.is_empty() {
                let friends = self.friends_among(user_id, &others).await?;
                ensure!(
                    others.iter().all(|id| friends.contains(id)),
                    not_found,
                    "PERSON_NOT_SHAREABLE",
                    "only friends can be handed to a mini app"
                );
            }
            let summaries = tokuly_identity::summaries(&self.core, &people).await?;
            let people = people
                .iter()
                .map(|id| {
                    let user = tokuly_identity::users::pick(&summaries, *id);
                    MiniAppPerson {
                        user_id: id.to_string(),
                        app_user_id: self.app_user_id(opened.app_id, *id),
                        // The display name only: never the handle, even where there is no name.
                        name: user.display_name.clone(),
                        avatar_url: user.avatar.as_option().map(|image| image.url.clone()).unwrap_or_default(),
                        ..Default::default()
                    }
                })
                .collect();
            ok(GetMiniAppPeopleResponse { people, ..Default::default() })
        })
        .await
    }
}

#[protovalidate_buffa::connect_impl]
impl MiniAppReviewService for Dev {
    async fn list_mini_app_reviews(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMiniAppReviewsRequest>,
    ) -> ServiceResult<ListMiniAppReviewsResponse> {
        handle(async {
            ctx.require_role(MODERATOR)?;
            let pattern = name_pattern(request.query)?;
            // What is listed, the name it is shown and searched by, by when, and whether the oldest comes first.
            let (listed, name, at, oldest_first) = match request.list.as_known().unwrap_or_default() {
                MiniAppReviewList::MINI_APP_REVIEW_LIST_PUBLISHED => {
                    ("live_name IS NOT NULL AND approved_at IS NOT NULL", "live_name", "approved_at", false)
                }
                MiniAppReviewList::MINI_APP_REVIEW_LIST_TAKEN_DOWN => {
                    ("review_state = 'taken_down'", "name", "reviewed_at", false)
                }
                _ => ("review_state = 'in_review'", "name", "submitted_at", true),
            };
            let (after_sign, order) = if oldest_first { (">", "ASC") } else { ("<", "DESC") };
            let page = Page::from_view(request.page.as_option(), MAX_PAGE_SIZE);
            let after: Option<(Time, Uuid)> = page.decode()?;
            let (after_at, after_id) = after.unzip();
            let mut rows: Vec<MiniAppRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "{SELECT} WHERE {listed}
                   AND ($1::text IS NULL OR lower({name}) LIKE $1 ESCAPE '\\')
                   AND ($2::timestamptz IS NULL OR ({at}, app_id) {after_sign} ($2, $3))
                 ORDER BY {at} {order}, app_id {order} LIMIT $4"
            )))
            .bind(pattern)
            .bind(after_at)
            .bind(after_id)
            .bind(page.fetch())
            .fetch_all(&self.core.db)
            .await?;
            let info = page.finish(&mut rows, |row| {
                let at = match at {
                    "approved_at" => row.approved_at,
                    "reviewed_at" => row.reviewed_at,
                    _ => row.submitted_at,
                };
                (at.unwrap_or_default(), row.app_id)
            });
            let app_ids: Vec<Uuid> = rows.iter().map(|row| row.app_id).collect();
            let mut apps = self.public_apps(&app_ids).await?;
            let mut decisions = self.decisions_on(&app_ids).await?;
            let reviews = rows
                .iter()
                .filter_map(|row| {
                    let review = row.to_review(apps.remove(&row.app_id)?);
                    Some(MiniAppReview { decisions: decisions.remove(&row.app_id).unwrap_or_default(), ..review })
                })
                .collect();
            ok(ListMiniAppReviewsResponse { reviews, page: info.into(), ..Default::default() })
        })
        .await
    }

    async fn review_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ReviewMiniAppRequest>,
    ) -> ServiceResult<ReviewMiniAppResponse> {
        handle(async {
            let moderator = ctx.require_role(MODERATOR)?.user_id;
            let app_id = parse_id(request.app_id)?;
            let note = clean_text(request.note, 500, "REVIEW_NOTE_TOO_LONG", "the note")?;
            ensure!(request.approve || !note.is_empty(), invalid, "REVIEW_NOTE_REQUIRED", "say why it is rejected");
            let app = self.find_app(app_id).await?.or_not_found("MINI_APP_NOT_FOUND", "mini app not found")?;
            ensure!(
                app.owner_id != moderator,
                denied,
                "OWN_APP",
                "a mini app is reviewed by somebody else than its owner"
            );
            self.core.cache.rate_limit(&format!("dev-mini-app-review:{app_id}"), 30, Duration::from_secs(3600)).await?;
            let mut tx = self.core.db.begin().await?;
            // Only the revision the moderator read, and only while it waits.
            let decided: Option<(String, String, Option<serde_json::Value>)> = sqlx::query_as(
                "UPDATE dev_mini_apps SET review_state = CASE WHEN $3 THEN 'approved' ELSE 'rejected' END,
                        review_note = $4, reviewed_by = $5, reviewed_at = now(),
                        live_name = CASE WHEN $3 THEN name ELSE live_name END,
                        live_description = CASE WHEN $3 THEN description ELSE live_description END,
                        live_icon = CASE WHEN $3 THEN icon ELSE live_icon END,
                        live_launch_url = CASE WHEN $3 THEN launch_url ELSE live_launch_url END,
                        live_scopes = CASE WHEN $3 THEN scopes ELSE live_scopes END,
                        live_adults_only = CASE WHEN $3 THEN adults_only ELSE live_adults_only END,
                        approved_at = CASE WHEN $3 THEN now() ELSE approved_at END
                 WHERE app_id = $1 AND revision = $2 AND review_state = 'in_review'
                 RETURNING name, launch_url, icon",
            )
            .bind(app_id)
            .bind(request.revision)
            .bind(request.approve)
            .bind(&note)
            .bind(moderator)
            .fetch_optional(&mut *tx)
            .await?;
            let (name, launch_url, icon) = decided.ok_or_else(|| {
                AppError::precondition("REVIEW_OUTDATED", "the manifest changed or was decided since")
            })?;
            let kind = if request.approve { "approved" } else { "rejected" };
            let decision = Decision { app_id, moderator, kind, name: &name, launch_url: &launch_url, reason: &note };
            self.record_decision(&mut tx, decision).await?;
            if request.approve
                && let Ok(images) = self.images()
            {
                // The approved copy keeps its icon whatever the draft does next.
                match image(&icon).and_then(|icon| Uuid::parse_str(&icon.asset_id).ok()) {
                    Some(asset_id) => images.hold(&mut tx, asset_id, &live_icon_holder(app_id)).await?,
                    None => images.release(&mut tx, &live_icon_holder(app_id)).await?,
                }
            }
            let (title, body) = if request.approve {
                (
                    Localized::new("ミニアプリが公開されたよ！", "Your mini app is live!"),
                    Localized::new(
                        format!("「{name}」の審査が通ったよ。チャットから開けるよ。"),
                        format!("\"{name}\" passed review and can be opened from chats."),
                    ),
                )
            } else {
                (
                    Localized::new("ミニアプリの審査が通らなかったよ", "Your mini app was not approved"),
                    Localized::new(format!("「{name}」: {note}"), format!("\"{name}\": {note}")),
                )
            };
            let notice = NotificationRequest::new(
                app.owner_id,
                "dev.mini_app_reviewed",
                title,
                body,
                format!("/developers/apps/{app_id}"),
            )
            .data(serde_json::json!({ "app_id": app_id, "approved": request.approve }));
            outbound::notify(&mut *tx, &notice).await?;
            tx.commit().await?;
            ok(ReviewMiniAppResponse { review: self.review_for_staff(&app).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn mark_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, MarkMiniAppRequest>,
    ) -> ServiceResult<MarkMiniAppResponse> {
        handle(async {
            let moderator = ctx.require_role(MODERATOR)?.user_id;
            let app_id = parse_id(request.app_id)?;
            let app = self.find_app(app_id).await?.or_not_found("MINI_APP_NOT_FOUND", "mini app not found")?;
            ensure!(
                app.owner_id != moderator,
                denied,
                "OWN_APP",
                "a mini app is marked by somebody else than its owner"
            );
            self.core.cache.rate_limit(&format!("dev-mini-app-review:{app_id}"), 30, Duration::from_secs(3600)).await?;
            let mut tx = self.core.db.begin().await?;
            let changed: Option<(String, String)> = sqlx::query_as(
                "UPDATE dev_mini_apps SET marked_adults_only = $2 WHERE app_id = $1 AND marked_adults_only <> $2
                 RETURNING COALESCE(live_name, name), COALESCE(live_launch_url, launch_url)",
            )
            .bind(app_id)
            .bind(request.adults_only)
            .fetch_optional(&mut *tx)
            .await?;
            // Marked as it already is: nobody is told twice.
            if let Some((name, launch_url)) = changed {
                let kind = if request.adults_only { "marked_adults_only" } else { "unmarked_adults_only" };
                let decision = Decision { app_id, moderator, kind, name: &name, launch_url: &launch_url, reason: "" };
                self.record_decision(&mut tx, decision).await?;
                let (title, body) = if request.adults_only {
                    (
                        Localized::new("ミニアプリが18歳以上向けになったよ", "Your mini app is now for adults only"),
                        Localized::new(
                            format!("運営が「{name}」を18歳以上向けにしたよ。18歳未満の人には出てこなくなるよ。"),
                            format!("Staff marked \"{name}\" as adults only. People under 18 do not see it."),
                        ),
                    )
                } else {
                    (
                        Localized::new(
                            "ミニアプリの18歳以上向けの印が外れたよ",
                            "Your mini app is no longer marked adults only",
                        ),
                        Localized::new(
                            format!("運営が「{name}」につけた18歳以上向けの印を外したよ。"),
                            format!("Staff took their adults-only mark off \"{name}\"."),
                        ),
                    )
                };
                let notice = NotificationRequest::new(
                    app.owner_id,
                    "dev.mini_app_marked",
                    title,
                    body,
                    format!("/developers/apps/{app_id}"),
                )
                .data(serde_json::json!({ "app_id": app_id, "adults_only": request.adults_only }));
                outbound::notify(&mut *tx, &notice).await?;
            }
            tx.commit().await?;
            ok(MarkMiniAppResponse { review: self.review_for_staff(&app).await?.into(), ..Default::default() })
        })
        .await
    }

    async fn take_down_mini_app(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, TakeDownMiniAppRequest>,
    ) -> ServiceResult<TakeDownMiniAppResponse> {
        handle(async {
            let moderator = ctx.require_role(MODERATOR)?.user_id;
            let app_id = parse_id(request.app_id)?;
            let reason = clean_text(request.reason, 500, "REVIEW_NOTE_TOO_LONG", "the reason")?;
            ensure!(!reason.is_empty(), invalid, "REVIEW_NOTE_REQUIRED", "say why it is taken down");
            let app = self.find_app(app_id).await?.or_not_found("MINI_APP_NOT_FOUND", "mini app not found")?;
            ensure!(app.owner_id != moderator, denied, "OWN_APP", "a mini app is taken down by somebody else than its owner");
            self.core.cache.rate_limit(&format!("dev-mini-app-review:{app_id}"), 30, Duration::from_secs(3600)).await?;
            let mut tx = self.core.db.begin().await?;
            // A changed draft that waits is not reviewed any more either: its developer reads why first.
            let taken: Option<(String, String)> = sqlx::query_as(
                "WITH live AS (SELECT app_id, live_name, live_launch_url FROM dev_mini_apps
                               WHERE app_id = $1 AND live_name IS NOT NULL FOR UPDATE)
                 UPDATE dev_mini_apps m
                 SET review_state = 'taken_down', review_note = $2, reviewed_by = $3, reviewed_at = now(), submitted_at = NULL,
                     live_name = NULL, live_description = NULL, live_icon = NULL, live_launch_url = NULL, live_scopes = NULL,
                     live_adults_only = false, approved_at = NULL
                 FROM live WHERE m.app_id = live.app_id
                 RETURNING live.live_name, live.live_launch_url",
            )
            .bind(app_id)
            .bind(&reason)
            .bind(moderator)
            .fetch_optional(&mut *tx)
            .await?;
            let (name, launch_url) = taken.or_not_found("MINI_APP_NOT_FOUND", "no approved mini app")?;
            // Approved again, it asks people again. Its sign-ins end with the grants (`signs_in`).
            sqlx::query("DELETE FROM dev_mini_app_grants WHERE app_id = $1 AND NOT draft")
                .bind(app_id)
                .execute(&mut *tx)
                .await?;
            if let Ok(images) = self.images() {
                images.release(&mut tx, &live_icon_holder(app_id)).await?;
            }
            let decision =
                Decision { app_id, moderator, kind: "taken_down", name: &name, launch_url: &launch_url, reason: &reason };
            self.record_decision(&mut tx, decision).await?;
            let notice = NotificationRequest::new(
                app.owner_id,
                "dev.mini_app_taken_down",
                Localized::new("ミニアプリの公開が止められたよ", "Your mini app was taken down"),
                Localized::new(format!("「{name}」: {reason}"), format!("\"{name}\": {reason}")),
                format!("/developers/apps/{app_id}"),
            )
            .data(serde_json::json!({ "app_id": app_id }));
            outbound::notify(&mut *tx, &notice).await?;
            tx.commit().await?;
            ok(TakeDownMiniAppResponse { review: self.review_for_staff(&app).await?.into(), ..Default::default() })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn launch_urls_are_https_off_tokuly() {
        let (url, origin) = launch_url(" https://warikan.example/app?x=1 ", false, "tokuly.app").unwrap();
        assert_eq!((url.as_str(), origin.as_str()), ("https://warikan.example/app?x=1", "https://warikan.example"));
        assert_eq!(launch_url("https://a.example:8443/", false, "tokuly.app").unwrap().1, "https://a.example:8443");
        for bad in [
            "",
            "http://warikan.example/",
            "https://user:pw@warikan.example/",
            "https://warikan.example/#start",
            "https://tokuly.app/miniapps",
            "https://evil.tokuly.app/",
            "https://TOKULY.app/",
            "https://tokuly.app./",
            "https://*.example/",
            "https://warikan_.example/",
            "https://203.0.113.5/",
            "javascript:alert(1)",
            "data:text/html,hi",
            "/relative",
            "http://127.0.0.1:5180/",
        ] {
            assert_eq!(launch_url(bad, false, "tokuly.app").unwrap_err().reason, "LAUNCH_URL_INVALID", "{bad}");
        }
        // A developer's own machine, except beside a Tokuly on the same host; never another machine.
        assert_eq!(launch_url("http://127.0.0.1:5180/", true, "localhost").unwrap().1, "http://127.0.0.1:5180");
        assert_eq!(launch_url("http://localhost:5180/", true, "tokuly.app").unwrap().1, "http://localhost:5180");
        for bad in
            ["http://localhost:5180/", "http://192.168.1.2/", "http://localhost.example/", "http://dev.localhost/"]
        {
            assert_eq!(launch_url(bad, true, "localhost").unwrap_err().reason, "LAUNCH_URL_INVALID", "{bad}");
        }
    }

    #[test]
    fn scopes_come_from_the_catalogue_once_each() {
        let asked = ["friends", "profile", "friends"].map(str::to_owned);
        assert_eq!(check_scopes(&asked).unwrap(), ["profile", "friends"]);
        assert_eq!(check_scopes(&["geo:read".to_owned()]).unwrap_err().reason, "MINI_APP_SCOPE_UNKNOWN");
        assert!(check_scopes(&[]).unwrap().is_empty());
        assert_eq!(describe(&["friends".to_owned()]).len(), 1);
    }
}
