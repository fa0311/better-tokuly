//! Who may call each RPC: what an API token needs, and whether a caller
//! without an account may call it at all.
//!
//! Every RPC of the API is listed here, one by one, with what it takes:
//! reading its domain (`Read` → `<domain>:read`), writing it (`Write` →
//! `<domain>:write`, which includes reading), scopes of other domains as
//! well, or a power of its own (`With`: an RPC whose answer carries location
//! needs the location scope whatever package it lives in, and going on air
//! takes `live:broadcast`, not `live:write`), writing it with a token the
//! account's owner made themselves (`Own` → `<domain>:write`, never with that
//! of an application they allowed), any valid token (`Any`), or a
//! signed-in session (`Session`: what a leaked token must never do —
//! obtain or mint credentials, take over or delete the account, move money
//! out, moderate).
//!
//! The second column is the caller: `SignedIn` RPCs answer a caller without
//! an account (or with a token that is no longer valid) before anything in
//! the request is looked at, its rules included (`crate::validation`);
//! `Anyone` RPCs may be called without an account, always: signing in,
//! what a sign-in page needs, and what a link or code hands out by itself
//! (an invitation, a shared position). `Guest` RPCs read content everyone
//! may see, and answer a caller without an account only where the operator
//! lets guests look around (`guest_viewing`, off on a closed server); with
//! it off they are `SignedIn`. `Suspended` RPCs are all a suspended account can
//! call beyond `Anyone` and `Guest`: they take its appeal token, which is no
//! credential anywhere else. `Staff`, `StaffLook` and `StaffChange` RPCs take a
//! moderator or an admin. A `StaffLook` answers with the private data of one
//! person, or with something private they wrote, and leaves an entry in the
//! audit log (`crate::staff_looks`); a `StaffChange` changes something and
//! leaves one too (`crate::staff_changes`); a `Staff` RPC leaves none: it lists
//! many people at once (a queue), or shows nothing of a person. The handlers check the caller again themselves.
//!
//! The table fails closed: **an RPC that is not listed cannot be called
//! with a token at all.** Nothing is inferred from a name. Whoever adds an
//! RPC adds its line, having looked at what it reads and writes; a test in
//! `tokuly-dev` walks the API's descriptor set and fails for any RPC
//! missing here.
use Caller::{Anyone, Guest, SignedIn, Staff, StaffChange, StaffLook, Suspended};
use Rule::{Any, Either, Own, Read, Session, With, Write};

/// Who may call an RPC.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Caller {
    /// Also a caller without an account.
    Anyone,
    /// Also a caller without an account, where the server shows its public
    /// content to guests.
    Guest,
    /// Only a signed-in caller (a session or a token).
    SignedIn,
    /// A signed-in caller, or a suspended account: that one has no session,
    /// and brings the appeal token of its refused sign-in in the request.
    Suspended,
    /// Only staff: changes nothing, and is no look at one person.
    Staff,
    /// Only staff: shows one person's private data, which goes on record.
    StaffLook,
    /// Only staff: changes something, which goes on record.
    StaffChange,
}

impl Caller {
    pub fn is_staff(self) -> bool {
        matches!(self, Staff | StaffLook | StaffChange)
    }
}

/// How an RPC may be reached with an API token.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Access {
    /// The token needs every one of these scopes, e.g. `["feed:read", "geo:read"]`.
    Scopes(Vec<String>),
    /// One of these scopes is enough, e.g. `["spaces:write", "spaces:join"]`.
    /// The first is the one a token without any of them is told about.
    AnyScope(Vec<String>),
    /// As `Scopes`, and the token must be one the person made for themselves or
    /// their bot: an application they allowed cannot do this for them.
    OwnToken(Vec<String>),
    /// Any valid token may call it, whatever its scopes.
    AnyToken,
    /// No token may call it: it takes an interactive session.
    SessionOnly,
}

#[derive(Clone, Copy)]
enum Rule {
    /// `<domain>:read`.
    Read,
    /// `<domain>:write`.
    Write,
    /// `<domain>:write`, and no application's token.
    Own,
    /// All of the scopes named.
    With(&'static [&'static str]),
    /// One of the scopes named.
    Either(&'static [&'static str]),
    Any,
    Session,
}

/// A plan is one of friends or one of a community (`tokuly_plans::circle`): a
/// token with the scope of either calls what both have, and reaches the plans
/// of the scopes it has.
const PLANS_READ: Rule = Either(&["plans:read", "community:read"]);
const PLANS_WRITE: Rule = Either(&["plans:write", "community:write"]);

/// What a token needs in order to call the RPC at `path`
/// (`/tokuly.<domain>.v1.<Service>/<Method>`, with or without the leading
/// slash). `None` when the path is not a listed RPC: tokens are refused there.
pub fn access_for(path: &str) -> Option<Access> {
    let (service, method) = path.strip_prefix('/').unwrap_or(path).split_once('/')?;
    let (_, methods) = TABLE.iter().find(|(name, _)| *name == service)?;
    let (_, rule, _) = methods.iter().find(|(name, _, _)| *name == method)?;
    let domain = service.strip_prefix("tokuly.")?.split('.').next()?;
    Some(match rule {
        Read => Access::Scopes(vec![format!("{domain}:read")]),
        Write => Access::Scopes(vec![format!("{domain}:write")]),
        Own => Access::OwnToken(vec![format!("{domain}:write")]),
        With(scopes) => Access::Scopes(scopes.iter().map(|scope| (*scope).to_owned()).collect()),
        Either(scopes) => Access::AnyScope(scopes.iter().map(|scope| (*scope).to_owned()).collect()),
        Any => Access::AnyToken,
        Session => Access::SessionOnly,
    })
}

/// Who may call the RPC at `path` (as [`access_for`] takes it). `None` when
/// the path is not a listed RPC.
pub fn caller_for(path: &str) -> Option<Caller> {
    let (service, method) = path.strip_prefix('/').unwrap_or(path).split_once('/')?;
    let (_, methods) = TABLE.iter().find(|(name, _)| *name == service)?;
    methods.iter().find(|(name, _, _)| *name == method).map(|(_, _, caller)| *caller)
}

/// The RPCs a suspended account can call with its appeal token.
pub fn open_to_suspended() -> impl Iterator<Item = String> {
    TABLE.iter().flat_map(|(service, methods)| {
        methods
            .iter()
            .filter(|(_, _, caller)| *caller == Suspended)
            .map(move |(method, _, _)| format!("/{service}/{method}"))
    })
}

/// Every listed RPC as `(path, access)`, for the API reference and for tests.
pub fn classified() -> impl Iterator<Item = (String, Access)> {
    TABLE.iter().flat_map(|(service, methods)| {
        methods.iter().filter_map(move |(method, _, _)| {
            let path = format!("/{service}/{method}");
            access_for(&path).map(|access| (path, access))
        })
    })
}

#[rustfmt::skip]
const TABLE: &[(&str, &[(&str, Rule, Caller)])] = &[
    ("tokuly.admin.v1.ModerationService", &[
        // The lists that can be narrowed to one person are a look when they are.
        ("ListCases", Session, StaffLook),
        ("GetCase", Session, StaffLook),
        ("GetReportedProfile", Session, StaffLook),
        ("GetCaseBirthdate", Session, StaffLook),
        ("ViewCaseUpload", Session, StaffLook),
        ("ListCaseReports", Session, StaffLook),
        ("AssignCase", Session, StaffChange),
        ("AddCaseNote", Session, StaffChange),
        ("ResolveCase", Session, StaffChange),
        ("ReopenCase", Session, StaffChange),
        ("TakedownContent", Session, StaffChange),
        ("ListModerationActions", Session, StaffLook),
    ]),
    ("tokuly.admin.v1.DecisionService", &[
        ("ListMyDecisions", Session, Suspended),
        ("GetMyDecision", Session, Suspended),
        ("AppealDecision", Session, Suspended),
    ]),
    ("tokuly.admin.v1.AppealService", &[
        ("ListAppeals", Session, Staff),
        ("GetAppeal", Session, StaffLook),
        ("TakeAppeal", Session, StaffChange),
        ("AnswerAppeal", Session, StaffChange),
    ]),
    ("tokuly.admin.v1.UserAdminService", &[
        // By a mail address it says whose that is; else a list of what everybody sees. Opening one is `GetUser`.
        ("SearchUsers", Session, StaffLook),
        ("GetUser", Session, StaffLook),
        ("WarnUser", Session, StaffChange),
        ("SuspendUser", Session, StaffChange),
        ("UnsuspendUser", Session, StaffChange),
        ("SetUserVerified", Session, StaffChange),
        ("SetUserBirthdate", Session, StaffChange),
        ("PreviewUserBirthdate", Session, StaffLook),
        ("SetUserRoles", Session, StaffChange),
        ("RevokeUserSessions", Session, StaffChange),
    ]),
    ("tokuly.admin.v1.AccessBlockService", &[
        ("ListAccessBlocks", Session, Staff),
        ("CreateAccessBlock", Session, StaffChange),
        ("LiftAccessBlock", Session, StaffChange),
        ("ListSuspendedUserAddresses", Session, StaffLook),
        ("BlockSuspendedUserAddresses", Session, StaffChange),
    ]),
    ("tokuly.admin.v1.FeatureFlagService", &[
        ("ListFlags", Session, Staff),
        ("CreateFlag", Session, StaffChange),
        ("UpdateFlag", Session, StaffChange),
        ("DeleteFlag", Session, StaffChange),
        // Which features are on for an account says nothing about the person.
        ("EvaluateFlags", Session, Staff),
    ]),
    ("tokuly.admin.v1.ClientReportService", &[
        ("ReportClientError", Session, Anyone),
    ]),
    ("tokuly.admin.v1.AnnouncementService", &[
        // The public update log: nothing of an account, so no scope to name (`admin` has none).
        ("ListAnnouncements", Any, Anyone),
        ("GetAnnouncement", Any, Anyone),
        ("ListManagedAnnouncements", Session, Staff),
        ("GetManagedAnnouncement", Session, Staff),
        ("CreateAnnouncement", Session, StaffChange),
        ("UpdateAnnouncement", Session, StaffChange),
        ("PublishAnnouncement", Session, StaffChange),
        ("UnpublishAnnouncement", Session, StaffChange),
        ("DeleteAnnouncement", Session, StaffChange),
    ]),
    ("tokuly.admin.v1.SystemService", &[
        ("GetServerStats", Session, Staff),
        ("ListAuditLog", Session, StaffLook),
        ("ListDeadLetters", Session, Staff),
        ("RedriveDeadLetters", Session, StaffChange),
    ]),
    ("tokuly.admin.v1.ServerSettingsService", &[
        ("ListServerSettings", Session, Staff),
        ("UpdateServerSetting", Session, StaffChange),
        ("ExportServerSettings", Session, Staff),
        ("ListServerSettingChanges", Session, Staff),
    ]),
    ("tokuly.ask.v1.QuestionBoxService", &[
        ("GetSettings", Read, SignedIn),
        ("UpdateSettings", Write, SignedIn),
        ("GetBox", Read, Guest),
        ("AskQuestion", Write, SignedIn),
        ("ListAskedQuestions", Read, SignedIn),
        ("WithdrawQuestion", Write, SignedIn),
        ("ListInbox", Read, SignedIn),
        ("GetInboxCounts", Read, SignedIn),
        ("MarkQuestionsRead", Write, SignedIn),
        ("MoveQuestion", Write, SignedIn),
        ("DeleteQuestion", Write, SignedIn),
        ("AnswerQuestion", Write, SignedIn),
        ("UpdateAnswer", Write, SignedIn),
        ("DeleteAnswer", Write, SignedIn),
        ("ListAnswers", Read, Guest),
        ("GetQuestion", Read, Guest),
        ("BlockSender", Write, SignedIn),
        ("ListSenderBlocks", Read, SignedIn),
        ("UnblockSender", Write, SignedIn),
    ]),
    ("tokuly.ask.v1.PromptService", &[
        ("CreatePrompt", Write, SignedIn),
        ("ClosePrompt", Write, SignedIn),
        ("DeletePrompt", Write, SignedIn),
        ("GetPrompt", Read, SignedIn),
        ("ListPrompts", Read, SignedIn),
        ("ListFriendPrompts", Read, SignedIn),
        ("RespondToPrompt", Write, SignedIn),
        ("ListPromptResponses", Read, SignedIn),
        ("ListPublishedResponses", Read, SignedIn),
        ("SetResponsePublished", Write, SignedIn),
        ("ReleaseResponse", Write, SignedIn),
        ("DeleteResponse", Write, SignedIn),
    ]),
    ("tokuly.ask.v1.ComplimentService", &[
        ("GetRound", Read, SignedIn),
        // Deliberately without the wallet scope: finishing a round pays its small
        // reward into the caller's own account, and nothing can be spent here. The
        // server owes it for the votes, which the scope's words name; no call collects it.
        ("Vote", Write, SignedIn),
        ("SkipPoll", Write, SignedIn),
        ("ShufflePoll", Write, SignedIn),
        ("ListFlames", Read, SignedIn),
        ("GetFlameSummary", Read, SignedIn),
        ("MarkFlamesSeen", Write, SignedIn),
        ("BuyHint", With(&["ask:write", "wallet:write"]), SignedIn),
        ("GetTopFlames", Read, SignedIn),
    ]),
    ("tokuly.ask.v1.AskModerationService", &[
        ("InspectQuestion", Session, StaffLook),
        ("InspectPromptResponse", Session, StaffLook),
        ("InspectFlame", Session, StaffLook),
        ("ListPollQuestions", Session, Staff),
        ("AddPollQuestion", Session, StaffChange),
        ("SetPollQuestionEnabled", Session, StaffChange),
    ]),
    ("tokuly.chat.v1.ConversationService", &[
        ("GetCapabilities", Read, SignedIn),
        ("OpenDirect", Write, SignedIn),
        ("CreateGroup", Write, SignedIn),
        ("GetConversation", Read, SignedIn),
        ("ListConversations", Read, SignedIn),
        ("UpdateGroup", Write, SignedIn),
        ("SetDisappearing", Write, SignedIn),
        ("ListMembers", Read, SignedIn),
        ("AddMembers", Write, SignedIn),
        ("RemoveMember", Write, SignedIn),
        ("SetMemberRole", Write, SignedIn),
        ("LeaveConversation", Write, SignedIn),
        ("CloseGroup", Write, SignedIn),
        ("UpdatePersona", Write, SignedIn),
        ("GetPersonas", Read, SignedIn),
        ("SilenceMember", Write, SignedIn),
        ("UpdatePreferences", Write, SignedIn),
        ("HideConversation", Write, SignedIn),
        ("RespondToRequest", Write, SignedIn),
        ("WithdrawRequest", Write, SignedIn),
        ("MarkRead", Write, SignedIn),
        ("SetMarkedUnread", Write, SignedIn),
        ("GetUnreadCounts", Read, SignedIn),
    ]),
    ("tokuly.chat.v1.MessageService", &[
        ("SendMessage", Write, SignedIn),
        ("SendHello", Write, SignedIn),
        ("EditMessage", Write, SignedIn),
        ("DeleteMessage", Write, SignedIn),
        ("GetMessage", Read, SignedIn),
        ("ListMessages", Read, SignedIn),
        ("SearchMessages", Read, SignedIn),
        ("SearchAllMessages", Read, SignedIn),
        ("ForwardMessages", Write, SignedIn),
        ("OpenViewOnce", Write, SignedIn),
        ("VotePoll", Write, SignedIn),
        ("ClosePoll", Write, SignedIn),
        ("ReportScreenshot", Write, SignedIn),
        ("AddReaction", Write, SignedIn),
        ("RemoveReaction", Write, SignedIn),
        ("ListReactions", Read, SignedIn),
        ("PinMessage", Write, SignedIn),
        ("UnpinMessage", Write, SignedIn),
        ("ListPinnedMessages", Read, SignedIn),
        ("ListReadReceipts", Read, SignedIn),
        ("ListSharedMedia", Read, SignedIn),
    ]),
    ("tokuly.chat.v1.PovService", &[
        ("RequestPov", Write, SignedIn),
        ("AnswerPov", Write, SignedIn),
        ("DeclinePov", Write, SignedIn),
        ("CancelPov", Write, SignedIn),
        ("SavePov", Write, SignedIn),
    ]),
    ("tokuly.chat.v1.CallService", &[
        ("StartCall", Write, SignedIn),
        ("JoinCall", Write, SignedIn),
        ("DeclineCall", Write, SignedIn),
        ("LeaveCall", Write, SignedIn),
        ("GetCall", Read, SignedIn),
        ("ListCalls", Read, SignedIn),
    ]),
    ("tokuly.chat.v1.AssistService", &[
        ("RewriteDraft", Write, SignedIn),
        ("SuggestReplies", Write, SignedIn),
        ("TranslateMessage", Write, SignedIn),
        ("GetAssistSettings", Read, SignedIn),
        ("ChooseAssistProvider", Write, SignedIn),
        // Storing a credential the server then spends on the user's behalf.
        ("SetOwnApiKey", Session, SignedIn),
        ("RemoveOwnApiKey", Session, SignedIn),
        ("SetAiMessageConsent", Session, SignedIn),
        ("PutOffAiMessageQuestion", Session, SignedIn),
        ("OpenBotConversation", Write, SignedIn),
        // The person's own answer, like the consent.
        ("SetBotEnabled", Session, SignedIn),
        ("SetBotToolAllowed", Session, SignedIn),
        ("StopBotAnswer", Write, SignedIn),
        // Many people's words at once, for the person alone: no application, mini app or bot asks for them.
        ("SummarizeUnread", Session, SignedIn),
        ("GetBotInstructions", Read, SignedIn),
        ("SetBotInstructions", Write, SignedIn),
        // What the bot remembers about somebody is shown to nobody but them, in their own app.
        ("ListBotMemories", Session, SignedIn),
        ("AddBotMemory", Session, SignedIn),
        ("EditBotMemory", Session, SignedIn),
        ("DeleteBotMemory", Session, SignedIn),
        ("DeleteAllBotMemories", Session, SignedIn),
    ]),
    ("tokuly.chat.v1.GroupInviteService", &[
        ("CreateGroupInvite", Write, SignedIn),
        ("ListGroupInvites", Read, SignedIn),
        ("RevokeGroupInvite", Write, SignedIn),
        ("ResetGroupInvite", Write, SignedIn),
        ("ListGroupInviteUses", Read, SignedIn),
        ("PreviewGroupInvite", Read, Anyone),
        ("JoinGroupByInvite", Write, SignedIn),
        ("CancelGroupJoinRequest", Write, SignedIn),
        ("ListGroupJoinRequests", Read, SignedIn),
        ("RespondToGroupJoinRequest", Write, SignedIn),
        ("ListRemovedMembers", Read, SignedIn),
        ("AllowRemovedMember", Write, SignedIn),
        ("ListGroupInvitations", Read, SignedIn),
        ("RespondToGroupInvitation", Write, SignedIn),
        ("ListInvitedToGroup", Read, SignedIn),
        ("WithdrawGroupInvitation", Write, SignedIn),
    ]),
    // The scope of the domain that keeps the room: the handler asks for that one once it knows the room.
    ("tokuly.invites.v1.RoomInviteService", &[
        ("CreateRoomInvite", Either(&["spaces:write", "school:write"]), SignedIn),
        ("ListRoomInvites", Either(&["spaces:read", "school:read"]), SignedIn),
        ("RevokeRoomInvite", Either(&["spaces:write", "school:write"]), SignedIn),
        ("ResetRoomInvite", Either(&["spaces:write", "school:write"]), SignedIn),
        ("ListRoomInviteUses", Either(&["spaces:read", "school:read"]), SignedIn),
        ("PreviewRoomInvite", Either(&["spaces:read", "school:read"]), Anyone),
        ("JoinRoomByInvite", Either(&["spaces:write", "school:write"]), SignedIn),
    ]),
    // A device and its keys belong to a session: a token has none, and one
    // that could register devices would read every later secret message.
    ("tokuly.chat.v1.SecretTalkService", &[
        ("StartSecretTalk", Session, SignedIn),
        ("StartSecretGroup", Session, SignedIn),
        ("RegisterDevice", Session, SignedIn),
        ("ListDevices", Session, SignedIn),
        ("UploadKeyPackages", Session, SignedIn),
        ("GetGroup", Session, SignedIn),
        ("ListDeviceKeys", Session, SignedIn),
        ("ClaimKeyPackages", Session, SignedIn),
        ("Commit", Session, SignedIn),
        ("ReportEpoch", Session, SignedIn),
        ("ListCommits", Session, SignedIn),
        ("ListWelcomes", Session, SignedIn),
        ("DeleteWelcome", Session, SignedIn),
        ("SendEncrypted", Session, SignedIn),
        ("GetEncryptedAttachments", Session, SignedIn),
        ("ListUnsent", Session, SignedIn),
    ]),
    ("tokuly.chat.v1.AssistAdminService", &[
        ("GetAssistInstance", Session, Staff),
        ("UpdateAssistProvider", Session, StaffChange),
        ("SetDefaultAssistProvider", Session, StaffChange),
    ]),
    ("tokuly.dev.v1.TokenService", &[
        ("ListScopes", Any, Anyone),
        ("CreateToken", Session, SignedIn),
        ("ListTokens", Session, SignedIn),
        ("RevokeToken", Session, SignedIn),
        ("GetCurrentToken", Any, SignedIn),
    ]),
    // What a developer runs, for their own scripts and the applications they allow it. A redirect URI (UpdateApp) decides
    // who receives the codes of everybody who uses the application, and nothing is reviewed in between: that stays with
    // the session.
    ("tokuly.dev.v1.AppService", &[
        ("CreateApp", Session, SignedIn),
        ("UpdateApp", Session, SignedIn),
        ("GetApp", With(&["dev:apps"]), SignedIn),
        ("ListApps", With(&["dev:apps"]), SignedIn),
        ("DeleteApp", Session, SignedIn),
        ("RotateClientSecret", Session, SignedIn),
        ("ListAppUsers", Session, SignedIn),
        ("ListAppWebhookHosts", Session, SignedIn),
        // The developer's act: neither is for whoever allows the application, with its token.
        ("ProveAppWebhookHost", Own, SignedIn),
    ]),
    ("tokuly.dev.v1.AuthorizationService", &[
        // The card everybody sees, the application's own included.
        ("GetPublicApp", Any, Anyone),
        ("GetConsent", Session, SignedIn),
        ("ApproveAuthorization", Session, SignedIn),
        ("DenyAuthorization", Session, SignedIn),
        ("GetDeviceConsent", Session, SignedIn),
        ("ApproveDevice", Session, SignedIn),
        ("DenyDevice", Session, SignedIn),
        ("ListAuthorizedApps", Session, SignedIn),
        ("RevokeAuthorizedApp", Session, SignedIn),
    ]),
    ("tokuly.dev.v1.BotService", &[
        ("CreateBot", Session, SignedIn),
        ("GetBot", With(&["dev:apps"]), SignedIn),
        ("ListBots", With(&["dev:apps"]), SignedIn),
        ("UpdateBot", With(&["dev:apps"]), SignedIn),
        ("SetBotDisabled", With(&["dev:apps"]), SignedIn),
        ("DeleteBot", Session, SignedIn),
        ("CreateBotToken", Session, SignedIn),
        ("ListBotTokens", Session, SignedIn),
        ("RevokeBotToken", Session, SignedIn),
        // Handing an account over is not for a token, as minting its credentials is not.
        ("OfferBotTransfer", Session, SignedIn),
        ("ListBotTransfers", Session, SignedIn),
        ("AcceptBotTransfer", Session, SignedIn),
        ("CancelBotTransfer", Session, SignedIn),
    ]),
    // A token's calls reach the webhooks made with it, never the account's own (crates/dev/src/webhook_holders.rs).
    ("tokuly.dev.v1.WebhookService", &[
        ("ListEventTypes", Any, Anyone),
        ("CreateWebhook", Write, SignedIn),
        ("UpdateWebhook", Write, SignedIn),
        ("GetWebhook", Read, SignedIn),
        ("ListWebhooks", Read, SignedIn),
        ("DeleteWebhook", Write, SignedIn),
        ("RotateWebhookSecret", Write, SignedIn),
        ("PingWebhook", Write, SignedIn),
        ("ProveWebhookHost", Own, SignedIn),
        ("ListDeliveries", Read, SignedIn),
        ("GetDelivery", Read, SignedIn),
        ("ReplayDelivery", Write, SignedIn),
    ]),
    // A person's consent and a moderator's decision are not for a token. The manifest is: the review stands between it and
    // everybody but its owner.
    ("tokuly.dev.v1.MiniAppService", &[
        ("ListMiniAppScopes", Any, Anyone),
        ("GetDeveloperMode", Session, SignedIn),
        ("SetDeveloperMode", Session, SignedIn),
        ("GetMiniAppReview", With(&["dev:apps"]), SignedIn),
        ("SetMiniAppManifest", With(&["dev:apps"]), SignedIn),
        ("SubmitMiniApp", With(&["dev:apps"]), SignedIn),
        ("DeleteMiniApp", Session, SignedIn),
        // The store, to a token without anything of its person (their grants, their use, their side of 18).
        ("GetMiniApp", Any, SignedIn),
        ("ListMiniApps", Any, SignedIn),
        ("OpenMiniApp", Session, SignedIn),
        ("ListMyMiniApps", Session, SignedIn),
        ("RemoveMiniApp", Session, SignedIn),
        ("AuthorizeMiniApp", Session, SignedIn),
        ("GrantMiniApp", Session, SignedIn),
        ("RevokeMiniAppGrant", Session, SignedIn),
        ("GetMiniAppPeople", Session, SignedIn),
    ]),
    ("tokuly.dev.v1.MiniAppReviewService", &[
        ("ListMiniAppReviews", Session, Staff),
        ("ReviewMiniApp", Session, StaffChange),
        ("MarkMiniApp", Session, StaffChange),
        ("TakeDownMiniApp", Session, StaffChange),
    ]),
    // Asking is the application's; paying is the person's own, with their session.
    ("tokuly.dev.v1.AppPaymentService", &[
        ("RequestAppPayment", With(&["wallet:write"]), SignedIn),
        // The handler tells the payer's token of this application from every other.
        ("GetAppPayment", Any, SignedIn),
        ("ConfirmAppPayment", Session, SignedIn),
        ("DeclineAppPayment", Session, SignedIn),
        ("RefundAppPayment", With(&["wallet:write"]), SignedIn),
        ("ListAppPayments", With(&["wallet:read"]), SignedIn),
    ]),
    ("tokuly.dev.v1.ReferenceService", &[
        ("ListServices", Any, Anyone),
        ("GetMethod", Any, Anyone),
    ]),
    ("tokuly.dev.v1.UsageService", &[
        ("GetUsage", Read, SignedIn),
    ]),
    ("tokuly.emoji.v1.EmojiService", &[
        ("GetCatalog", Read, Anyone),
        ("GetCatalogChanges", Read, Anyone),
        ("SearchEmoji", Read, Anyone),
        ("ListPopularEmoji", Read, Anyone),
        ("ListNewestEmoji", Read, Anyone),
        ("GetEmoji", Read, Anyone),
        ("ListCategories", Read, Anyone),
        ("ListAuthorEmoji", Read, Anyone),
        ("GetDeck", Read, SignedIn),
        ("SetDeck", Write, SignedIn),
        ("ResetDeck", Write, SignedIn),
        ("RecordUse", Write, SignedIn),
        ("ListRecentEmoji", Read, SignedIn),
        ("ClearRecentEmoji", Write, SignedIn),
    ]),
    ("tokuly.emoji.v1.EmojiSubmissionService", &[
        ("GetSubmitterProfile", Read, SignedIn),
        ("CheckName", Read, SignedIn),
        ("SubmitEmoji", Write, SignedIn),
        ("UpdateSubmission", Write, SignedIn),
        ("WithdrawSubmission", Write, SignedIn),
        ("ListMySubmissions", Read, SignedIn),
    ]),
    ("tokuly.emoji.v1.EmojiAdminService", &[
        ("ListReviewQueue", Session, Staff),
        ("ApproveEmoji", Session, StaffChange),
        ("RejectEmoji", Session, StaffChange),
        ("ListEmoji", Session, Staff),
        ("AddEmoji", Session, StaffChange),
        ("UpdateEmoji", Session, StaffChange),
        ("DisableEmoji", Session, StaffChange),
        ("EnableEmoji", Session, StaffChange),
        ("DeleteEmoji", Session, StaffChange),
        ("BulkUpdateEmoji", Session, StaffChange),
        ("BulkDeleteEmoji", Session, StaffChange),
        ("SetSubmitterTrusted", Session, StaffChange),
        ("ListTrustedSubmitters", Session, Staff),
        ("CreateCategory", Session, StaffChange),
        ("RenameCategory", Session, StaffChange),
        ("ReorderCategories", Session, StaffChange),
        ("DeleteCategory", Session, StaffChange),
        ("StartImport", Session, StaffChange),
        ("GetImport", Session, Staff),
        ("ListImports", Session, Staff),
        ("StartExport", Session, StaffChange),
        ("GetExport", Session, Staff),
        ("ListExports", Session, Staff),
    ]),
    ("tokuly.engagement.v1.CommentService", &[
        ("ListComments", Read, Guest),
        ("ListReplies", Read, Guest),
        ("GetComment", Read, Guest),
        ("CreateComment", Write, SignedIn),
        ("UpdateComment", Write, SignedIn),
        ("DeleteComment", Write, SignedIn),
        ("PinComment", Write, SignedIn),
        ("UnpinComment", Write, SignedIn),
        ("SetCommentHeart", Write, SignedIn),
        ("ListMyComments", Read, SignedIn),
    ]),
    ("tokuly.engagement.v1.CommentModerationService", &[
        ("ListReceivedComments", Read, SignedIn),
        ("ApproveComment", Write, SignedIn),
        ("HideComment", Write, SignedIn),
        ("GetModerationSettings", Read, SignedIn),
        ("UpdateModerationSettings", Write, SignedIn),
        ("BlockCommenter", Write, SignedIn),
        ("UnblockCommenter", Write, SignedIn),
        ("ListBlockedCommenters", Read, SignedIn),
    ]),
    ("tokuly.engagement.v1.ReactionService", &[
        ("SetReaction", Write, SignedIn),
        ("RemoveReaction", Write, SignedIn),
        ("ListReactions", Read, Guest),
        ("ListMyReactions", Read, SignedIn),
        ("GetReactionSettings", Read, SignedIn),
        ("UpdateReactionSettings", Write, SignedIn),
    ]),
    ("tokuly.engagement.v1.BookmarkService", &[
        ("AddBookmark", Write, SignedIn),
        ("RemoveBookmark", Write, SignedIn),
        // What somebody shows to everybody; what the caller saved takes signing in.
        ("ListBookmarks", Read, Guest),
        ("ListCollections", Read, SignedIn),
        ("ListPublicCollections", Read, Guest),
        ("ListSubjectCollections", Read, Guest),
        ("GetCollection", Read, Guest),
        ("CreateCollection", Write, SignedIn),
        ("UpdateCollection", Write, SignedIn),
        ("DeleteCollection", Write, SignedIn),
    ]),
    ("tokuly.engagement.v1.EngagementService", &[
        ("GetEngagement", Read, Guest),
        ("BatchGetEngagement", Read, Guest),
        ("RecordShare", Write, Guest),
        ("GetShareStats", Read, SignedIn),
        ("ResolveLinks", Read, Guest),
    ]),
    ("tokuly.engagement.v1.ReportService", &[
        ("CreateReport", Write, SignedIn),
        // A report about a chat message quotes it.
        ("ListMyReports", With(&["engagement:read", "chat:read"]), SignedIn),
    ]),
    // Taking the account onto other servers, or giving it a new key, is the
    // person's own decision: an application cannot make it for them.
    ("tokuly.federation.v1.FederationService", &[
        ("GetFederationSettings", Read, SignedIn),
        ("UpdateFederationSettings", Session, SignedIn),
        ("RotateFederationKey", Session, SignedIn),
        ("ListRemoteFollowers", Read, SignedIn),
        ("RemoveRemoteFollower", Write, SignedIn),
        ("ListRemoteFollowRequests", Read, SignedIn),
        ("RespondRemoteFollowRequest", Write, SignedIn),
        // Following elsewhere is as following here: an application may do it.
        ("LookUpRemoteAccount", Read, SignedIn),
        ("FollowRemoteAccount", Write, SignedIn),
        ("UnfollowRemoteAccount", Write, SignedIn),
        ("ListRemoteFollowing", Read, SignedIn),
        ("BlockRemoteAccount", Write, SignedIn),
        ("UnblockRemoteAccount", Write, SignedIn),
        ("HideRemoteServer", Write, SignedIn),
        ("UnhideRemoteServer", Write, SignedIn),
        ("ListHiddenRemoteServers", Read, SignedIn),
        // Moving takes every follower elsewhere, and naming another account lets
        // that one send its own here: the person's decision alone.
        ("GetMoveSettings", Session, SignedIn),
        ("AddAccountAlias", Session, SignedIn),
        ("RemoveAccountAlias", Session, SignedIn),
        ("CheckMoveTarget", Session, SignedIn),
        ("MoveAccount", Session, SignedIn),
        ("UndoAccountMove", Session, SignedIn),
    ]),
    // Moderating other servers is staff work: no token does it.
    ("tokuly.federation.v1.FederationAdminService", &[
        ("ListInstances", Session, Staff),
        ("SetInstancePolicy", Session, StaffChange),
        ("ListInstanceActions", Session, Staff),
    ]),
    ("tokuly.feed.v1.ActivityService", &[
        ("ListMyActivity", With(&["feed:read", "geo:read"]), SignedIn),
        ("DeleteActivity", Write, SignedIn),
        ("ClearActivity", Write, SignedIn),
        ("ListUserActivity", With(&["feed:read", "geo:read"]), Guest),
        ("ListFriendsActivity", With(&["feed:read", "geo:read"]), SignedIn),
        ("GetActivityPreferences", Read, SignedIn),
        ("SetActivityKindVisibility", Write, SignedIn),
    ]),
    ("tokuly.feed.v1.HappeningService", &[
        ("ListHappenings", With(&["feed:read", "geo:read"]), SignedIn),
        ("LookAtMap", Write, SignedIn),
        ("MarkOpenedOnMap", Write, SignedIn),
    ]),
    ("tokuly.feed.v1.MapStoryService", &[
        ("ListMapStories", With(&["feed:read", "geo:read"]), SignedIn),
        ("GetMapStoryTray", With(&["feed:read", "geo:read"]), SignedIn),
        ("MarkMapStorySeen", Write, SignedIn),
    ]),
    ("tokuly.feed.v1.HomeFeedService", &[
        ("ListHomeFeed", With(&["feed:read", "geo:read"]), SignedIn),
    ]),
    ("tokuly.feed.v1.NewsService", &[
        ("ListNews", Read, Guest),
        ("GetNewsArticle", Read, Guest),
        ("RecordNewsClick", Write, Guest),
        ("SendNewsFeedback", Write, SignedIn),
        ("ListNewsTags", Read, Guest),
        ("ResetNewsInterests", Write, SignedIn),
        ("ListNewsSources", Read, Guest),
        // What a person lets their clicks be used for: theirs to decide, not an application's.
        ("GetNewsTrainingConsent", Session, SignedIn),
        ("SetNewsTrainingConsent", Session, SignedIn),
    ]),
    ("tokuly.feed.v1.NewsAdminService", &[
        ("ListManagedNewsSources", Session, Staff),
        ("CreateNewsSource", Session, StaffChange),
        ("UpdateNewsSource", Session, StaffChange),
        ("DeleteNewsSource", Session, StaffChange),
        ("RefreshNewsSources", Session, StaffChange),
        ("RemoveNewsArticle", Session, StaffChange),
    ]),
    ("tokuly.feed.v1.RecapService", &[
        ("GetRecap", With(&["feed:read", "geo:read"]), SignedIn),
    ]),
    ("tokuly.geo.v1.LocationService", &[
        ("ReportLocations", Write, SignedIn),
        ("StopSharing", Write, SignedIn),
        ("ListFriendLocations", Read, SignedIn),
        ("WatchFriendLocations", Read, SignedIn),
        ("GetMyLocation", Read, SignedIn),
        ("GetGhostSettings", Read, SignedIn),
        ("SetGhostMode", Write, SignedIn),
        ("ListGatherings", Read, SignedIn),
        ("CreateLiveShare", Write, SignedIn),
        ("ListLiveShares", Read, SignedIn),
        ("RevokeLiveShare", Write, SignedIn),
        ("GetLiveShare", Read, Anyone),
        ("WatchLiveShare", Read, Anyone),
    ]),
    ("tokuly.geo.v1.PlaceService", &[
        ("ListMyPlaces", Read, SignedIn),
        ("CreatePlace", Write, SignedIn),
        ("UpdatePlace", Write, SignedIn),
        ("DeletePlace", Write, SignedIn),
        ("GetPlace", Read, SignedIn),
        ("SearchPlaces", Read, SignedIn),
        ("ListPlaceSuggestions", Read, SignedIn),
        ("DismissPlaceSuggestion", Write, SignedIn),
        ("ListFavoritePlaces", Read, SignedIn),
        ("ReverseGeocode", Read, SignedIn),
        ("CheckIn", Write, SignedIn),
    ]),
    ("tokuly.geo.v1.HistoryService", &[
        ("ListVisits", Read, SignedIn),
        ("ListActiveDays", Read, SignedIn),
        ("GetDay", Read, SignedIn),
        ("GetRoute", Read, SignedIn),
        ("SetDayMemo", Write, SignedIn),
        ("ListNights", Read, SignedIn),
        ("GetStats", Read, SignedIn),
        ("DeleteHistory", Write, SignedIn),
    ]),
    ("tokuly.geo.v1.FootprintService", &[
        ("GetCells", Read, SignedIn),
        ("GetTurf", Read, SignedIn),
        ("GetStats", Read, SignedIn),
        ("GetLeaderboard", Read, SignedIn),
        ("GetRecap", Read, SignedIn),
    ]),
    // Location history from before Tokuly: bringing it in is a power of its
    // own, which the words of `geo:write` do not say. A token finds only what
    // its own access brought in; who else sees it is the person's decision.
    ("tokuly.geo.v1.ImportService", &[
        ("StartImport", With(&["geo:import"]), SignedIn),
        ("GetImport", With(&["geo:import"]), SignedIn),
        ("ListImports", With(&["geo:import"]), SignedIn),
        ("SetImportShared", Session, SignedIn),
        ("CancelImport", With(&["geo:import"]), SignedIn),
        ("UndoImport", With(&["geo:import"]), SignedIn),
    ]),
    ("tokuly.geo.v1.TripService", &[
        ("StartTrip", Write, SignedIn),
        ("EndTrip", Write, SignedIn),
        ("GetTrip", Read, SignedIn),
        ("ListActiveTrips", Read, SignedIn),
        ("ListPlanTrips", Read, SignedIn),
        ("GetDirections", Read, SignedIn),
    ]),
    // A mini app on the map may show and open its person's drops. Leaving one says
    // where to go to friends who are then told, and looks like the person's own
    // act: that takes the person, in the apps themselves, and so does taking one back.
    ("tokuly.geo.v1.DropService", &[
        ("CreateDrop", Session, SignedIn),
        ("GetDropGiftTerms", Read, SignedIn),
        ("DeleteDrop", Session, SignedIn),
        ("GetDrop", Read, SignedIn),
        ("OpenDrop", Write, SignedIn),
        ("ListDropOpenings", Read, SignedIn),
    ]),
    ("tokuly.geo.v1.WhereService", &[("RemoveWhere", Write, SignedIn)]),
    ("tokuly.geo.v1.SafetyService", &[
        ("CreatePlaceAlert", Write, SignedIn),
        ("RespondPlaceAlert", Write, SignedIn),
        ("ListPlaceAlerts", Read, SignedIn),
        ("DeletePlaceAlert", Write, SignedIn),
        ("TriggerSos", Session, SignedIn),
        ("ResolveSos", Session, SignedIn),
        ("GetActiveSos", Read, SignedIn),
    ]),
    ("tokuly.identity.v1.AuthService", &[
        ("SignUp", Session, Anyone),
        ("SignIn", Session, Anyone),
        ("RefreshToken", Session, Anyone),
        ("SignOut", Session, Anyone),
        // What an application asks before it changes the handle (`UpdateProfile`).
        ("CheckHandle", Read, Anyone),
        ("GetChallenge", Session, Anyone),
        // Says only what the server supports; nothing about anyone.
        ("GetAuthCapabilities", Any, Anyone),
        ("BeginPasskeyRegistration", Session, SignedIn),
        ("FinishPasskeyRegistration", Session, SignedIn),
        ("BeginPasskeySignIn", Session, Anyone),
        ("FinishPasskeySignIn", Session, Anyone),
        ("RequestEmailVerification", Session, SignedIn),
        ("VerifyEmail", Session, Anyone),
        ("RequestPasswordReset", Session, Anyone),
        ("ResetPassword", Session, Anyone),
        ("StartDeviceLogin", Session, Anyone),
        ("PollDeviceLogin", Session, Anyone),
        ("GetDeviceLogin", Session, SignedIn),
        ("ApproveDeviceLogin", Session, SignedIn),
        // Holding and switching the accounts of a device is credential handling.
        ("ListDeviceAccounts", Session, Anyone),
        ("SwitchAccount", Session, Anyone),
        ("RemoveDeviceAccount", Session, Anyone),
        // Turns the caller's session into a web session: minting credentials.
        ("CreateWebHandoff", Session, SignedIn),
    ]),
    ("tokuly.identity.v1.AccountService", &[
        ("GetMe", Read, SignedIn),
        ("UpdateProfile", Write, SignedIn),
        ("SetStatus", Write, SignedIn),
        ("GetSettings", Read, SignedIn),
        ("UpdateSettings", Write, SignedIn),
        // The person's own answer, which decides what they are shown and may spend.
        ("SetBirthdate", Session, SignedIn),
        ("GetBirthdate", Session, SignedIn),
        ("PreviewBirthdateChange", Session, SignedIn),
        ("ChangeBirthdate", Session, SignedIn),
        ("ChangePassword", Session, SignedIn),
        ("ChangeEmail", Session, SignedIn),
        ("ListSessions", Session, SignedIn),
        ("RevokeSession", Session, SignedIn),
        ("ListPasskeys", Session, SignedIn),
        ("DeletePasskey", Session, SignedIn),
        ("BeginTotpSetup", Session, SignedIn),
        ("EnableTotp", Session, SignedIn),
        ("DisableTotp", Session, SignedIn),
        ("ListSecurityEvents", Session, SignedIn),
        ("RequestAccountDeletion", Session, Suspended),
        ("CancelAccountDeletion", Session, Suspended),
        ("RequestDataExport", Session, SignedIn),
        ("ListDataExports", Session, SignedIn),
        ("ListConnections", Session, SignedIn),
        ("BeginConnection", Session, SignedIn),
        ("FinishConnection", Session, SignedIn),
        ("DeleteConnection", Session, SignedIn),
        ("UpdateProfileExtras", Write, SignedIn),
        ("PinSong", Write, SignedIn),
        ("RecheckProfileLinks", Write, SignedIn),
        ("AgreeToTerms", Session, SignedIn),
    ]),
    ("tokuly.identity.v1.ProfileService", &[
        ("GetProfile", With(&["identity:read", "geo:read"]), Guest),
        ("BatchGetUsers", Read, Guest),
        ("SearchUsers", Read, Guest),
        ("RecordProfileView", Write, SignedIn),
        ("GetProfileViews", Read, SignedIn),
        ("ListProfilePrompts", Read, Guest),
        ("SuggestProfileTags", Read, Guest),
    ]),
    ("tokuly.media.v1.MediaService", &[
        ("CreateUpload", Write, SignedIn),
        ("GetUploadParts", Write, SignedIn),
        ("CompleteUpload", Write, SignedIn),
        ("AbortUpload", Write, SignedIn),
        ("GetAsset", Read, SignedIn),
        ("BatchGetAssets", Read, SignedIn),
        ("WatchAsset", Read, SignedIn),
        ("DeleteAsset", Write, SignedIn),
        ("GetLinkPreview", Read, SignedIn),
        // Sends a picture and gets its subject back; nothing is kept. Writing, like an upload.
        ("CutOutSubject", Write, SignedIn),
    ]),
    ("tokuly.notes.v1.NoteService", &[
        ("GetNoteRules", Read, Guest),
        ("AgreeToNoteRules", Write, SignedIn),
        ("CreateNote", Write, SignedIn),
        ("DeleteNote", Write, SignedIn),
        ("SetNoteVisibility", Write, SignedIn),
        ("AskBotAgain", Write, SignedIn),
        ("PinNote", Write, SignedIn),
        ("UnpinNote", Write, SignedIn),
        ("GetNote", Read, Guest),
        ("BatchGetNotes", Read, Guest),
        ("GetNoteThread", Read, Guest),
        ("ListNoteQuotes", Read, Guest),
        ("RecordNoteViews", Write, Guest),
        ("LikeNote", Write, SignedIn),
        ("UnlikeNote", Write, SignedIn),
        ("RenoteNote", Write, SignedIn),
        ("UndoRenote", Write, SignedIn),
        ("ListNoteLikers", Read, Guest),
        ("ListNoteRenoters", Read, Guest),
        ("GetHomeTimeline", Read, SignedIn),
        ("GetFollowingTimeline", Read, SignedIn),
        ("GetGlobalTimeline", Read, Guest),
        ("GetUserTimeline", Read, Guest),
        ("GetHashtagTimeline", Read, Guest),
        ("GetMentionsTimeline", Read, SignedIn),
        ("ListTrendingHashtags", Read, Guest),
        ("SearchHashtags", Read, Guest),
        ("ListTrendingNotes", Read, Guest),
        ("EditNote", Write, SignedIn),
        ("ListNoteEdits", Read, Guest),
        ("RedraftNote", Write, SignedIn),
        ("VotePoll", Write, SignedIn),
        ("GetPoll", Read, Guest),
        ("GetNoteAnalytics", Read, SignedIn),
    ]),
    ("tokuly.notes.v1.NoteDraftService", &[
        ("SaveDraft", Write, SignedIn),
        ("GetDraft", Read, SignedIn),
        ("ListDrafts", Read, SignedIn),
        ("DeleteDraft", Write, SignedIn),
        ("PublishDraft", Write, SignedIn),
    ]),
    ("tokuly.notes.v1.NoteMuteService", &[
        ("GetMuteSettings", Read, SignedIn),
        ("UpdateMutedWords", Write, SignedIn),
        ("MuteThread", Write, SignedIn),
        ("UnmuteThread", Write, SignedIn),
        ("HideRenotesFrom", Write, SignedIn),
        ("ShowRenotesFrom", Write, SignedIn),
    ]),
    ("tokuly.notes.v1.NoteListService", &[
        ("CreateList", Write, SignedIn),
        ("UpdateList", Write, SignedIn),
        ("DeleteList", Write, SignedIn),
        ("GetList", Read, Guest),
        ("ListLists", Read, Guest),
        ("ListFollowedLists", Read, SignedIn),
        ("ListListsContainingMe", Read, SignedIn),
        ("AddListMembers", Write, SignedIn),
        ("RemoveListMembers", Write, SignedIn),
        ("ListListMembers", Read, Guest),
        ("LeaveList", Write, SignedIn),
        ("FollowList", Write, SignedIn),
        ("UnfollowList", Write, SignedIn),
        ("GetListTimeline", Read, Guest),
    ]),
    ("tokuly.notes.v1.AntennaService", &[
        ("CreateAntenna", Write, SignedIn),
        ("UpdateAntenna", Write, SignedIn),
        ("DeleteAntenna", Write, SignedIn),
        ("GetAntenna", Read, SignedIn),
        ("ListAntennas", Read, SignedIn),
        ("GetAntennaTimeline", Read, SignedIn),
    ]),
    ("tokuly.notes.v1.NoteChannelService", &[
        ("CreateChannel", Write, SignedIn),
        ("UpdateChannel", Write, SignedIn),
        ("ArchiveChannel", Write, SignedIn),
        ("GetChannel", Read, Guest),
        ("ListChannels", Read, Guest),
        ("FollowChannel", Write, SignedIn),
        ("UnfollowChannel", Write, SignedIn),
        ("AddChannelModerator", Write, SignedIn),
        ("RemoveChannelModerator", Write, SignedIn),
        ("ListChannelModerators", Read, Guest),
        ("PinChannelNote", Write, SignedIn),
        ("UnpinChannelNote", Write, SignedIn),
        ("RemoveChannelNote", Write, SignedIn),
        ("GetChannelTimeline", Read, Guest),
    ]),
    ("tokuly.notes.v1.StoryService", &[
        ("CreateStory", Write, SignedIn),
        ("DeleteStory", Write, SignedIn),
        ("GetStory", Read, SignedIn),
        ("GetStoryTray", Read, SignedIn),
        ("ListUserStories", Read, SignedIn),
        ("MarkStoryViewed", Write, SignedIn),
        ("ListStoryViewers", Read, SignedIn),
        ("ReactToStory", Write, SignedIn),
        ("RemoveStoryReaction", Write, SignedIn),
        ("GetStoryCalendar", Read, SignedIn),
        ("ListArchivedStories", Read, SignedIn),
        ("CreateHighlight", Write, SignedIn),
        ("UpdateHighlight", Write, SignedIn),
        ("DeleteHighlight", Write, SignedIn),
        ("ReorderHighlights", Write, SignedIn),
        ("ListHighlights", Read, SignedIn),
        ("GetHighlight", Read, SignedIn),
    ]),
    ("tokuly.notify.v1.InboxService", &[
        ("ListNotifications", With(&["notify:read", "chat:read", "geo:read"]), SignedIn),
        ("GetUnreadCount", Read, SignedIn),
        ("MarkRead", Write, SignedIn),
        ("DeleteNotifications", Write, SignedIn),
        ("ClearNotifications", Write, SignedIn),
    ]),
    ("tokuly.notify.v1.PreferencesService", &[
        ("GetPreferences", Read, SignedIn),
        ("UpdatePreferences", Write, SignedIn),
        ("PausePush", Write, SignedIn),
        ("ResumePush", Write, SignedIn),
        ("MuteUser", Write, SignedIn),
        ("UnmuteUser", Write, SignedIn),
        ("ListMutedUsers", Read, SignedIn),
    ]),
    ("tokuly.notify.v1.PushService", &[
        ("GetPushConfig", Read, Anyone),
        ("RegisterDevice", Session, SignedIn),
        ("UnregisterDevice", Session, Anyone),
        ("ListDevices", Session, SignedIn),
        ("SendTestPush", Write, SignedIn),
    ]),
    ("tokuly.realtime.v1.RealtimeService", &[
        ("GetEndpoints", Read, Anyone),
    ]),
    ("tokuly.school.v1.SchoolService", &[
        ("GetSchoolSettings", Read, SignedIn),
        ("UpdateSchoolSettings", Write, SignedIn),
    ]),
    ("tokuly.school.v1.TimetableService", &[
        ("ListLayoutPresets", Read, SignedIn),
        ("ListSubjects", Read, SignedIn),
        ("CreateSubject", Write, SignedIn),
        ("UpdateSubject", Write, SignedIn),
        ("DeleteSubject", Write, SignedIn),
        ("ListTerms", Read, SignedIn),
        ("GetTerm", Read, SignedIn),
        ("CreateTerm", Write, SignedIn),
        ("UpdateTerm", Write, SignedIn),
        ("DeleteTerm", Write, SignedIn),
        ("PutTimetableEntries", Write, SignedIn),
        ("DeleteTimetableEntries", Write, SignedIn),
        ("CreateTimetableChange", Write, SignedIn),
        ("DeleteTimetableChange", Write, SignedIn),
        ("CreateDayOverride", Write, SignedIn),
        ("DeleteDayOverride", Write, SignedIn),
        ("GetDay", Read, SignedIn),
        ("ListDays", Read, SignedIn),
        ("GetNow", Read, SignedIn),
        ("ListFriendTimetables", Read, SignedIn),
        ("GetFriendTimetable", Read, SignedIn),
        ("CopyFriendTimetable", Write, SignedIn),
        ("FindCommonFreePeriods", Read, SignedIn),
    ]),
    ("tokuly.school.v1.StudyService", &[
        ("StartStudySession", Write, SignedIn),
        ("PauseStudySession", Write, SignedIn),
        ("ResumeStudySession", Write, SignedIn),
        ("StopStudySession", Write, SignedIn),
        ("HeartbeatStudySession", Write, SignedIn),
        ("SkipStudyPhase", Write, SignedIn),
        ("GetCurrentStudySession", Read, SignedIn),
        ("LogStudySession", Write, SignedIn),
        ("UpdateStudySession", Write, SignedIn),
        ("DeleteStudySession", Write, SignedIn),
        ("ListStudySessions", Read, SignedIn),
        ("GetStudySummary", Read, SignedIn),
        ("GetStudyProgress", Read, SignedIn),
        ("GetStudyHeatmap", Read, SignedIn),
        ("ListStudyingFriends", Read, SignedIn),
        ("GetStudyRanking", Read, SignedIn),
        ("CheerStudy", Write, SignedIn),
        ("ListStudyCheers", Read, SignedIn),
    ]),
    ("tokuly.school.v1.StudyRoomService", &[
        ("CreateStudyRoom", Write, SignedIn),
        ("GetStudyRoom", Read, SignedIn),
        ("UpdateStudyRoom", Write, SignedIn),
        ("CloseStudyRoom", Write, SignedIn),
        ("ListStudyRooms", Read, SignedIn),
        ("JoinStudyRoom", Write, SignedIn),
        ("LeaveStudyRoom", Write, SignedIn),
        ("SetStudyRoomSubject", Write, SignedIn),
        ("ControlStudyRoomTimer", Write, SignedIn),
        ("SendStudyRoomReaction", Write, SignedIn),
        ("InviteToStudyRoom", Write, SignedIn),
        ("UninviteFromStudyRoom", Write, SignedIn),
        ("RemoveStudyRoomMember", Write, SignedIn),
    ]),
    ("tokuly.school.v1.ExamService", &[
        ("ListExams", Read, SignedIn),
        ("GetExam", Read, SignedIn),
        ("CreateExam", Write, SignedIn),
        ("UpdateExam", Write, SignedIn),
        ("DeleteExam", Write, SignedIn),
        ("PutExamSubject", Write, SignedIn),
        ("DeleteExamSubject", Write, SignedIn),
        ("SetExamResult", Write, SignedIn),
    ]),
    ("tokuly.school.v1.AssignmentService", &[
        ("ListAssignments", Read, SignedIn),
        ("CreateAssignment", Write, SignedIn),
        ("UpdateAssignment", Write, SignedIn),
        ("DeleteAssignment", Write, SignedIn),
    ]),
    ("tokuly.search.v1.SearchService", &[
        ("Search", Read, Guest),
        ("Suggest", Read, Guest),
        ("GetTrending", Read, Guest),
        ("ListRecentSearches", Read, SignedIn),
        ("DeleteRecentSearch", Write, SignedIn),
        ("ClearRecentSearches", Write, SignedIn),
        ("SetHistoryPaused", Write, SignedIn),
    ]),
    ("tokuly.search.v1.SearchAdminService", &[
        ("GetIndexStats", Session, Staff),
        ("Reindex", Session, StaffChange),
        ("DeleteDocument", Session, StaffChange),
        ("ListBlockedTerms", Session, Staff),
        ("AddBlockedTerm", Session, StaffChange),
        ("RemoveBlockedTerm", Session, StaffChange),
        ("ListSynonymGroups", Session, Staff),
        ("SaveSynonymGroup", Session, StaffChange),
        ("DeleteSynonymGroup", Session, StaffChange),
    ]),
    ("tokuly.social.v1.FriendService", &[
        ("SendFriendRequest", Write, SignedIn),
        ("CancelFriendRequest", Write, SignedIn),
        ("RespondFriendRequest", Write, SignedIn),
        ("ListFriendRequests", Read, SignedIn),
        ("ListFriends", Read, SignedIn),
        ("RemoveFriend", Write, SignedIn),
        ("GetFriendship", Read, SignedIn),
        // What they listen to is on their profile, which is `identity:read`.
        ("ListFriendsPlaying", With(&["identity:read", "social:read"]), SignedIn),
        ("UpdateFriendPrefs", Write, SignedIn),
        ("ListBestFriends", Read, SignedIn),
        ("ListSuggestions", Read, SignedIn),
        ("DismissSuggestion", Write, SignedIn),
        ("MatchContacts", Write, SignedIn),
        ("ForgetContactMatches", Write, SignedIn),
        ("BlockUser", Write, SignedIn),
        ("UnblockUser", Write, SignedIn),
        ("ListBlockedUsers", Read, SignedIn),
        ("GetMyInvite", Read, SignedIn),
        ("ResetMyInvite", Write, SignedIn),
        ("ResolveInvite", Read, Anyone),
        ("ListIntros", Read, SignedIn),
        ("DiscoverNearby", With(&["social:write", "geo:read"]), SignedIn),
    ]),
    ("tokuly.social.v1.InteractionService", &[
        ("Bump", With(&["social:write", "geo:write"]), SignedIn),
        ("ListBumps", With(&["social:read", "geo:read"]), SignedIn),
        ("Buzz", Write, SignedIn),
        ("Knock", Write, SignedIn),
        ("SendMapReaction", With(&["social:write", "geo:read"]), SignedIn),
        ("ListPendingMapReactions", With(&["social:read", "geo:read"]), SignedIn),
        ("AckMapReactions", Write, SignedIn),
        ("RecordMapView", With(&["social:write", "geo:read"]), SignedIn),
        ("GetMapViews", With(&["social:read", "geo:read"]), SignedIn),
    ]),
    ("tokuly.social.v1.FollowService", &[
        ("Follow", Write, SignedIn),
        ("Unfollow", Write, SignedIn),
        ("RemoveFollower", Write, SignedIn),
        ("ListFollowRequests", Read, SignedIn),
        ("RespondFollowRequest", Write, SignedIn),
        ("CancelFollowRequest", Write, SignedIn),
        ("ListFollows", Read, SignedIn),
        ("GetFollowSummary", Read, SignedIn),
        ("UpdateFollowPrefs", Write, SignedIn),
        ("GetFollowSettings", Read, SignedIn),
        ("UpdateFollowSettings", Write, SignedIn),
        ("ListFollowSuggestions", Read, SignedIn),
        ("DismissFollowSuggestion", Write, SignedIn),
    ]),
    ("tokuly.social.v1.CircleService", &[
        ("ListCircles", Read, SignedIn),
        ("GetCircle", Read, SignedIn),
        ("CreateCircle", Write, SignedIn),
        ("UpdateCircle", Write, SignedIn),
        ("DeleteCircle", Write, SignedIn),
        ("ReorderCircles", Write, SignedIn),
        ("AddCircleMembers", Write, SignedIn),
        ("RemoveCircleMembers", Write, SignedIn),
        ("ListCircleMembers", Read, SignedIn),
        ("ListCircleCandidates", Read, SignedIn),
    ]),
    ("tokuly.stamp.v1.StampStoreService", &[
        ("GetStoreHome", Read, Guest),
        ("ListStorePacks", Read, Guest),
        ("SearchPacks", Read, Guest),
        ("ListPopularTags", Read, Guest),
        ("ListCreatorPacks", Read, Guest),
        ("GetPack", Read, Guest),
        ("GetStamp", Read, Guest),
    ]),
    ("tokuly.stamp.v1.StampLibraryService", &[
        ("GetLibrary", Read, SignedIn),
        ("ListInstalledPacks", Read, SignedIn),
        ("InstallPack", Write, SignedIn),
        ("UninstallPack", Write, SignedIn),
        ("ReorderInstalledPacks", Write, SignedIn),
        // Coins leave the account: spending takes the wallet scope, whatever is bought.
        ("PurchasePack", With(&["stamp:write", "wallet:write"]), SignedIn),
        ("ListPurchasedPacks", Read, SignedIn),
        ("ListFavoriteStamps", Read, SignedIn),
        ("FavoriteStamp", Write, SignedIn),
        ("UnfavoriteStamp", Write, SignedIn),
        ("ListRecentStamps", Read, SignedIn),
        ("ClearRecentStamps", Write, SignedIn),
        ("SaveStamp", Write, SignedIn),
        ("CreatePersonalStamp", Write, SignedIn),
        ("ListPersonalStamps", Read, SignedIn),
        ("UpdatePersonalStamp", Write, SignedIn),
        ("DeletePersonalStamp", Write, SignedIn),
        ("ReorderPersonalStamps", Write, SignedIn),
        ("SearchLibraryStamps", Read, SignedIn),
        ("ListUsageLog", Read, SignedIn),
    ]),
    ("tokuly.stamp.v1.StampStudioService", &[
        ("GetCreatorProfile", Read, SignedIn),
        ("ListMyPacks", Read, SignedIn),
        ("CreatePack", Write, SignedIn),
        ("UpdatePack", Write, SignedIn),
        ("DeletePack", Write, SignedIn),
        ("AddStamps", Write, SignedIn),
        ("UpdateStamp", Write, SignedIn),
        ("RemoveStamp", Write, SignedIn),
        ("ReorderStamps", Write, SignedIn),
        ("SubmitPack", Write, SignedIn),
        ("UnpublishPack", Write, SignedIn),
        ("GetPackStats", Read, SignedIn),
    ]),
    ("tokuly.stamp.v1.StampReviewService", &[
        ("ListReviewQueue", Session, Staff),
        ("ApprovePack", Session, StaffChange),
        ("RejectPack", Session, StaffChange),
        ("SetCreatorTrusted", Session, StaffChange),
        // A mark staff gave themselves, one yes or no.
        ("GetCreatorTrusted", Session, Staff),
        ("SetPackFeatured", Session, StaffChange),
    ]),
    ("tokuly.live.v1.LiveStreamService", &[
        ("CreateStream", Write, SignedIn),
        ("UpdateStream", Write, SignedIn),
        ("DeleteStream", Write, SignedIn),
        // The page without a playback token: tokens of restricted streams go to sessions only.
        ("GetStream", Read, Guest),
        ("ListChannelStreams", Read, Guest),
        ("ListLiveStreams", Read, Guest),
        ("ListUpcomingStreams", Read, Guest),
        ("ListSubscribedStreams", Read, SignedIn),
        // Which friends are on air, friends-only streams included.
        ("ListFriendStreams", With(&["live:read", "social:read"]), SignedIn),
        // The stream key and the ingest URLs that carry it.
        ("GetIngestInfo", With(&["live:broadcast"]), SignedIn),
        ("RotateStreamKey", With(&["live:broadcast"]), SignedIn),
        // Going on air.
        ("StartStream", With(&["live:broadcast"]), SignedIn),
        ("EndStream", Write, SignedIn),
        ("SetReminder", Write, SignedIn),
        // Puts the account into the audience; the answer carries no playback token.
        ("ReportWatching", Write, Guest),
        // Who is watching.
        ("ListViewers", Read, SignedIn),
        // Ends the stream and sends its whole audience to someone else's, which the words of `live:write` do not say.
        ("RaidStream", With(&["live:broadcast"]), SignedIn),
        // Whose raids the caller's channel takes.
        ("GetRaidSettings", Read, SignedIn),
        ("SetRaidSettings", Write, SignedIn),
    ]),
    ("tokuly.live.v1.LiveChatService", &[
        ("SendChatMessage", Write, SignedIn),
        ("ListChatMessages", Read, Guest),
        ("ListChatReplay", Read, Guest),
        ("DeleteChatMessage", Write, SignedIn),
        ("PinChatMessage", Write, SignedIn),
        ("UnpinChatMessage", Write, SignedIn),
        ("UpdateChatSettings", Write, SignedIn),
        ("GetBannedWords", Read, SignedIn),
        ("AddBannedWord", Write, SignedIn),
        ("RemoveBannedWord", Write, SignedIn),
        ("RestrictChatUser", Write, SignedIn),
        ("UnrestrictChatUser", Write, SignedIn),
        ("ListChatRestrictions", Read, SignedIn),
        // Hands moderation power to another account, lastingly.
        ("AddModerator", With(&["live:manage"]), SignedIn),
        ("RemoveModerator", With(&["live:manage"]), SignedIn),
        ("ListModerators", Read, SignedIn),
        ("ListModeratedChannels", Read, SignedIn),
    ]),
    ("tokuly.live.v1.LivePollService", &[
        ("CreatePoll", Write, SignedIn),
        ("VotePoll", Write, SignedIn),
        ("EndPoll", Write, SignedIn),
        ("ListPolls", Read, Guest),
    ]),
    ("tokuly.live.v1.LiveGiftService", &[
        ("GetGiftTiers", Read, Guest),
        // Spends coins.
        ("SendGift", With(&["live:write", "wallet:write"]), SignedIn),
        // What the account spent and earned, and who paid it.
        ("ListSentGifts", With(&["live:read", "wallet:read"]), SignedIn),
        ("ListReceivedGifts", With(&["live:read", "wallet:read"]), SignedIn),
        ("ListTopSupporters", Read, Guest),
    ]),
    ("tokuly.live.v1.ClipService", &[
        ("CreateClip", Write, SignedIn),
        ("GetClip", Read, Guest),
        ("UpdateClip", Write, SignedIn),
        ("DeleteClip", Write, SignedIn),
        ("ListClips", Read, Guest),
    ]),
    ("tokuly.live.v1.OverlayService", &[
        ("ListOverlayPresets", Read, Anyone),
        // A widget's token is a secret (it opens the widget in OBS without a
        // sign-in), and these return or replace the caller's own: every access
        // has another, which ends with it.
        ("ListOverlays", With(&["live:manage"]), SignedIn),
        ("CreateOverlay", With(&["live:manage"]), SignedIn),
        ("UpdateOverlay", With(&["live:manage"]), SignedIn),
        ("DeleteOverlay", With(&["live:manage"]), SignedIn),
        ("RotateOverlayToken", With(&["live:manage"]), SignedIn),
        // Opened with the widget's own token, which the request carries.
        ("GetOverlay", Read, Anyone),
        ("SendTestAlert", Write, SignedIn),
    ]),
    ("tokuly.live.v1.LiveAnalyticsService", &[
        ("GetRealtimeStats", Read, SignedIn),
        ("GetStreamAnalytics", Read, SignedIn),
        ("ListStreamReports", Read, SignedIn),
    ]),
    ("tokuly.video.v1.ChannelService", &[
        ("CreateChannel", Write, SignedIn),
        ("UpdateChannel", Write, SignedIn),
        ("DeleteChannel", Write, SignedIn),
        ("ListMyChannels", Read, SignedIn),
        ("SetDefaultChannel", Write, SignedIn),
        ("CheckChannelHandle", Read, Anyone),
        ("GetChannel", Read, Guest),
        ("GetChannelPage", Read, Guest),
        ("ListChannelVideos", Read, Guest),
        ("Subscribe", Write, SignedIn),
        ("Unsubscribe", Write, SignedIn),
        ("ListSubscriptions", Read, SignedIn),
        ("ListSubscribers", Read, SignedIn),
        ("ListRecommendedChannels", Read, Guest),
    ]),
    ("tokuly.video.v1.VideoService", &[
        ("CreateVideo", Write, SignedIn),
        ("UpdateVideo", Write, SignedIn),
        ("PublishVideo", Write, SignedIn),
        ("UnpublishVideo", Write, SignedIn),
        ("DeleteVideo", Write, SignedIn),
        ("GetVideo", Read, Guest),
        ("BatchGetVideos", Read, Guest),
        ("ListStudioVideos", Read, SignedIn),
        ("RateVideo", Write, SignedIn),
        ("SuggestGames", Read, Guest),
        ("AddSubtitle", Write, SignedIn),
        ("UpdateSubtitle", Write, SignedIn),
        ("DeleteSubtitle", Write, SignedIn),
        ("ListSubtitles", Read, Guest),
        ("ReplaceVideoFile", Write, SignedIn),
        ("CancelVideoReplacement", Write, SignedIn),
    ]),
    ("tokuly.video.v1.PlaybackService", &[
        ("StartPlayback", Write, Guest),
        ("ReportPlayback", Write, Guest),
        ("ListWatchHistory", Read, SignedIn),
        ("RemoveWatchHistoryItem", Write, SignedIn),
        ("ClearWatchHistory", Write, SignedIn),
        ("GetWatchHistorySettings", Read, SignedIn),
        ("SetWatchHistoryPaused", Write, SignedIn),
    ]),
    ("tokuly.video.v1.PlaylistService", &[
        ("CreatePlaylist", Write, SignedIn),
        ("UpdatePlaylist", Write, SignedIn),
        ("DeletePlaylist", Write, SignedIn),
        ("GetPlaylist", Read, Guest),
        ("ListMyPlaylists", Read, SignedIn),
        ("ListChannelPlaylists", Read, Guest),
        ("ListPlaylistItems", Read, Guest),
        ("AddPlaylistItem", Write, SignedIn),
        ("RemovePlaylistItem", Write, SignedIn),
        ("MovePlaylistItem", Write, SignedIn),
    ]),
    ("tokuly.video.v1.VideoFeedService", &[
        ("GetHomeFeed", Read, Guest),
        ("GetSubscriptionsFeed", Read, SignedIn),
        ("ListTrending", Read, Guest),
        ("ListRelatedVideos", Read, Guest),
        ("MarkNotInterested", Write, SignedIn),
        ("UndoNotInterested", Write, SignedIn),
    ]),
    ("tokuly.video.v1.WatchPartyService", &[
        ("CreateParty", Write, SignedIn),
        ("PreviewParty", Read, Anyone),
        ("JoinParty", Write, Anyone),
        ("GetParty", Read, Anyone),
        ("HeartbeatParty", Write, Anyone),
        ("LeaveParty", Write, Anyone),
        ("SetPartyPlayback", Write, SignedIn),
        ("SetPartyVideo", Write, SignedIn),
        ("SetPartyMemberRole", Write, SignedIn),
        ("RemovePartyMember", Write, SignedIn),
        ("UpdateParty", Write, SignedIn),
        ("SendPartyMessage", Write, Anyone),
        ("InviteToParty", Write, SignedIn),
        ("EndParty", Write, SignedIn),
    ]),
    ("tokuly.video.v1.StudioAnalyticsService", &[
        ("GetChannelAnalytics", Read, SignedIn),
        ("GetVideoAnalytics", Read, SignedIn),
        ("GetRealtimeAnalytics", Read, SignedIn),
    ]),
    ("tokuly.wallet.v1.WalletService", &[
        ("GetBalance", Read, SignedIn),
        ("ListLedgerEntries", Read, SignedIn),
        ("ListCoinPackages", Read, Anyone),
        ("StartPurchase", Session, SignedIn),
        ("ConfirmPurchase", Session, SignedIn),
        ("CancelPurchase", Session, SignedIn),
        ("GetPurchase", Read, SignedIn),
        ("ListPurchases", Read, SignedIn),
        ("GetDailyBonus", Read, SignedIn),
        ("ClaimDailyBonus", Write, SignedIn),
        ("GetSpendingLimit", Read, SignedIn),
        // A leaked token must not lift a protection the owner chose.
        ("SetSpendingLimit", Session, SignedIn),
    ]),
    ("tokuly.wallet.v1.EarningsService", &[
        ("GetEarningsSummary", Read, SignedIn),
        ("RequestPayout", Session, SignedIn),
        ("CancelPayoutRequest", Session, SignedIn),
        ("ListPayoutRequests", Read, SignedIn),
    ]),
    ("tokuly.wallet.v1.WalletAdminService", &[
        // The queue, without where the money goes; opening one request is `GetPayoutRequest`.
        ("ListPayoutQueue", Session, Staff),
        ("GetPayoutRequest", Session, StaffLook),
        ("ApprovePayout", Session, StaffChange),
        ("RejectPayout", Session, StaffChange),
        ("MarkPayoutPaid", Session, StaffChange),
        ("GetUserWallet", Session, StaffLook),
        ("ListUserLedgerEntries", Session, StaffLook),
        ("AdjustBalance", Session, StaffChange),
        ("ListAdjustments", Session, StaffLook),
        ("ListAllCoinPackages", Session, Staff),
        ("SaveCoinPackage", Session, StaffChange),
    ]),
    ("tokuly.community.v1.CommunityService", &[
        ("CreateCommunity", Write, SignedIn),
        ("GetCommunity", Read, Guest),
        ("UpdateCommunity", Write, SignedIn),
        ("DeleteCommunity", Write, SignedIn),
        ("CheckHandle", Read, Anyone),
        ("TransferOwnership", Write, SignedIn),
        ("ListMyCommunities", Read, SignedIn),
        ("ListUserCommunities", Read, Guest),
        ("JoinCommunity", Write, SignedIn),
        ("PreviewInvite", Read, Anyone),
        ("LeaveCommunity", Write, SignedIn),
        ("CancelJoinRequest", Write, SignedIn),
        ("ListJoinRequests", Read, SignedIn),
        ("RespondJoinRequest", Write, SignedIn),
        ("ListMembers", Read, SignedIn),
        ("GetMember", Read, SignedIn),
        ("SetMemberRole", Write, SignedIn),
        ("UpdateMembership", Write, SignedIn),
        ("CreateInvite", Write, SignedIn),
        ("ListInvites", Read, SignedIn),
        ("RevokeInvite", Write, SignedIn),
    ]),
    ("tokuly.community.v1.CommunityBoardService", &[
        ("CreateChannel", Write, SignedIn),
        ("UpdateChannel", Write, SignedIn),
        ("DeleteChannel", Write, SignedIn),
        ("ReorderChannels", Write, SignedIn),
        ("ListChannels", Read, Guest),
        ("CreateThread", Write, SignedIn),
        ("GetThread", Read, Guest),
        ("UpdateThread", Write, SignedIn),
        ("DeleteThread", Write, SignedIn),
        ("ListThreads", Read, Guest),
        ("ListAnnouncements", Read, Guest),
        ("ListFollowedThreads", Read, SignedIn),
        ("PinThread", Write, SignedIn),
        ("LockThread", Write, SignedIn),
        ("SetAnnouncement", Write, SignedIn),
        ("SetThreadFollow", Write, SignedIn),
        ("MarkRead", Write, SignedIn),
        ("VotePoll", Write, SignedIn),
        ("ClosePoll", Write, SignedIn),
        ("CreateReply", Write, SignedIn),
        ("GetReply", Read, Guest),
        ("UpdateReply", Write, SignedIn),
        ("DeleteReply", Write, SignedIn),
        ("ListReplies", Read, Guest),
    ]),
    ("tokuly.community.v1.CommunityModerationService", &[
        ("RemoveMember", Write, SignedIn),
        ("BanMember", Write, SignedIn),
        ("UnbanMember", Write, SignedIn),
        ("ListBans", Read, SignedIn),
        ("TimeoutMember", Write, SignedIn),
        ("ClearTimeout", Write, SignedIn),
        ("GetSafetySettings", Read, SignedIn),
        ("UpdateSafetySettings", Write, SignedIn),
        ("AddMutedWord", Write, SignedIn),
        ("RemoveMutedWord", Write, SignedIn),
        ("SetSlowMode", Write, SignedIn),
        ("ListReviewQueue", Read, SignedIn),
        ("ReviewPost", Write, SignedIn),
        ("RevealAuthor", Session, SignedIn),
        ("GetContentHistory", Read, SignedIn),
        ("ListModerationLog", Read, SignedIn),
    ]),
    ("tokuly.community.v1.CommunityDiscoveryService", &[
        ("ListDirectory", Read, Guest),
        ("ListTrending", Read, Guest),
        ("ListFriendsCommunities", Read, SignedIn),
        ("ListSchoolCommunities", Read, SignedIn),
        ("ListPopularTags", Read, Guest),
    ]),
    ("tokuly.plans.v1.FreeService", &[
        ("SetFreeStatus", Write, SignedIn),
        ("ClearFreeStatus", Write, SignedIn),
        ("GetFreeStatus", Read, SignedIn),
        ("ListFreeFriends", Read, SignedIn),
        ("AnswerFreeStatus", Write, SignedIn),
        ("ListFreeAnswers", Read, SignedIn),
        ("SetFreeAlert", Write, SignedIn),
        ("ListFreeAlerts", Read, SignedIn),
    ]),
    ("tokuly.plans.v1.PlanService", &[
        ("CreatePlan", PLANS_WRITE, SignedIn),
        ("GetPlan", PLANS_READ, Guest),
        ("UpdatePlan", PLANS_WRITE, SignedIn),
        ("CancelPlan", PLANS_WRITE, SignedIn),
        ("DeletePlan", With(&["community:write"]), SignedIn),
        ("ListPlans", PLANS_READ, SignedIn),
        ("ListCommunityPlans", With(&["community:read"]), Guest),
        ("ListPlanParticipants", PLANS_READ, SignedIn),
        ("InviteToPlan", Write, SignedIn),
        ("RemovePlanParticipant", Write, SignedIn),
        ("LeavePlan", Write, SignedIn),
        ("SetPlanRole", Write, SignedIn),
        ("RespondToPlan", PLANS_WRITE, SignedIn),
        ("GetCheckInCode", PLANS_WRITE, SignedIn),
        ("CheckIn", PLANS_WRITE, SignedIn),
        ("CheckInParticipant", PLANS_WRITE, SignedIn),
        ("AddChecklistItem", PLANS_WRITE, SignedIn),
        ("UpdateChecklistItem", PLANS_WRITE, SignedIn),
        ("RemoveChecklistItem", PLANS_WRITE, SignedIn),
        ("AddExpense", PLANS_WRITE, SignedIn),
        ("UpdateExpense", PLANS_WRITE, SignedIn),
        ("RemoveExpense", PLANS_WRITE, SignedIn),
        ("ListExpenses", PLANS_READ, SignedIn),
        ("GetSplit", PLANS_READ, SignedIn),
        ("SettleTransfer", PLANS_WRITE, SignedIn),
        ("RemoveSettlement", PLANS_WRITE, SignedIn),
    ]),
    ("tokuly.plans.v1.PollService", &[
        ("CreatePoll", Write, SignedIn),
        ("GetPoll", Read, SignedIn),
        ("UpdatePoll", Write, SignedIn),
        ("ListPolls", Read, SignedIn),
        ("InviteToPoll", Write, SignedIn),
        ("AnswerPoll", Write, SignedIn),
        ("ClosePoll", Write, SignedIn),
        ("ReopenPoll", Write, SignedIn),
        ("FinalizePoll", Write, SignedIn),
        ("DeletePoll", Write, SignedIn),
        ("LeavePoll", Write, SignedIn),
        ("RemovePollParticipant", Write, SignedIn),
        ("RemindPollParticipants", Write, SignedIn),
    ]),
    ("tokuly.plans.v1.AnniversaryService", &[
        ("CreateCountdown", Write, SignedIn),
        ("UpdateCountdown", Write, SignedIn),
        ("DeleteCountdown", Write, SignedIn),
        ("GetCountdown", Read, SignedIn),
        ("ListCountdowns", Read, SignedIn),
        ("StartFriendshipCounter", Write, SignedIn),
        ("InviteCouple", Write, SignedIn),
        ("RespondCoupleInvite", Write, SignedIn),
        ("UpdateAnniversary", Write, SignedIn),
        ("EndAnniversary", Write, SignedIn),
        ("ListAnniversaries", Read, SignedIn),
        ("ListBirthdays", Read, SignedIn),
        ("GetPlansSettings", Read, SignedIn),
        ("UpdatePlansSettings", Write, SignedIn),
    ]),
    ("tokuly.plans.v1.CalendarService", &[
        ("GetCalendar", Read, SignedIn),
    ]),
    ("tokuly.quest.v1.QuestService", &[
        // Also hands over level-up coins that were earned but not paid yet;
        // nothing is decided here, so it stays a read.
        ("GetProgress", Read, SignedIn),
        ("ListXpHistory", Read, SignedIn),
        ("ListEarningRules", Read, Guest),
        ("GetProfile", Read, Guest),
        ("GetPreferences", Read, SignedIn),
        ("UpdatePreferences", Write, SignedIn),
    ]),
    ("tokuly.quest.v1.MissionService", &[
        // Draws today's missions and pays claims already made, if needed.
        ("ListMissions", Read, SignedIn),
        // Puts the reward's coins into the wallet.
        ("ClaimMission", With(&["quest:write", "wallet:write"]), SignedIn),
        ("RerollMission", Write, SignedIn),
    ]),
    ("tokuly.quest.v1.BadgeService", &[
        ("ListBadgeCatalog", Read, Guest),
        ("GetBadge", Read, Guest),
        ("ListUserBadges", Read, Guest),
        ("SetShowcase", Write, SignedIn),
        ("SetTitle", Write, SignedIn),
    ]),
    ("tokuly.quest.v1.StreakService", &[
        ("ListStreaks", Read, SignedIn),
        ("GetStreak", Read, SignedIn),
        // Costs coins.
        ("RestoreStreak", With(&["quest:write", "wallet:write"]), SignedIn),
    ]),
    ("tokuly.quest.v1.LeaderboardService", &[
        ("ListLeaderboards", Read, SignedIn),
        ("GetLeaderboard", Read, SignedIn),
        ("GetSeason", Read, SignedIn),
        ("ListSeasonResults", Read, SignedIn),
    ]),
    ("tokuly.quest.v1.QuestAdminService", &[
        ("AwardBadge", Session, StaffChange),
        ("RevokeBadge", Session, StaffChange),
        ("ListBadgeActions", Session, StaffLook),
    ]),
    // Whatever returns audio credentials takes `spaces:join`: they put a
    // listener (or a microphone) into a room of people, which the words of
    // `spaces:write` say it cannot. A call's come with `chat:write`.
    // `spaces:read` shows who is in which room right now and is offered as a
    // sensitive scope.
    ("tokuly.spaces.v1.SpaceService", &[
        ("GetSpacesConfig", Read, Guest),
        // Goes live at once with the caller inside: planning and starting in one.
        ("CreateSpace", With(&["spaces:join"]), SignedIn),
        ("ScheduleSpace", With(&["spaces:schedule"]), SignedIn),
        ("UpdateSpace", Write, SignedIn),
        ("StartSpace", With(&["spaces:join"]), SignedIn),
        ("CancelSpace", Write, SignedIn),
        ("EndSpace", Write, SignedIn),
        ("DeleteSpace", Write, SignedIn),
        ("GetSpace", Read, Guest),
        ("JoinSpace", With(&["spaces:join"]), SignedIn),
        // Whoever may enter may leave.
        ("LeaveSpace", Either(&["spaces:write", "spaces:join"]), SignedIn),
        ("ListParticipants", Read, SignedIn),
        ("SetHandRaised", Write, SignedIn),
        ("InviteToStage", Write, SignedIn),
        // Makes the caller a speaker and returns credentials for it.
        ("RespondToStageInvite", With(&["spaces:join"]), SignedIn),
        ("MoveToAudience", Write, SignedIn),
        ("SetCohost", Write, SignedIn),
        ("TransferHost", Write, SignedIn),
        ("MuteSpeaker", Write, SignedIn),
        ("RemoveParticipant", Write, SignedIn),
        ("UnbanUser", Write, SignedIn),
        ("ListBans", Read, SignedIn),
        ("SendReaction", Write, SignedIn),
        ("SetPin", Write, SignedIn),
        ("InviteToSpace", Write, SignedIn),
        ("RevokeSpaceInvite", Write, SignedIn),
        ("ListSpaceInvites", Read, SignedIn),
        ("SetReminder", Write, SignedIn),
        ("ListLiveSpaces", Read, Guest),
        ("ListUpcomingSpaces", Read, Guest),
        ("ListMySpaces", Read, SignedIn),
        ("ListPopularTags", Read, Guest),
        // Which friends are together right now, across the friend list. Another
        // domain's places take that domain's scope too (`core.together`).
        ("ListTogether", With(&["spaces:read", "social:read"]), SignedIn),
    ]),
    // A friend's moment carries where it was taken (shown by the ghost
    // rules of the map), so reading friends' moments takes the location
    // scope too; the caller's own day and calendar do not.
    ("tokuly.moments.v1.MomentService", &[
        ("GetToday", Read, SignedIn),
        ("PostMoment", Write, SignedIn),
        ("DeleteMoment", Write, SignedIn),
        ("MarkMomentViewed", Write, SignedIn),
        ("GetMoment", With(&["moments:read", "geo:read"]), SignedIn),
        ("ListFriendMoments", With(&["moments:read", "geo:read"]), SignedIn),
        ("ListMapMoments", With(&["moments:read", "geo:read"]), SignedIn),
        ("GetCalendar", Read, SignedIn),
        ("GetMomentSettings", Read, SignedIn),
        ("UpdateMomentSettings", Write, SignedIn),
    ]),
    ("tokuly.moments.v1.MomentReactionService", &[
        ("React", Write, SignedIn),
        ("RemoveReaction", Write, SignedIn),
        ("ListReactions", Read, SignedIn),
        ("ListRealmojis", Read, SignedIn),
        ("SetRealmoji", Write, SignedIn),
        ("DeleteRealmoji", Write, SignedIn),
    ]),
    // A friend's vlog carries where it was taken, as a moment does.
    ("tokuly.moments.v1.VlogService", &[
        ("PostVlog", Write, SignedIn),
        ("DeleteVlog", Write, SignedIn),
        ("MarkVlogViewed", Write, SignedIn),
        ("GetVlog", With(&["moments:read", "geo:read"]), SignedIn),
        ("ListFriendVlogs", With(&["moments:read", "geo:read"]), SignedIn),
        // Names the caller's group chats, as the list of conversations does.
        ("ListVlogGroups", With(&["moments:read", "chat:read"]), SignedIn),
        ("ListGroupVlogs", With(&["moments:read", "geo:read"]), SignedIn),
        ("ListMyVlogs", Read, SignedIn),
        ("MakeVlogDayVideo", Write, SignedIn),
        ("GetVlogDayVideo", Read, SignedIn),
        ("GetVlogCalendar", Read, SignedIn),
    ]),
    // Staff powers: wakes a whole region.
    ("tokuly.moments.v1.MomentAdminService", &[
        ("ListPromptRegions", Session, Staff),
        ("SendPromptNow", Session, StaffChange),
    ]),
    // Each says which groups the person is in, and how they are called: that is their chats.
    ("tokuly.spaces.v1.GroupRoomService", &[
        ("GetGroupRoom", With(&["spaces:read", "chat:read"]), SignedIn),
        ("ListGroupRooms", With(&["spaces:read", "chat:read"]), SignedIn),
        ("JoinGroupRoom", With(&["spaces:join", "chat:read"]), SignedIn),
        ("LeaveGroupRoom", Either(&["spaces:write", "spaces:join"]), SignedIn),
        ("SetGroupRoomMuted", With(&["spaces:write", "chat:read"]), SignedIn),
    ]),
    ("tokuly.shorts.v1.ShortService", &[
        ("CreateShort", Write, SignedIn),
        ("UpdateShort", Write, SignedIn),
        ("DeleteShort", Write, SignedIn),
        ("GetShort", Read, Guest),
        ("BatchGetShorts", Read, Guest),
        ("ListMyShorts", Read, SignedIn),
        ("PinShort", Write, SignedIn),
        ("UnpinShort", Write, SignedIn),
        ("ListSavedShorts", Read, SignedIn),
        ("ListLikedShorts", Read, SignedIn),
        // Counts a share.
        ("ShareShort", Write, Guest),
        ("ListRemixes", Read, Guest),
    ]),
    ("tokuly.shorts.v1.ShortFeedService", &[
        ("GetForYouFeed", Read, Guest),
        ("GetFollowingFeed", Read, SignedIn),
        ("GetFriendsFeed", Read, SignedIn),
        // Counts views and marks shorts as seen.
        ("ReportPlayback", Write, Guest),
        ("MarkNotInterested", Write, SignedIn),
        ("UndoNotInterested", Write, SignedIn),
    ]),
    ("tokuly.shorts.v1.ShortDiscoveryService", &[
        ("ListChannelShorts", Read, Guest),
        ("ListUserShorts", Read, Guest),
        ("GetHashtag", Read, Guest),
        ("ListHashtagShorts", Read, Guest),
        ("ListTrendingHashtags", Read, Guest),
        ("SuggestHashtags", Read, Guest),
        ("GetSound", Read, Guest),
        ("ListSoundShorts", Read, Guest),
        ("SuggestSounds", Read, Guest),
    ]),
    // The handlers answer only for the caller's own shorts and channels.
    ("tokuly.shorts.v1.ShortAnalyticsService", &[
        ("GetShortAnalytics", Read, SignedIn),
        ("GetChannelShortsAnalytics", Read, SignedIn),
    ]),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn scopes(path: &str) -> Vec<String> {
        match access_for(path) {
            Some(Access::Scopes(scopes)) => scopes,
            other => panic!("{path} takes scopes, got {other:?}"),
        }
    }

    #[test]
    fn rpcs_say_whether_a_caller_without_an_account_may_call_them() {
        assert_eq!(caller_for("/tokuly.identity.v1.AuthService/SignIn"), Some(Caller::Anyone));
        assert_eq!(caller_for("/tokuly.social.v1.FriendService/ResolveInvite"), Some(Caller::Anyone));
        assert_eq!(caller_for("/tokuly.stamp.v1.StampStoreService/GetStoreHome"), Some(Caller::Guest));
        assert_eq!(caller_for("/tokuly.identity.v1.ProfileService/GetProfile"), Some(Caller::Guest));
        assert_eq!(caller_for("tokuly.stamp.v1.StampStudioService/AddStamps"), Some(Caller::SignedIn));
        assert_eq!(caller_for("/tokuly.notify.v1.InboxService/MarkRead"), Some(Caller::SignedIn));
        assert_eq!(caller_for("/tokuly.unlisted.v1.NewService/NewMethod"), None);
    }

    #[test]
    fn listed_rpcs_need_the_scope_written_next_to_them() {
        assert_eq!(scopes("/tokuly.geo.v1.LocationService/ListFriendLocations"), ["geo:read"]);
        assert_eq!(scopes("tokuly.geo.v1.LocationService/ReportLocations"), ["geo:write"]);
        assert_eq!(scopes("/tokuly.notes.v1.NoteService/CreateNote"), ["notes:write"]);
        assert_eq!(scopes("/tokuly.identity.v1.AccountService/GetMe"), ["identity:read"]);
        assert_eq!(scopes("/tokuly.search.v1.SearchService/Suggest"), ["search:read"]);
        // Actions whose names sound like reading.
        assert_eq!(scopes("/tokuly.geo.v1.PlaceService/CheckIn"), ["geo:write"]);
        assert_eq!(scopes("/tokuly.media.v1.MediaService/GetUploadParts"), ["media:write"]);
        assert_eq!(scopes("/tokuly.chat.v1.ConversationService/MarkRead"), ["chat:write"]);
        // Searching every conversation reads messages, as searching one does.
        assert_eq!(scopes("/tokuly.chat.v1.MessageService/SearchMessages"), ["chat:read"]);
        assert_eq!(scopes("/tokuly.chat.v1.MessageService/SearchAllMessages"), ["chat:read"]);
    }

    #[test]
    fn a_token_opens_a_drop_and_never_leaves_one() {
        for method in ["CreateDrop", "DeleteDrop"] {
            let path = format!("/tokuly.geo.v1.DropService/{method}");
            assert_eq!(access_for(&path), Some(Access::SessionOnly), "{method}");
        }
        assert_eq!(scopes("/tokuly.geo.v1.DropService/GetDrop"), ["geo:read"]);
        assert_eq!(scopes("/tokuly.geo.v1.DropService/ListDropOpenings"), ["geo:read"]);
        assert_eq!(scopes("/tokuly.geo.v1.DropService/OpenDrop"), ["geo:write"]);
    }

    #[test]
    fn quest_spaces_and_shorts_follow_the_same_rules() {
        // Coins move only with the wallet scope.
        assert_eq!(scopes("/tokuly.quest.v1.MissionService/ClaimMission"), ["quest:write", "wallet:write"]);
        assert_eq!(scopes("/tokuly.quest.v1.StreakService/RestoreStreak"), ["quest:write", "wallet:write"]);
        assert_eq!(scopes("/tokuly.quest.v1.MissionService/RerollMission"), ["quest:write"]);
        // Staff.
        for method in ["AwardBadge", "RevokeBadge", "ListBadgeActions"] {
            let path = format!("/tokuly.quest.v1.QuestAdminService/{method}");
            assert_eq!(access_for(&path), Some(Access::SessionOnly), "{method}");
        }
        // Entering a room, which `spaces:write` says it cannot. A call is entered with what starts one.
        for path in [
            "/tokuly.spaces.v1.SpaceService/CreateSpace",
            "/tokuly.spaces.v1.SpaceService/StartSpace",
            "/tokuly.spaces.v1.SpaceService/JoinSpace",
            "/tokuly.spaces.v1.SpaceService/RespondToStageInvite",
        ] {
            assert_eq!(scopes(path), ["spaces:join"], "{path}");
        }
        // The voice room of a group is one of the person's chats.
        assert_eq!(scopes("/tokuly.spaces.v1.GroupRoomService/JoinGroupRoom"), ["spaces:join", "chat:read"]);
        assert_eq!(scopes("/tokuly.spaces.v1.GroupRoomService/ListGroupRooms"), ["spaces:read", "chat:read"]);
        for path in ["/tokuly.spaces.v1.SpaceService/LeaveSpace", "/tokuly.spaces.v1.GroupRoomService/LeaveGroupRoom"] {
            let either = Access::AnyScope(vec!["spaces:write".into(), "spaces:join".into()]);
            assert_eq!(access_for(path), Some(either), "{path}");
        }
        for rpc in ["StartCall", "JoinCall"] {
            assert_eq!(scopes(&format!("/tokuly.chat.v1.CallService/{rpc}")), ["chat:write"], "{rpc}");
        }
        assert_eq!(scopes("/tokuly.spaces.v1.SpaceService/ListParticipants"), ["spaces:read"]);
        assert_eq!(scopes("/tokuly.spaces.v1.SpaceService/ListTogether"), ["spaces:read", "social:read"]);
        assert_eq!(scopes("/tokuly.spaces.v1.SpaceService/RemoveParticipant"), ["spaces:write"]);
        assert_eq!(scopes("/tokuly.spaces.v1.SpaceService/ScheduleSpace"), ["spaces:schedule"]);
        assert_eq!(scopes("/tokuly.shorts.v1.ShortFeedService/ReportPlayback"), ["shorts:write"]);
        assert_eq!(scopes("/tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds"), ["shorts:read"]);
        assert_eq!(scopes("/tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics"), ["shorts:read"]);
    }

    #[test]
    fn moderators_and_overlays_take_a_power_of_their_own() {
        // Widget tokens, appointing moderators: what `live:write` says it cannot do.
        for path in [
            "/tokuly.live.v1.OverlayService/ListOverlays",
            "/tokuly.live.v1.OverlayService/CreateOverlay",
            "/tokuly.live.v1.OverlayService/UpdateOverlay",
            "/tokuly.live.v1.OverlayService/DeleteOverlay",
            "/tokuly.live.v1.OverlayService/RotateOverlayToken",
            "/tokuly.live.v1.LiveChatService/AddModerator",
            "/tokuly.live.v1.LiveChatService/RemoveModerator",
        ] {
            assert_eq!(scopes(path), ["live:manage"], "{path}");
        }
        // The stream key, going on air and sending the audience on: what `live:write` says it cannot do.
        for rpc in ["GetIngestInfo", "RotateStreamKey", "StartStream", "RaidStream"] {
            assert_eq!(scopes(&format!("/tokuly.live.v1.LiveStreamService/{rpc}")), ["live:broadcast"], "{rpc}");
        }
        // Coins move only with the wallet scope, and what was paid is read with it.
        assert_eq!(scopes("/tokuly.live.v1.LiveGiftService/SendGift"), ["live:write", "wallet:write"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveGiftService/ListSentGifts"), ["live:read", "wallet:read"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveGiftService/ListReceivedGifts"), ["live:read", "wallet:read"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveStreamService/ListFriendStreams"), ["live:read", "social:read"]);
        // The rest reads or writes the domain.
        assert_eq!(scopes("/tokuly.live.v1.LiveStreamService/GetStream"), ["live:read"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveStreamService/ListViewers"), ["live:read"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveStreamService/EndStream"), ["live:write"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveChatService/RestrictChatUser"), ["live:write"]);
        assert_eq!(scopes("/tokuly.live.v1.OverlayService/GetOverlay"), ["live:read"]);
        // Whose raids a channel takes is the channel's own setting, read and written with the domain.
        assert_eq!(scopes("/tokuly.live.v1.LiveStreamService/GetRaidSettings"), ["live:read"]);
        assert_eq!(scopes("/tokuly.live.v1.LiveStreamService/SetRaidSettings"), ["live:write"]);
        let live = classified().filter(|(path, _)| path.starts_with("/tokuly.live.v1.")).count();
        assert_eq!(live, 61);
    }

    #[test]
    fn what_carries_location_or_messages_needs_those_scopes_too() {
        // Friends' coordinates, wherever the RPC lives.
        assert_eq!(scopes("/tokuly.feed.v1.MapStoryService/ListMapStories"), ["feed:read", "geo:read"]);
        assert_eq!(scopes("/tokuly.feed.v1.ActivityService/ListFriendsActivity"), ["feed:read", "geo:read"]);
        assert_eq!(scopes("/tokuly.identity.v1.ProfileService/GetProfile"), ["identity:read", "geo:read"]);
        assert_eq!(scopes("/tokuly.social.v1.FriendService/DiscoverNearby"), ["social:write", "geo:read"]);
        // The inbox holds message previews and place alerts.
        assert_eq!(
            scopes("/tokuly.notify.v1.InboxService/ListNotifications"),
            ["notify:read", "chat:read", "geo:read"]
        );
        // A report about a chat message quotes the message.
        assert_eq!(scopes("/tokuly.engagement.v1.ReportService/ListMyReports"), ["engagement:read", "chat:read"]);
        assert_eq!(scopes("/tokuly.moments.v1.MomentService/ListMapMoments"), ["moments:read", "geo:read"]);
        assert_eq!(scopes("/tokuly.moments.v1.MomentService/GetCalendar"), ["moments:read"]);
        // News is neither.
        assert_eq!(scopes("/tokuly.feed.v1.NewsService/ListNews"), ["feed:read"]);
    }

    #[test]
    fn credentials_money_out_emergencies_and_moderation_take_a_session() {
        for path in [
            "/tokuly.identity.v1.AuthService/SignIn",
            "/tokuly.identity.v1.AccountService/ChangePassword",
            "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
            "/tokuly.identity.v1.AccountService/RequestDataExport",
            "/tokuly.identity.v1.AccountService/ListDataExports",
            "/tokuly.identity.v1.AccountService/BeginConnection",
            "/tokuly.identity.v1.AccountService/FinishConnection",
            "/tokuly.identity.v1.AccountService/DeleteConnection",
            "/tokuly.geo.v1.SafetyService/TriggerSos",
            "/tokuly.geo.v1.SafetyService/ResolveSos",
            "/tokuly.wallet.v1.EarningsService/RequestPayout",
            "/tokuly.wallet.v1.WalletService/StartPurchase",
            "/tokuly.wallet.v1.WalletService/SetSpendingLimit",
            "/tokuly.admin.v1.UserAdminService/SuspendUser",
            "/tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements",
            "/tokuly.wallet.v1.WalletAdminService/AdjustBalance",
            "/tokuly.search.v1.SearchAdminService/Reindex",
            "/tokuly.dev.v1.TokenService/CreateToken",
            "/tokuly.dev.v1.AppService/CreateApp",
            "/tokuly.identity.v1.AccountService/ListConnections",
            "/tokuly.community.v1.CommunityModerationService/RevealAuthor",
        ] {
            assert_eq!(access_for(path), Some(Access::SessionOnly), "{path}");
        }
        assert_eq!(access_for("/tokuly.dev.v1.TokenService/GetCurrentToken"), Some(Access::AnyToken));
        assert_eq!(access_for("/tokuly.dev.v1.ReferenceService/ListServices"), Some(Access::AnyToken));
        // What everybody reads without an account, and no scope covers.
        assert_eq!(access_for("/tokuly.admin.v1.AnnouncementService/ListAnnouncements"), Some(Access::AnyToken));
        assert_eq!(access_for("/tokuly.dev.v1.AuthorizationService/GetPublicApp"), Some(Access::AnyToken));
        assert_eq!(scopes("/tokuly.identity.v1.AuthService/CheckHandle"), ["identity:read"]);
        assert_eq!(access_for("/tokuly.dev.v1.MiniAppService/ListMiniApps"), Some(Access::AnyToken));
        assert_eq!(access_for("/tokuly.dev.v1.MiniAppService/GetMiniApp"), Some(Access::AnyToken));
        assert_eq!(access_for("/tokuly.dev.v1.MiniAppService/ListMyMiniApps"), Some(Access::SessionOnly));
        assert_eq!(scopes("/tokuly.dev.v1.WebhookService/GetDelivery"), ["dev:read"]);
        assert_eq!(scopes("/tokuly.dev.v1.WebhookService/CreateWebhook"), ["dev:write"]);
    }

    /// Every named power (not `read` or `write`) and exactly the RPCs it opens,
    /// written out a second time: one moved to another power, or into one, is
    /// noticed here and not by a person who agreed to something else.
    #[test]
    fn every_named_power_opens_exactly_these_rpcs() {
        let expected = [
            ("live:manage", "live.v1.LiveChatService", "AddModerator RemoveModerator"),
            (
                "live:manage",
                "live.v1.OverlayService",
                "ListOverlays CreateOverlay UpdateOverlay DeleteOverlay RotateOverlayToken",
            ),
            ("dev:apps", "dev.v1.AppService", "GetApp ListApps"),
            ("dev:apps", "dev.v1.BotService", "GetBot ListBots UpdateBot SetBotDisabled"),
            ("dev:apps", "dev.v1.MiniAppService", "GetMiniAppReview SetMiniAppManifest SubmitMiniApp"),
            ("geo:import", "geo.v1.ImportService", "StartImport GetImport ListImports CancelImport UndoImport"),
            ("live:broadcast", "live.v1.LiveStreamService", "GetIngestInfo RotateStreamKey StartStream RaidStream"),
            ("spaces:schedule", "spaces.v1.SpaceService", "ScheduleSpace"),
            (
                "spaces:join",
                "spaces.v1.SpaceService",
                "CreateSpace StartSpace JoinSpace LeaveSpace RespondToStageInvite",
            ),
            ("spaces:join", "spaces.v1.GroupRoomService", "JoinGroupRoom LeaveGroupRoom"),
        ];
        let mut expected: Vec<(String, String)> = expected
            .iter()
            .flat_map(|(scope, service, methods)| {
                methods.split_whitespace().map(move |method| (scope.to_string(), format!("/tokuly.{service}/{method}")))
            })
            .collect();
        let mut opened: Vec<(String, String)> = Vec::new();
        for (path, access) in classified() {
            let (Access::Scopes(needed) | Access::AnyScope(needed) | Access::OwnToken(needed)) = access else {
                continue;
            };
            let named = needed.iter().filter(|scope| !scope.ends_with(":read") && !scope.ends_with(":write"));
            opened.extend(named.map(|scope| (scope.to_string(), path.clone())));
        }
        expected.sort();
        opened.sort();
        assert_eq!(opened, expected);
    }

    /// What stays closed to every token, written out a second time: an RPC is
    /// opened by taking its name off here as well, so not by a slip in the table.
    #[test]
    fn no_rpc_is_opened_to_tokens_or_closed_unnoticed() {
        let expected = [
            ("admin.v1.DecisionService", "ListMyDecisions GetMyDecision AppealDecision"),
            ("admin.v1.ClientReportService", "ReportClientError"),
            (
                "chat.v1.AssistService",
                "SetOwnApiKey RemoveOwnApiKey SetAiMessageConsent PutOffAiMessageQuestion SetBotEnabled \
                 SetBotToolAllowed SummarizeUnread ListBotMemories AddBotMemory EditBotMemory DeleteBotMemory \
                 DeleteAllBotMemories",
            ),
            (
                "chat.v1.SecretTalkService",
                "StartSecretTalk StartSecretGroup RegisterDevice ListDevices UploadKeyPackages GetGroup ListDeviceKeys \
                 ClaimKeyPackages Commit ReportEpoch ListCommits ListWelcomes DeleteWelcome SendEncrypted \
                 GetEncryptedAttachments ListUnsent",
            ),
            ("dev.v1.TokenService", "CreateToken ListTokens RevokeToken"),
            (
                "dev.v1.AppService",
                "CreateApp UpdateApp DeleteApp RotateClientSecret ListAppUsers \
                 ListAppWebhookHosts",
            ),
            (
                "dev.v1.AuthorizationService",
                "GetConsent ApproveAuthorization DenyAuthorization GetDeviceConsent ApproveDevice DenyDevice \
                 ListAuthorizedApps RevokeAuthorizedApp",
            ),
            (
                "dev.v1.BotService",
                "CreateBot DeleteBot CreateBotToken ListBotTokens \
                 RevokeBotToken OfferBotTransfer ListBotTransfers AcceptBotTransfer CancelBotTransfer",
            ),
            (
                "dev.v1.MiniAppService",
                "GetDeveloperMode SetDeveloperMode DeleteMiniApp OpenMiniApp ListMyMiniApps RemoveMiniApp AuthorizeMiniApp \
                 GrantMiniApp RevokeMiniAppGrant GetMiniAppPeople",
            ),
            ("dev.v1.AppPaymentService", "ConfirmAppPayment DeclineAppPayment"),
            (
                "federation.v1.FederationService",
                "UpdateFederationSettings RotateFederationKey GetMoveSettings AddAccountAlias RemoveAccountAlias \
                 CheckMoveTarget MoveAccount UndoAccountMove",
            ),
            ("feed.v1.NewsService", "GetNewsTrainingConsent SetNewsTrainingConsent"),
            ("geo.v1.DropService", "CreateDrop DeleteDrop"),
            ("geo.v1.ImportService", "SetImportShared"),
            ("geo.v1.SafetyService", "TriggerSos ResolveSos"),
            (
                "identity.v1.AuthService",
                "SignUp SignIn RefreshToken SignOut GetChallenge BeginPasskeyRegistration \
                 FinishPasskeyRegistration BeginPasskeySignIn FinishPasskeySignIn RequestEmailVerification \
                 VerifyEmail RequestPasswordReset ResetPassword StartDeviceLogin PollDeviceLogin GetDeviceLogin \
                 ApproveDeviceLogin ListDeviceAccounts SwitchAccount RemoveDeviceAccount CreateWebHandoff",
            ),
            (
                "identity.v1.AccountService",
                "SetBirthdate GetBirthdate PreviewBirthdateChange ChangeBirthdate ChangePassword ChangeEmail \
                 ListSessions RevokeSession ListPasskeys DeletePasskey BeginTotpSetup EnableTotp DisableTotp \
                 ListSecurityEvents RequestAccountDeletion CancelAccountDeletion RequestDataExport \
                 ListDataExports ListConnections BeginConnection FinishConnection DeleteConnection AgreeToTerms",
            ),
            ("notify.v1.PushService", "RegisterDevice UnregisterDevice ListDevices"),
            ("wallet.v1.WalletService", "StartPurchase ConfirmPurchase CancelPurchase SetSpendingLimit"),
            ("wallet.v1.EarningsService", "RequestPayout CancelPayoutRequest"),
            ("community.v1.CommunityModerationService", "RevealAuthor"),
        ];
        let expected: Vec<String> = expected
            .iter()
            .flat_map(|(service, methods)| methods.split(' ').map(move |method| format!("/tokuly.{service}/{method}")))
            .collect();
        let mut closed = Vec::new();
        for (path, access) in classified() {
            let session = access == Access::SessionOnly;
            if caller_for(&path).is_some_and(Caller::is_staff) {
                assert!(session, "{path}: no token moderates");
            } else if session {
                closed.push(path);
            }
        }
        let opened: Vec<_> = expected.iter().filter(|path| !closed.contains(path)).collect();
        let added: Vec<_> = closed.iter().filter(|path| !expected.contains(path)).collect();
        assert!(opened.is_empty() && added.is_empty(), "opened to tokens: {opened:?}; closed to them: {added:?}");
    }

    /// What an application cannot do for the person who allowed it, though their own token can.
    #[test]
    fn only_a_persons_own_token_has_a_host_proved() {
        let own: Vec<_> = classified().filter(|(_, access)| matches!(access, Access::OwnToken(_))).collect();
        let expected =
            [("AppService/ProveAppWebhookHost", "dev:write"), ("WebhookService/ProveWebhookHost", "dev:write")]
                .map(|(rpc, scope)| (format!("/tokuly.dev.v1.{rpc}"), Access::OwnToken(vec![scope.into()])));
        assert_eq!(own, expected);
    }

    #[test]
    fn spending_coins_takes_the_wallet_scope_wherever_it_happens() {
        assert_eq!(scopes("/tokuly.stamp.v1.StampLibraryService/PurchasePack"), ["stamp:write", "wallet:write"]);
        assert_eq!(scopes("/tokuly.ask.v1.ComplimentService/BuyHint"), ["ask:write", "wallet:write"]);
        assert_eq!(scopes("/tokuly.wallet.v1.WalletService/ClaimDailyBonus"), ["wallet:write"]);
        // A round's own reward is not spending.
        assert_eq!(scopes("/tokuly.ask.v1.ComplimentService/Vote"), ["ask:write"]);
        // Splitting costs among friends moves no coins.
        let settle = access_for("/tokuly.plans.v1.PlanService/SettleTransfer");
        assert_eq!(settle, Some(Access::AnyScope(vec!["plans:write".into(), "community:write".into()])));
    }

    #[test]
    fn nothing_is_inferred_for_an_rpc_that_is_not_listed() {
        for path in [
            // Names that a prefix rule would have taken for reads.
            "/tokuly.notes.v1.NoteService/BatchDeleteNotes",
            "/tokuly.video.v1.PlaylistService/WatchLater",
            "/tokuly.wallet.v1.WalletService/CheckoutCart",
            // Services and versions that do not exist.
            "/tokuly.live.v1.LiveService/GetStreamKey",
            "/tokuly.notes.v1.NewService/GetThing",
            "/tokuly.notes.v2.NoteService/GetNote",
            // Not RPC paths at all.
            "/",
            "",
            "/healthz",
            "/oauth/token",
            "/tokuly.notes.v1.NoteService",
            "/tokuly.notes.v1.NoteService/",
            "/tokuly.notes.v1.NoteService/GetNote/more",
            "//tokuly.notes.v1.NoteService/GetNote",
            "/tokuly.notes.v1.NoteService/getnote",
        ] {
            assert_eq!(access_for(path), None, "{path:?}");
        }
    }

    #[test]
    fn the_table_lists_each_rpc_once_with_well_formed_scopes() {
        let mut paths: Vec<String> = classified().map(|(path, _)| path).collect();
        let listed = paths.len();
        assert_eq!(listed, TABLE.iter().map(|(_, methods)| methods.len()).sum::<usize>(), "every row resolves");
        paths.sort();
        paths.dedup();
        assert_eq!(paths.len(), listed, "no RPC is listed twice");
        for (path, access) in classified() {
            if let Access::Scopes(scopes) | Access::AnyScope(scopes) = access {
                assert!(
                    !scopes.is_empty() && scopes.iter().all(|scope| crate::api_tokens::is_scope(scope)),
                    "{path}: {scopes:?}"
                );
            }
        }
    }
}
