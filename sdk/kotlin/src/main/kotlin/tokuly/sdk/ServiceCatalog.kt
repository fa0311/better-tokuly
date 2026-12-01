// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk

/** One RPC entry of the generated API catalog. */
public data class RpcInfo(
  public val name: String,
  public val path: String,
  public val kind: String,
  public val requestType: String,
  public val responseType: String,
)

/** One service entry of the generated API catalog. */
public data class ServiceInfo(
  public val name: String,
  public val methods: List<RpcInfo>,
)

/** Full API surface generated from sdk/catalog/rpcs.json. */
public object ServiceCatalog {
  public const val DESCRIPTOR_SHA256: String = "fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289"
  public const val SERVICE_COUNT: Int = 123
  public const val METHOD_COUNT: Int = 1154
  public val services: List<ServiceInfo> = listOf(
    ServiceInfo(
      name = "tokuly.admin.v1.AnnouncementService",
      methods = listOf(
      RpcInfo(
        name = "ListAnnouncements",
        path = "/tokuly.admin.v1.AnnouncementService/ListAnnouncements",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListAnnouncementsRequest",
        responseType = "tokuly.admin.v1.ListAnnouncementsResponse"
      ),
      RpcInfo(
        name = "GetAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/GetAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.GetAnnouncementRequest",
        responseType = "tokuly.admin.v1.GetAnnouncementResponse"
      ),
      RpcInfo(
        name = "ListManagedAnnouncements",
        path = "/tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListManagedAnnouncementsRequest",
        responseType = "tokuly.admin.v1.ListManagedAnnouncementsResponse"
      ),
      RpcInfo(
        name = "GetManagedAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/GetManagedAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.GetManagedAnnouncementRequest",
        responseType = "tokuly.admin.v1.GetManagedAnnouncementResponse"
      ),
      RpcInfo(
        name = "CreateAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/CreateAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.CreateAnnouncementRequest",
        responseType = "tokuly.admin.v1.CreateAnnouncementResponse"
      ),
      RpcInfo(
        name = "UpdateAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/UpdateAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.UpdateAnnouncementRequest",
        responseType = "tokuly.admin.v1.UpdateAnnouncementResponse"
      ),
      RpcInfo(
        name = "PublishAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/PublishAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.PublishAnnouncementRequest",
        responseType = "tokuly.admin.v1.PublishAnnouncementResponse"
      ),
      RpcInfo(
        name = "UnpublishAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/UnpublishAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.UnpublishAnnouncementRequest",
        responseType = "tokuly.admin.v1.UnpublishAnnouncementResponse"
      ),
      RpcInfo(
        name = "DeleteAnnouncement",
        path = "/tokuly.admin.v1.AnnouncementService/DeleteAnnouncement",
        kind = "unary",
        requestType = "tokuly.admin.v1.DeleteAnnouncementRequest",
        responseType = "tokuly.admin.v1.DeleteAnnouncementResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.admin.v1.FeatureFlagService",
      methods = listOf(
      RpcInfo(
        name = "ListFlags",
        path = "/tokuly.admin.v1.FeatureFlagService/ListFlags",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListFlagsRequest",
        responseType = "tokuly.admin.v1.ListFlagsResponse"
      ),
      RpcInfo(
        name = "CreateFlag",
        path = "/tokuly.admin.v1.FeatureFlagService/CreateFlag",
        kind = "unary",
        requestType = "tokuly.admin.v1.CreateFlagRequest",
        responseType = "tokuly.admin.v1.CreateFlagResponse"
      ),
      RpcInfo(
        name = "UpdateFlag",
        path = "/tokuly.admin.v1.FeatureFlagService/UpdateFlag",
        kind = "unary",
        requestType = "tokuly.admin.v1.UpdateFlagRequest",
        responseType = "tokuly.admin.v1.UpdateFlagResponse"
      ),
      RpcInfo(
        name = "DeleteFlag",
        path = "/tokuly.admin.v1.FeatureFlagService/DeleteFlag",
        kind = "unary",
        requestType = "tokuly.admin.v1.DeleteFlagRequest",
        responseType = "tokuly.admin.v1.DeleteFlagResponse"
      ),
      RpcInfo(
        name = "EvaluateFlags",
        path = "/tokuly.admin.v1.FeatureFlagService/EvaluateFlags",
        kind = "unary",
        requestType = "tokuly.admin.v1.EvaluateFlagsRequest",
        responseType = "tokuly.admin.v1.EvaluateFlagsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.admin.v1.ModerationService",
      methods = listOf(
      RpcInfo(
        name = "ListCases",
        path = "/tokuly.admin.v1.ModerationService/ListCases",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListCasesRequest",
        responseType = "tokuly.admin.v1.ListCasesResponse"
      ),
      RpcInfo(
        name = "GetCase",
        path = "/tokuly.admin.v1.ModerationService/GetCase",
        kind = "unary",
        requestType = "tokuly.admin.v1.GetCaseRequest",
        responseType = "tokuly.admin.v1.GetCaseResponse"
      ),
      RpcInfo(
        name = "GetReportedProfile",
        path = "/tokuly.admin.v1.ModerationService/GetReportedProfile",
        kind = "unary",
        requestType = "tokuly.admin.v1.GetReportedProfileRequest",
        responseType = "tokuly.admin.v1.GetReportedProfileResponse"
      ),
      RpcInfo(
        name = "ListCaseReports",
        path = "/tokuly.admin.v1.ModerationService/ListCaseReports",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListCaseReportsRequest",
        responseType = "tokuly.admin.v1.ListCaseReportsResponse"
      ),
      RpcInfo(
        name = "AssignCase",
        path = "/tokuly.admin.v1.ModerationService/AssignCase",
        kind = "unary",
        requestType = "tokuly.admin.v1.AssignCaseRequest",
        responseType = "tokuly.admin.v1.AssignCaseResponse"
      ),
      RpcInfo(
        name = "AddCaseNote",
        path = "/tokuly.admin.v1.ModerationService/AddCaseNote",
        kind = "unary",
        requestType = "tokuly.admin.v1.AddCaseNoteRequest",
        responseType = "tokuly.admin.v1.AddCaseNoteResponse"
      ),
      RpcInfo(
        name = "ResolveCase",
        path = "/tokuly.admin.v1.ModerationService/ResolveCase",
        kind = "unary",
        requestType = "tokuly.admin.v1.ResolveCaseRequest",
        responseType = "tokuly.admin.v1.ResolveCaseResponse"
      ),
      RpcInfo(
        name = "ReopenCase",
        path = "/tokuly.admin.v1.ModerationService/ReopenCase",
        kind = "unary",
        requestType = "tokuly.admin.v1.ReopenCaseRequest",
        responseType = "tokuly.admin.v1.ReopenCaseResponse"
      ),
      RpcInfo(
        name = "TakedownContent",
        path = "/tokuly.admin.v1.ModerationService/TakedownContent",
        kind = "unary",
        requestType = "tokuly.admin.v1.TakedownContentRequest",
        responseType = "tokuly.admin.v1.TakedownContentResponse"
      ),
      RpcInfo(
        name = "ListModerationActions",
        path = "/tokuly.admin.v1.ModerationService/ListModerationActions",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListModerationActionsRequest",
        responseType = "tokuly.admin.v1.ListModerationActionsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.admin.v1.ServerSettingsService",
      methods = listOf(
      RpcInfo(
        name = "ListServerSettings",
        path = "/tokuly.admin.v1.ServerSettingsService/ListServerSettings",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListServerSettingsRequest",
        responseType = "tokuly.admin.v1.ListServerSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateServerSetting",
        path = "/tokuly.admin.v1.ServerSettingsService/UpdateServerSetting",
        kind = "unary",
        requestType = "tokuly.admin.v1.UpdateServerSettingRequest",
        responseType = "tokuly.admin.v1.UpdateServerSettingResponse"
      ),
      RpcInfo(
        name = "ExportServerSettings",
        path = "/tokuly.admin.v1.ServerSettingsService/ExportServerSettings",
        kind = "unary",
        requestType = "tokuly.admin.v1.ExportServerSettingsRequest",
        responseType = "tokuly.admin.v1.ExportServerSettingsResponse"
      ),
      RpcInfo(
        name = "ListServerSettingChanges",
        path = "/tokuly.admin.v1.ServerSettingsService/ListServerSettingChanges",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListServerSettingChangesRequest",
        responseType = "tokuly.admin.v1.ListServerSettingChangesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.admin.v1.SystemService",
      methods = listOf(
      RpcInfo(
        name = "GetServerStats",
        path = "/tokuly.admin.v1.SystemService/GetServerStats",
        kind = "unary",
        requestType = "tokuly.admin.v1.GetServerStatsRequest",
        responseType = "tokuly.admin.v1.GetServerStatsResponse"
      ),
      RpcInfo(
        name = "ListAuditLog",
        path = "/tokuly.admin.v1.SystemService/ListAuditLog",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListAuditLogRequest",
        responseType = "tokuly.admin.v1.ListAuditLogResponse"
      ),
      RpcInfo(
        name = "ListDeadLetters",
        path = "/tokuly.admin.v1.SystemService/ListDeadLetters",
        kind = "unary",
        requestType = "tokuly.admin.v1.ListDeadLettersRequest",
        responseType = "tokuly.admin.v1.ListDeadLettersResponse"
      ),
      RpcInfo(
        name = "RedriveDeadLetters",
        path = "/tokuly.admin.v1.SystemService/RedriveDeadLetters",
        kind = "unary",
        requestType = "tokuly.admin.v1.RedriveDeadLettersRequest",
        responseType = "tokuly.admin.v1.RedriveDeadLettersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.admin.v1.UserAdminService",
      methods = listOf(
      RpcInfo(
        name = "SearchUsers",
        path = "/tokuly.admin.v1.UserAdminService/SearchUsers",
        kind = "unary",
        requestType = "tokuly.admin.v1.SearchUsersRequest",
        responseType = "tokuly.admin.v1.SearchUsersResponse"
      ),
      RpcInfo(
        name = "GetUser",
        path = "/tokuly.admin.v1.UserAdminService/GetUser",
        kind = "unary",
        requestType = "tokuly.admin.v1.GetUserRequest",
        responseType = "tokuly.admin.v1.GetUserResponse"
      ),
      RpcInfo(
        name = "WarnUser",
        path = "/tokuly.admin.v1.UserAdminService/WarnUser",
        kind = "unary",
        requestType = "tokuly.admin.v1.WarnUserRequest",
        responseType = "tokuly.admin.v1.WarnUserResponse"
      ),
      RpcInfo(
        name = "SuspendUser",
        path = "/tokuly.admin.v1.UserAdminService/SuspendUser",
        kind = "unary",
        requestType = "tokuly.admin.v1.SuspendUserRequest",
        responseType = "tokuly.admin.v1.SuspendUserResponse"
      ),
      RpcInfo(
        name = "UnsuspendUser",
        path = "/tokuly.admin.v1.UserAdminService/UnsuspendUser",
        kind = "unary",
        requestType = "tokuly.admin.v1.UnsuspendUserRequest",
        responseType = "tokuly.admin.v1.UnsuspendUserResponse"
      ),
      RpcInfo(
        name = "SetUserVerified",
        path = "/tokuly.admin.v1.UserAdminService/SetUserVerified",
        kind = "unary",
        requestType = "tokuly.admin.v1.SetUserVerifiedRequest",
        responseType = "tokuly.admin.v1.SetUserVerifiedResponse"
      ),
      RpcInfo(
        name = "SetUserRoles",
        path = "/tokuly.admin.v1.UserAdminService/SetUserRoles",
        kind = "unary",
        requestType = "tokuly.admin.v1.SetUserRolesRequest",
        responseType = "tokuly.admin.v1.SetUserRolesResponse"
      ),
      RpcInfo(
        name = "RevokeUserSessions",
        path = "/tokuly.admin.v1.UserAdminService/RevokeUserSessions",
        kind = "unary",
        requestType = "tokuly.admin.v1.RevokeUserSessionsRequest",
        responseType = "tokuly.admin.v1.RevokeUserSessionsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.ask.v1.AskModerationService",
      methods = listOf(
      RpcInfo(
        name = "InspectQuestion",
        path = "/tokuly.ask.v1.AskModerationService/InspectQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.InspectQuestionRequest",
        responseType = "tokuly.ask.v1.InspectQuestionResponse"
      ),
      RpcInfo(
        name = "InspectPromptResponse",
        path = "/tokuly.ask.v1.AskModerationService/InspectPromptResponse",
        kind = "unary",
        requestType = "tokuly.ask.v1.InspectPromptResponseRequest",
        responseType = "tokuly.ask.v1.InspectPromptResponseResponse"
      ),
      RpcInfo(
        name = "InspectFlame",
        path = "/tokuly.ask.v1.AskModerationService/InspectFlame",
        kind = "unary",
        requestType = "tokuly.ask.v1.InspectFlameRequest",
        responseType = "tokuly.ask.v1.InspectFlameResponse"
      ),
      RpcInfo(
        name = "ListPollQuestions",
        path = "/tokuly.ask.v1.AskModerationService/ListPollQuestions",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListPollQuestionsRequest",
        responseType = "tokuly.ask.v1.ListPollQuestionsResponse"
      ),
      RpcInfo(
        name = "AddPollQuestion",
        path = "/tokuly.ask.v1.AskModerationService/AddPollQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.AddPollQuestionRequest",
        responseType = "tokuly.ask.v1.AddPollQuestionResponse"
      ),
      RpcInfo(
        name = "SetPollQuestionEnabled",
        path = "/tokuly.ask.v1.AskModerationService/SetPollQuestionEnabled",
        kind = "unary",
        requestType = "tokuly.ask.v1.SetPollQuestionEnabledRequest",
        responseType = "tokuly.ask.v1.SetPollQuestionEnabledResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.ask.v1.ComplimentService",
      methods = listOf(
      RpcInfo(
        name = "GetRound",
        path = "/tokuly.ask.v1.ComplimentService/GetRound",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetRoundRequest",
        responseType = "tokuly.ask.v1.GetRoundResponse"
      ),
      RpcInfo(
        name = "Vote",
        path = "/tokuly.ask.v1.ComplimentService/Vote",
        kind = "unary",
        requestType = "tokuly.ask.v1.VoteRequest",
        responseType = "tokuly.ask.v1.VoteResponse"
      ),
      RpcInfo(
        name = "SkipPoll",
        path = "/tokuly.ask.v1.ComplimentService/SkipPoll",
        kind = "unary",
        requestType = "tokuly.ask.v1.SkipPollRequest",
        responseType = "tokuly.ask.v1.SkipPollResponse"
      ),
      RpcInfo(
        name = "ShufflePoll",
        path = "/tokuly.ask.v1.ComplimentService/ShufflePoll",
        kind = "unary",
        requestType = "tokuly.ask.v1.ShufflePollRequest",
        responseType = "tokuly.ask.v1.ShufflePollResponse"
      ),
      RpcInfo(
        name = "ListFlames",
        path = "/tokuly.ask.v1.ComplimentService/ListFlames",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListFlamesRequest",
        responseType = "tokuly.ask.v1.ListFlamesResponse"
      ),
      RpcInfo(
        name = "GetFlameSummary",
        path = "/tokuly.ask.v1.ComplimentService/GetFlameSummary",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetFlameSummaryRequest",
        responseType = "tokuly.ask.v1.GetFlameSummaryResponse"
      ),
      RpcInfo(
        name = "MarkFlamesSeen",
        path = "/tokuly.ask.v1.ComplimentService/MarkFlamesSeen",
        kind = "unary",
        requestType = "tokuly.ask.v1.MarkFlamesSeenRequest",
        responseType = "tokuly.ask.v1.MarkFlamesSeenResponse"
      ),
      RpcInfo(
        name = "BuyHint",
        path = "/tokuly.ask.v1.ComplimentService/BuyHint",
        kind = "unary",
        requestType = "tokuly.ask.v1.BuyHintRequest",
        responseType = "tokuly.ask.v1.BuyHintResponse"
      ),
      RpcInfo(
        name = "GetTopFlames",
        path = "/tokuly.ask.v1.ComplimentService/GetTopFlames",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetTopFlamesRequest",
        responseType = "tokuly.ask.v1.GetTopFlamesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.ask.v1.PromptService",
      methods = listOf(
      RpcInfo(
        name = "CreatePrompt",
        path = "/tokuly.ask.v1.PromptService/CreatePrompt",
        kind = "unary",
        requestType = "tokuly.ask.v1.CreatePromptRequest",
        responseType = "tokuly.ask.v1.CreatePromptResponse"
      ),
      RpcInfo(
        name = "ClosePrompt",
        path = "/tokuly.ask.v1.PromptService/ClosePrompt",
        kind = "unary",
        requestType = "tokuly.ask.v1.ClosePromptRequest",
        responseType = "tokuly.ask.v1.ClosePromptResponse"
      ),
      RpcInfo(
        name = "DeletePrompt",
        path = "/tokuly.ask.v1.PromptService/DeletePrompt",
        kind = "unary",
        requestType = "tokuly.ask.v1.DeletePromptRequest",
        responseType = "tokuly.ask.v1.DeletePromptResponse"
      ),
      RpcInfo(
        name = "GetPrompt",
        path = "/tokuly.ask.v1.PromptService/GetPrompt",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetPromptRequest",
        responseType = "tokuly.ask.v1.GetPromptResponse"
      ),
      RpcInfo(
        name = "ListPrompts",
        path = "/tokuly.ask.v1.PromptService/ListPrompts",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListPromptsRequest",
        responseType = "tokuly.ask.v1.ListPromptsResponse"
      ),
      RpcInfo(
        name = "ListFriendPrompts",
        path = "/tokuly.ask.v1.PromptService/ListFriendPrompts",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListFriendPromptsRequest",
        responseType = "tokuly.ask.v1.ListFriendPromptsResponse"
      ),
      RpcInfo(
        name = "RespondToPrompt",
        path = "/tokuly.ask.v1.PromptService/RespondToPrompt",
        kind = "unary",
        requestType = "tokuly.ask.v1.RespondToPromptRequest",
        responseType = "tokuly.ask.v1.RespondToPromptResponse"
      ),
      RpcInfo(
        name = "ListPromptResponses",
        path = "/tokuly.ask.v1.PromptService/ListPromptResponses",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListPromptResponsesRequest",
        responseType = "tokuly.ask.v1.ListPromptResponsesResponse"
      ),
      RpcInfo(
        name = "ListPublishedResponses",
        path = "/tokuly.ask.v1.PromptService/ListPublishedResponses",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListPublishedResponsesRequest",
        responseType = "tokuly.ask.v1.ListPublishedResponsesResponse"
      ),
      RpcInfo(
        name = "SetResponsePublished",
        path = "/tokuly.ask.v1.PromptService/SetResponsePublished",
        kind = "unary",
        requestType = "tokuly.ask.v1.SetResponsePublishedRequest",
        responseType = "tokuly.ask.v1.SetResponsePublishedResponse"
      ),
      RpcInfo(
        name = "ReleaseResponse",
        path = "/tokuly.ask.v1.PromptService/ReleaseResponse",
        kind = "unary",
        requestType = "tokuly.ask.v1.ReleaseResponseRequest",
        responseType = "tokuly.ask.v1.ReleaseResponseResponse"
      ),
      RpcInfo(
        name = "DeleteResponse",
        path = "/tokuly.ask.v1.PromptService/DeleteResponse",
        kind = "unary",
        requestType = "tokuly.ask.v1.DeleteResponseRequest",
        responseType = "tokuly.ask.v1.DeleteResponseResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.ask.v1.QuestionBoxService",
      methods = listOf(
      RpcInfo(
        name = "GetSettings",
        path = "/tokuly.ask.v1.QuestionBoxService/GetSettings",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetSettingsRequest",
        responseType = "tokuly.ask.v1.GetSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateSettings",
        path = "/tokuly.ask.v1.QuestionBoxService/UpdateSettings",
        kind = "unary",
        requestType = "tokuly.ask.v1.UpdateSettingsRequest",
        responseType = "tokuly.ask.v1.UpdateSettingsResponse"
      ),
      RpcInfo(
        name = "GetBox",
        path = "/tokuly.ask.v1.QuestionBoxService/GetBox",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetBoxRequest",
        responseType = "tokuly.ask.v1.GetBoxResponse"
      ),
      RpcInfo(
        name = "AskQuestion",
        path = "/tokuly.ask.v1.QuestionBoxService/AskQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.AskQuestionRequest",
        responseType = "tokuly.ask.v1.AskQuestionResponse"
      ),
      RpcInfo(
        name = "ListAskedQuestions",
        path = "/tokuly.ask.v1.QuestionBoxService/ListAskedQuestions",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListAskedQuestionsRequest",
        responseType = "tokuly.ask.v1.ListAskedQuestionsResponse"
      ),
      RpcInfo(
        name = "WithdrawQuestion",
        path = "/tokuly.ask.v1.QuestionBoxService/WithdrawQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.WithdrawQuestionRequest",
        responseType = "tokuly.ask.v1.WithdrawQuestionResponse"
      ),
      RpcInfo(
        name = "ListInbox",
        path = "/tokuly.ask.v1.QuestionBoxService/ListInbox",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListInboxRequest",
        responseType = "tokuly.ask.v1.ListInboxResponse"
      ),
      RpcInfo(
        name = "GetInboxCounts",
        path = "/tokuly.ask.v1.QuestionBoxService/GetInboxCounts",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetInboxCountsRequest",
        responseType = "tokuly.ask.v1.GetInboxCountsResponse"
      ),
      RpcInfo(
        name = "MarkQuestionsRead",
        path = "/tokuly.ask.v1.QuestionBoxService/MarkQuestionsRead",
        kind = "unary",
        requestType = "tokuly.ask.v1.MarkQuestionsReadRequest",
        responseType = "tokuly.ask.v1.MarkQuestionsReadResponse"
      ),
      RpcInfo(
        name = "MoveQuestion",
        path = "/tokuly.ask.v1.QuestionBoxService/MoveQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.MoveQuestionRequest",
        responseType = "tokuly.ask.v1.MoveQuestionResponse"
      ),
      RpcInfo(
        name = "DeleteQuestion",
        path = "/tokuly.ask.v1.QuestionBoxService/DeleteQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.DeleteQuestionRequest",
        responseType = "tokuly.ask.v1.DeleteQuestionResponse"
      ),
      RpcInfo(
        name = "AnswerQuestion",
        path = "/tokuly.ask.v1.QuestionBoxService/AnswerQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.AnswerQuestionRequest",
        responseType = "tokuly.ask.v1.AnswerQuestionResponse"
      ),
      RpcInfo(
        name = "UpdateAnswer",
        path = "/tokuly.ask.v1.QuestionBoxService/UpdateAnswer",
        kind = "unary",
        requestType = "tokuly.ask.v1.UpdateAnswerRequest",
        responseType = "tokuly.ask.v1.UpdateAnswerResponse"
      ),
      RpcInfo(
        name = "DeleteAnswer",
        path = "/tokuly.ask.v1.QuestionBoxService/DeleteAnswer",
        kind = "unary",
        requestType = "tokuly.ask.v1.DeleteAnswerRequest",
        responseType = "tokuly.ask.v1.DeleteAnswerResponse"
      ),
      RpcInfo(
        name = "ListAnswers",
        path = "/tokuly.ask.v1.QuestionBoxService/ListAnswers",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListAnswersRequest",
        responseType = "tokuly.ask.v1.ListAnswersResponse"
      ),
      RpcInfo(
        name = "GetQuestion",
        path = "/tokuly.ask.v1.QuestionBoxService/GetQuestion",
        kind = "unary",
        requestType = "tokuly.ask.v1.GetQuestionRequest",
        responseType = "tokuly.ask.v1.GetQuestionResponse"
      ),
      RpcInfo(
        name = "BlockSender",
        path = "/tokuly.ask.v1.QuestionBoxService/BlockSender",
        kind = "unary",
        requestType = "tokuly.ask.v1.BlockSenderRequest",
        responseType = "tokuly.ask.v1.BlockSenderResponse"
      ),
      RpcInfo(
        name = "ListSenderBlocks",
        path = "/tokuly.ask.v1.QuestionBoxService/ListSenderBlocks",
        kind = "unary",
        requestType = "tokuly.ask.v1.ListSenderBlocksRequest",
        responseType = "tokuly.ask.v1.ListSenderBlocksResponse"
      ),
      RpcInfo(
        name = "UnblockSender",
        path = "/tokuly.ask.v1.QuestionBoxService/UnblockSender",
        kind = "unary",
        requestType = "tokuly.ask.v1.UnblockSenderRequest",
        responseType = "tokuly.ask.v1.UnblockSenderResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.chat.v1.AssistAdminService",
      methods = listOf(
      RpcInfo(
        name = "GetAssistInstance",
        path = "/tokuly.chat.v1.AssistAdminService/GetAssistInstance",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetAssistInstanceRequest",
        responseType = "tokuly.chat.v1.GetAssistInstanceResponse"
      ),
      RpcInfo(
        name = "UpdateAssistProvider",
        path = "/tokuly.chat.v1.AssistAdminService/UpdateAssistProvider",
        kind = "unary",
        requestType = "tokuly.chat.v1.UpdateAssistProviderRequest",
        responseType = "tokuly.chat.v1.UpdateAssistProviderResponse"
      ),
      RpcInfo(
        name = "SetDefaultAssistProvider",
        path = "/tokuly.chat.v1.AssistAdminService/SetDefaultAssistProvider",
        kind = "unary",
        requestType = "tokuly.chat.v1.SetDefaultAssistProviderRequest",
        responseType = "tokuly.chat.v1.SetDefaultAssistProviderResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.chat.v1.AssistService",
      methods = listOf(
      RpcInfo(
        name = "RewriteDraft",
        path = "/tokuly.chat.v1.AssistService/RewriteDraft",
        kind = "unary",
        requestType = "tokuly.chat.v1.RewriteDraftRequest",
        responseType = "tokuly.chat.v1.RewriteDraftResponse"
      ),
      RpcInfo(
        name = "SuggestReplies",
        path = "/tokuly.chat.v1.AssistService/SuggestReplies",
        kind = "unary",
        requestType = "tokuly.chat.v1.SuggestRepliesRequest",
        responseType = "tokuly.chat.v1.SuggestRepliesResponse"
      ),
      RpcInfo(
        name = "TranslateMessage",
        path = "/tokuly.chat.v1.AssistService/TranslateMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.TranslateMessageRequest",
        responseType = "tokuly.chat.v1.TranslateMessageResponse"
      ),
      RpcInfo(
        name = "GetAssistSettings",
        path = "/tokuly.chat.v1.AssistService/GetAssistSettings",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetAssistSettingsRequest",
        responseType = "tokuly.chat.v1.GetAssistSettingsResponse"
      ),
      RpcInfo(
        name = "ChooseAssistProvider",
        path = "/tokuly.chat.v1.AssistService/ChooseAssistProvider",
        kind = "unary",
        requestType = "tokuly.chat.v1.ChooseAssistProviderRequest",
        responseType = "tokuly.chat.v1.ChooseAssistProviderResponse"
      ),
      RpcInfo(
        name = "SetOwnApiKey",
        path = "/tokuly.chat.v1.AssistService/SetOwnApiKey",
        kind = "unary",
        requestType = "tokuly.chat.v1.SetOwnApiKeyRequest",
        responseType = "tokuly.chat.v1.SetOwnApiKeyResponse"
      ),
      RpcInfo(
        name = "RemoveOwnApiKey",
        path = "/tokuly.chat.v1.AssistService/RemoveOwnApiKey",
        kind = "unary",
        requestType = "tokuly.chat.v1.RemoveOwnApiKeyRequest",
        responseType = "tokuly.chat.v1.RemoveOwnApiKeyResponse"
      ),
      RpcInfo(
        name = "SetAiMessageConsent",
        path = "/tokuly.chat.v1.AssistService/SetAiMessageConsent",
        kind = "unary",
        requestType = "tokuly.chat.v1.SetAiMessageConsentRequest",
        responseType = "tokuly.chat.v1.SetAiMessageConsentResponse"
      ),
      RpcInfo(
        name = "OpenBotConversation",
        path = "/tokuly.chat.v1.AssistService/OpenBotConversation",
        kind = "unary",
        requestType = "tokuly.chat.v1.OpenBotConversationRequest",
        responseType = "tokuly.chat.v1.OpenBotConversationResponse"
      ),
      RpcInfo(
        name = "SetBotEnabled",
        path = "/tokuly.chat.v1.AssistService/SetBotEnabled",
        kind = "unary",
        requestType = "tokuly.chat.v1.SetBotEnabledRequest",
        responseType = "tokuly.chat.v1.SetBotEnabledResponse"
      ),
      RpcInfo(
        name = "SetBotToolAllowed",
        path = "/tokuly.chat.v1.AssistService/SetBotToolAllowed",
        kind = "unary",
        requestType = "tokuly.chat.v1.SetBotToolAllowedRequest",
        responseType = "tokuly.chat.v1.SetBotToolAllowedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.chat.v1.CallService",
      methods = listOf(
      RpcInfo(
        name = "StartCall",
        path = "/tokuly.chat.v1.CallService/StartCall",
        kind = "unary",
        requestType = "tokuly.chat.v1.StartCallRequest",
        responseType = "tokuly.chat.v1.StartCallResponse"
      ),
      RpcInfo(
        name = "JoinCall",
        path = "/tokuly.chat.v1.CallService/JoinCall",
        kind = "unary",
        requestType = "tokuly.chat.v1.JoinCallRequest",
        responseType = "tokuly.chat.v1.JoinCallResponse"
      ),
      RpcInfo(
        name = "DeclineCall",
        path = "/tokuly.chat.v1.CallService/DeclineCall",
        kind = "unary",
        requestType = "tokuly.chat.v1.DeclineCallRequest",
        responseType = "tokuly.chat.v1.DeclineCallResponse"
      ),
      RpcInfo(
        name = "LeaveCall",
        path = "/tokuly.chat.v1.CallService/LeaveCall",
        kind = "unary",
        requestType = "tokuly.chat.v1.LeaveCallRequest",
        responseType = "tokuly.chat.v1.LeaveCallResponse"
      ),
      RpcInfo(
        name = "GetCall",
        path = "/tokuly.chat.v1.CallService/GetCall",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetCallRequest",
        responseType = "tokuly.chat.v1.GetCallResponse"
      ),
      RpcInfo(
        name = "ListCalls",
        path = "/tokuly.chat.v1.CallService/ListCalls",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListCallsRequest",
        responseType = "tokuly.chat.v1.ListCallsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.chat.v1.ConversationService",
      methods = listOf(
      RpcInfo(
        name = "GetCapabilities",
        path = "/tokuly.chat.v1.ConversationService/GetCapabilities",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetCapabilitiesRequest",
        responseType = "tokuly.chat.v1.GetCapabilitiesResponse"
      ),
      RpcInfo(
        name = "OpenDirect",
        path = "/tokuly.chat.v1.ConversationService/OpenDirect",
        kind = "unary",
        requestType = "tokuly.chat.v1.OpenDirectRequest",
        responseType = "tokuly.chat.v1.OpenDirectResponse"
      ),
      RpcInfo(
        name = "CreateGroup",
        path = "/tokuly.chat.v1.ConversationService/CreateGroup",
        kind = "unary",
        requestType = "tokuly.chat.v1.CreateGroupRequest",
        responseType = "tokuly.chat.v1.CreateGroupResponse"
      ),
      RpcInfo(
        name = "GetConversation",
        path = "/tokuly.chat.v1.ConversationService/GetConversation",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetConversationRequest",
        responseType = "tokuly.chat.v1.GetConversationResponse"
      ),
      RpcInfo(
        name = "ListConversations",
        path = "/tokuly.chat.v1.ConversationService/ListConversations",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListConversationsRequest",
        responseType = "tokuly.chat.v1.ListConversationsResponse"
      ),
      RpcInfo(
        name = "UpdateGroup",
        path = "/tokuly.chat.v1.ConversationService/UpdateGroup",
        kind = "unary",
        requestType = "tokuly.chat.v1.UpdateGroupRequest",
        responseType = "tokuly.chat.v1.UpdateGroupResponse"
      ),
      RpcInfo(
        name = "ListMembers",
        path = "/tokuly.chat.v1.ConversationService/ListMembers",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListMembersRequest",
        responseType = "tokuly.chat.v1.ListMembersResponse"
      ),
      RpcInfo(
        name = "AddMembers",
        path = "/tokuly.chat.v1.ConversationService/AddMembers",
        kind = "unary",
        requestType = "tokuly.chat.v1.AddMembersRequest",
        responseType = "tokuly.chat.v1.AddMembersResponse"
      ),
      RpcInfo(
        name = "RemoveMember",
        path = "/tokuly.chat.v1.ConversationService/RemoveMember",
        kind = "unary",
        requestType = "tokuly.chat.v1.RemoveMemberRequest",
        responseType = "tokuly.chat.v1.RemoveMemberResponse"
      ),
      RpcInfo(
        name = "SetMemberRole",
        path = "/tokuly.chat.v1.ConversationService/SetMemberRole",
        kind = "unary",
        requestType = "tokuly.chat.v1.SetMemberRoleRequest",
        responseType = "tokuly.chat.v1.SetMemberRoleResponse"
      ),
      RpcInfo(
        name = "LeaveConversation",
        path = "/tokuly.chat.v1.ConversationService/LeaveConversation",
        kind = "unary",
        requestType = "tokuly.chat.v1.LeaveConversationRequest",
        responseType = "tokuly.chat.v1.LeaveConversationResponse"
      ),
      RpcInfo(
        name = "UpdatePreferences",
        path = "/tokuly.chat.v1.ConversationService/UpdatePreferences",
        kind = "unary",
        requestType = "tokuly.chat.v1.UpdatePreferencesRequest",
        responseType = "tokuly.chat.v1.UpdatePreferencesResponse"
      ),
      RpcInfo(
        name = "HideConversation",
        path = "/tokuly.chat.v1.ConversationService/HideConversation",
        kind = "unary",
        requestType = "tokuly.chat.v1.HideConversationRequest",
        responseType = "tokuly.chat.v1.HideConversationResponse"
      ),
      RpcInfo(
        name = "RespondToRequest",
        path = "/tokuly.chat.v1.ConversationService/RespondToRequest",
        kind = "unary",
        requestType = "tokuly.chat.v1.RespondToRequestRequest",
        responseType = "tokuly.chat.v1.RespondToRequestResponse"
      ),
      RpcInfo(
        name = "MarkRead",
        path = "/tokuly.chat.v1.ConversationService/MarkRead",
        kind = "unary",
        requestType = "tokuly.chat.v1.MarkReadRequest",
        responseType = "tokuly.chat.v1.MarkReadResponse"
      ),
      RpcInfo(
        name = "GetUnreadCounts",
        path = "/tokuly.chat.v1.ConversationService/GetUnreadCounts",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetUnreadCountsRequest",
        responseType = "tokuly.chat.v1.GetUnreadCountsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.chat.v1.MessageService",
      methods = listOf(
      RpcInfo(
        name = "SendMessage",
        path = "/tokuly.chat.v1.MessageService/SendMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.SendMessageRequest",
        responseType = "tokuly.chat.v1.SendMessageResponse"
      ),
      RpcInfo(
        name = "SendHello",
        path = "/tokuly.chat.v1.MessageService/SendHello",
        kind = "unary",
        requestType = "tokuly.chat.v1.SendHelloRequest",
        responseType = "tokuly.chat.v1.SendHelloResponse"
      ),
      RpcInfo(
        name = "EditMessage",
        path = "/tokuly.chat.v1.MessageService/EditMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.EditMessageRequest",
        responseType = "tokuly.chat.v1.EditMessageResponse"
      ),
      RpcInfo(
        name = "DeleteMessage",
        path = "/tokuly.chat.v1.MessageService/DeleteMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.DeleteMessageRequest",
        responseType = "tokuly.chat.v1.DeleteMessageResponse"
      ),
      RpcInfo(
        name = "GetMessage",
        path = "/tokuly.chat.v1.MessageService/GetMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.GetMessageRequest",
        responseType = "tokuly.chat.v1.GetMessageResponse"
      ),
      RpcInfo(
        name = "ListMessages",
        path = "/tokuly.chat.v1.MessageService/ListMessages",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListMessagesRequest",
        responseType = "tokuly.chat.v1.ListMessagesResponse"
      ),
      RpcInfo(
        name = "SearchMessages",
        path = "/tokuly.chat.v1.MessageService/SearchMessages",
        kind = "unary",
        requestType = "tokuly.chat.v1.SearchMessagesRequest",
        responseType = "tokuly.chat.v1.SearchMessagesResponse"
      ),
      RpcInfo(
        name = "ForwardMessages",
        path = "/tokuly.chat.v1.MessageService/ForwardMessages",
        kind = "unary",
        requestType = "tokuly.chat.v1.ForwardMessagesRequest",
        responseType = "tokuly.chat.v1.ForwardMessagesResponse"
      ),
      RpcInfo(
        name = "AddReaction",
        path = "/tokuly.chat.v1.MessageService/AddReaction",
        kind = "unary",
        requestType = "tokuly.chat.v1.AddReactionRequest",
        responseType = "tokuly.chat.v1.AddReactionResponse"
      ),
      RpcInfo(
        name = "RemoveReaction",
        path = "/tokuly.chat.v1.MessageService/RemoveReaction",
        kind = "unary",
        requestType = "tokuly.chat.v1.RemoveReactionRequest",
        responseType = "tokuly.chat.v1.RemoveReactionResponse"
      ),
      RpcInfo(
        name = "ListReactions",
        path = "/tokuly.chat.v1.MessageService/ListReactions",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListReactionsRequest",
        responseType = "tokuly.chat.v1.ListReactionsResponse"
      ),
      RpcInfo(
        name = "PinMessage",
        path = "/tokuly.chat.v1.MessageService/PinMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.PinMessageRequest",
        responseType = "tokuly.chat.v1.PinMessageResponse"
      ),
      RpcInfo(
        name = "UnpinMessage",
        path = "/tokuly.chat.v1.MessageService/UnpinMessage",
        kind = "unary",
        requestType = "tokuly.chat.v1.UnpinMessageRequest",
        responseType = "tokuly.chat.v1.UnpinMessageResponse"
      ),
      RpcInfo(
        name = "ListPinnedMessages",
        path = "/tokuly.chat.v1.MessageService/ListPinnedMessages",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListPinnedMessagesRequest",
        responseType = "tokuly.chat.v1.ListPinnedMessagesResponse"
      ),
      RpcInfo(
        name = "ListReadReceipts",
        path = "/tokuly.chat.v1.MessageService/ListReadReceipts",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListReadReceiptsRequest",
        responseType = "tokuly.chat.v1.ListReadReceiptsResponse"
      ),
      RpcInfo(
        name = "ListSharedMedia",
        path = "/tokuly.chat.v1.MessageService/ListSharedMedia",
        kind = "unary",
        requestType = "tokuly.chat.v1.ListSharedMediaRequest",
        responseType = "tokuly.chat.v1.ListSharedMediaResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.chat.v1.PovService",
      methods = listOf(
      RpcInfo(
        name = "RequestPov",
        path = "/tokuly.chat.v1.PovService/RequestPov",
        kind = "unary",
        requestType = "tokuly.chat.v1.RequestPovRequest",
        responseType = "tokuly.chat.v1.RequestPovResponse"
      ),
      RpcInfo(
        name = "AnswerPov",
        path = "/tokuly.chat.v1.PovService/AnswerPov",
        kind = "unary",
        requestType = "tokuly.chat.v1.AnswerPovRequest",
        responseType = "tokuly.chat.v1.AnswerPovResponse"
      ),
      RpcInfo(
        name = "DeclinePov",
        path = "/tokuly.chat.v1.PovService/DeclinePov",
        kind = "unary",
        requestType = "tokuly.chat.v1.DeclinePovRequest",
        responseType = "tokuly.chat.v1.DeclinePovResponse"
      ),
      RpcInfo(
        name = "CancelPov",
        path = "/tokuly.chat.v1.PovService/CancelPov",
        kind = "unary",
        requestType = "tokuly.chat.v1.CancelPovRequest",
        responseType = "tokuly.chat.v1.CancelPovResponse"
      ),
      RpcInfo(
        name = "SavePov",
        path = "/tokuly.chat.v1.PovService/SavePov",
        kind = "unary",
        requestType = "tokuly.chat.v1.SavePovRequest",
        responseType = "tokuly.chat.v1.SavePovResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.community.v1.CommunityBoardService",
      methods = listOf(
      RpcInfo(
        name = "CreateChannel",
        path = "/tokuly.community.v1.CommunityBoardService/CreateChannel",
        kind = "unary",
        requestType = "tokuly.community.v1.CreateChannelRequest",
        responseType = "tokuly.community.v1.CreateChannelResponse"
      ),
      RpcInfo(
        name = "UpdateChannel",
        path = "/tokuly.community.v1.CommunityBoardService/UpdateChannel",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateChannelRequest",
        responseType = "tokuly.community.v1.UpdateChannelResponse"
      ),
      RpcInfo(
        name = "DeleteChannel",
        path = "/tokuly.community.v1.CommunityBoardService/DeleteChannel",
        kind = "unary",
        requestType = "tokuly.community.v1.DeleteChannelRequest",
        responseType = "tokuly.community.v1.DeleteChannelResponse"
      ),
      RpcInfo(
        name = "ReorderChannels",
        path = "/tokuly.community.v1.CommunityBoardService/ReorderChannels",
        kind = "unary",
        requestType = "tokuly.community.v1.ReorderChannelsRequest",
        responseType = "tokuly.community.v1.ReorderChannelsResponse"
      ),
      RpcInfo(
        name = "ListChannels",
        path = "/tokuly.community.v1.CommunityBoardService/ListChannels",
        kind = "unary",
        requestType = "tokuly.community.v1.ListChannelsRequest",
        responseType = "tokuly.community.v1.ListChannelsResponse"
      ),
      RpcInfo(
        name = "CreateThread",
        path = "/tokuly.community.v1.CommunityBoardService/CreateThread",
        kind = "unary",
        requestType = "tokuly.community.v1.CreateThreadRequest",
        responseType = "tokuly.community.v1.CreateThreadResponse"
      ),
      RpcInfo(
        name = "GetThread",
        path = "/tokuly.community.v1.CommunityBoardService/GetThread",
        kind = "unary",
        requestType = "tokuly.community.v1.GetThreadRequest",
        responseType = "tokuly.community.v1.GetThreadResponse"
      ),
      RpcInfo(
        name = "UpdateThread",
        path = "/tokuly.community.v1.CommunityBoardService/UpdateThread",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateThreadRequest",
        responseType = "tokuly.community.v1.UpdateThreadResponse"
      ),
      RpcInfo(
        name = "DeleteThread",
        path = "/tokuly.community.v1.CommunityBoardService/DeleteThread",
        kind = "unary",
        requestType = "tokuly.community.v1.DeleteThreadRequest",
        responseType = "tokuly.community.v1.DeleteThreadResponse"
      ),
      RpcInfo(
        name = "ListThreads",
        path = "/tokuly.community.v1.CommunityBoardService/ListThreads",
        kind = "unary",
        requestType = "tokuly.community.v1.ListThreadsRequest",
        responseType = "tokuly.community.v1.ListThreadsResponse"
      ),
      RpcInfo(
        name = "ListAnnouncements",
        path = "/tokuly.community.v1.CommunityBoardService/ListAnnouncements",
        kind = "unary",
        requestType = "tokuly.community.v1.ListAnnouncementsRequest",
        responseType = "tokuly.community.v1.ListAnnouncementsResponse"
      ),
      RpcInfo(
        name = "ListFollowedThreads",
        path = "/tokuly.community.v1.CommunityBoardService/ListFollowedThreads",
        kind = "unary",
        requestType = "tokuly.community.v1.ListFollowedThreadsRequest",
        responseType = "tokuly.community.v1.ListFollowedThreadsResponse"
      ),
      RpcInfo(
        name = "PinThread",
        path = "/tokuly.community.v1.CommunityBoardService/PinThread",
        kind = "unary",
        requestType = "tokuly.community.v1.PinThreadRequest",
        responseType = "tokuly.community.v1.PinThreadResponse"
      ),
      RpcInfo(
        name = "LockThread",
        path = "/tokuly.community.v1.CommunityBoardService/LockThread",
        kind = "unary",
        requestType = "tokuly.community.v1.LockThreadRequest",
        responseType = "tokuly.community.v1.LockThreadResponse"
      ),
      RpcInfo(
        name = "SetAnnouncement",
        path = "/tokuly.community.v1.CommunityBoardService/SetAnnouncement",
        kind = "unary",
        requestType = "tokuly.community.v1.SetAnnouncementRequest",
        responseType = "tokuly.community.v1.SetAnnouncementResponse"
      ),
      RpcInfo(
        name = "SetThreadFollow",
        path = "/tokuly.community.v1.CommunityBoardService/SetThreadFollow",
        kind = "unary",
        requestType = "tokuly.community.v1.SetThreadFollowRequest",
        responseType = "tokuly.community.v1.SetThreadFollowResponse"
      ),
      RpcInfo(
        name = "MarkRead",
        path = "/tokuly.community.v1.CommunityBoardService/MarkRead",
        kind = "unary",
        requestType = "tokuly.community.v1.MarkReadRequest",
        responseType = "tokuly.community.v1.MarkReadResponse"
      ),
      RpcInfo(
        name = "VotePoll",
        path = "/tokuly.community.v1.CommunityBoardService/VotePoll",
        kind = "unary",
        requestType = "tokuly.community.v1.VotePollRequest",
        responseType = "tokuly.community.v1.VotePollResponse"
      ),
      RpcInfo(
        name = "ClosePoll",
        path = "/tokuly.community.v1.CommunityBoardService/ClosePoll",
        kind = "unary",
        requestType = "tokuly.community.v1.ClosePollRequest",
        responseType = "tokuly.community.v1.ClosePollResponse"
      ),
      RpcInfo(
        name = "CreateReply",
        path = "/tokuly.community.v1.CommunityBoardService/CreateReply",
        kind = "unary",
        requestType = "tokuly.community.v1.CreateReplyRequest",
        responseType = "tokuly.community.v1.CreateReplyResponse"
      ),
      RpcInfo(
        name = "GetReply",
        path = "/tokuly.community.v1.CommunityBoardService/GetReply",
        kind = "unary",
        requestType = "tokuly.community.v1.GetReplyRequest",
        responseType = "tokuly.community.v1.GetReplyResponse"
      ),
      RpcInfo(
        name = "UpdateReply",
        path = "/tokuly.community.v1.CommunityBoardService/UpdateReply",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateReplyRequest",
        responseType = "tokuly.community.v1.UpdateReplyResponse"
      ),
      RpcInfo(
        name = "DeleteReply",
        path = "/tokuly.community.v1.CommunityBoardService/DeleteReply",
        kind = "unary",
        requestType = "tokuly.community.v1.DeleteReplyRequest",
        responseType = "tokuly.community.v1.DeleteReplyResponse"
      ),
      RpcInfo(
        name = "ListReplies",
        path = "/tokuly.community.v1.CommunityBoardService/ListReplies",
        kind = "unary",
        requestType = "tokuly.community.v1.ListRepliesRequest",
        responseType = "tokuly.community.v1.ListRepliesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.community.v1.CommunityDiscoveryService",
      methods = listOf(
      RpcInfo(
        name = "ListDirectory",
        path = "/tokuly.community.v1.CommunityDiscoveryService/ListDirectory",
        kind = "unary",
        requestType = "tokuly.community.v1.ListDirectoryRequest",
        responseType = "tokuly.community.v1.ListDirectoryResponse"
      ),
      RpcInfo(
        name = "ListTrending",
        path = "/tokuly.community.v1.CommunityDiscoveryService/ListTrending",
        kind = "unary",
        requestType = "tokuly.community.v1.ListTrendingRequest",
        responseType = "tokuly.community.v1.ListTrendingResponse"
      ),
      RpcInfo(
        name = "ListFriendsCommunities",
        path = "/tokuly.community.v1.CommunityDiscoveryService/ListFriendsCommunities",
        kind = "unary",
        requestType = "tokuly.community.v1.ListFriendsCommunitiesRequest",
        responseType = "tokuly.community.v1.ListFriendsCommunitiesResponse"
      ),
      RpcInfo(
        name = "ListSchoolCommunities",
        path = "/tokuly.community.v1.CommunityDiscoveryService/ListSchoolCommunities",
        kind = "unary",
        requestType = "tokuly.community.v1.ListSchoolCommunitiesRequest",
        responseType = "tokuly.community.v1.ListSchoolCommunitiesResponse"
      ),
      RpcInfo(
        name = "ListPopularTags",
        path = "/tokuly.community.v1.CommunityDiscoveryService/ListPopularTags",
        kind = "unary",
        requestType = "tokuly.community.v1.ListPopularTagsRequest",
        responseType = "tokuly.community.v1.ListPopularTagsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.community.v1.CommunityEventService",
      methods = listOf(
      RpcInfo(
        name = "CreateEvent",
        path = "/tokuly.community.v1.CommunityEventService/CreateEvent",
        kind = "unary",
        requestType = "tokuly.community.v1.CreateEventRequest",
        responseType = "tokuly.community.v1.CreateEventResponse"
      ),
      RpcInfo(
        name = "UpdateEvent",
        path = "/tokuly.community.v1.CommunityEventService/UpdateEvent",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateEventRequest",
        responseType = "tokuly.community.v1.UpdateEventResponse"
      ),
      RpcInfo(
        name = "CancelEvent",
        path = "/tokuly.community.v1.CommunityEventService/CancelEvent",
        kind = "unary",
        requestType = "tokuly.community.v1.CancelEventRequest",
        responseType = "tokuly.community.v1.CancelEventResponse"
      ),
      RpcInfo(
        name = "DeleteEvent",
        path = "/tokuly.community.v1.CommunityEventService/DeleteEvent",
        kind = "unary",
        requestType = "tokuly.community.v1.DeleteEventRequest",
        responseType = "tokuly.community.v1.DeleteEventResponse"
      ),
      RpcInfo(
        name = "GetEvent",
        path = "/tokuly.community.v1.CommunityEventService/GetEvent",
        kind = "unary",
        requestType = "tokuly.community.v1.GetEventRequest",
        responseType = "tokuly.community.v1.GetEventResponse"
      ),
      RpcInfo(
        name = "ListEvents",
        path = "/tokuly.community.v1.CommunityEventService/ListEvents",
        kind = "unary",
        requestType = "tokuly.community.v1.ListEventsRequest",
        responseType = "tokuly.community.v1.ListEventsResponse"
      ),
      RpcInfo(
        name = "ListMyEvents",
        path = "/tokuly.community.v1.CommunityEventService/ListMyEvents",
        kind = "unary",
        requestType = "tokuly.community.v1.ListMyEventsRequest",
        responseType = "tokuly.community.v1.ListMyEventsResponse"
      ),
      RpcInfo(
        name = "Rsvp",
        path = "/tokuly.community.v1.CommunityEventService/Rsvp",
        kind = "unary",
        requestType = "tokuly.community.v1.RsvpRequest",
        responseType = "tokuly.community.v1.RsvpResponse"
      ),
      RpcInfo(
        name = "ListAttendees",
        path = "/tokuly.community.v1.CommunityEventService/ListAttendees",
        kind = "unary",
        requestType = "tokuly.community.v1.ListAttendeesRequest",
        responseType = "tokuly.community.v1.ListAttendeesResponse"
      ),
      RpcInfo(
        name = "GetCheckInCode",
        path = "/tokuly.community.v1.CommunityEventService/GetCheckInCode",
        kind = "unary",
        requestType = "tokuly.community.v1.GetCheckInCodeRequest",
        responseType = "tokuly.community.v1.GetCheckInCodeResponse"
      ),
      RpcInfo(
        name = "CheckIn",
        path = "/tokuly.community.v1.CommunityEventService/CheckIn",
        kind = "unary",
        requestType = "tokuly.community.v1.CheckInRequest",
        responseType = "tokuly.community.v1.CheckInResponse"
      ),
      RpcInfo(
        name = "CheckInAttendee",
        path = "/tokuly.community.v1.CommunityEventService/CheckInAttendee",
        kind = "unary",
        requestType = "tokuly.community.v1.CheckInAttendeeRequest",
        responseType = "tokuly.community.v1.CheckInAttendeeResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.community.v1.CommunityModerationService",
      methods = listOf(
      RpcInfo(
        name = "RemoveMember",
        path = "/tokuly.community.v1.CommunityModerationService/RemoveMember",
        kind = "unary",
        requestType = "tokuly.community.v1.RemoveMemberRequest",
        responseType = "tokuly.community.v1.RemoveMemberResponse"
      ),
      RpcInfo(
        name = "BanMember",
        path = "/tokuly.community.v1.CommunityModerationService/BanMember",
        kind = "unary",
        requestType = "tokuly.community.v1.BanMemberRequest",
        responseType = "tokuly.community.v1.BanMemberResponse"
      ),
      RpcInfo(
        name = "UnbanMember",
        path = "/tokuly.community.v1.CommunityModerationService/UnbanMember",
        kind = "unary",
        requestType = "tokuly.community.v1.UnbanMemberRequest",
        responseType = "tokuly.community.v1.UnbanMemberResponse"
      ),
      RpcInfo(
        name = "ListBans",
        path = "/tokuly.community.v1.CommunityModerationService/ListBans",
        kind = "unary",
        requestType = "tokuly.community.v1.ListBansRequest",
        responseType = "tokuly.community.v1.ListBansResponse"
      ),
      RpcInfo(
        name = "TimeoutMember",
        path = "/tokuly.community.v1.CommunityModerationService/TimeoutMember",
        kind = "unary",
        requestType = "tokuly.community.v1.TimeoutMemberRequest",
        responseType = "tokuly.community.v1.TimeoutMemberResponse"
      ),
      RpcInfo(
        name = "ClearTimeout",
        path = "/tokuly.community.v1.CommunityModerationService/ClearTimeout",
        kind = "unary",
        requestType = "tokuly.community.v1.ClearTimeoutRequest",
        responseType = "tokuly.community.v1.ClearTimeoutResponse"
      ),
      RpcInfo(
        name = "GetSafetySettings",
        path = "/tokuly.community.v1.CommunityModerationService/GetSafetySettings",
        kind = "unary",
        requestType = "tokuly.community.v1.GetSafetySettingsRequest",
        responseType = "tokuly.community.v1.GetSafetySettingsResponse"
      ),
      RpcInfo(
        name = "UpdateSafetySettings",
        path = "/tokuly.community.v1.CommunityModerationService/UpdateSafetySettings",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateSafetySettingsRequest",
        responseType = "tokuly.community.v1.UpdateSafetySettingsResponse"
      ),
      RpcInfo(
        name = "SetSlowMode",
        path = "/tokuly.community.v1.CommunityModerationService/SetSlowMode",
        kind = "unary",
        requestType = "tokuly.community.v1.SetSlowModeRequest",
        responseType = "tokuly.community.v1.SetSlowModeResponse"
      ),
      RpcInfo(
        name = "ListReviewQueue",
        path = "/tokuly.community.v1.CommunityModerationService/ListReviewQueue",
        kind = "unary",
        requestType = "tokuly.community.v1.ListReviewQueueRequest",
        responseType = "tokuly.community.v1.ListReviewQueueResponse"
      ),
      RpcInfo(
        name = "ReviewPost",
        path = "/tokuly.community.v1.CommunityModerationService/ReviewPost",
        kind = "unary",
        requestType = "tokuly.community.v1.ReviewPostRequest",
        responseType = "tokuly.community.v1.ReviewPostResponse"
      ),
      RpcInfo(
        name = "RevealAuthor",
        path = "/tokuly.community.v1.CommunityModerationService/RevealAuthor",
        kind = "unary",
        requestType = "tokuly.community.v1.RevealAuthorRequest",
        responseType = "tokuly.community.v1.RevealAuthorResponse"
      ),
      RpcInfo(
        name = "GetContentHistory",
        path = "/tokuly.community.v1.CommunityModerationService/GetContentHistory",
        kind = "unary",
        requestType = "tokuly.community.v1.GetContentHistoryRequest",
        responseType = "tokuly.community.v1.GetContentHistoryResponse"
      ),
      RpcInfo(
        name = "ListModerationLog",
        path = "/tokuly.community.v1.CommunityModerationService/ListModerationLog",
        kind = "unary",
        requestType = "tokuly.community.v1.ListModerationLogRequest",
        responseType = "tokuly.community.v1.ListModerationLogResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.community.v1.CommunityService",
      methods = listOf(
      RpcInfo(
        name = "CreateCommunity",
        path = "/tokuly.community.v1.CommunityService/CreateCommunity",
        kind = "unary",
        requestType = "tokuly.community.v1.CreateCommunityRequest",
        responseType = "tokuly.community.v1.CreateCommunityResponse"
      ),
      RpcInfo(
        name = "GetCommunity",
        path = "/tokuly.community.v1.CommunityService/GetCommunity",
        kind = "unary",
        requestType = "tokuly.community.v1.GetCommunityRequest",
        responseType = "tokuly.community.v1.GetCommunityResponse"
      ),
      RpcInfo(
        name = "UpdateCommunity",
        path = "/tokuly.community.v1.CommunityService/UpdateCommunity",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateCommunityRequest",
        responseType = "tokuly.community.v1.UpdateCommunityResponse"
      ),
      RpcInfo(
        name = "DeleteCommunity",
        path = "/tokuly.community.v1.CommunityService/DeleteCommunity",
        kind = "unary",
        requestType = "tokuly.community.v1.DeleteCommunityRequest",
        responseType = "tokuly.community.v1.DeleteCommunityResponse"
      ),
      RpcInfo(
        name = "CheckHandle",
        path = "/tokuly.community.v1.CommunityService/CheckHandle",
        kind = "unary",
        requestType = "tokuly.community.v1.CheckHandleRequest",
        responseType = "tokuly.community.v1.CheckHandleResponse"
      ),
      RpcInfo(
        name = "TransferOwnership",
        path = "/tokuly.community.v1.CommunityService/TransferOwnership",
        kind = "unary",
        requestType = "tokuly.community.v1.TransferOwnershipRequest",
        responseType = "tokuly.community.v1.TransferOwnershipResponse"
      ),
      RpcInfo(
        name = "ListMyCommunities",
        path = "/tokuly.community.v1.CommunityService/ListMyCommunities",
        kind = "unary",
        requestType = "tokuly.community.v1.ListMyCommunitiesRequest",
        responseType = "tokuly.community.v1.ListMyCommunitiesResponse"
      ),
      RpcInfo(
        name = "ListUserCommunities",
        path = "/tokuly.community.v1.CommunityService/ListUserCommunities",
        kind = "unary",
        requestType = "tokuly.community.v1.ListUserCommunitiesRequest",
        responseType = "tokuly.community.v1.ListUserCommunitiesResponse"
      ),
      RpcInfo(
        name = "JoinCommunity",
        path = "/tokuly.community.v1.CommunityService/JoinCommunity",
        kind = "unary",
        requestType = "tokuly.community.v1.JoinCommunityRequest",
        responseType = "tokuly.community.v1.JoinCommunityResponse"
      ),
      RpcInfo(
        name = "PreviewInvite",
        path = "/tokuly.community.v1.CommunityService/PreviewInvite",
        kind = "unary",
        requestType = "tokuly.community.v1.PreviewInviteRequest",
        responseType = "tokuly.community.v1.PreviewInviteResponse"
      ),
      RpcInfo(
        name = "LeaveCommunity",
        path = "/tokuly.community.v1.CommunityService/LeaveCommunity",
        kind = "unary",
        requestType = "tokuly.community.v1.LeaveCommunityRequest",
        responseType = "tokuly.community.v1.LeaveCommunityResponse"
      ),
      RpcInfo(
        name = "CancelJoinRequest",
        path = "/tokuly.community.v1.CommunityService/CancelJoinRequest",
        kind = "unary",
        requestType = "tokuly.community.v1.CancelJoinRequestRequest",
        responseType = "tokuly.community.v1.CancelJoinRequestResponse"
      ),
      RpcInfo(
        name = "ListJoinRequests",
        path = "/tokuly.community.v1.CommunityService/ListJoinRequests",
        kind = "unary",
        requestType = "tokuly.community.v1.ListJoinRequestsRequest",
        responseType = "tokuly.community.v1.ListJoinRequestsResponse"
      ),
      RpcInfo(
        name = "RespondJoinRequest",
        path = "/tokuly.community.v1.CommunityService/RespondJoinRequest",
        kind = "unary",
        requestType = "tokuly.community.v1.RespondJoinRequestRequest",
        responseType = "tokuly.community.v1.RespondJoinRequestResponse"
      ),
      RpcInfo(
        name = "ListMembers",
        path = "/tokuly.community.v1.CommunityService/ListMembers",
        kind = "unary",
        requestType = "tokuly.community.v1.ListMembersRequest",
        responseType = "tokuly.community.v1.ListMembersResponse"
      ),
      RpcInfo(
        name = "GetMember",
        path = "/tokuly.community.v1.CommunityService/GetMember",
        kind = "unary",
        requestType = "tokuly.community.v1.GetMemberRequest",
        responseType = "tokuly.community.v1.GetMemberResponse"
      ),
      RpcInfo(
        name = "SetMemberRole",
        path = "/tokuly.community.v1.CommunityService/SetMemberRole",
        kind = "unary",
        requestType = "tokuly.community.v1.SetMemberRoleRequest",
        responseType = "tokuly.community.v1.SetMemberRoleResponse"
      ),
      RpcInfo(
        name = "UpdateMembership",
        path = "/tokuly.community.v1.CommunityService/UpdateMembership",
        kind = "unary",
        requestType = "tokuly.community.v1.UpdateMembershipRequest",
        responseType = "tokuly.community.v1.UpdateMembershipResponse"
      ),
      RpcInfo(
        name = "CreateInvite",
        path = "/tokuly.community.v1.CommunityService/CreateInvite",
        kind = "unary",
        requestType = "tokuly.community.v1.CreateInviteRequest",
        responseType = "tokuly.community.v1.CreateInviteResponse"
      ),
      RpcInfo(
        name = "ListInvites",
        path = "/tokuly.community.v1.CommunityService/ListInvites",
        kind = "unary",
        requestType = "tokuly.community.v1.ListInvitesRequest",
        responseType = "tokuly.community.v1.ListInvitesResponse"
      ),
      RpcInfo(
        name = "RevokeInvite",
        path = "/tokuly.community.v1.CommunityService/RevokeInvite",
        kind = "unary",
        requestType = "tokuly.community.v1.RevokeInviteRequest",
        responseType = "tokuly.community.v1.RevokeInviteResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.AppService",
      methods = listOf(
      RpcInfo(
        name = "CreateApp",
        path = "/tokuly.dev.v1.AppService/CreateApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.CreateAppRequest",
        responseType = "tokuly.dev.v1.CreateAppResponse"
      ),
      RpcInfo(
        name = "UpdateApp",
        path = "/tokuly.dev.v1.AppService/UpdateApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.UpdateAppRequest",
        responseType = "tokuly.dev.v1.UpdateAppResponse"
      ),
      RpcInfo(
        name = "GetApp",
        path = "/tokuly.dev.v1.AppService/GetApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetAppRequest",
        responseType = "tokuly.dev.v1.GetAppResponse"
      ),
      RpcInfo(
        name = "ListApps",
        path = "/tokuly.dev.v1.AppService/ListApps",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListAppsRequest",
        responseType = "tokuly.dev.v1.ListAppsResponse"
      ),
      RpcInfo(
        name = "DeleteApp",
        path = "/tokuly.dev.v1.AppService/DeleteApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.DeleteAppRequest",
        responseType = "tokuly.dev.v1.DeleteAppResponse"
      ),
      RpcInfo(
        name = "RotateClientSecret",
        path = "/tokuly.dev.v1.AppService/RotateClientSecret",
        kind = "unary",
        requestType = "tokuly.dev.v1.RotateClientSecretRequest",
        responseType = "tokuly.dev.v1.RotateClientSecretResponse"
      ),
      RpcInfo(
        name = "ListAppUsers",
        path = "/tokuly.dev.v1.AppService/ListAppUsers",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListAppUsersRequest",
        responseType = "tokuly.dev.v1.ListAppUsersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.AuthorizationService",
      methods = listOf(
      RpcInfo(
        name = "GetPublicApp",
        path = "/tokuly.dev.v1.AuthorizationService/GetPublicApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetPublicAppRequest",
        responseType = "tokuly.dev.v1.GetPublicAppResponse"
      ),
      RpcInfo(
        name = "GetConsent",
        path = "/tokuly.dev.v1.AuthorizationService/GetConsent",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetConsentRequest",
        responseType = "tokuly.dev.v1.GetConsentResponse"
      ),
      RpcInfo(
        name = "ApproveAuthorization",
        path = "/tokuly.dev.v1.AuthorizationService/ApproveAuthorization",
        kind = "unary",
        requestType = "tokuly.dev.v1.ApproveAuthorizationRequest",
        responseType = "tokuly.dev.v1.ApproveAuthorizationResponse"
      ),
      RpcInfo(
        name = "DenyAuthorization",
        path = "/tokuly.dev.v1.AuthorizationService/DenyAuthorization",
        kind = "unary",
        requestType = "tokuly.dev.v1.DenyAuthorizationRequest",
        responseType = "tokuly.dev.v1.DenyAuthorizationResponse"
      ),
      RpcInfo(
        name = "GetDeviceConsent",
        path = "/tokuly.dev.v1.AuthorizationService/GetDeviceConsent",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetDeviceConsentRequest",
        responseType = "tokuly.dev.v1.GetDeviceConsentResponse"
      ),
      RpcInfo(
        name = "ApproveDevice",
        path = "/tokuly.dev.v1.AuthorizationService/ApproveDevice",
        kind = "unary",
        requestType = "tokuly.dev.v1.ApproveDeviceRequest",
        responseType = "tokuly.dev.v1.ApproveDeviceResponse"
      ),
      RpcInfo(
        name = "DenyDevice",
        path = "/tokuly.dev.v1.AuthorizationService/DenyDevice",
        kind = "unary",
        requestType = "tokuly.dev.v1.DenyDeviceRequest",
        responseType = "tokuly.dev.v1.DenyDeviceResponse"
      ),
      RpcInfo(
        name = "ListAuthorizedApps",
        path = "/tokuly.dev.v1.AuthorizationService/ListAuthorizedApps",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListAuthorizedAppsRequest",
        responseType = "tokuly.dev.v1.ListAuthorizedAppsResponse"
      ),
      RpcInfo(
        name = "RevokeAuthorizedApp",
        path = "/tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.RevokeAuthorizedAppRequest",
        responseType = "tokuly.dev.v1.RevokeAuthorizedAppResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.BotService",
      methods = listOf(
      RpcInfo(
        name = "CreateBot",
        path = "/tokuly.dev.v1.BotService/CreateBot",
        kind = "unary",
        requestType = "tokuly.dev.v1.CreateBotRequest",
        responseType = "tokuly.dev.v1.CreateBotResponse"
      ),
      RpcInfo(
        name = "GetBot",
        path = "/tokuly.dev.v1.BotService/GetBot",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetBotRequest",
        responseType = "tokuly.dev.v1.GetBotResponse"
      ),
      RpcInfo(
        name = "ListBots",
        path = "/tokuly.dev.v1.BotService/ListBots",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListBotsRequest",
        responseType = "tokuly.dev.v1.ListBotsResponse"
      ),
      RpcInfo(
        name = "UpdateBot",
        path = "/tokuly.dev.v1.BotService/UpdateBot",
        kind = "unary",
        requestType = "tokuly.dev.v1.UpdateBotRequest",
        responseType = "tokuly.dev.v1.UpdateBotResponse"
      ),
      RpcInfo(
        name = "SetBotDisabled",
        path = "/tokuly.dev.v1.BotService/SetBotDisabled",
        kind = "unary",
        requestType = "tokuly.dev.v1.SetBotDisabledRequest",
        responseType = "tokuly.dev.v1.SetBotDisabledResponse"
      ),
      RpcInfo(
        name = "DeleteBot",
        path = "/tokuly.dev.v1.BotService/DeleteBot",
        kind = "unary",
        requestType = "tokuly.dev.v1.DeleteBotRequest",
        responseType = "tokuly.dev.v1.DeleteBotResponse"
      ),
      RpcInfo(
        name = "CreateBotToken",
        path = "/tokuly.dev.v1.BotService/CreateBotToken",
        kind = "unary",
        requestType = "tokuly.dev.v1.CreateBotTokenRequest",
        responseType = "tokuly.dev.v1.CreateBotTokenResponse"
      ),
      RpcInfo(
        name = "ListBotTokens",
        path = "/tokuly.dev.v1.BotService/ListBotTokens",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListBotTokensRequest",
        responseType = "tokuly.dev.v1.ListBotTokensResponse"
      ),
      RpcInfo(
        name = "RevokeBotToken",
        path = "/tokuly.dev.v1.BotService/RevokeBotToken",
        kind = "unary",
        requestType = "tokuly.dev.v1.RevokeBotTokenRequest",
        responseType = "tokuly.dev.v1.RevokeBotTokenResponse"
      ),
      RpcInfo(
        name = "OfferBotTransfer",
        path = "/tokuly.dev.v1.BotService/OfferBotTransfer",
        kind = "unary",
        requestType = "tokuly.dev.v1.OfferBotTransferRequest",
        responseType = "tokuly.dev.v1.OfferBotTransferResponse"
      ),
      RpcInfo(
        name = "ListBotTransfers",
        path = "/tokuly.dev.v1.BotService/ListBotTransfers",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListBotTransfersRequest",
        responseType = "tokuly.dev.v1.ListBotTransfersResponse"
      ),
      RpcInfo(
        name = "AcceptBotTransfer",
        path = "/tokuly.dev.v1.BotService/AcceptBotTransfer",
        kind = "unary",
        requestType = "tokuly.dev.v1.AcceptBotTransferRequest",
        responseType = "tokuly.dev.v1.AcceptBotTransferResponse"
      ),
      RpcInfo(
        name = "CancelBotTransfer",
        path = "/tokuly.dev.v1.BotService/CancelBotTransfer",
        kind = "unary",
        requestType = "tokuly.dev.v1.CancelBotTransferRequest",
        responseType = "tokuly.dev.v1.CancelBotTransferResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.MiniAppReviewService",
      methods = listOf(
      RpcInfo(
        name = "ListMiniAppReviews",
        path = "/tokuly.dev.v1.MiniAppReviewService/ListMiniAppReviews",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListMiniAppReviewsRequest",
        responseType = "tokuly.dev.v1.ListMiniAppReviewsResponse"
      ),
      RpcInfo(
        name = "ReviewMiniApp",
        path = "/tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.ReviewMiniAppRequest",
        responseType = "tokuly.dev.v1.ReviewMiniAppResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.MiniAppService",
      methods = listOf(
      RpcInfo(
        name = "ListMiniAppScopes",
        path = "/tokuly.dev.v1.MiniAppService/ListMiniAppScopes",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListMiniAppScopesRequest",
        responseType = "tokuly.dev.v1.ListMiniAppScopesResponse"
      ),
      RpcInfo(
        name = "GetMiniAppReview",
        path = "/tokuly.dev.v1.MiniAppService/GetMiniAppReview",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetMiniAppReviewRequest",
        responseType = "tokuly.dev.v1.GetMiniAppReviewResponse"
      ),
      RpcInfo(
        name = "SetMiniAppManifest",
        path = "/tokuly.dev.v1.MiniAppService/SetMiniAppManifest",
        kind = "unary",
        requestType = "tokuly.dev.v1.SetMiniAppManifestRequest",
        responseType = "tokuly.dev.v1.SetMiniAppManifestResponse"
      ),
      RpcInfo(
        name = "SubmitMiniApp",
        path = "/tokuly.dev.v1.MiniAppService/SubmitMiniApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.SubmitMiniAppRequest",
        responseType = "tokuly.dev.v1.SubmitMiniAppResponse"
      ),
      RpcInfo(
        name = "DeleteMiniApp",
        path = "/tokuly.dev.v1.MiniAppService/DeleteMiniApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.DeleteMiniAppRequest",
        responseType = "tokuly.dev.v1.DeleteMiniAppResponse"
      ),
      RpcInfo(
        name = "GetMiniApp",
        path = "/tokuly.dev.v1.MiniAppService/GetMiniApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetMiniAppRequest",
        responseType = "tokuly.dev.v1.GetMiniAppResponse"
      ),
      RpcInfo(
        name = "ListMiniApps",
        path = "/tokuly.dev.v1.MiniAppService/ListMiniApps",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListMiniAppsRequest",
        responseType = "tokuly.dev.v1.ListMiniAppsResponse"
      ),
      RpcInfo(
        name = "GrantMiniApp",
        path = "/tokuly.dev.v1.MiniAppService/GrantMiniApp",
        kind = "unary",
        requestType = "tokuly.dev.v1.GrantMiniAppRequest",
        responseType = "tokuly.dev.v1.GrantMiniAppResponse"
      ),
      RpcInfo(
        name = "RevokeMiniAppGrant",
        path = "/tokuly.dev.v1.MiniAppService/RevokeMiniAppGrant",
        kind = "unary",
        requestType = "tokuly.dev.v1.RevokeMiniAppGrantRequest",
        responseType = "tokuly.dev.v1.RevokeMiniAppGrantResponse"
      ),
      RpcInfo(
        name = "GetMiniAppPeople",
        path = "/tokuly.dev.v1.MiniAppService/GetMiniAppPeople",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetMiniAppPeopleRequest",
        responseType = "tokuly.dev.v1.GetMiniAppPeopleResponse"
      ),
      RpcInfo(
        name = "CheckMiniAppFriends",
        path = "/tokuly.dev.v1.MiniAppService/CheckMiniAppFriends",
        kind = "unary",
        requestType = "tokuly.dev.v1.CheckMiniAppFriendsRequest",
        responseType = "tokuly.dev.v1.CheckMiniAppFriendsResponse"
      ),
      RpcInfo(
        name = "StartMiniAppSignIn",
        path = "/tokuly.dev.v1.MiniAppService/StartMiniAppSignIn",
        kind = "unary",
        requestType = "tokuly.dev.v1.StartMiniAppSignInRequest",
        responseType = "tokuly.dev.v1.StartMiniAppSignInResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.ReferenceService",
      methods = listOf(
      RpcInfo(
        name = "ListServices",
        path = "/tokuly.dev.v1.ReferenceService/ListServices",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListServicesRequest",
        responseType = "tokuly.dev.v1.ListServicesResponse"
      ),
      RpcInfo(
        name = "GetMethod",
        path = "/tokuly.dev.v1.ReferenceService/GetMethod",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetMethodRequest",
        responseType = "tokuly.dev.v1.GetMethodResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.TokenService",
      methods = listOf(
      RpcInfo(
        name = "ListScopes",
        path = "/tokuly.dev.v1.TokenService/ListScopes",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListScopesRequest",
        responseType = "tokuly.dev.v1.ListScopesResponse"
      ),
      RpcInfo(
        name = "CreateToken",
        path = "/tokuly.dev.v1.TokenService/CreateToken",
        kind = "unary",
        requestType = "tokuly.dev.v1.CreateTokenRequest",
        responseType = "tokuly.dev.v1.CreateTokenResponse"
      ),
      RpcInfo(
        name = "ListTokens",
        path = "/tokuly.dev.v1.TokenService/ListTokens",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListTokensRequest",
        responseType = "tokuly.dev.v1.ListTokensResponse"
      ),
      RpcInfo(
        name = "RevokeToken",
        path = "/tokuly.dev.v1.TokenService/RevokeToken",
        kind = "unary",
        requestType = "tokuly.dev.v1.RevokeTokenRequest",
        responseType = "tokuly.dev.v1.RevokeTokenResponse"
      ),
      RpcInfo(
        name = "GetCurrentToken",
        path = "/tokuly.dev.v1.TokenService/GetCurrentToken",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetCurrentTokenRequest",
        responseType = "tokuly.dev.v1.GetCurrentTokenResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.UsageService",
      methods = listOf(
      RpcInfo(
        name = "GetUsage",
        path = "/tokuly.dev.v1.UsageService/GetUsage",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetUsageRequest",
        responseType = "tokuly.dev.v1.GetUsageResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.dev.v1.WebhookService",
      methods = listOf(
      RpcInfo(
        name = "ListEventTypes",
        path = "/tokuly.dev.v1.WebhookService/ListEventTypes",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListEventTypesRequest",
        responseType = "tokuly.dev.v1.ListEventTypesResponse"
      ),
      RpcInfo(
        name = "CreateWebhook",
        path = "/tokuly.dev.v1.WebhookService/CreateWebhook",
        kind = "unary",
        requestType = "tokuly.dev.v1.CreateWebhookRequest",
        responseType = "tokuly.dev.v1.CreateWebhookResponse"
      ),
      RpcInfo(
        name = "UpdateWebhook",
        path = "/tokuly.dev.v1.WebhookService/UpdateWebhook",
        kind = "unary",
        requestType = "tokuly.dev.v1.UpdateWebhookRequest",
        responseType = "tokuly.dev.v1.UpdateWebhookResponse"
      ),
      RpcInfo(
        name = "GetWebhook",
        path = "/tokuly.dev.v1.WebhookService/GetWebhook",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetWebhookRequest",
        responseType = "tokuly.dev.v1.GetWebhookResponse"
      ),
      RpcInfo(
        name = "ListWebhooks",
        path = "/tokuly.dev.v1.WebhookService/ListWebhooks",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListWebhooksRequest",
        responseType = "tokuly.dev.v1.ListWebhooksResponse"
      ),
      RpcInfo(
        name = "DeleteWebhook",
        path = "/tokuly.dev.v1.WebhookService/DeleteWebhook",
        kind = "unary",
        requestType = "tokuly.dev.v1.DeleteWebhookRequest",
        responseType = "tokuly.dev.v1.DeleteWebhookResponse"
      ),
      RpcInfo(
        name = "RotateWebhookSecret",
        path = "/tokuly.dev.v1.WebhookService/RotateWebhookSecret",
        kind = "unary",
        requestType = "tokuly.dev.v1.RotateWebhookSecretRequest",
        responseType = "tokuly.dev.v1.RotateWebhookSecretResponse"
      ),
      RpcInfo(
        name = "PingWebhook",
        path = "/tokuly.dev.v1.WebhookService/PingWebhook",
        kind = "unary",
        requestType = "tokuly.dev.v1.PingWebhookRequest",
        responseType = "tokuly.dev.v1.PingWebhookResponse"
      ),
      RpcInfo(
        name = "ListDeliveries",
        path = "/tokuly.dev.v1.WebhookService/ListDeliveries",
        kind = "unary",
        requestType = "tokuly.dev.v1.ListDeliveriesRequest",
        responseType = "tokuly.dev.v1.ListDeliveriesResponse"
      ),
      RpcInfo(
        name = "GetDelivery",
        path = "/tokuly.dev.v1.WebhookService/GetDelivery",
        kind = "unary",
        requestType = "tokuly.dev.v1.GetDeliveryRequest",
        responseType = "tokuly.dev.v1.GetDeliveryResponse"
      ),
      RpcInfo(
        name = "ReplayDelivery",
        path = "/tokuly.dev.v1.WebhookService/ReplayDelivery",
        kind = "unary",
        requestType = "tokuly.dev.v1.ReplayDeliveryRequest",
        responseType = "tokuly.dev.v1.ReplayDeliveryResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.emoji.v1.EmojiAdminService",
      methods = listOf(
      RpcInfo(
        name = "ListReviewQueue",
        path = "/tokuly.emoji.v1.EmojiAdminService/ListReviewQueue",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListReviewQueueRequest",
        responseType = "tokuly.emoji.v1.ListReviewQueueResponse"
      ),
      RpcInfo(
        name = "ApproveEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/ApproveEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ApproveEmojiRequest",
        responseType = "tokuly.emoji.v1.ApproveEmojiResponse"
      ),
      RpcInfo(
        name = "RejectEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/RejectEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.RejectEmojiRequest",
        responseType = "tokuly.emoji.v1.RejectEmojiResponse"
      ),
      RpcInfo(
        name = "ListEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/ListEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListEmojiRequest",
        responseType = "tokuly.emoji.v1.ListEmojiResponse"
      ),
      RpcInfo(
        name = "AddEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/AddEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.AddEmojiRequest",
        responseType = "tokuly.emoji.v1.AddEmojiResponse"
      ),
      RpcInfo(
        name = "UpdateEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/UpdateEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.UpdateEmojiRequest",
        responseType = "tokuly.emoji.v1.UpdateEmojiResponse"
      ),
      RpcInfo(
        name = "DisableEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/DisableEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.DisableEmojiRequest",
        responseType = "tokuly.emoji.v1.DisableEmojiResponse"
      ),
      RpcInfo(
        name = "EnableEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/EnableEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.EnableEmojiRequest",
        responseType = "tokuly.emoji.v1.EnableEmojiResponse"
      ),
      RpcInfo(
        name = "DeleteEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/DeleteEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.DeleteEmojiRequest",
        responseType = "tokuly.emoji.v1.DeleteEmojiResponse"
      ),
      RpcInfo(
        name = "BulkUpdateEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/BulkUpdateEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.BulkUpdateEmojiRequest",
        responseType = "tokuly.emoji.v1.BulkUpdateEmojiResponse"
      ),
      RpcInfo(
        name = "BulkDeleteEmoji",
        path = "/tokuly.emoji.v1.EmojiAdminService/BulkDeleteEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.BulkDeleteEmojiRequest",
        responseType = "tokuly.emoji.v1.BulkDeleteEmojiResponse"
      ),
      RpcInfo(
        name = "SetSubmitterTrusted",
        path = "/tokuly.emoji.v1.EmojiAdminService/SetSubmitterTrusted",
        kind = "unary",
        requestType = "tokuly.emoji.v1.SetSubmitterTrustedRequest",
        responseType = "tokuly.emoji.v1.SetSubmitterTrustedResponse"
      ),
      RpcInfo(
        name = "ListTrustedSubmitters",
        path = "/tokuly.emoji.v1.EmojiAdminService/ListTrustedSubmitters",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListTrustedSubmittersRequest",
        responseType = "tokuly.emoji.v1.ListTrustedSubmittersResponse"
      ),
      RpcInfo(
        name = "CreateCategory",
        path = "/tokuly.emoji.v1.EmojiAdminService/CreateCategory",
        kind = "unary",
        requestType = "tokuly.emoji.v1.CreateCategoryRequest",
        responseType = "tokuly.emoji.v1.CreateCategoryResponse"
      ),
      RpcInfo(
        name = "RenameCategory",
        path = "/tokuly.emoji.v1.EmojiAdminService/RenameCategory",
        kind = "unary",
        requestType = "tokuly.emoji.v1.RenameCategoryRequest",
        responseType = "tokuly.emoji.v1.RenameCategoryResponse"
      ),
      RpcInfo(
        name = "ReorderCategories",
        path = "/tokuly.emoji.v1.EmojiAdminService/ReorderCategories",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ReorderCategoriesRequest",
        responseType = "tokuly.emoji.v1.ReorderCategoriesResponse"
      ),
      RpcInfo(
        name = "DeleteCategory",
        path = "/tokuly.emoji.v1.EmojiAdminService/DeleteCategory",
        kind = "unary",
        requestType = "tokuly.emoji.v1.DeleteCategoryRequest",
        responseType = "tokuly.emoji.v1.DeleteCategoryResponse"
      ),
      RpcInfo(
        name = "StartImport",
        path = "/tokuly.emoji.v1.EmojiAdminService/StartImport",
        kind = "unary",
        requestType = "tokuly.emoji.v1.StartImportRequest",
        responseType = "tokuly.emoji.v1.StartImportResponse"
      ),
      RpcInfo(
        name = "GetImport",
        path = "/tokuly.emoji.v1.EmojiAdminService/GetImport",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetImportRequest",
        responseType = "tokuly.emoji.v1.GetImportResponse"
      ),
      RpcInfo(
        name = "ListImports",
        path = "/tokuly.emoji.v1.EmojiAdminService/ListImports",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListImportsRequest",
        responseType = "tokuly.emoji.v1.ListImportsResponse"
      ),
      RpcInfo(
        name = "StartExport",
        path = "/tokuly.emoji.v1.EmojiAdminService/StartExport",
        kind = "unary",
        requestType = "tokuly.emoji.v1.StartExportRequest",
        responseType = "tokuly.emoji.v1.StartExportResponse"
      ),
      RpcInfo(
        name = "GetExport",
        path = "/tokuly.emoji.v1.EmojiAdminService/GetExport",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetExportRequest",
        responseType = "tokuly.emoji.v1.GetExportResponse"
      ),
      RpcInfo(
        name = "ListExports",
        path = "/tokuly.emoji.v1.EmojiAdminService/ListExports",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListExportsRequest",
        responseType = "tokuly.emoji.v1.ListExportsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.emoji.v1.EmojiService",
      methods = listOf(
      RpcInfo(
        name = "GetCatalog",
        path = "/tokuly.emoji.v1.EmojiService/GetCatalog",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetCatalogRequest",
        responseType = "tokuly.emoji.v1.GetCatalogResponse"
      ),
      RpcInfo(
        name = "GetCatalogChanges",
        path = "/tokuly.emoji.v1.EmojiService/GetCatalogChanges",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetCatalogChangesRequest",
        responseType = "tokuly.emoji.v1.GetCatalogChangesResponse"
      ),
      RpcInfo(
        name = "SearchEmoji",
        path = "/tokuly.emoji.v1.EmojiService/SearchEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.SearchEmojiRequest",
        responseType = "tokuly.emoji.v1.SearchEmojiResponse"
      ),
      RpcInfo(
        name = "ListPopularEmoji",
        path = "/tokuly.emoji.v1.EmojiService/ListPopularEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListPopularEmojiRequest",
        responseType = "tokuly.emoji.v1.ListPopularEmojiResponse"
      ),
      RpcInfo(
        name = "ListNewestEmoji",
        path = "/tokuly.emoji.v1.EmojiService/ListNewestEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListNewestEmojiRequest",
        responseType = "tokuly.emoji.v1.ListNewestEmojiResponse"
      ),
      RpcInfo(
        name = "GetEmoji",
        path = "/tokuly.emoji.v1.EmojiService/GetEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetEmojiRequest",
        responseType = "tokuly.emoji.v1.GetEmojiResponse"
      ),
      RpcInfo(
        name = "ListCategories",
        path = "/tokuly.emoji.v1.EmojiService/ListCategories",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListCategoriesRequest",
        responseType = "tokuly.emoji.v1.ListCategoriesResponse"
      ),
      RpcInfo(
        name = "ListAuthorEmoji",
        path = "/tokuly.emoji.v1.EmojiService/ListAuthorEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListAuthorEmojiRequest",
        responseType = "tokuly.emoji.v1.ListAuthorEmojiResponse"
      ),
      RpcInfo(
        name = "GetDeck",
        path = "/tokuly.emoji.v1.EmojiService/GetDeck",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetDeckRequest",
        responseType = "tokuly.emoji.v1.GetDeckResponse"
      ),
      RpcInfo(
        name = "SetDeck",
        path = "/tokuly.emoji.v1.EmojiService/SetDeck",
        kind = "unary",
        requestType = "tokuly.emoji.v1.SetDeckRequest",
        responseType = "tokuly.emoji.v1.SetDeckResponse"
      ),
      RpcInfo(
        name = "ResetDeck",
        path = "/tokuly.emoji.v1.EmojiService/ResetDeck",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ResetDeckRequest",
        responseType = "tokuly.emoji.v1.ResetDeckResponse"
      ),
      RpcInfo(
        name = "RecordUse",
        path = "/tokuly.emoji.v1.EmojiService/RecordUse",
        kind = "unary",
        requestType = "tokuly.emoji.v1.RecordUseRequest",
        responseType = "tokuly.emoji.v1.RecordUseResponse"
      ),
      RpcInfo(
        name = "ListRecentEmoji",
        path = "/tokuly.emoji.v1.EmojiService/ListRecentEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListRecentEmojiRequest",
        responseType = "tokuly.emoji.v1.ListRecentEmojiResponse"
      ),
      RpcInfo(
        name = "ClearRecentEmoji",
        path = "/tokuly.emoji.v1.EmojiService/ClearRecentEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ClearRecentEmojiRequest",
        responseType = "tokuly.emoji.v1.ClearRecentEmojiResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.emoji.v1.EmojiSubmissionService",
      methods = listOf(
      RpcInfo(
        name = "GetSubmitterProfile",
        path = "/tokuly.emoji.v1.EmojiSubmissionService/GetSubmitterProfile",
        kind = "unary",
        requestType = "tokuly.emoji.v1.GetSubmitterProfileRequest",
        responseType = "tokuly.emoji.v1.GetSubmitterProfileResponse"
      ),
      RpcInfo(
        name = "CheckName",
        path = "/tokuly.emoji.v1.EmojiSubmissionService/CheckName",
        kind = "unary",
        requestType = "tokuly.emoji.v1.CheckNameRequest",
        responseType = "tokuly.emoji.v1.CheckNameResponse"
      ),
      RpcInfo(
        name = "SubmitEmoji",
        path = "/tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji",
        kind = "unary",
        requestType = "tokuly.emoji.v1.SubmitEmojiRequest",
        responseType = "tokuly.emoji.v1.SubmitEmojiResponse"
      ),
      RpcInfo(
        name = "UpdateSubmission",
        path = "/tokuly.emoji.v1.EmojiSubmissionService/UpdateSubmission",
        kind = "unary",
        requestType = "tokuly.emoji.v1.UpdateSubmissionRequest",
        responseType = "tokuly.emoji.v1.UpdateSubmissionResponse"
      ),
      RpcInfo(
        name = "WithdrawSubmission",
        path = "/tokuly.emoji.v1.EmojiSubmissionService/WithdrawSubmission",
        kind = "unary",
        requestType = "tokuly.emoji.v1.WithdrawSubmissionRequest",
        responseType = "tokuly.emoji.v1.WithdrawSubmissionResponse"
      ),
      RpcInfo(
        name = "ListMySubmissions",
        path = "/tokuly.emoji.v1.EmojiSubmissionService/ListMySubmissions",
        kind = "unary",
        requestType = "tokuly.emoji.v1.ListMySubmissionsRequest",
        responseType = "tokuly.emoji.v1.ListMySubmissionsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.engagement.v1.BookmarkService",
      methods = listOf(
      RpcInfo(
        name = "AddBookmark",
        path = "/tokuly.engagement.v1.BookmarkService/AddBookmark",
        kind = "unary",
        requestType = "tokuly.engagement.v1.AddBookmarkRequest",
        responseType = "tokuly.engagement.v1.AddBookmarkResponse"
      ),
      RpcInfo(
        name = "RemoveBookmark",
        path = "/tokuly.engagement.v1.BookmarkService/RemoveBookmark",
        kind = "unary",
        requestType = "tokuly.engagement.v1.RemoveBookmarkRequest",
        responseType = "tokuly.engagement.v1.RemoveBookmarkResponse"
      ),
      RpcInfo(
        name = "ListBookmarks",
        path = "/tokuly.engagement.v1.BookmarkService/ListBookmarks",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListBookmarksRequest",
        responseType = "tokuly.engagement.v1.ListBookmarksResponse"
      ),
      RpcInfo(
        name = "ListCollections",
        path = "/tokuly.engagement.v1.BookmarkService/ListCollections",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListCollectionsRequest",
        responseType = "tokuly.engagement.v1.ListCollectionsResponse"
      ),
      RpcInfo(
        name = "CreateCollection",
        path = "/tokuly.engagement.v1.BookmarkService/CreateCollection",
        kind = "unary",
        requestType = "tokuly.engagement.v1.CreateCollectionRequest",
        responseType = "tokuly.engagement.v1.CreateCollectionResponse"
      ),
      RpcInfo(
        name = "UpdateCollection",
        path = "/tokuly.engagement.v1.BookmarkService/UpdateCollection",
        kind = "unary",
        requestType = "tokuly.engagement.v1.UpdateCollectionRequest",
        responseType = "tokuly.engagement.v1.UpdateCollectionResponse"
      ),
      RpcInfo(
        name = "DeleteCollection",
        path = "/tokuly.engagement.v1.BookmarkService/DeleteCollection",
        kind = "unary",
        requestType = "tokuly.engagement.v1.DeleteCollectionRequest",
        responseType = "tokuly.engagement.v1.DeleteCollectionResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.engagement.v1.CommentModerationService",
      methods = listOf(
      RpcInfo(
        name = "ListReceivedComments",
        path = "/tokuly.engagement.v1.CommentModerationService/ListReceivedComments",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListReceivedCommentsRequest",
        responseType = "tokuly.engagement.v1.ListReceivedCommentsResponse"
      ),
      RpcInfo(
        name = "ApproveComment",
        path = "/tokuly.engagement.v1.CommentModerationService/ApproveComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ApproveCommentRequest",
        responseType = "tokuly.engagement.v1.ApproveCommentResponse"
      ),
      RpcInfo(
        name = "HideComment",
        path = "/tokuly.engagement.v1.CommentModerationService/HideComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.HideCommentRequest",
        responseType = "tokuly.engagement.v1.HideCommentResponse"
      ),
      RpcInfo(
        name = "GetModerationSettings",
        path = "/tokuly.engagement.v1.CommentModerationService/GetModerationSettings",
        kind = "unary",
        requestType = "tokuly.engagement.v1.GetModerationSettingsRequest",
        responseType = "tokuly.engagement.v1.GetModerationSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateModerationSettings",
        path = "/tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings",
        kind = "unary",
        requestType = "tokuly.engagement.v1.UpdateModerationSettingsRequest",
        responseType = "tokuly.engagement.v1.UpdateModerationSettingsResponse"
      ),
      RpcInfo(
        name = "BlockCommenter",
        path = "/tokuly.engagement.v1.CommentModerationService/BlockCommenter",
        kind = "unary",
        requestType = "tokuly.engagement.v1.BlockCommenterRequest",
        responseType = "tokuly.engagement.v1.BlockCommenterResponse"
      ),
      RpcInfo(
        name = "UnblockCommenter",
        path = "/tokuly.engagement.v1.CommentModerationService/UnblockCommenter",
        kind = "unary",
        requestType = "tokuly.engagement.v1.UnblockCommenterRequest",
        responseType = "tokuly.engagement.v1.UnblockCommenterResponse"
      ),
      RpcInfo(
        name = "ListBlockedCommenters",
        path = "/tokuly.engagement.v1.CommentModerationService/ListBlockedCommenters",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListBlockedCommentersRequest",
        responseType = "tokuly.engagement.v1.ListBlockedCommentersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.engagement.v1.CommentService",
      methods = listOf(
      RpcInfo(
        name = "ListComments",
        path = "/tokuly.engagement.v1.CommentService/ListComments",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListCommentsRequest",
        responseType = "tokuly.engagement.v1.ListCommentsResponse"
      ),
      RpcInfo(
        name = "ListReplies",
        path = "/tokuly.engagement.v1.CommentService/ListReplies",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListRepliesRequest",
        responseType = "tokuly.engagement.v1.ListRepliesResponse"
      ),
      RpcInfo(
        name = "GetComment",
        path = "/tokuly.engagement.v1.CommentService/GetComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.GetCommentRequest",
        responseType = "tokuly.engagement.v1.GetCommentResponse"
      ),
      RpcInfo(
        name = "CreateComment",
        path = "/tokuly.engagement.v1.CommentService/CreateComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.CreateCommentRequest",
        responseType = "tokuly.engagement.v1.CreateCommentResponse"
      ),
      RpcInfo(
        name = "UpdateComment",
        path = "/tokuly.engagement.v1.CommentService/UpdateComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.UpdateCommentRequest",
        responseType = "tokuly.engagement.v1.UpdateCommentResponse"
      ),
      RpcInfo(
        name = "DeleteComment",
        path = "/tokuly.engagement.v1.CommentService/DeleteComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.DeleteCommentRequest",
        responseType = "tokuly.engagement.v1.DeleteCommentResponse"
      ),
      RpcInfo(
        name = "PinComment",
        path = "/tokuly.engagement.v1.CommentService/PinComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.PinCommentRequest",
        responseType = "tokuly.engagement.v1.PinCommentResponse"
      ),
      RpcInfo(
        name = "UnpinComment",
        path = "/tokuly.engagement.v1.CommentService/UnpinComment",
        kind = "unary",
        requestType = "tokuly.engagement.v1.UnpinCommentRequest",
        responseType = "tokuly.engagement.v1.UnpinCommentResponse"
      ),
      RpcInfo(
        name = "SetCommentHeart",
        path = "/tokuly.engagement.v1.CommentService/SetCommentHeart",
        kind = "unary",
        requestType = "tokuly.engagement.v1.SetCommentHeartRequest",
        responseType = "tokuly.engagement.v1.SetCommentHeartResponse"
      ),
      RpcInfo(
        name = "ListMyComments",
        path = "/tokuly.engagement.v1.CommentService/ListMyComments",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListMyCommentsRequest",
        responseType = "tokuly.engagement.v1.ListMyCommentsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.engagement.v1.EngagementService",
      methods = listOf(
      RpcInfo(
        name = "GetEngagement",
        path = "/tokuly.engagement.v1.EngagementService/GetEngagement",
        kind = "unary",
        requestType = "tokuly.engagement.v1.GetEngagementRequest",
        responseType = "tokuly.engagement.v1.GetEngagementResponse"
      ),
      RpcInfo(
        name = "BatchGetEngagement",
        path = "/tokuly.engagement.v1.EngagementService/BatchGetEngagement",
        kind = "unary",
        requestType = "tokuly.engagement.v1.BatchGetEngagementRequest",
        responseType = "tokuly.engagement.v1.BatchGetEngagementResponse"
      ),
      RpcInfo(
        name = "RecordShare",
        path = "/tokuly.engagement.v1.EngagementService/RecordShare",
        kind = "unary",
        requestType = "tokuly.engagement.v1.RecordShareRequest",
        responseType = "tokuly.engagement.v1.RecordShareResponse"
      ),
      RpcInfo(
        name = "GetShareStats",
        path = "/tokuly.engagement.v1.EngagementService/GetShareStats",
        kind = "unary",
        requestType = "tokuly.engagement.v1.GetShareStatsRequest",
        responseType = "tokuly.engagement.v1.GetShareStatsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.engagement.v1.ReactionService",
      methods = listOf(
      RpcInfo(
        name = "SetReaction",
        path = "/tokuly.engagement.v1.ReactionService/SetReaction",
        kind = "unary",
        requestType = "tokuly.engagement.v1.SetReactionRequest",
        responseType = "tokuly.engagement.v1.SetReactionResponse"
      ),
      RpcInfo(
        name = "RemoveReaction",
        path = "/tokuly.engagement.v1.ReactionService/RemoveReaction",
        kind = "unary",
        requestType = "tokuly.engagement.v1.RemoveReactionRequest",
        responseType = "tokuly.engagement.v1.RemoveReactionResponse"
      ),
      RpcInfo(
        name = "ListReactions",
        path = "/tokuly.engagement.v1.ReactionService/ListReactions",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListReactionsRequest",
        responseType = "tokuly.engagement.v1.ListReactionsResponse"
      ),
      RpcInfo(
        name = "ListMyReactions",
        path = "/tokuly.engagement.v1.ReactionService/ListMyReactions",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListMyReactionsRequest",
        responseType = "tokuly.engagement.v1.ListMyReactionsResponse"
      ),
      RpcInfo(
        name = "GetReactionSettings",
        path = "/tokuly.engagement.v1.ReactionService/GetReactionSettings",
        kind = "unary",
        requestType = "tokuly.engagement.v1.GetReactionSettingsRequest",
        responseType = "tokuly.engagement.v1.GetReactionSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateReactionSettings",
        path = "/tokuly.engagement.v1.ReactionService/UpdateReactionSettings",
        kind = "unary",
        requestType = "tokuly.engagement.v1.UpdateReactionSettingsRequest",
        responseType = "tokuly.engagement.v1.UpdateReactionSettingsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.engagement.v1.ReportService",
      methods = listOf(
      RpcInfo(
        name = "CreateReport",
        path = "/tokuly.engagement.v1.ReportService/CreateReport",
        kind = "unary",
        requestType = "tokuly.engagement.v1.CreateReportRequest",
        responseType = "tokuly.engagement.v1.CreateReportResponse"
      ),
      RpcInfo(
        name = "ListMyReports",
        path = "/tokuly.engagement.v1.ReportService/ListMyReports",
        kind = "unary",
        requestType = "tokuly.engagement.v1.ListMyReportsRequest",
        responseType = "tokuly.engagement.v1.ListMyReportsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.federation.v1.FederationAdminService",
      methods = listOf(
      RpcInfo(
        name = "ListInstances",
        path = "/tokuly.federation.v1.FederationAdminService/ListInstances",
        kind = "unary",
        requestType = "tokuly.federation.v1.ListInstancesRequest",
        responseType = "tokuly.federation.v1.ListInstancesResponse"
      ),
      RpcInfo(
        name = "SetInstancePolicy",
        path = "/tokuly.federation.v1.FederationAdminService/SetInstancePolicy",
        kind = "unary",
        requestType = "tokuly.federation.v1.SetInstancePolicyRequest",
        responseType = "tokuly.federation.v1.SetInstancePolicyResponse"
      ),
      RpcInfo(
        name = "ListInstanceActions",
        path = "/tokuly.federation.v1.FederationAdminService/ListInstanceActions",
        kind = "unary",
        requestType = "tokuly.federation.v1.ListInstanceActionsRequest",
        responseType = "tokuly.federation.v1.ListInstanceActionsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.federation.v1.FederationService",
      methods = listOf(
      RpcInfo(
        name = "GetFederationSettings",
        path = "/tokuly.federation.v1.FederationService/GetFederationSettings",
        kind = "unary",
        requestType = "tokuly.federation.v1.GetFederationSettingsRequest",
        responseType = "tokuly.federation.v1.GetFederationSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateFederationSettings",
        path = "/tokuly.federation.v1.FederationService/UpdateFederationSettings",
        kind = "unary",
        requestType = "tokuly.federation.v1.UpdateFederationSettingsRequest",
        responseType = "tokuly.federation.v1.UpdateFederationSettingsResponse"
      ),
      RpcInfo(
        name = "RotateFederationKey",
        path = "/tokuly.federation.v1.FederationService/RotateFederationKey",
        kind = "unary",
        requestType = "tokuly.federation.v1.RotateFederationKeyRequest",
        responseType = "tokuly.federation.v1.RotateFederationKeyResponse"
      ),
      RpcInfo(
        name = "ListRemoteFollowers",
        path = "/tokuly.federation.v1.FederationService/ListRemoteFollowers",
        kind = "unary",
        requestType = "tokuly.federation.v1.ListRemoteFollowersRequest",
        responseType = "tokuly.federation.v1.ListRemoteFollowersResponse"
      ),
      RpcInfo(
        name = "RemoveRemoteFollower",
        path = "/tokuly.federation.v1.FederationService/RemoveRemoteFollower",
        kind = "unary",
        requestType = "tokuly.federation.v1.RemoveRemoteFollowerRequest",
        responseType = "tokuly.federation.v1.RemoveRemoteFollowerResponse"
      ),
      RpcInfo(
        name = "LookUpRemoteAccount",
        path = "/tokuly.federation.v1.FederationService/LookUpRemoteAccount",
        kind = "unary",
        requestType = "tokuly.federation.v1.LookUpRemoteAccountRequest",
        responseType = "tokuly.federation.v1.LookUpRemoteAccountResponse"
      ),
      RpcInfo(
        name = "FollowRemoteAccount",
        path = "/tokuly.federation.v1.FederationService/FollowRemoteAccount",
        kind = "unary",
        requestType = "tokuly.federation.v1.FollowRemoteAccountRequest",
        responseType = "tokuly.federation.v1.FollowRemoteAccountResponse"
      ),
      RpcInfo(
        name = "UnfollowRemoteAccount",
        path = "/tokuly.federation.v1.FederationService/UnfollowRemoteAccount",
        kind = "unary",
        requestType = "tokuly.federation.v1.UnfollowRemoteAccountRequest",
        responseType = "tokuly.federation.v1.UnfollowRemoteAccountResponse"
      ),
      RpcInfo(
        name = "ListRemoteFollowing",
        path = "/tokuly.federation.v1.FederationService/ListRemoteFollowing",
        kind = "unary",
        requestType = "tokuly.federation.v1.ListRemoteFollowingRequest",
        responseType = "tokuly.federation.v1.ListRemoteFollowingResponse"
      ),
      RpcInfo(
        name = "BlockRemoteAccount",
        path = "/tokuly.federation.v1.FederationService/BlockRemoteAccount",
        kind = "unary",
        requestType = "tokuly.federation.v1.BlockRemoteAccountRequest",
        responseType = "tokuly.federation.v1.BlockRemoteAccountResponse"
      ),
      RpcInfo(
        name = "UnblockRemoteAccount",
        path = "/tokuly.federation.v1.FederationService/UnblockRemoteAccount",
        kind = "unary",
        requestType = "tokuly.federation.v1.UnblockRemoteAccountRequest",
        responseType = "tokuly.federation.v1.UnblockRemoteAccountResponse"
      ),
      RpcInfo(
        name = "HideRemoteServer",
        path = "/tokuly.federation.v1.FederationService/HideRemoteServer",
        kind = "unary",
        requestType = "tokuly.federation.v1.HideRemoteServerRequest",
        responseType = "tokuly.federation.v1.HideRemoteServerResponse"
      ),
      RpcInfo(
        name = "UnhideRemoteServer",
        path = "/tokuly.federation.v1.FederationService/UnhideRemoteServer",
        kind = "unary",
        requestType = "tokuly.federation.v1.UnhideRemoteServerRequest",
        responseType = "tokuly.federation.v1.UnhideRemoteServerResponse"
      ),
      RpcInfo(
        name = "ListHiddenRemoteServers",
        path = "/tokuly.federation.v1.FederationService/ListHiddenRemoteServers",
        kind = "unary",
        requestType = "tokuly.federation.v1.ListHiddenRemoteServersRequest",
        responseType = "tokuly.federation.v1.ListHiddenRemoteServersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.feed.v1.ActivityService",
      methods = listOf(
      RpcInfo(
        name = "ListMyActivity",
        path = "/tokuly.feed.v1.ActivityService/ListMyActivity",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListMyActivityRequest",
        responseType = "tokuly.feed.v1.ListMyActivityResponse"
      ),
      RpcInfo(
        name = "DeleteActivity",
        path = "/tokuly.feed.v1.ActivityService/DeleteActivity",
        kind = "unary",
        requestType = "tokuly.feed.v1.DeleteActivityRequest",
        responseType = "tokuly.feed.v1.DeleteActivityResponse"
      ),
      RpcInfo(
        name = "ClearActivity",
        path = "/tokuly.feed.v1.ActivityService/ClearActivity",
        kind = "unary",
        requestType = "tokuly.feed.v1.ClearActivityRequest",
        responseType = "tokuly.feed.v1.ClearActivityResponse"
      ),
      RpcInfo(
        name = "ListUserActivity",
        path = "/tokuly.feed.v1.ActivityService/ListUserActivity",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListUserActivityRequest",
        responseType = "tokuly.feed.v1.ListUserActivityResponse"
      ),
      RpcInfo(
        name = "ListFriendsActivity",
        path = "/tokuly.feed.v1.ActivityService/ListFriendsActivity",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListFriendsActivityRequest",
        responseType = "tokuly.feed.v1.ListFriendsActivityResponse"
      ),
      RpcInfo(
        name = "GetActivityPreferences",
        path = "/tokuly.feed.v1.ActivityService/GetActivityPreferences",
        kind = "unary",
        requestType = "tokuly.feed.v1.GetActivityPreferencesRequest",
        responseType = "tokuly.feed.v1.GetActivityPreferencesResponse"
      ),
      RpcInfo(
        name = "SetActivityKindVisibility",
        path = "/tokuly.feed.v1.ActivityService/SetActivityKindVisibility",
        kind = "unary",
        requestType = "tokuly.feed.v1.SetActivityKindVisibilityRequest",
        responseType = "tokuly.feed.v1.SetActivityKindVisibilityResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.feed.v1.HomeFeedService",
      methods = listOf(
      RpcInfo(
        name = "ListHomeFeed",
        path = "/tokuly.feed.v1.HomeFeedService/ListHomeFeed",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListHomeFeedRequest",
        responseType = "tokuly.feed.v1.ListHomeFeedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.feed.v1.MapStoryService",
      methods = listOf(
      RpcInfo(
        name = "ListMapStories",
        path = "/tokuly.feed.v1.MapStoryService/ListMapStories",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListMapStoriesRequest",
        responseType = "tokuly.feed.v1.ListMapStoriesResponse"
      ),
      RpcInfo(
        name = "GetMapStoryTray",
        path = "/tokuly.feed.v1.MapStoryService/GetMapStoryTray",
        kind = "unary",
        requestType = "tokuly.feed.v1.GetMapStoryTrayRequest",
        responseType = "tokuly.feed.v1.GetMapStoryTrayResponse"
      ),
      RpcInfo(
        name = "MarkMapStorySeen",
        path = "/tokuly.feed.v1.MapStoryService/MarkMapStorySeen",
        kind = "unary",
        requestType = "tokuly.feed.v1.MarkMapStorySeenRequest",
        responseType = "tokuly.feed.v1.MarkMapStorySeenResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.feed.v1.NewsAdminService",
      methods = listOf(
      RpcInfo(
        name = "ListManagedNewsSources",
        path = "/tokuly.feed.v1.NewsAdminService/ListManagedNewsSources",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListManagedNewsSourcesRequest",
        responseType = "tokuly.feed.v1.ListManagedNewsSourcesResponse"
      ),
      RpcInfo(
        name = "CreateNewsSource",
        path = "/tokuly.feed.v1.NewsAdminService/CreateNewsSource",
        kind = "unary",
        requestType = "tokuly.feed.v1.CreateNewsSourceRequest",
        responseType = "tokuly.feed.v1.CreateNewsSourceResponse"
      ),
      RpcInfo(
        name = "UpdateNewsSource",
        path = "/tokuly.feed.v1.NewsAdminService/UpdateNewsSource",
        kind = "unary",
        requestType = "tokuly.feed.v1.UpdateNewsSourceRequest",
        responseType = "tokuly.feed.v1.UpdateNewsSourceResponse"
      ),
      RpcInfo(
        name = "DeleteNewsSource",
        path = "/tokuly.feed.v1.NewsAdminService/DeleteNewsSource",
        kind = "unary",
        requestType = "tokuly.feed.v1.DeleteNewsSourceRequest",
        responseType = "tokuly.feed.v1.DeleteNewsSourceResponse"
      ),
      RpcInfo(
        name = "RefreshNewsSources",
        path = "/tokuly.feed.v1.NewsAdminService/RefreshNewsSources",
        kind = "unary",
        requestType = "tokuly.feed.v1.RefreshNewsSourcesRequest",
        responseType = "tokuly.feed.v1.RefreshNewsSourcesResponse"
      ),
      RpcInfo(
        name = "RemoveNewsArticle",
        path = "/tokuly.feed.v1.NewsAdminService/RemoveNewsArticle",
        kind = "unary",
        requestType = "tokuly.feed.v1.RemoveNewsArticleRequest",
        responseType = "tokuly.feed.v1.RemoveNewsArticleResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.feed.v1.NewsService",
      methods = listOf(
      RpcInfo(
        name = "ListNews",
        path = "/tokuly.feed.v1.NewsService/ListNews",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListNewsRequest",
        responseType = "tokuly.feed.v1.ListNewsResponse"
      ),
      RpcInfo(
        name = "GetNewsArticle",
        path = "/tokuly.feed.v1.NewsService/GetNewsArticle",
        kind = "unary",
        requestType = "tokuly.feed.v1.GetNewsArticleRequest",
        responseType = "tokuly.feed.v1.GetNewsArticleResponse"
      ),
      RpcInfo(
        name = "RecordNewsClick",
        path = "/tokuly.feed.v1.NewsService/RecordNewsClick",
        kind = "unary",
        requestType = "tokuly.feed.v1.RecordNewsClickRequest",
        responseType = "tokuly.feed.v1.RecordNewsClickResponse"
      ),
      RpcInfo(
        name = "SendNewsFeedback",
        path = "/tokuly.feed.v1.NewsService/SendNewsFeedback",
        kind = "unary",
        requestType = "tokuly.feed.v1.SendNewsFeedbackRequest",
        responseType = "tokuly.feed.v1.SendNewsFeedbackResponse"
      ),
      RpcInfo(
        name = "ListNewsTags",
        path = "/tokuly.feed.v1.NewsService/ListNewsTags",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListNewsTagsRequest",
        responseType = "tokuly.feed.v1.ListNewsTagsResponse"
      ),
      RpcInfo(
        name = "ResetNewsInterests",
        path = "/tokuly.feed.v1.NewsService/ResetNewsInterests",
        kind = "unary",
        requestType = "tokuly.feed.v1.ResetNewsInterestsRequest",
        responseType = "tokuly.feed.v1.ResetNewsInterestsResponse"
      ),
      RpcInfo(
        name = "ListNewsSources",
        path = "/tokuly.feed.v1.NewsService/ListNewsSources",
        kind = "unary",
        requestType = "tokuly.feed.v1.ListNewsSourcesRequest",
        responseType = "tokuly.feed.v1.ListNewsSourcesResponse"
      ),
      RpcInfo(
        name = "GetNewsTrainingConsent",
        path = "/tokuly.feed.v1.NewsService/GetNewsTrainingConsent",
        kind = "unary",
        requestType = "tokuly.feed.v1.GetNewsTrainingConsentRequest",
        responseType = "tokuly.feed.v1.GetNewsTrainingConsentResponse"
      ),
      RpcInfo(
        name = "SetNewsTrainingConsent",
        path = "/tokuly.feed.v1.NewsService/SetNewsTrainingConsent",
        kind = "unary",
        requestType = "tokuly.feed.v1.SetNewsTrainingConsentRequest",
        responseType = "tokuly.feed.v1.SetNewsTrainingConsentResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.feed.v1.RecapService",
      methods = listOf(
      RpcInfo(
        name = "GetRecap",
        path = "/tokuly.feed.v1.RecapService/GetRecap",
        kind = "unary",
        requestType = "tokuly.feed.v1.GetRecapRequest",
        responseType = "tokuly.feed.v1.GetRecapResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.FootprintService",
      methods = listOf(
      RpcInfo(
        name = "GetCells",
        path = "/tokuly.geo.v1.FootprintService/GetCells",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetCellsRequest",
        responseType = "tokuly.geo.v1.GetCellsResponse"
      ),
      RpcInfo(
        name = "GetStats",
        path = "/tokuly.geo.v1.FootprintService/GetStats",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetFootprintStatsRequest",
        responseType = "tokuly.geo.v1.GetFootprintStatsResponse"
      ),
      RpcInfo(
        name = "GetLeaderboard",
        path = "/tokuly.geo.v1.FootprintService/GetLeaderboard",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetLeaderboardRequest",
        responseType = "tokuly.geo.v1.GetLeaderboardResponse"
      ),
      RpcInfo(
        name = "GetRecap",
        path = "/tokuly.geo.v1.FootprintService/GetRecap",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetRecapRequest",
        responseType = "tokuly.geo.v1.GetRecapResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.HistoryService",
      methods = listOf(
      RpcInfo(
        name = "ListVisits",
        path = "/tokuly.geo.v1.HistoryService/ListVisits",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListVisitsRequest",
        responseType = "tokuly.geo.v1.ListVisitsResponse"
      ),
      RpcInfo(
        name = "ListActiveDays",
        path = "/tokuly.geo.v1.HistoryService/ListActiveDays",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListActiveDaysRequest",
        responseType = "tokuly.geo.v1.ListActiveDaysResponse"
      ),
      RpcInfo(
        name = "GetDay",
        path = "/tokuly.geo.v1.HistoryService/GetDay",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetDayRequest",
        responseType = "tokuly.geo.v1.GetDayResponse"
      ),
      RpcInfo(
        name = "GetRoute",
        path = "/tokuly.geo.v1.HistoryService/GetRoute",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetRouteRequest",
        responseType = "tokuly.geo.v1.GetRouteResponse"
      ),
      RpcInfo(
        name = "SetDayMemo",
        path = "/tokuly.geo.v1.HistoryService/SetDayMemo",
        kind = "unary",
        requestType = "tokuly.geo.v1.SetDayMemoRequest",
        responseType = "tokuly.geo.v1.SetDayMemoResponse"
      ),
      RpcInfo(
        name = "ListNights",
        path = "/tokuly.geo.v1.HistoryService/ListNights",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListNightsRequest",
        responseType = "tokuly.geo.v1.ListNightsResponse"
      ),
      RpcInfo(
        name = "GetStats",
        path = "/tokuly.geo.v1.HistoryService/GetStats",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetStatsRequest",
        responseType = "tokuly.geo.v1.GetStatsResponse"
      ),
      RpcInfo(
        name = "DeleteHistory",
        path = "/tokuly.geo.v1.HistoryService/DeleteHistory",
        kind = "unary",
        requestType = "tokuly.geo.v1.DeleteHistoryRequest",
        responseType = "tokuly.geo.v1.DeleteHistoryResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.ImportService",
      methods = listOf(
      RpcInfo(
        name = "StartImport",
        path = "/tokuly.geo.v1.ImportService/StartImport",
        kind = "unary",
        requestType = "tokuly.geo.v1.StartImportRequest",
        responseType = "tokuly.geo.v1.StartImportResponse"
      ),
      RpcInfo(
        name = "GetImport",
        path = "/tokuly.geo.v1.ImportService/GetImport",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetImportRequest",
        responseType = "tokuly.geo.v1.GetImportResponse"
      ),
      RpcInfo(
        name = "ListImports",
        path = "/tokuly.geo.v1.ImportService/ListImports",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListImportsRequest",
        responseType = "tokuly.geo.v1.ListImportsResponse"
      ),
      RpcInfo(
        name = "SetImportShared",
        path = "/tokuly.geo.v1.ImportService/SetImportShared",
        kind = "unary",
        requestType = "tokuly.geo.v1.SetImportSharedRequest",
        responseType = "tokuly.geo.v1.SetImportSharedResponse"
      ),
      RpcInfo(
        name = "CancelImport",
        path = "/tokuly.geo.v1.ImportService/CancelImport",
        kind = "unary",
        requestType = "tokuly.geo.v1.CancelImportRequest",
        responseType = "tokuly.geo.v1.CancelImportResponse"
      ),
      RpcInfo(
        name = "UndoImport",
        path = "/tokuly.geo.v1.ImportService/UndoImport",
        kind = "unary",
        requestType = "tokuly.geo.v1.UndoImportRequest",
        responseType = "tokuly.geo.v1.UndoImportResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.LocationService",
      methods = listOf(
      RpcInfo(
        name = "ReportLocations",
        path = "/tokuly.geo.v1.LocationService/ReportLocations",
        kind = "unary",
        requestType = "tokuly.geo.v1.ReportLocationsRequest",
        responseType = "tokuly.geo.v1.ReportLocationsResponse"
      ),
      RpcInfo(
        name = "StopSharing",
        path = "/tokuly.geo.v1.LocationService/StopSharing",
        kind = "unary",
        requestType = "tokuly.geo.v1.StopSharingRequest",
        responseType = "tokuly.geo.v1.StopSharingResponse"
      ),
      RpcInfo(
        name = "ListFriendLocations",
        path = "/tokuly.geo.v1.LocationService/ListFriendLocations",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListFriendLocationsRequest",
        responseType = "tokuly.geo.v1.ListFriendLocationsResponse"
      ),
      RpcInfo(
        name = "WatchFriendLocations",
        path = "/tokuly.geo.v1.LocationService/WatchFriendLocations",
        kind = "server_streaming",
        requestType = "tokuly.geo.v1.WatchFriendLocationsRequest",
        responseType = "tokuly.geo.v1.WatchFriendLocationsResponse"
      ),
      RpcInfo(
        name = "GetMyLocation",
        path = "/tokuly.geo.v1.LocationService/GetMyLocation",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetMyLocationRequest",
        responseType = "tokuly.geo.v1.GetMyLocationResponse"
      ),
      RpcInfo(
        name = "GetGhostSettings",
        path = "/tokuly.geo.v1.LocationService/GetGhostSettings",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetGhostSettingsRequest",
        responseType = "tokuly.geo.v1.GetGhostSettingsResponse"
      ),
      RpcInfo(
        name = "SetGhostMode",
        path = "/tokuly.geo.v1.LocationService/SetGhostMode",
        kind = "unary",
        requestType = "tokuly.geo.v1.SetGhostModeRequest",
        responseType = "tokuly.geo.v1.SetGhostModeResponse"
      ),
      RpcInfo(
        name = "ListGatherings",
        path = "/tokuly.geo.v1.LocationService/ListGatherings",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListGatheringsRequest",
        responseType = "tokuly.geo.v1.ListGatheringsResponse"
      ),
      RpcInfo(
        name = "CreateLiveShare",
        path = "/tokuly.geo.v1.LocationService/CreateLiveShare",
        kind = "unary",
        requestType = "tokuly.geo.v1.CreateLiveShareRequest",
        responseType = "tokuly.geo.v1.CreateLiveShareResponse"
      ),
      RpcInfo(
        name = "ListLiveShares",
        path = "/tokuly.geo.v1.LocationService/ListLiveShares",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListLiveSharesRequest",
        responseType = "tokuly.geo.v1.ListLiveSharesResponse"
      ),
      RpcInfo(
        name = "RevokeLiveShare",
        path = "/tokuly.geo.v1.LocationService/RevokeLiveShare",
        kind = "unary",
        requestType = "tokuly.geo.v1.RevokeLiveShareRequest",
        responseType = "tokuly.geo.v1.RevokeLiveShareResponse"
      ),
      RpcInfo(
        name = "GetLiveShare",
        path = "/tokuly.geo.v1.LocationService/GetLiveShare",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetLiveShareRequest",
        responseType = "tokuly.geo.v1.GetLiveShareResponse"
      ),
      RpcInfo(
        name = "WatchLiveShare",
        path = "/tokuly.geo.v1.LocationService/WatchLiveShare",
        kind = "server_streaming",
        requestType = "tokuly.geo.v1.WatchLiveShareRequest",
        responseType = "tokuly.geo.v1.WatchLiveShareResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.PlaceService",
      methods = listOf(
      RpcInfo(
        name = "ListMyPlaces",
        path = "/tokuly.geo.v1.PlaceService/ListMyPlaces",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListMyPlacesRequest",
        responseType = "tokuly.geo.v1.ListMyPlacesResponse"
      ),
      RpcInfo(
        name = "CreatePlace",
        path = "/tokuly.geo.v1.PlaceService/CreatePlace",
        kind = "unary",
        requestType = "tokuly.geo.v1.CreatePlaceRequest",
        responseType = "tokuly.geo.v1.CreatePlaceResponse"
      ),
      RpcInfo(
        name = "UpdatePlace",
        path = "/tokuly.geo.v1.PlaceService/UpdatePlace",
        kind = "unary",
        requestType = "tokuly.geo.v1.UpdatePlaceRequest",
        responseType = "tokuly.geo.v1.UpdatePlaceResponse"
      ),
      RpcInfo(
        name = "DeletePlace",
        path = "/tokuly.geo.v1.PlaceService/DeletePlace",
        kind = "unary",
        requestType = "tokuly.geo.v1.DeletePlaceRequest",
        responseType = "tokuly.geo.v1.DeletePlaceResponse"
      ),
      RpcInfo(
        name = "GetPlace",
        path = "/tokuly.geo.v1.PlaceService/GetPlace",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetPlaceRequest",
        responseType = "tokuly.geo.v1.GetPlaceResponse"
      ),
      RpcInfo(
        name = "SearchPlaces",
        path = "/tokuly.geo.v1.PlaceService/SearchPlaces",
        kind = "unary",
        requestType = "tokuly.geo.v1.SearchPlacesRequest",
        responseType = "tokuly.geo.v1.SearchPlacesResponse"
      ),
      RpcInfo(
        name = "ListPlaceSuggestions",
        path = "/tokuly.geo.v1.PlaceService/ListPlaceSuggestions",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListPlaceSuggestionsRequest",
        responseType = "tokuly.geo.v1.ListPlaceSuggestionsResponse"
      ),
      RpcInfo(
        name = "DismissPlaceSuggestion",
        path = "/tokuly.geo.v1.PlaceService/DismissPlaceSuggestion",
        kind = "unary",
        requestType = "tokuly.geo.v1.DismissPlaceSuggestionRequest",
        responseType = "tokuly.geo.v1.DismissPlaceSuggestionResponse"
      ),
      RpcInfo(
        name = "SavePlace",
        path = "/tokuly.geo.v1.PlaceService/SavePlace",
        kind = "unary",
        requestType = "tokuly.geo.v1.SavePlaceRequest",
        responseType = "tokuly.geo.v1.SavePlaceResponse"
      ),
      RpcInfo(
        name = "UnsavePlace",
        path = "/tokuly.geo.v1.PlaceService/UnsavePlace",
        kind = "unary",
        requestType = "tokuly.geo.v1.UnsavePlaceRequest",
        responseType = "tokuly.geo.v1.UnsavePlaceResponse"
      ),
      RpcInfo(
        name = "ListSavedPlaces",
        path = "/tokuly.geo.v1.PlaceService/ListSavedPlaces",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListSavedPlacesRequest",
        responseType = "tokuly.geo.v1.ListSavedPlacesResponse"
      ),
      RpcInfo(
        name = "ReverseGeocode",
        path = "/tokuly.geo.v1.PlaceService/ReverseGeocode",
        kind = "unary",
        requestType = "tokuly.geo.v1.ReverseGeocodeRequest",
        responseType = "tokuly.geo.v1.ReverseGeocodeResponse"
      ),
      RpcInfo(
        name = "CheckIn",
        path = "/tokuly.geo.v1.PlaceService/CheckIn",
        kind = "unary",
        requestType = "tokuly.geo.v1.CheckInRequest",
        responseType = "tokuly.geo.v1.CheckInResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.SafetyService",
      methods = listOf(
      RpcInfo(
        name = "CreatePlaceAlert",
        path = "/tokuly.geo.v1.SafetyService/CreatePlaceAlert",
        kind = "unary",
        requestType = "tokuly.geo.v1.CreatePlaceAlertRequest",
        responseType = "tokuly.geo.v1.CreatePlaceAlertResponse"
      ),
      RpcInfo(
        name = "RespondPlaceAlert",
        path = "/tokuly.geo.v1.SafetyService/RespondPlaceAlert",
        kind = "unary",
        requestType = "tokuly.geo.v1.RespondPlaceAlertRequest",
        responseType = "tokuly.geo.v1.RespondPlaceAlertResponse"
      ),
      RpcInfo(
        name = "ListPlaceAlerts",
        path = "/tokuly.geo.v1.SafetyService/ListPlaceAlerts",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListPlaceAlertsRequest",
        responseType = "tokuly.geo.v1.ListPlaceAlertsResponse"
      ),
      RpcInfo(
        name = "DeletePlaceAlert",
        path = "/tokuly.geo.v1.SafetyService/DeletePlaceAlert",
        kind = "unary",
        requestType = "tokuly.geo.v1.DeletePlaceAlertRequest",
        responseType = "tokuly.geo.v1.DeletePlaceAlertResponse"
      ),
      RpcInfo(
        name = "TriggerSos",
        path = "/tokuly.geo.v1.SafetyService/TriggerSos",
        kind = "unary",
        requestType = "tokuly.geo.v1.TriggerSosRequest",
        responseType = "tokuly.geo.v1.TriggerSosResponse"
      ),
      RpcInfo(
        name = "ResolveSos",
        path = "/tokuly.geo.v1.SafetyService/ResolveSos",
        kind = "unary",
        requestType = "tokuly.geo.v1.ResolveSosRequest",
        responseType = "tokuly.geo.v1.ResolveSosResponse"
      ),
      RpcInfo(
        name = "GetActiveSos",
        path = "/tokuly.geo.v1.SafetyService/GetActiveSos",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetActiveSosRequest",
        responseType = "tokuly.geo.v1.GetActiveSosResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.geo.v1.TripService",
      methods = listOf(
      RpcInfo(
        name = "StartTrip",
        path = "/tokuly.geo.v1.TripService/StartTrip",
        kind = "unary",
        requestType = "tokuly.geo.v1.StartTripRequest",
        responseType = "tokuly.geo.v1.StartTripResponse"
      ),
      RpcInfo(
        name = "EndTrip",
        path = "/tokuly.geo.v1.TripService/EndTrip",
        kind = "unary",
        requestType = "tokuly.geo.v1.EndTripRequest",
        responseType = "tokuly.geo.v1.EndTripResponse"
      ),
      RpcInfo(
        name = "GetTrip",
        path = "/tokuly.geo.v1.TripService/GetTrip",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetTripRequest",
        responseType = "tokuly.geo.v1.GetTripResponse"
      ),
      RpcInfo(
        name = "ListActiveTrips",
        path = "/tokuly.geo.v1.TripService/ListActiveTrips",
        kind = "unary",
        requestType = "tokuly.geo.v1.ListActiveTripsRequest",
        responseType = "tokuly.geo.v1.ListActiveTripsResponse"
      ),
      RpcInfo(
        name = "GetDirections",
        path = "/tokuly.geo.v1.TripService/GetDirections",
        kind = "unary",
        requestType = "tokuly.geo.v1.GetDirectionsRequest",
        responseType = "tokuly.geo.v1.GetDirectionsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.identity.v1.AccountService",
      methods = listOf(
      RpcInfo(
        name = "GetMe",
        path = "/tokuly.identity.v1.AccountService/GetMe",
        kind = "unary",
        requestType = "tokuly.identity.v1.GetMeRequest",
        responseType = "tokuly.identity.v1.GetMeResponse"
      ),
      RpcInfo(
        name = "UpdateProfile",
        path = "/tokuly.identity.v1.AccountService/UpdateProfile",
        kind = "unary",
        requestType = "tokuly.identity.v1.UpdateProfileRequest",
        responseType = "tokuly.identity.v1.UpdateProfileResponse"
      ),
      RpcInfo(
        name = "SetStatus",
        path = "/tokuly.identity.v1.AccountService/SetStatus",
        kind = "unary",
        requestType = "tokuly.identity.v1.SetStatusRequest",
        responseType = "tokuly.identity.v1.SetStatusResponse"
      ),
      RpcInfo(
        name = "GetSettings",
        path = "/tokuly.identity.v1.AccountService/GetSettings",
        kind = "unary",
        requestType = "tokuly.identity.v1.GetSettingsRequest",
        responseType = "tokuly.identity.v1.GetSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateSettings",
        path = "/tokuly.identity.v1.AccountService/UpdateSettings",
        kind = "unary",
        requestType = "tokuly.identity.v1.UpdateSettingsRequest",
        responseType = "tokuly.identity.v1.UpdateSettingsResponse"
      ),
      RpcInfo(
        name = "SetBirthdate",
        path = "/tokuly.identity.v1.AccountService/SetBirthdate",
        kind = "unary",
        requestType = "tokuly.identity.v1.SetBirthdateRequest",
        responseType = "tokuly.identity.v1.SetBirthdateResponse"
      ),
      RpcInfo(
        name = "ChangePassword",
        path = "/tokuly.identity.v1.AccountService/ChangePassword",
        kind = "unary",
        requestType = "tokuly.identity.v1.ChangePasswordRequest",
        responseType = "tokuly.identity.v1.ChangePasswordResponse"
      ),
      RpcInfo(
        name = "ChangeEmail",
        path = "/tokuly.identity.v1.AccountService/ChangeEmail",
        kind = "unary",
        requestType = "tokuly.identity.v1.ChangeEmailRequest",
        responseType = "tokuly.identity.v1.ChangeEmailResponse"
      ),
      RpcInfo(
        name = "ListSessions",
        path = "/tokuly.identity.v1.AccountService/ListSessions",
        kind = "unary",
        requestType = "tokuly.identity.v1.ListSessionsRequest",
        responseType = "tokuly.identity.v1.ListSessionsResponse"
      ),
      RpcInfo(
        name = "RevokeSession",
        path = "/tokuly.identity.v1.AccountService/RevokeSession",
        kind = "unary",
        requestType = "tokuly.identity.v1.RevokeSessionRequest",
        responseType = "tokuly.identity.v1.RevokeSessionResponse"
      ),
      RpcInfo(
        name = "ListPasskeys",
        path = "/tokuly.identity.v1.AccountService/ListPasskeys",
        kind = "unary",
        requestType = "tokuly.identity.v1.ListPasskeysRequest",
        responseType = "tokuly.identity.v1.ListPasskeysResponse"
      ),
      RpcInfo(
        name = "DeletePasskey",
        path = "/tokuly.identity.v1.AccountService/DeletePasskey",
        kind = "unary",
        requestType = "tokuly.identity.v1.DeletePasskeyRequest",
        responseType = "tokuly.identity.v1.DeletePasskeyResponse"
      ),
      RpcInfo(
        name = "BeginTotpSetup",
        path = "/tokuly.identity.v1.AccountService/BeginTotpSetup",
        kind = "unary",
        requestType = "tokuly.identity.v1.BeginTotpSetupRequest",
        responseType = "tokuly.identity.v1.BeginTotpSetupResponse"
      ),
      RpcInfo(
        name = "EnableTotp",
        path = "/tokuly.identity.v1.AccountService/EnableTotp",
        kind = "unary",
        requestType = "tokuly.identity.v1.EnableTotpRequest",
        responseType = "tokuly.identity.v1.EnableTotpResponse"
      ),
      RpcInfo(
        name = "DisableTotp",
        path = "/tokuly.identity.v1.AccountService/DisableTotp",
        kind = "unary",
        requestType = "tokuly.identity.v1.DisableTotpRequest",
        responseType = "tokuly.identity.v1.DisableTotpResponse"
      ),
      RpcInfo(
        name = "ListSecurityEvents",
        path = "/tokuly.identity.v1.AccountService/ListSecurityEvents",
        kind = "unary",
        requestType = "tokuly.identity.v1.ListSecurityEventsRequest",
        responseType = "tokuly.identity.v1.ListSecurityEventsResponse"
      ),
      RpcInfo(
        name = "RequestAccountDeletion",
        path = "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
        kind = "unary",
        requestType = "tokuly.identity.v1.RequestAccountDeletionRequest",
        responseType = "tokuly.identity.v1.RequestAccountDeletionResponse"
      ),
      RpcInfo(
        name = "CancelAccountDeletion",
        path = "/tokuly.identity.v1.AccountService/CancelAccountDeletion",
        kind = "unary",
        requestType = "tokuly.identity.v1.CancelAccountDeletionRequest",
        responseType = "tokuly.identity.v1.CancelAccountDeletionResponse"
      ),
      RpcInfo(
        name = "RequestDataExport",
        path = "/tokuly.identity.v1.AccountService/RequestDataExport",
        kind = "unary",
        requestType = "tokuly.identity.v1.RequestDataExportRequest",
        responseType = "tokuly.identity.v1.RequestDataExportResponse"
      ),
      RpcInfo(
        name = "ListConnections",
        path = "/tokuly.identity.v1.AccountService/ListConnections",
        kind = "unary",
        requestType = "tokuly.identity.v1.ListConnectionsRequest",
        responseType = "tokuly.identity.v1.ListConnectionsResponse"
      ),
      RpcInfo(
        name = "BeginConnection",
        path = "/tokuly.identity.v1.AccountService/BeginConnection",
        kind = "unary",
        requestType = "tokuly.identity.v1.BeginConnectionRequest",
        responseType = "tokuly.identity.v1.BeginConnectionResponse"
      ),
      RpcInfo(
        name = "FinishConnection",
        path = "/tokuly.identity.v1.AccountService/FinishConnection",
        kind = "unary",
        requestType = "tokuly.identity.v1.FinishConnectionRequest",
        responseType = "tokuly.identity.v1.FinishConnectionResponse"
      ),
      RpcInfo(
        name = "DeleteConnection",
        path = "/tokuly.identity.v1.AccountService/DeleteConnection",
        kind = "unary",
        requestType = "tokuly.identity.v1.DeleteConnectionRequest",
        responseType = "tokuly.identity.v1.DeleteConnectionResponse"
      ),
      RpcInfo(
        name = "UpdateProfileExtras",
        path = "/tokuly.identity.v1.AccountService/UpdateProfileExtras",
        kind = "unary",
        requestType = "tokuly.identity.v1.UpdateProfileExtrasRequest",
        responseType = "tokuly.identity.v1.UpdateProfileExtrasResponse"
      ),
      RpcInfo(
        name = "PinSong",
        path = "/tokuly.identity.v1.AccountService/PinSong",
        kind = "unary",
        requestType = "tokuly.identity.v1.PinSongRequest",
        responseType = "tokuly.identity.v1.PinSongResponse"
      ),
      RpcInfo(
        name = "RecheckProfileLinks",
        path = "/tokuly.identity.v1.AccountService/RecheckProfileLinks",
        kind = "unary",
        requestType = "tokuly.identity.v1.RecheckProfileLinksRequest",
        responseType = "tokuly.identity.v1.RecheckProfileLinksResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.identity.v1.AuthService",
      methods = listOf(
      RpcInfo(
        name = "SignUp",
        path = "/tokuly.identity.v1.AuthService/SignUp",
        kind = "unary",
        requestType = "tokuly.identity.v1.SignUpRequest",
        responseType = "tokuly.identity.v1.AuthResponse"
      ),
      RpcInfo(
        name = "SignIn",
        path = "/tokuly.identity.v1.AuthService/SignIn",
        kind = "unary",
        requestType = "tokuly.identity.v1.SignInRequest",
        responseType = "tokuly.identity.v1.AuthResponse"
      ),
      RpcInfo(
        name = "RefreshToken",
        path = "/tokuly.identity.v1.AuthService/RefreshToken",
        kind = "unary",
        requestType = "tokuly.identity.v1.RefreshTokenRequest",
        responseType = "tokuly.identity.v1.AuthResponse"
      ),
      RpcInfo(
        name = "SignOut",
        path = "/tokuly.identity.v1.AuthService/SignOut",
        kind = "unary",
        requestType = "tokuly.identity.v1.SignOutRequest",
        responseType = "tokuly.identity.v1.SignOutResponse"
      ),
      RpcInfo(
        name = "CheckHandle",
        path = "/tokuly.identity.v1.AuthService/CheckHandle",
        kind = "unary",
        requestType = "tokuly.identity.v1.CheckHandleRequest",
        responseType = "tokuly.identity.v1.CheckHandleResponse"
      ),
      RpcInfo(
        name = "GetAuthCapabilities",
        path = "/tokuly.identity.v1.AuthService/GetAuthCapabilities",
        kind = "unary",
        requestType = "tokuly.identity.v1.GetAuthCapabilitiesRequest",
        responseType = "tokuly.identity.v1.GetAuthCapabilitiesResponse"
      ),
      RpcInfo(
        name = "BeginPasskeyRegistration",
        path = "/tokuly.identity.v1.AuthService/BeginPasskeyRegistration",
        kind = "unary",
        requestType = "tokuly.identity.v1.BeginPasskeyRegistrationRequest",
        responseType = "tokuly.identity.v1.BeginPasskeyRegistrationResponse"
      ),
      RpcInfo(
        name = "FinishPasskeyRegistration",
        path = "/tokuly.identity.v1.AuthService/FinishPasskeyRegistration",
        kind = "unary",
        requestType = "tokuly.identity.v1.FinishPasskeyRegistrationRequest",
        responseType = "tokuly.identity.v1.FinishPasskeyRegistrationResponse"
      ),
      RpcInfo(
        name = "BeginPasskeySignIn",
        path = "/tokuly.identity.v1.AuthService/BeginPasskeySignIn",
        kind = "unary",
        requestType = "tokuly.identity.v1.BeginPasskeySignInRequest",
        responseType = "tokuly.identity.v1.BeginPasskeySignInResponse"
      ),
      RpcInfo(
        name = "FinishPasskeySignIn",
        path = "/tokuly.identity.v1.AuthService/FinishPasskeySignIn",
        kind = "unary",
        requestType = "tokuly.identity.v1.FinishPasskeySignInRequest",
        responseType = "tokuly.identity.v1.AuthResponse"
      ),
      RpcInfo(
        name = "RequestEmailVerification",
        path = "/tokuly.identity.v1.AuthService/RequestEmailVerification",
        kind = "unary",
        requestType = "tokuly.identity.v1.RequestEmailVerificationRequest",
        responseType = "tokuly.identity.v1.RequestEmailVerificationResponse"
      ),
      RpcInfo(
        name = "VerifyEmail",
        path = "/tokuly.identity.v1.AuthService/VerifyEmail",
        kind = "unary",
        requestType = "tokuly.identity.v1.VerifyEmailRequest",
        responseType = "tokuly.identity.v1.VerifyEmailResponse"
      ),
      RpcInfo(
        name = "RequestPasswordReset",
        path = "/tokuly.identity.v1.AuthService/RequestPasswordReset",
        kind = "unary",
        requestType = "tokuly.identity.v1.RequestPasswordResetRequest",
        responseType = "tokuly.identity.v1.RequestPasswordResetResponse"
      ),
      RpcInfo(
        name = "ResetPassword",
        path = "/tokuly.identity.v1.AuthService/ResetPassword",
        kind = "unary",
        requestType = "tokuly.identity.v1.ResetPasswordRequest",
        responseType = "tokuly.identity.v1.ResetPasswordResponse"
      ),
      RpcInfo(
        name = "StartDeviceLogin",
        path = "/tokuly.identity.v1.AuthService/StartDeviceLogin",
        kind = "unary",
        requestType = "tokuly.identity.v1.StartDeviceLoginRequest",
        responseType = "tokuly.identity.v1.StartDeviceLoginResponse"
      ),
      RpcInfo(
        name = "PollDeviceLogin",
        path = "/tokuly.identity.v1.AuthService/PollDeviceLogin",
        kind = "unary",
        requestType = "tokuly.identity.v1.PollDeviceLoginRequest",
        responseType = "tokuly.identity.v1.PollDeviceLoginResponse"
      ),
      RpcInfo(
        name = "GetDeviceLogin",
        path = "/tokuly.identity.v1.AuthService/GetDeviceLogin",
        kind = "unary",
        requestType = "tokuly.identity.v1.GetDeviceLoginRequest",
        responseType = "tokuly.identity.v1.GetDeviceLoginResponse"
      ),
      RpcInfo(
        name = "ApproveDeviceLogin",
        path = "/tokuly.identity.v1.AuthService/ApproveDeviceLogin",
        kind = "unary",
        requestType = "tokuly.identity.v1.ApproveDeviceLoginRequest",
        responseType = "tokuly.identity.v1.ApproveDeviceLoginResponse"
      ),
      RpcInfo(
        name = "ListDeviceAccounts",
        path = "/tokuly.identity.v1.AuthService/ListDeviceAccounts",
        kind = "unary",
        requestType = "tokuly.identity.v1.ListDeviceAccountsRequest",
        responseType = "tokuly.identity.v1.ListDeviceAccountsResponse"
      ),
      RpcInfo(
        name = "SwitchAccount",
        path = "/tokuly.identity.v1.AuthService/SwitchAccount",
        kind = "unary",
        requestType = "tokuly.identity.v1.SwitchAccountRequest",
        responseType = "tokuly.identity.v1.AuthResponse"
      ),
      RpcInfo(
        name = "RemoveDeviceAccount",
        path = "/tokuly.identity.v1.AuthService/RemoveDeviceAccount",
        kind = "unary",
        requestType = "tokuly.identity.v1.RemoveDeviceAccountRequest",
        responseType = "tokuly.identity.v1.RemoveDeviceAccountResponse"
      ),
      RpcInfo(
        name = "CreateWebHandoff",
        path = "/tokuly.identity.v1.AuthService/CreateWebHandoff",
        kind = "unary",
        requestType = "tokuly.identity.v1.CreateWebHandoffRequest",
        responseType = "tokuly.identity.v1.CreateWebHandoffResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.identity.v1.ProfileService",
      methods = listOf(
      RpcInfo(
        name = "GetProfile",
        path = "/tokuly.identity.v1.ProfileService/GetProfile",
        kind = "unary",
        requestType = "tokuly.identity.v1.GetProfileRequest",
        responseType = "tokuly.identity.v1.GetProfileResponse"
      ),
      RpcInfo(
        name = "BatchGetUsers",
        path = "/tokuly.identity.v1.ProfileService/BatchGetUsers",
        kind = "unary",
        requestType = "tokuly.identity.v1.BatchGetUsersRequest",
        responseType = "tokuly.identity.v1.BatchGetUsersResponse"
      ),
      RpcInfo(
        name = "SearchUsers",
        path = "/tokuly.identity.v1.ProfileService/SearchUsers",
        kind = "unary",
        requestType = "tokuly.identity.v1.SearchUsersRequest",
        responseType = "tokuly.identity.v1.SearchUsersResponse"
      ),
      RpcInfo(
        name = "RecordProfileView",
        path = "/tokuly.identity.v1.ProfileService/RecordProfileView",
        kind = "unary",
        requestType = "tokuly.identity.v1.RecordProfileViewRequest",
        responseType = "tokuly.identity.v1.RecordProfileViewResponse"
      ),
      RpcInfo(
        name = "GetProfileViews",
        path = "/tokuly.identity.v1.ProfileService/GetProfileViews",
        kind = "unary",
        requestType = "tokuly.identity.v1.GetProfileViewsRequest",
        responseType = "tokuly.identity.v1.GetProfileViewsResponse"
      ),
      RpcInfo(
        name = "ListProfilePrompts",
        path = "/tokuly.identity.v1.ProfileService/ListProfilePrompts",
        kind = "unary",
        requestType = "tokuly.identity.v1.ListProfilePromptsRequest",
        responseType = "tokuly.identity.v1.ListProfilePromptsResponse"
      ),
      RpcInfo(
        name = "SuggestProfileTags",
        path = "/tokuly.identity.v1.ProfileService/SuggestProfileTags",
        kind = "unary",
        requestType = "tokuly.identity.v1.SuggestProfileTagsRequest",
        responseType = "tokuly.identity.v1.SuggestProfileTagsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.ClipService",
      methods = listOf(
      RpcInfo(
        name = "CreateClip",
        path = "/tokuly.live.v1.ClipService/CreateClip",
        kind = "unary",
        requestType = "tokuly.live.v1.CreateClipRequest",
        responseType = "tokuly.live.v1.CreateClipResponse"
      ),
      RpcInfo(
        name = "GetClip",
        path = "/tokuly.live.v1.ClipService/GetClip",
        kind = "unary",
        requestType = "tokuly.live.v1.GetClipRequest",
        responseType = "tokuly.live.v1.GetClipResponse"
      ),
      RpcInfo(
        name = "UpdateClip",
        path = "/tokuly.live.v1.ClipService/UpdateClip",
        kind = "unary",
        requestType = "tokuly.live.v1.UpdateClipRequest",
        responseType = "tokuly.live.v1.UpdateClipResponse"
      ),
      RpcInfo(
        name = "DeleteClip",
        path = "/tokuly.live.v1.ClipService/DeleteClip",
        kind = "unary",
        requestType = "tokuly.live.v1.DeleteClipRequest",
        responseType = "tokuly.live.v1.DeleteClipResponse"
      ),
      RpcInfo(
        name = "ListClips",
        path = "/tokuly.live.v1.ClipService/ListClips",
        kind = "unary",
        requestType = "tokuly.live.v1.ListClipsRequest",
        responseType = "tokuly.live.v1.ListClipsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.LiveAnalyticsService",
      methods = listOf(
      RpcInfo(
        name = "GetRealtimeStats",
        path = "/tokuly.live.v1.LiveAnalyticsService/GetRealtimeStats",
        kind = "unary",
        requestType = "tokuly.live.v1.GetRealtimeStatsRequest",
        responseType = "tokuly.live.v1.GetRealtimeStatsResponse"
      ),
      RpcInfo(
        name = "GetStreamAnalytics",
        path = "/tokuly.live.v1.LiveAnalyticsService/GetStreamAnalytics",
        kind = "unary",
        requestType = "tokuly.live.v1.GetStreamAnalyticsRequest",
        responseType = "tokuly.live.v1.GetStreamAnalyticsResponse"
      ),
      RpcInfo(
        name = "ListStreamReports",
        path = "/tokuly.live.v1.LiveAnalyticsService/ListStreamReports",
        kind = "unary",
        requestType = "tokuly.live.v1.ListStreamReportsRequest",
        responseType = "tokuly.live.v1.ListStreamReportsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.LiveChatService",
      methods = listOf(
      RpcInfo(
        name = "SendChatMessage",
        path = "/tokuly.live.v1.LiveChatService/SendChatMessage",
        kind = "unary",
        requestType = "tokuly.live.v1.SendChatMessageRequest",
        responseType = "tokuly.live.v1.SendChatMessageResponse"
      ),
      RpcInfo(
        name = "ListChatMessages",
        path = "/tokuly.live.v1.LiveChatService/ListChatMessages",
        kind = "unary",
        requestType = "tokuly.live.v1.ListChatMessagesRequest",
        responseType = "tokuly.live.v1.ListChatMessagesResponse"
      ),
      RpcInfo(
        name = "ListChatReplay",
        path = "/tokuly.live.v1.LiveChatService/ListChatReplay",
        kind = "unary",
        requestType = "tokuly.live.v1.ListChatReplayRequest",
        responseType = "tokuly.live.v1.ListChatReplayResponse"
      ),
      RpcInfo(
        name = "DeleteChatMessage",
        path = "/tokuly.live.v1.LiveChatService/DeleteChatMessage",
        kind = "unary",
        requestType = "tokuly.live.v1.DeleteChatMessageRequest",
        responseType = "tokuly.live.v1.DeleteChatMessageResponse"
      ),
      RpcInfo(
        name = "PinChatMessage",
        path = "/tokuly.live.v1.LiveChatService/PinChatMessage",
        kind = "unary",
        requestType = "tokuly.live.v1.PinChatMessageRequest",
        responseType = "tokuly.live.v1.PinChatMessageResponse"
      ),
      RpcInfo(
        name = "UnpinChatMessage",
        path = "/tokuly.live.v1.LiveChatService/UnpinChatMessage",
        kind = "unary",
        requestType = "tokuly.live.v1.UnpinChatMessageRequest",
        responseType = "tokuly.live.v1.UnpinChatMessageResponse"
      ),
      RpcInfo(
        name = "UpdateChatSettings",
        path = "/tokuly.live.v1.LiveChatService/UpdateChatSettings",
        kind = "unary",
        requestType = "tokuly.live.v1.UpdateChatSettingsRequest",
        responseType = "tokuly.live.v1.UpdateChatSettingsResponse"
      ),
      RpcInfo(
        name = "GetBannedWords",
        path = "/tokuly.live.v1.LiveChatService/GetBannedWords",
        kind = "unary",
        requestType = "tokuly.live.v1.GetBannedWordsRequest",
        responseType = "tokuly.live.v1.GetBannedWordsResponse"
      ),
      RpcInfo(
        name = "SetBannedWords",
        path = "/tokuly.live.v1.LiveChatService/SetBannedWords",
        kind = "unary",
        requestType = "tokuly.live.v1.SetBannedWordsRequest",
        responseType = "tokuly.live.v1.SetBannedWordsResponse"
      ),
      RpcInfo(
        name = "RestrictChatUser",
        path = "/tokuly.live.v1.LiveChatService/RestrictChatUser",
        kind = "unary",
        requestType = "tokuly.live.v1.RestrictChatUserRequest",
        responseType = "tokuly.live.v1.RestrictChatUserResponse"
      ),
      RpcInfo(
        name = "UnrestrictChatUser",
        path = "/tokuly.live.v1.LiveChatService/UnrestrictChatUser",
        kind = "unary",
        requestType = "tokuly.live.v1.UnrestrictChatUserRequest",
        responseType = "tokuly.live.v1.UnrestrictChatUserResponse"
      ),
      RpcInfo(
        name = "ListChatRestrictions",
        path = "/tokuly.live.v1.LiveChatService/ListChatRestrictions",
        kind = "unary",
        requestType = "tokuly.live.v1.ListChatRestrictionsRequest",
        responseType = "tokuly.live.v1.ListChatRestrictionsResponse"
      ),
      RpcInfo(
        name = "AddModerator",
        path = "/tokuly.live.v1.LiveChatService/AddModerator",
        kind = "unary",
        requestType = "tokuly.live.v1.AddModeratorRequest",
        responseType = "tokuly.live.v1.AddModeratorResponse"
      ),
      RpcInfo(
        name = "RemoveModerator",
        path = "/tokuly.live.v1.LiveChatService/RemoveModerator",
        kind = "unary",
        requestType = "tokuly.live.v1.RemoveModeratorRequest",
        responseType = "tokuly.live.v1.RemoveModeratorResponse"
      ),
      RpcInfo(
        name = "ListModerators",
        path = "/tokuly.live.v1.LiveChatService/ListModerators",
        kind = "unary",
        requestType = "tokuly.live.v1.ListModeratorsRequest",
        responseType = "tokuly.live.v1.ListModeratorsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.LiveGiftService",
      methods = listOf(
      RpcInfo(
        name = "GetGiftTiers",
        path = "/tokuly.live.v1.LiveGiftService/GetGiftTiers",
        kind = "unary",
        requestType = "tokuly.live.v1.GetGiftTiersRequest",
        responseType = "tokuly.live.v1.GetGiftTiersResponse"
      ),
      RpcInfo(
        name = "SendGift",
        path = "/tokuly.live.v1.LiveGiftService/SendGift",
        kind = "unary",
        requestType = "tokuly.live.v1.SendGiftRequest",
        responseType = "tokuly.live.v1.SendGiftResponse"
      ),
      RpcInfo(
        name = "ListSentGifts",
        path = "/tokuly.live.v1.LiveGiftService/ListSentGifts",
        kind = "unary",
        requestType = "tokuly.live.v1.ListSentGiftsRequest",
        responseType = "tokuly.live.v1.ListSentGiftsResponse"
      ),
      RpcInfo(
        name = "ListReceivedGifts",
        path = "/tokuly.live.v1.LiveGiftService/ListReceivedGifts",
        kind = "unary",
        requestType = "tokuly.live.v1.ListReceivedGiftsRequest",
        responseType = "tokuly.live.v1.ListReceivedGiftsResponse"
      ),
      RpcInfo(
        name = "ListTopSupporters",
        path = "/tokuly.live.v1.LiveGiftService/ListTopSupporters",
        kind = "unary",
        requestType = "tokuly.live.v1.ListTopSupportersRequest",
        responseType = "tokuly.live.v1.ListTopSupportersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.LivePollService",
      methods = listOf(
      RpcInfo(
        name = "CreatePoll",
        path = "/tokuly.live.v1.LivePollService/CreatePoll",
        kind = "unary",
        requestType = "tokuly.live.v1.CreatePollRequest",
        responseType = "tokuly.live.v1.CreatePollResponse"
      ),
      RpcInfo(
        name = "VotePoll",
        path = "/tokuly.live.v1.LivePollService/VotePoll",
        kind = "unary",
        requestType = "tokuly.live.v1.VotePollRequest",
        responseType = "tokuly.live.v1.VotePollResponse"
      ),
      RpcInfo(
        name = "EndPoll",
        path = "/tokuly.live.v1.LivePollService/EndPoll",
        kind = "unary",
        requestType = "tokuly.live.v1.EndPollRequest",
        responseType = "tokuly.live.v1.EndPollResponse"
      ),
      RpcInfo(
        name = "ListPolls",
        path = "/tokuly.live.v1.LivePollService/ListPolls",
        kind = "unary",
        requestType = "tokuly.live.v1.ListPollsRequest",
        responseType = "tokuly.live.v1.ListPollsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.LiveStreamService",
      methods = listOf(
      RpcInfo(
        name = "CreateStream",
        path = "/tokuly.live.v1.LiveStreamService/CreateStream",
        kind = "unary",
        requestType = "tokuly.live.v1.CreateStreamRequest",
        responseType = "tokuly.live.v1.CreateStreamResponse"
      ),
      RpcInfo(
        name = "UpdateStream",
        path = "/tokuly.live.v1.LiveStreamService/UpdateStream",
        kind = "unary",
        requestType = "tokuly.live.v1.UpdateStreamRequest",
        responseType = "tokuly.live.v1.UpdateStreamResponse"
      ),
      RpcInfo(
        name = "DeleteStream",
        path = "/tokuly.live.v1.LiveStreamService/DeleteStream",
        kind = "unary",
        requestType = "tokuly.live.v1.DeleteStreamRequest",
        responseType = "tokuly.live.v1.DeleteStreamResponse"
      ),
      RpcInfo(
        name = "GetStream",
        path = "/tokuly.live.v1.LiveStreamService/GetStream",
        kind = "unary",
        requestType = "tokuly.live.v1.GetStreamRequest",
        responseType = "tokuly.live.v1.GetStreamResponse"
      ),
      RpcInfo(
        name = "ListChannelStreams",
        path = "/tokuly.live.v1.LiveStreamService/ListChannelStreams",
        kind = "unary",
        requestType = "tokuly.live.v1.ListChannelStreamsRequest",
        responseType = "tokuly.live.v1.ListChannelStreamsResponse"
      ),
      RpcInfo(
        name = "ListLiveStreams",
        path = "/tokuly.live.v1.LiveStreamService/ListLiveStreams",
        kind = "unary",
        requestType = "tokuly.live.v1.ListLiveStreamsRequest",
        responseType = "tokuly.live.v1.ListLiveStreamsResponse"
      ),
      RpcInfo(
        name = "ListUpcomingStreams",
        path = "/tokuly.live.v1.LiveStreamService/ListUpcomingStreams",
        kind = "unary",
        requestType = "tokuly.live.v1.ListUpcomingStreamsRequest",
        responseType = "tokuly.live.v1.ListUpcomingStreamsResponse"
      ),
      RpcInfo(
        name = "ListSubscribedStreams",
        path = "/tokuly.live.v1.LiveStreamService/ListSubscribedStreams",
        kind = "unary",
        requestType = "tokuly.live.v1.ListSubscribedStreamsRequest",
        responseType = "tokuly.live.v1.ListSubscribedStreamsResponse"
      ),
      RpcInfo(
        name = "ListFriendStreams",
        path = "/tokuly.live.v1.LiveStreamService/ListFriendStreams",
        kind = "unary",
        requestType = "tokuly.live.v1.ListFriendStreamsRequest",
        responseType = "tokuly.live.v1.ListFriendStreamsResponse"
      ),
      RpcInfo(
        name = "GetIngestInfo",
        path = "/tokuly.live.v1.LiveStreamService/GetIngestInfo",
        kind = "unary",
        requestType = "tokuly.live.v1.GetIngestInfoRequest",
        responseType = "tokuly.live.v1.GetIngestInfoResponse"
      ),
      RpcInfo(
        name = "RotateStreamKey",
        path = "/tokuly.live.v1.LiveStreamService/RotateStreamKey",
        kind = "unary",
        requestType = "tokuly.live.v1.RotateStreamKeyRequest",
        responseType = "tokuly.live.v1.RotateStreamKeyResponse"
      ),
      RpcInfo(
        name = "StartStream",
        path = "/tokuly.live.v1.LiveStreamService/StartStream",
        kind = "unary",
        requestType = "tokuly.live.v1.StartStreamRequest",
        responseType = "tokuly.live.v1.StartStreamResponse"
      ),
      RpcInfo(
        name = "EndStream",
        path = "/tokuly.live.v1.LiveStreamService/EndStream",
        kind = "unary",
        requestType = "tokuly.live.v1.EndStreamRequest",
        responseType = "tokuly.live.v1.EndStreamResponse"
      ),
      RpcInfo(
        name = "SetReminder",
        path = "/tokuly.live.v1.LiveStreamService/SetReminder",
        kind = "unary",
        requestType = "tokuly.live.v1.SetReminderRequest",
        responseType = "tokuly.live.v1.SetReminderResponse"
      ),
      RpcInfo(
        name = "ReportWatching",
        path = "/tokuly.live.v1.LiveStreamService/ReportWatching",
        kind = "unary",
        requestType = "tokuly.live.v1.ReportWatchingRequest",
        responseType = "tokuly.live.v1.ReportWatchingResponse"
      ),
      RpcInfo(
        name = "ListViewers",
        path = "/tokuly.live.v1.LiveStreamService/ListViewers",
        kind = "unary",
        requestType = "tokuly.live.v1.ListViewersRequest",
        responseType = "tokuly.live.v1.ListViewersResponse"
      ),
      RpcInfo(
        name = "RaidStream",
        path = "/tokuly.live.v1.LiveStreamService/RaidStream",
        kind = "unary",
        requestType = "tokuly.live.v1.RaidStreamRequest",
        responseType = "tokuly.live.v1.RaidStreamResponse"
      ),
      RpcInfo(
        name = "GetRaidSettings",
        path = "/tokuly.live.v1.LiveStreamService/GetRaidSettings",
        kind = "unary",
        requestType = "tokuly.live.v1.GetRaidSettingsRequest",
        responseType = "tokuly.live.v1.GetRaidSettingsResponse"
      ),
      RpcInfo(
        name = "SetRaidSettings",
        path = "/tokuly.live.v1.LiveStreamService/SetRaidSettings",
        kind = "unary",
        requestType = "tokuly.live.v1.SetRaidSettingsRequest",
        responseType = "tokuly.live.v1.SetRaidSettingsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.live.v1.OverlayService",
      methods = listOf(
      RpcInfo(
        name = "ListOverlayPresets",
        path = "/tokuly.live.v1.OverlayService/ListOverlayPresets",
        kind = "unary",
        requestType = "tokuly.live.v1.ListOverlayPresetsRequest",
        responseType = "tokuly.live.v1.ListOverlayPresetsResponse"
      ),
      RpcInfo(
        name = "ListOverlays",
        path = "/tokuly.live.v1.OverlayService/ListOverlays",
        kind = "unary",
        requestType = "tokuly.live.v1.ListOverlaysRequest",
        responseType = "tokuly.live.v1.ListOverlaysResponse"
      ),
      RpcInfo(
        name = "CreateOverlay",
        path = "/tokuly.live.v1.OverlayService/CreateOverlay",
        kind = "unary",
        requestType = "tokuly.live.v1.CreateOverlayRequest",
        responseType = "tokuly.live.v1.CreateOverlayResponse"
      ),
      RpcInfo(
        name = "UpdateOverlay",
        path = "/tokuly.live.v1.OverlayService/UpdateOverlay",
        kind = "unary",
        requestType = "tokuly.live.v1.UpdateOverlayRequest",
        responseType = "tokuly.live.v1.UpdateOverlayResponse"
      ),
      RpcInfo(
        name = "DeleteOverlay",
        path = "/tokuly.live.v1.OverlayService/DeleteOverlay",
        kind = "unary",
        requestType = "tokuly.live.v1.DeleteOverlayRequest",
        responseType = "tokuly.live.v1.DeleteOverlayResponse"
      ),
      RpcInfo(
        name = "RotateOverlayToken",
        path = "/tokuly.live.v1.OverlayService/RotateOverlayToken",
        kind = "unary",
        requestType = "tokuly.live.v1.RotateOverlayTokenRequest",
        responseType = "tokuly.live.v1.RotateOverlayTokenResponse"
      ),
      RpcInfo(
        name = "GetOverlay",
        path = "/tokuly.live.v1.OverlayService/GetOverlay",
        kind = "unary",
        requestType = "tokuly.live.v1.GetOverlayRequest",
        responseType = "tokuly.live.v1.GetOverlayResponse"
      ),
      RpcInfo(
        name = "SendTestAlert",
        path = "/tokuly.live.v1.OverlayService/SendTestAlert",
        kind = "unary",
        requestType = "tokuly.live.v1.SendTestAlertRequest",
        responseType = "tokuly.live.v1.SendTestAlertResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.media.v1.MediaService",
      methods = listOf(
      RpcInfo(
        name = "CreateUpload",
        path = "/tokuly.media.v1.MediaService/CreateUpload",
        kind = "unary",
        requestType = "tokuly.media.v1.CreateUploadRequest",
        responseType = "tokuly.media.v1.CreateUploadResponse"
      ),
      RpcInfo(
        name = "GetUploadParts",
        path = "/tokuly.media.v1.MediaService/GetUploadParts",
        kind = "unary",
        requestType = "tokuly.media.v1.GetUploadPartsRequest",
        responseType = "tokuly.media.v1.GetUploadPartsResponse"
      ),
      RpcInfo(
        name = "CompleteUpload",
        path = "/tokuly.media.v1.MediaService/CompleteUpload",
        kind = "unary",
        requestType = "tokuly.media.v1.CompleteUploadRequest",
        responseType = "tokuly.media.v1.CompleteUploadResponse"
      ),
      RpcInfo(
        name = "AbortUpload",
        path = "/tokuly.media.v1.MediaService/AbortUpload",
        kind = "unary",
        requestType = "tokuly.media.v1.AbortUploadRequest",
        responseType = "tokuly.media.v1.AbortUploadResponse"
      ),
      RpcInfo(
        name = "GetAsset",
        path = "/tokuly.media.v1.MediaService/GetAsset",
        kind = "unary",
        requestType = "tokuly.media.v1.GetAssetRequest",
        responseType = "tokuly.media.v1.GetAssetResponse"
      ),
      RpcInfo(
        name = "BatchGetAssets",
        path = "/tokuly.media.v1.MediaService/BatchGetAssets",
        kind = "unary",
        requestType = "tokuly.media.v1.BatchGetAssetsRequest",
        responseType = "tokuly.media.v1.BatchGetAssetsResponse"
      ),
      RpcInfo(
        name = "WatchAsset",
        path = "/tokuly.media.v1.MediaService/WatchAsset",
        kind = "server_streaming",
        requestType = "tokuly.media.v1.WatchAssetRequest",
        responseType = "tokuly.media.v1.WatchAssetResponse"
      ),
      RpcInfo(
        name = "DeleteAsset",
        path = "/tokuly.media.v1.MediaService/DeleteAsset",
        kind = "unary",
        requestType = "tokuly.media.v1.DeleteAssetRequest",
        responseType = "tokuly.media.v1.DeleteAssetResponse"
      ),
      RpcInfo(
        name = "GetLinkPreview",
        path = "/tokuly.media.v1.MediaService/GetLinkPreview",
        kind = "unary",
        requestType = "tokuly.media.v1.GetLinkPreviewRequest",
        responseType = "tokuly.media.v1.GetLinkPreviewResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.moments.v1.MomentAdminService",
      methods = listOf(
      RpcInfo(
        name = "ListPromptRegions",
        path = "/tokuly.moments.v1.MomentAdminService/ListPromptRegions",
        kind = "unary",
        requestType = "tokuly.moments.v1.ListPromptRegionsRequest",
        responseType = "tokuly.moments.v1.ListPromptRegionsResponse"
      ),
      RpcInfo(
        name = "SendPromptNow",
        path = "/tokuly.moments.v1.MomentAdminService/SendPromptNow",
        kind = "unary",
        requestType = "tokuly.moments.v1.SendPromptNowRequest",
        responseType = "tokuly.moments.v1.SendPromptNowResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.moments.v1.MomentReactionService",
      methods = listOf(
      RpcInfo(
        name = "React",
        path = "/tokuly.moments.v1.MomentReactionService/React",
        kind = "unary",
        requestType = "tokuly.moments.v1.ReactRequest",
        responseType = "tokuly.moments.v1.ReactResponse"
      ),
      RpcInfo(
        name = "RemoveReaction",
        path = "/tokuly.moments.v1.MomentReactionService/RemoveReaction",
        kind = "unary",
        requestType = "tokuly.moments.v1.RemoveReactionRequest",
        responseType = "tokuly.moments.v1.RemoveReactionResponse"
      ),
      RpcInfo(
        name = "ListReactions",
        path = "/tokuly.moments.v1.MomentReactionService/ListReactions",
        kind = "unary",
        requestType = "tokuly.moments.v1.ListReactionsRequest",
        responseType = "tokuly.moments.v1.ListReactionsResponse"
      ),
      RpcInfo(
        name = "ListRealmojis",
        path = "/tokuly.moments.v1.MomentReactionService/ListRealmojis",
        kind = "unary",
        requestType = "tokuly.moments.v1.ListRealmojisRequest",
        responseType = "tokuly.moments.v1.ListRealmojisResponse"
      ),
      RpcInfo(
        name = "SetRealmoji",
        path = "/tokuly.moments.v1.MomentReactionService/SetRealmoji",
        kind = "unary",
        requestType = "tokuly.moments.v1.SetRealmojiRequest",
        responseType = "tokuly.moments.v1.SetRealmojiResponse"
      ),
      RpcInfo(
        name = "DeleteRealmoji",
        path = "/tokuly.moments.v1.MomentReactionService/DeleteRealmoji",
        kind = "unary",
        requestType = "tokuly.moments.v1.DeleteRealmojiRequest",
        responseType = "tokuly.moments.v1.DeleteRealmojiResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.moments.v1.MomentService",
      methods = listOf(
      RpcInfo(
        name = "GetToday",
        path = "/tokuly.moments.v1.MomentService/GetToday",
        kind = "unary",
        requestType = "tokuly.moments.v1.GetTodayRequest",
        responseType = "tokuly.moments.v1.GetTodayResponse"
      ),
      RpcInfo(
        name = "PostMoment",
        path = "/tokuly.moments.v1.MomentService/PostMoment",
        kind = "unary",
        requestType = "tokuly.moments.v1.PostMomentRequest",
        responseType = "tokuly.moments.v1.PostMomentResponse"
      ),
      RpcInfo(
        name = "DeleteMoment",
        path = "/tokuly.moments.v1.MomentService/DeleteMoment",
        kind = "unary",
        requestType = "tokuly.moments.v1.DeleteMomentRequest",
        responseType = "tokuly.moments.v1.DeleteMomentResponse"
      ),
      RpcInfo(
        name = "GetMoment",
        path = "/tokuly.moments.v1.MomentService/GetMoment",
        kind = "unary",
        requestType = "tokuly.moments.v1.GetMomentRequest",
        responseType = "tokuly.moments.v1.GetMomentResponse"
      ),
      RpcInfo(
        name = "ListFriendMoments",
        path = "/tokuly.moments.v1.MomentService/ListFriendMoments",
        kind = "unary",
        requestType = "tokuly.moments.v1.ListFriendMomentsRequest",
        responseType = "tokuly.moments.v1.ListFriendMomentsResponse"
      ),
      RpcInfo(
        name = "ListMapMoments",
        path = "/tokuly.moments.v1.MomentService/ListMapMoments",
        kind = "unary",
        requestType = "tokuly.moments.v1.ListMapMomentsRequest",
        responseType = "tokuly.moments.v1.ListMapMomentsResponse"
      ),
      RpcInfo(
        name = "GetCalendar",
        path = "/tokuly.moments.v1.MomentService/GetCalendar",
        kind = "unary",
        requestType = "tokuly.moments.v1.GetCalendarRequest",
        responseType = "tokuly.moments.v1.GetCalendarResponse"
      ),
      RpcInfo(
        name = "GetMomentSettings",
        path = "/tokuly.moments.v1.MomentService/GetMomentSettings",
        kind = "unary",
        requestType = "tokuly.moments.v1.GetMomentSettingsRequest",
        responseType = "tokuly.moments.v1.GetMomentSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateMomentSettings",
        path = "/tokuly.moments.v1.MomentService/UpdateMomentSettings",
        kind = "unary",
        requestType = "tokuly.moments.v1.UpdateMomentSettingsRequest",
        responseType = "tokuly.moments.v1.UpdateMomentSettingsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.AntennaService",
      methods = listOf(
      RpcInfo(
        name = "CreateAntenna",
        path = "/tokuly.notes.v1.AntennaService/CreateAntenna",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateAntennaRequest",
        responseType = "tokuly.notes.v1.CreateAntennaResponse"
      ),
      RpcInfo(
        name = "UpdateAntenna",
        path = "/tokuly.notes.v1.AntennaService/UpdateAntenna",
        kind = "unary",
        requestType = "tokuly.notes.v1.UpdateAntennaRequest",
        responseType = "tokuly.notes.v1.UpdateAntennaResponse"
      ),
      RpcInfo(
        name = "DeleteAntenna",
        path = "/tokuly.notes.v1.AntennaService/DeleteAntenna",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteAntennaRequest",
        responseType = "tokuly.notes.v1.DeleteAntennaResponse"
      ),
      RpcInfo(
        name = "GetAntenna",
        path = "/tokuly.notes.v1.AntennaService/GetAntenna",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetAntennaRequest",
        responseType = "tokuly.notes.v1.GetAntennaResponse"
      ),
      RpcInfo(
        name = "ListAntennas",
        path = "/tokuly.notes.v1.AntennaService/ListAntennas",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListAntennasRequest",
        responseType = "tokuly.notes.v1.ListAntennasResponse"
      ),
      RpcInfo(
        name = "GetAntennaTimeline",
        path = "/tokuly.notes.v1.AntennaService/GetAntennaTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetAntennaTimelineRequest",
        responseType = "tokuly.notes.v1.GetAntennaTimelineResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.ClipService",
      methods = listOf(
      RpcInfo(
        name = "CreateClip",
        path = "/tokuly.notes.v1.ClipService/CreateClip",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateClipRequest",
        responseType = "tokuly.notes.v1.CreateClipResponse"
      ),
      RpcInfo(
        name = "UpdateClip",
        path = "/tokuly.notes.v1.ClipService/UpdateClip",
        kind = "unary",
        requestType = "tokuly.notes.v1.UpdateClipRequest",
        responseType = "tokuly.notes.v1.UpdateClipResponse"
      ),
      RpcInfo(
        name = "DeleteClip",
        path = "/tokuly.notes.v1.ClipService/DeleteClip",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteClipRequest",
        responseType = "tokuly.notes.v1.DeleteClipResponse"
      ),
      RpcInfo(
        name = "GetClip",
        path = "/tokuly.notes.v1.ClipService/GetClip",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetClipRequest",
        responseType = "tokuly.notes.v1.GetClipResponse"
      ),
      RpcInfo(
        name = "ListClips",
        path = "/tokuly.notes.v1.ClipService/ListClips",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListClipsRequest",
        responseType = "tokuly.notes.v1.ListClipsResponse"
      ),
      RpcInfo(
        name = "AddNoteToClip",
        path = "/tokuly.notes.v1.ClipService/AddNoteToClip",
        kind = "unary",
        requestType = "tokuly.notes.v1.AddNoteToClipRequest",
        responseType = "tokuly.notes.v1.AddNoteToClipResponse"
      ),
      RpcInfo(
        name = "RemoveNoteFromClip",
        path = "/tokuly.notes.v1.ClipService/RemoveNoteFromClip",
        kind = "unary",
        requestType = "tokuly.notes.v1.RemoveNoteFromClipRequest",
        responseType = "tokuly.notes.v1.RemoveNoteFromClipResponse"
      ),
      RpcInfo(
        name = "GetClipNotes",
        path = "/tokuly.notes.v1.ClipService/GetClipNotes",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetClipNotesRequest",
        responseType = "tokuly.notes.v1.GetClipNotesResponse"
      ),
      RpcInfo(
        name = "ListNoteClips",
        path = "/tokuly.notes.v1.ClipService/ListNoteClips",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListNoteClipsRequest",
        responseType = "tokuly.notes.v1.ListNoteClipsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.NoteChannelService",
      methods = listOf(
      RpcInfo(
        name = "CreateChannel",
        path = "/tokuly.notes.v1.NoteChannelService/CreateChannel",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateChannelRequest",
        responseType = "tokuly.notes.v1.CreateChannelResponse"
      ),
      RpcInfo(
        name = "UpdateChannel",
        path = "/tokuly.notes.v1.NoteChannelService/UpdateChannel",
        kind = "unary",
        requestType = "tokuly.notes.v1.UpdateChannelRequest",
        responseType = "tokuly.notes.v1.UpdateChannelResponse"
      ),
      RpcInfo(
        name = "ArchiveChannel",
        path = "/tokuly.notes.v1.NoteChannelService/ArchiveChannel",
        kind = "unary",
        requestType = "tokuly.notes.v1.ArchiveChannelRequest",
        responseType = "tokuly.notes.v1.ArchiveChannelResponse"
      ),
      RpcInfo(
        name = "GetChannel",
        path = "/tokuly.notes.v1.NoteChannelService/GetChannel",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetChannelRequest",
        responseType = "tokuly.notes.v1.GetChannelResponse"
      ),
      RpcInfo(
        name = "ListChannels",
        path = "/tokuly.notes.v1.NoteChannelService/ListChannels",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListChannelsRequest",
        responseType = "tokuly.notes.v1.ListChannelsResponse"
      ),
      RpcInfo(
        name = "FollowChannel",
        path = "/tokuly.notes.v1.NoteChannelService/FollowChannel",
        kind = "unary",
        requestType = "tokuly.notes.v1.FollowChannelRequest",
        responseType = "tokuly.notes.v1.FollowChannelResponse"
      ),
      RpcInfo(
        name = "UnfollowChannel",
        path = "/tokuly.notes.v1.NoteChannelService/UnfollowChannel",
        kind = "unary",
        requestType = "tokuly.notes.v1.UnfollowChannelRequest",
        responseType = "tokuly.notes.v1.UnfollowChannelResponse"
      ),
      RpcInfo(
        name = "AddChannelModerator",
        path = "/tokuly.notes.v1.NoteChannelService/AddChannelModerator",
        kind = "unary",
        requestType = "tokuly.notes.v1.AddChannelModeratorRequest",
        responseType = "tokuly.notes.v1.AddChannelModeratorResponse"
      ),
      RpcInfo(
        name = "RemoveChannelModerator",
        path = "/tokuly.notes.v1.NoteChannelService/RemoveChannelModerator",
        kind = "unary",
        requestType = "tokuly.notes.v1.RemoveChannelModeratorRequest",
        responseType = "tokuly.notes.v1.RemoveChannelModeratorResponse"
      ),
      RpcInfo(
        name = "ListChannelModerators",
        path = "/tokuly.notes.v1.NoteChannelService/ListChannelModerators",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListChannelModeratorsRequest",
        responseType = "tokuly.notes.v1.ListChannelModeratorsResponse"
      ),
      RpcInfo(
        name = "PinChannelNote",
        path = "/tokuly.notes.v1.NoteChannelService/PinChannelNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.PinChannelNoteRequest",
        responseType = "tokuly.notes.v1.PinChannelNoteResponse"
      ),
      RpcInfo(
        name = "UnpinChannelNote",
        path = "/tokuly.notes.v1.NoteChannelService/UnpinChannelNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.UnpinChannelNoteRequest",
        responseType = "tokuly.notes.v1.UnpinChannelNoteResponse"
      ),
      RpcInfo(
        name = "RemoveChannelNote",
        path = "/tokuly.notes.v1.NoteChannelService/RemoveChannelNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.RemoveChannelNoteRequest",
        responseType = "tokuly.notes.v1.RemoveChannelNoteResponse"
      ),
      RpcInfo(
        name = "GetChannelTimeline",
        path = "/tokuly.notes.v1.NoteChannelService/GetChannelTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetChannelTimelineRequest",
        responseType = "tokuly.notes.v1.GetChannelTimelineResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.NoteDraftService",
      methods = listOf(
      RpcInfo(
        name = "SaveDraft",
        path = "/tokuly.notes.v1.NoteDraftService/SaveDraft",
        kind = "unary",
        requestType = "tokuly.notes.v1.SaveDraftRequest",
        responseType = "tokuly.notes.v1.SaveDraftResponse"
      ),
      RpcInfo(
        name = "GetDraft",
        path = "/tokuly.notes.v1.NoteDraftService/GetDraft",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetDraftRequest",
        responseType = "tokuly.notes.v1.GetDraftResponse"
      ),
      RpcInfo(
        name = "ListDrafts",
        path = "/tokuly.notes.v1.NoteDraftService/ListDrafts",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListDraftsRequest",
        responseType = "tokuly.notes.v1.ListDraftsResponse"
      ),
      RpcInfo(
        name = "DeleteDraft",
        path = "/tokuly.notes.v1.NoteDraftService/DeleteDraft",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteDraftRequest",
        responseType = "tokuly.notes.v1.DeleteDraftResponse"
      ),
      RpcInfo(
        name = "PublishDraft",
        path = "/tokuly.notes.v1.NoteDraftService/PublishDraft",
        kind = "unary",
        requestType = "tokuly.notes.v1.PublishDraftRequest",
        responseType = "tokuly.notes.v1.PublishDraftResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.NoteListService",
      methods = listOf(
      RpcInfo(
        name = "CreateList",
        path = "/tokuly.notes.v1.NoteListService/CreateList",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateListRequest",
        responseType = "tokuly.notes.v1.CreateListResponse"
      ),
      RpcInfo(
        name = "UpdateList",
        path = "/tokuly.notes.v1.NoteListService/UpdateList",
        kind = "unary",
        requestType = "tokuly.notes.v1.UpdateListRequest",
        responseType = "tokuly.notes.v1.UpdateListResponse"
      ),
      RpcInfo(
        name = "DeleteList",
        path = "/tokuly.notes.v1.NoteListService/DeleteList",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteListRequest",
        responseType = "tokuly.notes.v1.DeleteListResponse"
      ),
      RpcInfo(
        name = "GetList",
        path = "/tokuly.notes.v1.NoteListService/GetList",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetListRequest",
        responseType = "tokuly.notes.v1.GetListResponse"
      ),
      RpcInfo(
        name = "ListLists",
        path = "/tokuly.notes.v1.NoteListService/ListLists",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListListsRequest",
        responseType = "tokuly.notes.v1.ListListsResponse"
      ),
      RpcInfo(
        name = "ListFollowedLists",
        path = "/tokuly.notes.v1.NoteListService/ListFollowedLists",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListFollowedListsRequest",
        responseType = "tokuly.notes.v1.ListFollowedListsResponse"
      ),
      RpcInfo(
        name = "ListListsContainingMe",
        path = "/tokuly.notes.v1.NoteListService/ListListsContainingMe",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListListsContainingMeRequest",
        responseType = "tokuly.notes.v1.ListListsContainingMeResponse"
      ),
      RpcInfo(
        name = "AddListMembers",
        path = "/tokuly.notes.v1.NoteListService/AddListMembers",
        kind = "unary",
        requestType = "tokuly.notes.v1.AddListMembersRequest",
        responseType = "tokuly.notes.v1.AddListMembersResponse"
      ),
      RpcInfo(
        name = "RemoveListMembers",
        path = "/tokuly.notes.v1.NoteListService/RemoveListMembers",
        kind = "unary",
        requestType = "tokuly.notes.v1.RemoveListMembersRequest",
        responseType = "tokuly.notes.v1.RemoveListMembersResponse"
      ),
      RpcInfo(
        name = "ListListMembers",
        path = "/tokuly.notes.v1.NoteListService/ListListMembers",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListListMembersRequest",
        responseType = "tokuly.notes.v1.ListListMembersResponse"
      ),
      RpcInfo(
        name = "LeaveList",
        path = "/tokuly.notes.v1.NoteListService/LeaveList",
        kind = "unary",
        requestType = "tokuly.notes.v1.LeaveListRequest",
        responseType = "tokuly.notes.v1.LeaveListResponse"
      ),
      RpcInfo(
        name = "FollowList",
        path = "/tokuly.notes.v1.NoteListService/FollowList",
        kind = "unary",
        requestType = "tokuly.notes.v1.FollowListRequest",
        responseType = "tokuly.notes.v1.FollowListResponse"
      ),
      RpcInfo(
        name = "UnfollowList",
        path = "/tokuly.notes.v1.NoteListService/UnfollowList",
        kind = "unary",
        requestType = "tokuly.notes.v1.UnfollowListRequest",
        responseType = "tokuly.notes.v1.UnfollowListResponse"
      ),
      RpcInfo(
        name = "GetListTimeline",
        path = "/tokuly.notes.v1.NoteListService/GetListTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetListTimelineRequest",
        responseType = "tokuly.notes.v1.GetListTimelineResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.NoteMuteService",
      methods = listOf(
      RpcInfo(
        name = "GetMuteSettings",
        path = "/tokuly.notes.v1.NoteMuteService/GetMuteSettings",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetMuteSettingsRequest",
        responseType = "tokuly.notes.v1.GetMuteSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateMutedWords",
        path = "/tokuly.notes.v1.NoteMuteService/UpdateMutedWords",
        kind = "unary",
        requestType = "tokuly.notes.v1.UpdateMutedWordsRequest",
        responseType = "tokuly.notes.v1.UpdateMutedWordsResponse"
      ),
      RpcInfo(
        name = "MuteThread",
        path = "/tokuly.notes.v1.NoteMuteService/MuteThread",
        kind = "unary",
        requestType = "tokuly.notes.v1.MuteThreadRequest",
        responseType = "tokuly.notes.v1.MuteThreadResponse"
      ),
      RpcInfo(
        name = "UnmuteThread",
        path = "/tokuly.notes.v1.NoteMuteService/UnmuteThread",
        kind = "unary",
        requestType = "tokuly.notes.v1.UnmuteThreadRequest",
        responseType = "tokuly.notes.v1.UnmuteThreadResponse"
      ),
      RpcInfo(
        name = "HideRenotesFrom",
        path = "/tokuly.notes.v1.NoteMuteService/HideRenotesFrom",
        kind = "unary",
        requestType = "tokuly.notes.v1.HideRenotesFromRequest",
        responseType = "tokuly.notes.v1.HideRenotesFromResponse"
      ),
      RpcInfo(
        name = "ShowRenotesFrom",
        path = "/tokuly.notes.v1.NoteMuteService/ShowRenotesFrom",
        kind = "unary",
        requestType = "tokuly.notes.v1.ShowRenotesFromRequest",
        responseType = "tokuly.notes.v1.ShowRenotesFromResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.NoteService",
      methods = listOf(
      RpcInfo(
        name = "GetNoteRules",
        path = "/tokuly.notes.v1.NoteService/GetNoteRules",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetNoteRulesRequest",
        responseType = "tokuly.notes.v1.GetNoteRulesResponse"
      ),
      RpcInfo(
        name = "AgreeToNoteRules",
        path = "/tokuly.notes.v1.NoteService/AgreeToNoteRules",
        kind = "unary",
        requestType = "tokuly.notes.v1.AgreeToNoteRulesRequest",
        responseType = "tokuly.notes.v1.AgreeToNoteRulesResponse"
      ),
      RpcInfo(
        name = "CreateNote",
        path = "/tokuly.notes.v1.NoteService/CreateNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateNoteRequest",
        responseType = "tokuly.notes.v1.CreateNoteResponse"
      ),
      RpcInfo(
        name = "DeleteNote",
        path = "/tokuly.notes.v1.NoteService/DeleteNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteNoteRequest",
        responseType = "tokuly.notes.v1.DeleteNoteResponse"
      ),
      RpcInfo(
        name = "SetNoteVisibility",
        path = "/tokuly.notes.v1.NoteService/SetNoteVisibility",
        kind = "unary",
        requestType = "tokuly.notes.v1.SetNoteVisibilityRequest",
        responseType = "tokuly.notes.v1.SetNoteVisibilityResponse"
      ),
      RpcInfo(
        name = "PinNote",
        path = "/tokuly.notes.v1.NoteService/PinNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.PinNoteRequest",
        responseType = "tokuly.notes.v1.PinNoteResponse"
      ),
      RpcInfo(
        name = "UnpinNote",
        path = "/tokuly.notes.v1.NoteService/UnpinNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.UnpinNoteRequest",
        responseType = "tokuly.notes.v1.UnpinNoteResponse"
      ),
      RpcInfo(
        name = "EditNote",
        path = "/tokuly.notes.v1.NoteService/EditNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.EditNoteRequest",
        responseType = "tokuly.notes.v1.EditNoteResponse"
      ),
      RpcInfo(
        name = "ListNoteEdits",
        path = "/tokuly.notes.v1.NoteService/ListNoteEdits",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListNoteEditsRequest",
        responseType = "tokuly.notes.v1.ListNoteEditsResponse"
      ),
      RpcInfo(
        name = "RedraftNote",
        path = "/tokuly.notes.v1.NoteService/RedraftNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.RedraftNoteRequest",
        responseType = "tokuly.notes.v1.RedraftNoteResponse"
      ),
      RpcInfo(
        name = "VotePoll",
        path = "/tokuly.notes.v1.NoteService/VotePoll",
        kind = "unary",
        requestType = "tokuly.notes.v1.VotePollRequest",
        responseType = "tokuly.notes.v1.VotePollResponse"
      ),
      RpcInfo(
        name = "GetNoteAnalytics",
        path = "/tokuly.notes.v1.NoteService/GetNoteAnalytics",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetNoteAnalyticsRequest",
        responseType = "tokuly.notes.v1.GetNoteAnalyticsResponse"
      ),
      RpcInfo(
        name = "GetNote",
        path = "/tokuly.notes.v1.NoteService/GetNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetNoteRequest",
        responseType = "tokuly.notes.v1.GetNoteResponse"
      ),
      RpcInfo(
        name = "BatchGetNotes",
        path = "/tokuly.notes.v1.NoteService/BatchGetNotes",
        kind = "unary",
        requestType = "tokuly.notes.v1.BatchGetNotesRequest",
        responseType = "tokuly.notes.v1.BatchGetNotesResponse"
      ),
      RpcInfo(
        name = "GetNoteThread",
        path = "/tokuly.notes.v1.NoteService/GetNoteThread",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetNoteThreadRequest",
        responseType = "tokuly.notes.v1.GetNoteThreadResponse"
      ),
      RpcInfo(
        name = "ListNoteQuotes",
        path = "/tokuly.notes.v1.NoteService/ListNoteQuotes",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListNoteQuotesRequest",
        responseType = "tokuly.notes.v1.ListNoteQuotesResponse"
      ),
      RpcInfo(
        name = "RecordNoteViews",
        path = "/tokuly.notes.v1.NoteService/RecordNoteViews",
        kind = "unary",
        requestType = "tokuly.notes.v1.RecordNoteViewsRequest",
        responseType = "tokuly.notes.v1.RecordNoteViewsResponse"
      ),
      RpcInfo(
        name = "LikeNote",
        path = "/tokuly.notes.v1.NoteService/LikeNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.LikeNoteRequest",
        responseType = "tokuly.notes.v1.LikeNoteResponse"
      ),
      RpcInfo(
        name = "UnlikeNote",
        path = "/tokuly.notes.v1.NoteService/UnlikeNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.UnlikeNoteRequest",
        responseType = "tokuly.notes.v1.UnlikeNoteResponse"
      ),
      RpcInfo(
        name = "RenoteNote",
        path = "/tokuly.notes.v1.NoteService/RenoteNote",
        kind = "unary",
        requestType = "tokuly.notes.v1.RenoteNoteRequest",
        responseType = "tokuly.notes.v1.RenoteNoteResponse"
      ),
      RpcInfo(
        name = "UndoRenote",
        path = "/tokuly.notes.v1.NoteService/UndoRenote",
        kind = "unary",
        requestType = "tokuly.notes.v1.UndoRenoteRequest",
        responseType = "tokuly.notes.v1.UndoRenoteResponse"
      ),
      RpcInfo(
        name = "ListNoteLikers",
        path = "/tokuly.notes.v1.NoteService/ListNoteLikers",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListNoteLikersRequest",
        responseType = "tokuly.notes.v1.ListNoteLikersResponse"
      ),
      RpcInfo(
        name = "ListNoteRenoters",
        path = "/tokuly.notes.v1.NoteService/ListNoteRenoters",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListNoteRenotersRequest",
        responseType = "tokuly.notes.v1.ListNoteRenotersResponse"
      ),
      RpcInfo(
        name = "GetHomeTimeline",
        path = "/tokuly.notes.v1.NoteService/GetHomeTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetHomeTimelineRequest",
        responseType = "tokuly.notes.v1.GetHomeTimelineResponse"
      ),
      RpcInfo(
        name = "GetFollowingTimeline",
        path = "/tokuly.notes.v1.NoteService/GetFollowingTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetFollowingTimelineRequest",
        responseType = "tokuly.notes.v1.GetFollowingTimelineResponse"
      ),
      RpcInfo(
        name = "GetGlobalTimeline",
        path = "/tokuly.notes.v1.NoteService/GetGlobalTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetGlobalTimelineRequest",
        responseType = "tokuly.notes.v1.GetGlobalTimelineResponse"
      ),
      RpcInfo(
        name = "GetUserTimeline",
        path = "/tokuly.notes.v1.NoteService/GetUserTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetUserTimelineRequest",
        responseType = "tokuly.notes.v1.GetUserTimelineResponse"
      ),
      RpcInfo(
        name = "GetHashtagTimeline",
        path = "/tokuly.notes.v1.NoteService/GetHashtagTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetHashtagTimelineRequest",
        responseType = "tokuly.notes.v1.GetHashtagTimelineResponse"
      ),
      RpcInfo(
        name = "GetMentionsTimeline",
        path = "/tokuly.notes.v1.NoteService/GetMentionsTimeline",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetMentionsTimelineRequest",
        responseType = "tokuly.notes.v1.GetMentionsTimelineResponse"
      ),
      RpcInfo(
        name = "ListTrendingHashtags",
        path = "/tokuly.notes.v1.NoteService/ListTrendingHashtags",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListTrendingHashtagsRequest",
        responseType = "tokuly.notes.v1.ListTrendingHashtagsResponse"
      ),
      RpcInfo(
        name = "ListTrendingNotes",
        path = "/tokuly.notes.v1.NoteService/ListTrendingNotes",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListTrendingNotesRequest",
        responseType = "tokuly.notes.v1.ListTrendingNotesResponse"
      ),
      RpcInfo(
        name = "SearchHashtags",
        path = "/tokuly.notes.v1.NoteService/SearchHashtags",
        kind = "unary",
        requestType = "tokuly.notes.v1.SearchHashtagsRequest",
        responseType = "tokuly.notes.v1.SearchHashtagsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notes.v1.StoryService",
      methods = listOf(
      RpcInfo(
        name = "CreateStory",
        path = "/tokuly.notes.v1.StoryService/CreateStory",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateStoryRequest",
        responseType = "tokuly.notes.v1.CreateStoryResponse"
      ),
      RpcInfo(
        name = "DeleteStory",
        path = "/tokuly.notes.v1.StoryService/DeleteStory",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteStoryRequest",
        responseType = "tokuly.notes.v1.DeleteStoryResponse"
      ),
      RpcInfo(
        name = "GetStory",
        path = "/tokuly.notes.v1.StoryService/GetStory",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetStoryRequest",
        responseType = "tokuly.notes.v1.GetStoryResponse"
      ),
      RpcInfo(
        name = "GetStoryTray",
        path = "/tokuly.notes.v1.StoryService/GetStoryTray",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetStoryTrayRequest",
        responseType = "tokuly.notes.v1.GetStoryTrayResponse"
      ),
      RpcInfo(
        name = "ListUserStories",
        path = "/tokuly.notes.v1.StoryService/ListUserStories",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListUserStoriesRequest",
        responseType = "tokuly.notes.v1.ListUserStoriesResponse"
      ),
      RpcInfo(
        name = "MarkStoryViewed",
        path = "/tokuly.notes.v1.StoryService/MarkStoryViewed",
        kind = "unary",
        requestType = "tokuly.notes.v1.MarkStoryViewedRequest",
        responseType = "tokuly.notes.v1.MarkStoryViewedResponse"
      ),
      RpcInfo(
        name = "ListStoryViewers",
        path = "/tokuly.notes.v1.StoryService/ListStoryViewers",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListStoryViewersRequest",
        responseType = "tokuly.notes.v1.ListStoryViewersResponse"
      ),
      RpcInfo(
        name = "ReactToStory",
        path = "/tokuly.notes.v1.StoryService/ReactToStory",
        kind = "unary",
        requestType = "tokuly.notes.v1.ReactToStoryRequest",
        responseType = "tokuly.notes.v1.ReactToStoryResponse"
      ),
      RpcInfo(
        name = "RemoveStoryReaction",
        path = "/tokuly.notes.v1.StoryService/RemoveStoryReaction",
        kind = "unary",
        requestType = "tokuly.notes.v1.RemoveStoryReactionRequest",
        responseType = "tokuly.notes.v1.RemoveStoryReactionResponse"
      ),
      RpcInfo(
        name = "GetStoryCalendar",
        path = "/tokuly.notes.v1.StoryService/GetStoryCalendar",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetStoryCalendarRequest",
        responseType = "tokuly.notes.v1.GetStoryCalendarResponse"
      ),
      RpcInfo(
        name = "ListArchivedStories",
        path = "/tokuly.notes.v1.StoryService/ListArchivedStories",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListArchivedStoriesRequest",
        responseType = "tokuly.notes.v1.ListArchivedStoriesResponse"
      ),
      RpcInfo(
        name = "CreateHighlight",
        path = "/tokuly.notes.v1.StoryService/CreateHighlight",
        kind = "unary",
        requestType = "tokuly.notes.v1.CreateHighlightRequest",
        responseType = "tokuly.notes.v1.CreateHighlightResponse"
      ),
      RpcInfo(
        name = "UpdateHighlight",
        path = "/tokuly.notes.v1.StoryService/UpdateHighlight",
        kind = "unary",
        requestType = "tokuly.notes.v1.UpdateHighlightRequest",
        responseType = "tokuly.notes.v1.UpdateHighlightResponse"
      ),
      RpcInfo(
        name = "DeleteHighlight",
        path = "/tokuly.notes.v1.StoryService/DeleteHighlight",
        kind = "unary",
        requestType = "tokuly.notes.v1.DeleteHighlightRequest",
        responseType = "tokuly.notes.v1.DeleteHighlightResponse"
      ),
      RpcInfo(
        name = "ReorderHighlights",
        path = "/tokuly.notes.v1.StoryService/ReorderHighlights",
        kind = "unary",
        requestType = "tokuly.notes.v1.ReorderHighlightsRequest",
        responseType = "tokuly.notes.v1.ReorderHighlightsResponse"
      ),
      RpcInfo(
        name = "ListHighlights",
        path = "/tokuly.notes.v1.StoryService/ListHighlights",
        kind = "unary",
        requestType = "tokuly.notes.v1.ListHighlightsRequest",
        responseType = "tokuly.notes.v1.ListHighlightsResponse"
      ),
      RpcInfo(
        name = "GetHighlight",
        path = "/tokuly.notes.v1.StoryService/GetHighlight",
        kind = "unary",
        requestType = "tokuly.notes.v1.GetHighlightRequest",
        responseType = "tokuly.notes.v1.GetHighlightResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notify.v1.InboxService",
      methods = listOf(
      RpcInfo(
        name = "ListNotifications",
        path = "/tokuly.notify.v1.InboxService/ListNotifications",
        kind = "unary",
        requestType = "tokuly.notify.v1.ListNotificationsRequest",
        responseType = "tokuly.notify.v1.ListNotificationsResponse"
      ),
      RpcInfo(
        name = "GetUnreadCount",
        path = "/tokuly.notify.v1.InboxService/GetUnreadCount",
        kind = "unary",
        requestType = "tokuly.notify.v1.GetUnreadCountRequest",
        responseType = "tokuly.notify.v1.GetUnreadCountResponse"
      ),
      RpcInfo(
        name = "MarkRead",
        path = "/tokuly.notify.v1.InboxService/MarkRead",
        kind = "unary",
        requestType = "tokuly.notify.v1.MarkReadRequest",
        responseType = "tokuly.notify.v1.MarkReadResponse"
      ),
      RpcInfo(
        name = "DeleteNotifications",
        path = "/tokuly.notify.v1.InboxService/DeleteNotifications",
        kind = "unary",
        requestType = "tokuly.notify.v1.DeleteNotificationsRequest",
        responseType = "tokuly.notify.v1.DeleteNotificationsResponse"
      ),
      RpcInfo(
        name = "ClearNotifications",
        path = "/tokuly.notify.v1.InboxService/ClearNotifications",
        kind = "unary",
        requestType = "tokuly.notify.v1.ClearNotificationsRequest",
        responseType = "tokuly.notify.v1.ClearNotificationsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notify.v1.PreferencesService",
      methods = listOf(
      RpcInfo(
        name = "GetPreferences",
        path = "/tokuly.notify.v1.PreferencesService/GetPreferences",
        kind = "unary",
        requestType = "tokuly.notify.v1.GetPreferencesRequest",
        responseType = "tokuly.notify.v1.GetPreferencesResponse"
      ),
      RpcInfo(
        name = "UpdatePreferences",
        path = "/tokuly.notify.v1.PreferencesService/UpdatePreferences",
        kind = "unary",
        requestType = "tokuly.notify.v1.UpdatePreferencesRequest",
        responseType = "tokuly.notify.v1.UpdatePreferencesResponse"
      ),
      RpcInfo(
        name = "PausePush",
        path = "/tokuly.notify.v1.PreferencesService/PausePush",
        kind = "unary",
        requestType = "tokuly.notify.v1.PausePushRequest",
        responseType = "tokuly.notify.v1.PausePushResponse"
      ),
      RpcInfo(
        name = "ResumePush",
        path = "/tokuly.notify.v1.PreferencesService/ResumePush",
        kind = "unary",
        requestType = "tokuly.notify.v1.ResumePushRequest",
        responseType = "tokuly.notify.v1.ResumePushResponse"
      ),
      RpcInfo(
        name = "MuteUser",
        path = "/tokuly.notify.v1.PreferencesService/MuteUser",
        kind = "unary",
        requestType = "tokuly.notify.v1.MuteUserRequest",
        responseType = "tokuly.notify.v1.MuteUserResponse"
      ),
      RpcInfo(
        name = "UnmuteUser",
        path = "/tokuly.notify.v1.PreferencesService/UnmuteUser",
        kind = "unary",
        requestType = "tokuly.notify.v1.UnmuteUserRequest",
        responseType = "tokuly.notify.v1.UnmuteUserResponse"
      ),
      RpcInfo(
        name = "ListMutedUsers",
        path = "/tokuly.notify.v1.PreferencesService/ListMutedUsers",
        kind = "unary",
        requestType = "tokuly.notify.v1.ListMutedUsersRequest",
        responseType = "tokuly.notify.v1.ListMutedUsersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.notify.v1.PushService",
      methods = listOf(
      RpcInfo(
        name = "GetPushConfig",
        path = "/tokuly.notify.v1.PushService/GetPushConfig",
        kind = "unary",
        requestType = "tokuly.notify.v1.GetPushConfigRequest",
        responseType = "tokuly.notify.v1.GetPushConfigResponse"
      ),
      RpcInfo(
        name = "RegisterDevice",
        path = "/tokuly.notify.v1.PushService/RegisterDevice",
        kind = "unary",
        requestType = "tokuly.notify.v1.RegisterDeviceRequest",
        responseType = "tokuly.notify.v1.RegisterDeviceResponse"
      ),
      RpcInfo(
        name = "UnregisterDevice",
        path = "/tokuly.notify.v1.PushService/UnregisterDevice",
        kind = "unary",
        requestType = "tokuly.notify.v1.UnregisterDeviceRequest",
        responseType = "tokuly.notify.v1.UnregisterDeviceResponse"
      ),
      RpcInfo(
        name = "ListDevices",
        path = "/tokuly.notify.v1.PushService/ListDevices",
        kind = "unary",
        requestType = "tokuly.notify.v1.ListDevicesRequest",
        responseType = "tokuly.notify.v1.ListDevicesResponse"
      ),
      RpcInfo(
        name = "SendTestPush",
        path = "/tokuly.notify.v1.PushService/SendTestPush",
        kind = "unary",
        requestType = "tokuly.notify.v1.SendTestPushRequest",
        responseType = "tokuly.notify.v1.SendTestPushResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.plans.v1.AnniversaryService",
      methods = listOf(
      RpcInfo(
        name = "CreateCountdown",
        path = "/tokuly.plans.v1.AnniversaryService/CreateCountdown",
        kind = "unary",
        requestType = "tokuly.plans.v1.CreateCountdownRequest",
        responseType = "tokuly.plans.v1.CreateCountdownResponse"
      ),
      RpcInfo(
        name = "UpdateCountdown",
        path = "/tokuly.plans.v1.AnniversaryService/UpdateCountdown",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdateCountdownRequest",
        responseType = "tokuly.plans.v1.UpdateCountdownResponse"
      ),
      RpcInfo(
        name = "DeleteCountdown",
        path = "/tokuly.plans.v1.AnniversaryService/DeleteCountdown",
        kind = "unary",
        requestType = "tokuly.plans.v1.DeleteCountdownRequest",
        responseType = "tokuly.plans.v1.DeleteCountdownResponse"
      ),
      RpcInfo(
        name = "GetCountdown",
        path = "/tokuly.plans.v1.AnniversaryService/GetCountdown",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetCountdownRequest",
        responseType = "tokuly.plans.v1.GetCountdownResponse"
      ),
      RpcInfo(
        name = "ListCountdowns",
        path = "/tokuly.plans.v1.AnniversaryService/ListCountdowns",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListCountdownsRequest",
        responseType = "tokuly.plans.v1.ListCountdownsResponse"
      ),
      RpcInfo(
        name = "StartFriendshipCounter",
        path = "/tokuly.plans.v1.AnniversaryService/StartFriendshipCounter",
        kind = "unary",
        requestType = "tokuly.plans.v1.StartFriendshipCounterRequest",
        responseType = "tokuly.plans.v1.StartFriendshipCounterResponse"
      ),
      RpcInfo(
        name = "InviteCouple",
        path = "/tokuly.plans.v1.AnniversaryService/InviteCouple",
        kind = "unary",
        requestType = "tokuly.plans.v1.InviteCoupleRequest",
        responseType = "tokuly.plans.v1.InviteCoupleResponse"
      ),
      RpcInfo(
        name = "RespondCoupleInvite",
        path = "/tokuly.plans.v1.AnniversaryService/RespondCoupleInvite",
        kind = "unary",
        requestType = "tokuly.plans.v1.RespondCoupleInviteRequest",
        responseType = "tokuly.plans.v1.RespondCoupleInviteResponse"
      ),
      RpcInfo(
        name = "UpdateAnniversary",
        path = "/tokuly.plans.v1.AnniversaryService/UpdateAnniversary",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdateAnniversaryRequest",
        responseType = "tokuly.plans.v1.UpdateAnniversaryResponse"
      ),
      RpcInfo(
        name = "EndAnniversary",
        path = "/tokuly.plans.v1.AnniversaryService/EndAnniversary",
        kind = "unary",
        requestType = "tokuly.plans.v1.EndAnniversaryRequest",
        responseType = "tokuly.plans.v1.EndAnniversaryResponse"
      ),
      RpcInfo(
        name = "ListAnniversaries",
        path = "/tokuly.plans.v1.AnniversaryService/ListAnniversaries",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListAnniversariesRequest",
        responseType = "tokuly.plans.v1.ListAnniversariesResponse"
      ),
      RpcInfo(
        name = "ListBirthdays",
        path = "/tokuly.plans.v1.AnniversaryService/ListBirthdays",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListBirthdaysRequest",
        responseType = "tokuly.plans.v1.ListBirthdaysResponse"
      ),
      RpcInfo(
        name = "GetPlansSettings",
        path = "/tokuly.plans.v1.AnniversaryService/GetPlansSettings",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetPlansSettingsRequest",
        responseType = "tokuly.plans.v1.GetPlansSettingsResponse"
      ),
      RpcInfo(
        name = "UpdatePlansSettings",
        path = "/tokuly.plans.v1.AnniversaryService/UpdatePlansSettings",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdatePlansSettingsRequest",
        responseType = "tokuly.plans.v1.UpdatePlansSettingsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.plans.v1.CalendarService",
      methods = listOf(
      RpcInfo(
        name = "GetCalendar",
        path = "/tokuly.plans.v1.CalendarService/GetCalendar",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetCalendarRequest",
        responseType = "tokuly.plans.v1.GetCalendarResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.plans.v1.FreeService",
      methods = listOf(
      RpcInfo(
        name = "SetFreeStatus",
        path = "/tokuly.plans.v1.FreeService/SetFreeStatus",
        kind = "unary",
        requestType = "tokuly.plans.v1.SetFreeStatusRequest",
        responseType = "tokuly.plans.v1.SetFreeStatusResponse"
      ),
      RpcInfo(
        name = "ClearFreeStatus",
        path = "/tokuly.plans.v1.FreeService/ClearFreeStatus",
        kind = "unary",
        requestType = "tokuly.plans.v1.ClearFreeStatusRequest",
        responseType = "tokuly.plans.v1.ClearFreeStatusResponse"
      ),
      RpcInfo(
        name = "GetFreeStatus",
        path = "/tokuly.plans.v1.FreeService/GetFreeStatus",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetFreeStatusRequest",
        responseType = "tokuly.plans.v1.GetFreeStatusResponse"
      ),
      RpcInfo(
        name = "ListFreeFriends",
        path = "/tokuly.plans.v1.FreeService/ListFreeFriends",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListFreeFriendsRequest",
        responseType = "tokuly.plans.v1.ListFreeFriendsResponse"
      ),
      RpcInfo(
        name = "AnswerFreeStatus",
        path = "/tokuly.plans.v1.FreeService/AnswerFreeStatus",
        kind = "unary",
        requestType = "tokuly.plans.v1.AnswerFreeStatusRequest",
        responseType = "tokuly.plans.v1.AnswerFreeStatusResponse"
      ),
      RpcInfo(
        name = "ListFreeAnswers",
        path = "/tokuly.plans.v1.FreeService/ListFreeAnswers",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListFreeAnswersRequest",
        responseType = "tokuly.plans.v1.ListFreeAnswersResponse"
      ),
      RpcInfo(
        name = "SetFreeAlert",
        path = "/tokuly.plans.v1.FreeService/SetFreeAlert",
        kind = "unary",
        requestType = "tokuly.plans.v1.SetFreeAlertRequest",
        responseType = "tokuly.plans.v1.SetFreeAlertResponse"
      ),
      RpcInfo(
        name = "ListFreeAlerts",
        path = "/tokuly.plans.v1.FreeService/ListFreeAlerts",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListFreeAlertsRequest",
        responseType = "tokuly.plans.v1.ListFreeAlertsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.plans.v1.PlanService",
      methods = listOf(
      RpcInfo(
        name = "CreatePlan",
        path = "/tokuly.plans.v1.PlanService/CreatePlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.CreatePlanRequest",
        responseType = "tokuly.plans.v1.CreatePlanResponse"
      ),
      RpcInfo(
        name = "GetPlan",
        path = "/tokuly.plans.v1.PlanService/GetPlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetPlanRequest",
        responseType = "tokuly.plans.v1.GetPlanResponse"
      ),
      RpcInfo(
        name = "UpdatePlan",
        path = "/tokuly.plans.v1.PlanService/UpdatePlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdatePlanRequest",
        responseType = "tokuly.plans.v1.UpdatePlanResponse"
      ),
      RpcInfo(
        name = "CancelPlan",
        path = "/tokuly.plans.v1.PlanService/CancelPlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.CancelPlanRequest",
        responseType = "tokuly.plans.v1.CancelPlanResponse"
      ),
      RpcInfo(
        name = "ListPlans",
        path = "/tokuly.plans.v1.PlanService/ListPlans",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListPlansRequest",
        responseType = "tokuly.plans.v1.ListPlansResponse"
      ),
      RpcInfo(
        name = "InviteToPlan",
        path = "/tokuly.plans.v1.PlanService/InviteToPlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.InviteToPlanRequest",
        responseType = "tokuly.plans.v1.InviteToPlanResponse"
      ),
      RpcInfo(
        name = "RemovePlanParticipant",
        path = "/tokuly.plans.v1.PlanService/RemovePlanParticipant",
        kind = "unary",
        requestType = "tokuly.plans.v1.RemovePlanParticipantRequest",
        responseType = "tokuly.plans.v1.RemovePlanParticipantResponse"
      ),
      RpcInfo(
        name = "LeavePlan",
        path = "/tokuly.plans.v1.PlanService/LeavePlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.LeavePlanRequest",
        responseType = "tokuly.plans.v1.LeavePlanResponse"
      ),
      RpcInfo(
        name = "SetPlanRole",
        path = "/tokuly.plans.v1.PlanService/SetPlanRole",
        kind = "unary",
        requestType = "tokuly.plans.v1.SetPlanRoleRequest",
        responseType = "tokuly.plans.v1.SetPlanRoleResponse"
      ),
      RpcInfo(
        name = "RespondToPlan",
        path = "/tokuly.plans.v1.PlanService/RespondToPlan",
        kind = "unary",
        requestType = "tokuly.plans.v1.RespondToPlanRequest",
        responseType = "tokuly.plans.v1.RespondToPlanResponse"
      ),
      RpcInfo(
        name = "AddChecklistItem",
        path = "/tokuly.plans.v1.PlanService/AddChecklistItem",
        kind = "unary",
        requestType = "tokuly.plans.v1.AddChecklistItemRequest",
        responseType = "tokuly.plans.v1.AddChecklistItemResponse"
      ),
      RpcInfo(
        name = "UpdateChecklistItem",
        path = "/tokuly.plans.v1.PlanService/UpdateChecklistItem",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdateChecklistItemRequest",
        responseType = "tokuly.plans.v1.UpdateChecklistItemResponse"
      ),
      RpcInfo(
        name = "RemoveChecklistItem",
        path = "/tokuly.plans.v1.PlanService/RemoveChecklistItem",
        kind = "unary",
        requestType = "tokuly.plans.v1.RemoveChecklistItemRequest",
        responseType = "tokuly.plans.v1.RemoveChecklistItemResponse"
      ),
      RpcInfo(
        name = "AddExpense",
        path = "/tokuly.plans.v1.PlanService/AddExpense",
        kind = "unary",
        requestType = "tokuly.plans.v1.AddExpenseRequest",
        responseType = "tokuly.plans.v1.AddExpenseResponse"
      ),
      RpcInfo(
        name = "UpdateExpense",
        path = "/tokuly.plans.v1.PlanService/UpdateExpense",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdateExpenseRequest",
        responseType = "tokuly.plans.v1.UpdateExpenseResponse"
      ),
      RpcInfo(
        name = "RemoveExpense",
        path = "/tokuly.plans.v1.PlanService/RemoveExpense",
        kind = "unary",
        requestType = "tokuly.plans.v1.RemoveExpenseRequest",
        responseType = "tokuly.plans.v1.RemoveExpenseResponse"
      ),
      RpcInfo(
        name = "ListExpenses",
        path = "/tokuly.plans.v1.PlanService/ListExpenses",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListExpensesRequest",
        responseType = "tokuly.plans.v1.ListExpensesResponse"
      ),
      RpcInfo(
        name = "GetSplit",
        path = "/tokuly.plans.v1.PlanService/GetSplit",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetSplitRequest",
        responseType = "tokuly.plans.v1.GetSplitResponse"
      ),
      RpcInfo(
        name = "SettleTransfer",
        path = "/tokuly.plans.v1.PlanService/SettleTransfer",
        kind = "unary",
        requestType = "tokuly.plans.v1.SettleTransferRequest",
        responseType = "tokuly.plans.v1.SettleTransferResponse"
      ),
      RpcInfo(
        name = "RemoveSettlement",
        path = "/tokuly.plans.v1.PlanService/RemoveSettlement",
        kind = "unary",
        requestType = "tokuly.plans.v1.RemoveSettlementRequest",
        responseType = "tokuly.plans.v1.RemoveSettlementResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.plans.v1.PollService",
      methods = listOf(
      RpcInfo(
        name = "CreatePoll",
        path = "/tokuly.plans.v1.PollService/CreatePoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.CreatePollRequest",
        responseType = "tokuly.plans.v1.CreatePollResponse"
      ),
      RpcInfo(
        name = "GetPoll",
        path = "/tokuly.plans.v1.PollService/GetPoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.GetPollRequest",
        responseType = "tokuly.plans.v1.GetPollResponse"
      ),
      RpcInfo(
        name = "UpdatePoll",
        path = "/tokuly.plans.v1.PollService/UpdatePoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.UpdatePollRequest",
        responseType = "tokuly.plans.v1.UpdatePollResponse"
      ),
      RpcInfo(
        name = "ListPolls",
        path = "/tokuly.plans.v1.PollService/ListPolls",
        kind = "unary",
        requestType = "tokuly.plans.v1.ListPollsRequest",
        responseType = "tokuly.plans.v1.ListPollsResponse"
      ),
      RpcInfo(
        name = "InviteToPoll",
        path = "/tokuly.plans.v1.PollService/InviteToPoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.InviteToPollRequest",
        responseType = "tokuly.plans.v1.InviteToPollResponse"
      ),
      RpcInfo(
        name = "AnswerPoll",
        path = "/tokuly.plans.v1.PollService/AnswerPoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.AnswerPollRequest",
        responseType = "tokuly.plans.v1.AnswerPollResponse"
      ),
      RpcInfo(
        name = "ClosePoll",
        path = "/tokuly.plans.v1.PollService/ClosePoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.ClosePollRequest",
        responseType = "tokuly.plans.v1.ClosePollResponse"
      ),
      RpcInfo(
        name = "ReopenPoll",
        path = "/tokuly.plans.v1.PollService/ReopenPoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.ReopenPollRequest",
        responseType = "tokuly.plans.v1.ReopenPollResponse"
      ),
      RpcInfo(
        name = "FinalizePoll",
        path = "/tokuly.plans.v1.PollService/FinalizePoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.FinalizePollRequest",
        responseType = "tokuly.plans.v1.FinalizePollResponse"
      ),
      RpcInfo(
        name = "DeletePoll",
        path = "/tokuly.plans.v1.PollService/DeletePoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.DeletePollRequest",
        responseType = "tokuly.plans.v1.DeletePollResponse"
      ),
      RpcInfo(
        name = "LeavePoll",
        path = "/tokuly.plans.v1.PollService/LeavePoll",
        kind = "unary",
        requestType = "tokuly.plans.v1.LeavePollRequest",
        responseType = "tokuly.plans.v1.LeavePollResponse"
      ),
      RpcInfo(
        name = "RemovePollParticipant",
        path = "/tokuly.plans.v1.PollService/RemovePollParticipant",
        kind = "unary",
        requestType = "tokuly.plans.v1.RemovePollParticipantRequest",
        responseType = "tokuly.plans.v1.RemovePollParticipantResponse"
      ),
      RpcInfo(
        name = "RemindPollParticipants",
        path = "/tokuly.plans.v1.PollService/RemindPollParticipants",
        kind = "unary",
        requestType = "tokuly.plans.v1.RemindPollParticipantsRequest",
        responseType = "tokuly.plans.v1.RemindPollParticipantsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.quest.v1.BadgeService",
      methods = listOf(
      RpcInfo(
        name = "ListBadgeCatalog",
        path = "/tokuly.quest.v1.BadgeService/ListBadgeCatalog",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListBadgeCatalogRequest",
        responseType = "tokuly.quest.v1.ListBadgeCatalogResponse"
      ),
      RpcInfo(
        name = "GetBadge",
        path = "/tokuly.quest.v1.BadgeService/GetBadge",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetBadgeRequest",
        responseType = "tokuly.quest.v1.GetBadgeResponse"
      ),
      RpcInfo(
        name = "ListUserBadges",
        path = "/tokuly.quest.v1.BadgeService/ListUserBadges",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListUserBadgesRequest",
        responseType = "tokuly.quest.v1.ListUserBadgesResponse"
      ),
      RpcInfo(
        name = "SetShowcase",
        path = "/tokuly.quest.v1.BadgeService/SetShowcase",
        kind = "unary",
        requestType = "tokuly.quest.v1.SetShowcaseRequest",
        responseType = "tokuly.quest.v1.SetShowcaseResponse"
      ),
      RpcInfo(
        name = "SetTitle",
        path = "/tokuly.quest.v1.BadgeService/SetTitle",
        kind = "unary",
        requestType = "tokuly.quest.v1.SetTitleRequest",
        responseType = "tokuly.quest.v1.SetTitleResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.quest.v1.LeaderboardService",
      methods = listOf(
      RpcInfo(
        name = "ListLeaderboards",
        path = "/tokuly.quest.v1.LeaderboardService/ListLeaderboards",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListLeaderboardsRequest",
        responseType = "tokuly.quest.v1.ListLeaderboardsResponse"
      ),
      RpcInfo(
        name = "GetLeaderboard",
        path = "/tokuly.quest.v1.LeaderboardService/GetLeaderboard",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetLeaderboardRequest",
        responseType = "tokuly.quest.v1.GetLeaderboardResponse"
      ),
      RpcInfo(
        name = "GetSeason",
        path = "/tokuly.quest.v1.LeaderboardService/GetSeason",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetSeasonRequest",
        responseType = "tokuly.quest.v1.GetSeasonResponse"
      ),
      RpcInfo(
        name = "ListSeasonResults",
        path = "/tokuly.quest.v1.LeaderboardService/ListSeasonResults",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListSeasonResultsRequest",
        responseType = "tokuly.quest.v1.ListSeasonResultsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.quest.v1.MissionService",
      methods = listOf(
      RpcInfo(
        name = "ListMissions",
        path = "/tokuly.quest.v1.MissionService/ListMissions",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListMissionsRequest",
        responseType = "tokuly.quest.v1.ListMissionsResponse"
      ),
      RpcInfo(
        name = "ClaimMission",
        path = "/tokuly.quest.v1.MissionService/ClaimMission",
        kind = "unary",
        requestType = "tokuly.quest.v1.ClaimMissionRequest",
        responseType = "tokuly.quest.v1.ClaimMissionResponse"
      ),
      RpcInfo(
        name = "RerollMission",
        path = "/tokuly.quest.v1.MissionService/RerollMission",
        kind = "unary",
        requestType = "tokuly.quest.v1.RerollMissionRequest",
        responseType = "tokuly.quest.v1.RerollMissionResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.quest.v1.QuestAdminService",
      methods = listOf(
      RpcInfo(
        name = "AwardBadge",
        path = "/tokuly.quest.v1.QuestAdminService/AwardBadge",
        kind = "unary",
        requestType = "tokuly.quest.v1.AwardBadgeRequest",
        responseType = "tokuly.quest.v1.AwardBadgeResponse"
      ),
      RpcInfo(
        name = "RevokeBadge",
        path = "/tokuly.quest.v1.QuestAdminService/RevokeBadge",
        kind = "unary",
        requestType = "tokuly.quest.v1.RevokeBadgeRequest",
        responseType = "tokuly.quest.v1.RevokeBadgeResponse"
      ),
      RpcInfo(
        name = "ListBadgeActions",
        path = "/tokuly.quest.v1.QuestAdminService/ListBadgeActions",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListBadgeActionsRequest",
        responseType = "tokuly.quest.v1.ListBadgeActionsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.quest.v1.QuestService",
      methods = listOf(
      RpcInfo(
        name = "GetProgress",
        path = "/tokuly.quest.v1.QuestService/GetProgress",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetProgressRequest",
        responseType = "tokuly.quest.v1.GetProgressResponse"
      ),
      RpcInfo(
        name = "ListXpHistory",
        path = "/tokuly.quest.v1.QuestService/ListXpHistory",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListXpHistoryRequest",
        responseType = "tokuly.quest.v1.ListXpHistoryResponse"
      ),
      RpcInfo(
        name = "ListEarningRules",
        path = "/tokuly.quest.v1.QuestService/ListEarningRules",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListEarningRulesRequest",
        responseType = "tokuly.quest.v1.ListEarningRulesResponse"
      ),
      RpcInfo(
        name = "GetProfile",
        path = "/tokuly.quest.v1.QuestService/GetProfile",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetProfileRequest",
        responseType = "tokuly.quest.v1.GetProfileResponse"
      ),
      RpcInfo(
        name = "GetPreferences",
        path = "/tokuly.quest.v1.QuestService/GetPreferences",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetPreferencesRequest",
        responseType = "tokuly.quest.v1.GetPreferencesResponse"
      ),
      RpcInfo(
        name = "UpdatePreferences",
        path = "/tokuly.quest.v1.QuestService/UpdatePreferences",
        kind = "unary",
        requestType = "tokuly.quest.v1.UpdatePreferencesRequest",
        responseType = "tokuly.quest.v1.UpdatePreferencesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.quest.v1.StreakService",
      methods = listOf(
      RpcInfo(
        name = "ListStreaks",
        path = "/tokuly.quest.v1.StreakService/ListStreaks",
        kind = "unary",
        requestType = "tokuly.quest.v1.ListStreaksRequest",
        responseType = "tokuly.quest.v1.ListStreaksResponse"
      ),
      RpcInfo(
        name = "GetStreak",
        path = "/tokuly.quest.v1.StreakService/GetStreak",
        kind = "unary",
        requestType = "tokuly.quest.v1.GetStreakRequest",
        responseType = "tokuly.quest.v1.GetStreakResponse"
      ),
      RpcInfo(
        name = "RestoreStreak",
        path = "/tokuly.quest.v1.StreakService/RestoreStreak",
        kind = "unary",
        requestType = "tokuly.quest.v1.RestoreStreakRequest",
        responseType = "tokuly.quest.v1.RestoreStreakResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.realtime.v1.RealtimeService",
      methods = listOf(
      RpcInfo(
        name = "GetEndpoints",
        path = "/tokuly.realtime.v1.RealtimeService/GetEndpoints",
        kind = "unary",
        requestType = "tokuly.realtime.v1.GetEndpointsRequest",
        responseType = "tokuly.realtime.v1.GetEndpointsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.school.v1.AssignmentService",
      methods = listOf(
      RpcInfo(
        name = "ListAssignments",
        path = "/tokuly.school.v1.AssignmentService/ListAssignments",
        kind = "unary",
        requestType = "tokuly.school.v1.ListAssignmentsRequest",
        responseType = "tokuly.school.v1.ListAssignmentsResponse"
      ),
      RpcInfo(
        name = "CreateAssignment",
        path = "/tokuly.school.v1.AssignmentService/CreateAssignment",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateAssignmentRequest",
        responseType = "tokuly.school.v1.CreateAssignmentResponse"
      ),
      RpcInfo(
        name = "UpdateAssignment",
        path = "/tokuly.school.v1.AssignmentService/UpdateAssignment",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateAssignmentRequest",
        responseType = "tokuly.school.v1.UpdateAssignmentResponse"
      ),
      RpcInfo(
        name = "DeleteAssignment",
        path = "/tokuly.school.v1.AssignmentService/DeleteAssignment",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteAssignmentRequest",
        responseType = "tokuly.school.v1.DeleteAssignmentResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.school.v1.ExamService",
      methods = listOf(
      RpcInfo(
        name = "ListExams",
        path = "/tokuly.school.v1.ExamService/ListExams",
        kind = "unary",
        requestType = "tokuly.school.v1.ListExamsRequest",
        responseType = "tokuly.school.v1.ListExamsResponse"
      ),
      RpcInfo(
        name = "GetExam",
        path = "/tokuly.school.v1.ExamService/GetExam",
        kind = "unary",
        requestType = "tokuly.school.v1.GetExamRequest",
        responseType = "tokuly.school.v1.GetExamResponse"
      ),
      RpcInfo(
        name = "CreateExam",
        path = "/tokuly.school.v1.ExamService/CreateExam",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateExamRequest",
        responseType = "tokuly.school.v1.CreateExamResponse"
      ),
      RpcInfo(
        name = "UpdateExam",
        path = "/tokuly.school.v1.ExamService/UpdateExam",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateExamRequest",
        responseType = "tokuly.school.v1.UpdateExamResponse"
      ),
      RpcInfo(
        name = "DeleteExam",
        path = "/tokuly.school.v1.ExamService/DeleteExam",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteExamRequest",
        responseType = "tokuly.school.v1.DeleteExamResponse"
      ),
      RpcInfo(
        name = "PutExamSubject",
        path = "/tokuly.school.v1.ExamService/PutExamSubject",
        kind = "unary",
        requestType = "tokuly.school.v1.PutExamSubjectRequest",
        responseType = "tokuly.school.v1.PutExamSubjectResponse"
      ),
      RpcInfo(
        name = "DeleteExamSubject",
        path = "/tokuly.school.v1.ExamService/DeleteExamSubject",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteExamSubjectRequest",
        responseType = "tokuly.school.v1.DeleteExamSubjectResponse"
      ),
      RpcInfo(
        name = "SetExamResult",
        path = "/tokuly.school.v1.ExamService/SetExamResult",
        kind = "unary",
        requestType = "tokuly.school.v1.SetExamResultRequest",
        responseType = "tokuly.school.v1.SetExamResultResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.school.v1.SchoolService",
      methods = listOf(
      RpcInfo(
        name = "GetSchoolSettings",
        path = "/tokuly.school.v1.SchoolService/GetSchoolSettings",
        kind = "unary",
        requestType = "tokuly.school.v1.GetSchoolSettingsRequest",
        responseType = "tokuly.school.v1.GetSchoolSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateSchoolSettings",
        path = "/tokuly.school.v1.SchoolService/UpdateSchoolSettings",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateSchoolSettingsRequest",
        responseType = "tokuly.school.v1.UpdateSchoolSettingsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.school.v1.StudyRoomService",
      methods = listOf(
      RpcInfo(
        name = "CreateStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/CreateStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateStudyRoomRequest",
        responseType = "tokuly.school.v1.CreateStudyRoomResponse"
      ),
      RpcInfo(
        name = "GetStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/GetStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.GetStudyRoomRequest",
        responseType = "tokuly.school.v1.GetStudyRoomResponse"
      ),
      RpcInfo(
        name = "UpdateStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/UpdateStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateStudyRoomRequest",
        responseType = "tokuly.school.v1.UpdateStudyRoomResponse"
      ),
      RpcInfo(
        name = "CloseStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/CloseStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.CloseStudyRoomRequest",
        responseType = "tokuly.school.v1.CloseStudyRoomResponse"
      ),
      RpcInfo(
        name = "ListStudyRooms",
        path = "/tokuly.school.v1.StudyRoomService/ListStudyRooms",
        kind = "unary",
        requestType = "tokuly.school.v1.ListStudyRoomsRequest",
        responseType = "tokuly.school.v1.ListStudyRoomsResponse"
      ),
      RpcInfo(
        name = "JoinStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/JoinStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.JoinStudyRoomRequest",
        responseType = "tokuly.school.v1.JoinStudyRoomResponse"
      ),
      RpcInfo(
        name = "LeaveStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/LeaveStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.LeaveStudyRoomRequest",
        responseType = "tokuly.school.v1.LeaveStudyRoomResponse"
      ),
      RpcInfo(
        name = "SetStudyRoomSubject",
        path = "/tokuly.school.v1.StudyRoomService/SetStudyRoomSubject",
        kind = "unary",
        requestType = "tokuly.school.v1.SetStudyRoomSubjectRequest",
        responseType = "tokuly.school.v1.SetStudyRoomSubjectResponse"
      ),
      RpcInfo(
        name = "ControlStudyRoomTimer",
        path = "/tokuly.school.v1.StudyRoomService/ControlStudyRoomTimer",
        kind = "unary",
        requestType = "tokuly.school.v1.ControlStudyRoomTimerRequest",
        responseType = "tokuly.school.v1.ControlStudyRoomTimerResponse"
      ),
      RpcInfo(
        name = "SendStudyRoomReaction",
        path = "/tokuly.school.v1.StudyRoomService/SendStudyRoomReaction",
        kind = "unary",
        requestType = "tokuly.school.v1.SendStudyRoomReactionRequest",
        responseType = "tokuly.school.v1.SendStudyRoomReactionResponse"
      ),
      RpcInfo(
        name = "InviteToStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/InviteToStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.InviteToStudyRoomRequest",
        responseType = "tokuly.school.v1.InviteToStudyRoomResponse"
      ),
      RpcInfo(
        name = "UninviteFromStudyRoom",
        path = "/tokuly.school.v1.StudyRoomService/UninviteFromStudyRoom",
        kind = "unary",
        requestType = "tokuly.school.v1.UninviteFromStudyRoomRequest",
        responseType = "tokuly.school.v1.UninviteFromStudyRoomResponse"
      ),
      RpcInfo(
        name = "RemoveStudyRoomMember",
        path = "/tokuly.school.v1.StudyRoomService/RemoveStudyRoomMember",
        kind = "unary",
        requestType = "tokuly.school.v1.RemoveStudyRoomMemberRequest",
        responseType = "tokuly.school.v1.RemoveStudyRoomMemberResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.school.v1.StudyService",
      methods = listOf(
      RpcInfo(
        name = "StartStudySession",
        path = "/tokuly.school.v1.StudyService/StartStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.StartStudySessionRequest",
        responseType = "tokuly.school.v1.StartStudySessionResponse"
      ),
      RpcInfo(
        name = "PauseStudySession",
        path = "/tokuly.school.v1.StudyService/PauseStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.PauseStudySessionRequest",
        responseType = "tokuly.school.v1.PauseStudySessionResponse"
      ),
      RpcInfo(
        name = "ResumeStudySession",
        path = "/tokuly.school.v1.StudyService/ResumeStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.ResumeStudySessionRequest",
        responseType = "tokuly.school.v1.ResumeStudySessionResponse"
      ),
      RpcInfo(
        name = "StopStudySession",
        path = "/tokuly.school.v1.StudyService/StopStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.StopStudySessionRequest",
        responseType = "tokuly.school.v1.StopStudySessionResponse"
      ),
      RpcInfo(
        name = "HeartbeatStudySession",
        path = "/tokuly.school.v1.StudyService/HeartbeatStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.HeartbeatStudySessionRequest",
        responseType = "tokuly.school.v1.HeartbeatStudySessionResponse"
      ),
      RpcInfo(
        name = "SkipStudyPhase",
        path = "/tokuly.school.v1.StudyService/SkipStudyPhase",
        kind = "unary",
        requestType = "tokuly.school.v1.SkipStudyPhaseRequest",
        responseType = "tokuly.school.v1.SkipStudyPhaseResponse"
      ),
      RpcInfo(
        name = "GetCurrentStudySession",
        path = "/tokuly.school.v1.StudyService/GetCurrentStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.GetCurrentStudySessionRequest",
        responseType = "tokuly.school.v1.GetCurrentStudySessionResponse"
      ),
      RpcInfo(
        name = "LogStudySession",
        path = "/tokuly.school.v1.StudyService/LogStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.LogStudySessionRequest",
        responseType = "tokuly.school.v1.LogStudySessionResponse"
      ),
      RpcInfo(
        name = "UpdateStudySession",
        path = "/tokuly.school.v1.StudyService/UpdateStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateStudySessionRequest",
        responseType = "tokuly.school.v1.UpdateStudySessionResponse"
      ),
      RpcInfo(
        name = "DeleteStudySession",
        path = "/tokuly.school.v1.StudyService/DeleteStudySession",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteStudySessionRequest",
        responseType = "tokuly.school.v1.DeleteStudySessionResponse"
      ),
      RpcInfo(
        name = "ListStudySessions",
        path = "/tokuly.school.v1.StudyService/ListStudySessions",
        kind = "unary",
        requestType = "tokuly.school.v1.ListStudySessionsRequest",
        responseType = "tokuly.school.v1.ListStudySessionsResponse"
      ),
      RpcInfo(
        name = "GetStudySummary",
        path = "/tokuly.school.v1.StudyService/GetStudySummary",
        kind = "unary",
        requestType = "tokuly.school.v1.GetStudySummaryRequest",
        responseType = "tokuly.school.v1.GetStudySummaryResponse"
      ),
      RpcInfo(
        name = "GetStudyProgress",
        path = "/tokuly.school.v1.StudyService/GetStudyProgress",
        kind = "unary",
        requestType = "tokuly.school.v1.GetStudyProgressRequest",
        responseType = "tokuly.school.v1.GetStudyProgressResponse"
      ),
      RpcInfo(
        name = "GetStudyHeatmap",
        path = "/tokuly.school.v1.StudyService/GetStudyHeatmap",
        kind = "unary",
        requestType = "tokuly.school.v1.GetStudyHeatmapRequest",
        responseType = "tokuly.school.v1.GetStudyHeatmapResponse"
      ),
      RpcInfo(
        name = "ListStudyingFriends",
        path = "/tokuly.school.v1.StudyService/ListStudyingFriends",
        kind = "unary",
        requestType = "tokuly.school.v1.ListStudyingFriendsRequest",
        responseType = "tokuly.school.v1.ListStudyingFriendsResponse"
      ),
      RpcInfo(
        name = "GetStudyRanking",
        path = "/tokuly.school.v1.StudyService/GetStudyRanking",
        kind = "unary",
        requestType = "tokuly.school.v1.GetStudyRankingRequest",
        responseType = "tokuly.school.v1.GetStudyRankingResponse"
      ),
      RpcInfo(
        name = "CheerStudy",
        path = "/tokuly.school.v1.StudyService/CheerStudy",
        kind = "unary",
        requestType = "tokuly.school.v1.CheerStudyRequest",
        responseType = "tokuly.school.v1.CheerStudyResponse"
      ),
      RpcInfo(
        name = "ListStudyCheers",
        path = "/tokuly.school.v1.StudyService/ListStudyCheers",
        kind = "unary",
        requestType = "tokuly.school.v1.ListStudyCheersRequest",
        responseType = "tokuly.school.v1.ListStudyCheersResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.school.v1.TimetableService",
      methods = listOf(
      RpcInfo(
        name = "ListLayoutPresets",
        path = "/tokuly.school.v1.TimetableService/ListLayoutPresets",
        kind = "unary",
        requestType = "tokuly.school.v1.ListLayoutPresetsRequest",
        responseType = "tokuly.school.v1.ListLayoutPresetsResponse"
      ),
      RpcInfo(
        name = "ListSubjects",
        path = "/tokuly.school.v1.TimetableService/ListSubjects",
        kind = "unary",
        requestType = "tokuly.school.v1.ListSubjectsRequest",
        responseType = "tokuly.school.v1.ListSubjectsResponse"
      ),
      RpcInfo(
        name = "CreateSubject",
        path = "/tokuly.school.v1.TimetableService/CreateSubject",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateSubjectRequest",
        responseType = "tokuly.school.v1.CreateSubjectResponse"
      ),
      RpcInfo(
        name = "UpdateSubject",
        path = "/tokuly.school.v1.TimetableService/UpdateSubject",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateSubjectRequest",
        responseType = "tokuly.school.v1.UpdateSubjectResponse"
      ),
      RpcInfo(
        name = "DeleteSubject",
        path = "/tokuly.school.v1.TimetableService/DeleteSubject",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteSubjectRequest",
        responseType = "tokuly.school.v1.DeleteSubjectResponse"
      ),
      RpcInfo(
        name = "ListTerms",
        path = "/tokuly.school.v1.TimetableService/ListTerms",
        kind = "unary",
        requestType = "tokuly.school.v1.ListTermsRequest",
        responseType = "tokuly.school.v1.ListTermsResponse"
      ),
      RpcInfo(
        name = "GetTerm",
        path = "/tokuly.school.v1.TimetableService/GetTerm",
        kind = "unary",
        requestType = "tokuly.school.v1.GetTermRequest",
        responseType = "tokuly.school.v1.GetTermResponse"
      ),
      RpcInfo(
        name = "CreateTerm",
        path = "/tokuly.school.v1.TimetableService/CreateTerm",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateTermRequest",
        responseType = "tokuly.school.v1.CreateTermResponse"
      ),
      RpcInfo(
        name = "UpdateTerm",
        path = "/tokuly.school.v1.TimetableService/UpdateTerm",
        kind = "unary",
        requestType = "tokuly.school.v1.UpdateTermRequest",
        responseType = "tokuly.school.v1.UpdateTermResponse"
      ),
      RpcInfo(
        name = "DeleteTerm",
        path = "/tokuly.school.v1.TimetableService/DeleteTerm",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteTermRequest",
        responseType = "tokuly.school.v1.DeleteTermResponse"
      ),
      RpcInfo(
        name = "PutTimetableEntries",
        path = "/tokuly.school.v1.TimetableService/PutTimetableEntries",
        kind = "unary",
        requestType = "tokuly.school.v1.PutTimetableEntriesRequest",
        responseType = "tokuly.school.v1.PutTimetableEntriesResponse"
      ),
      RpcInfo(
        name = "DeleteTimetableEntries",
        path = "/tokuly.school.v1.TimetableService/DeleteTimetableEntries",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteTimetableEntriesRequest",
        responseType = "tokuly.school.v1.DeleteTimetableEntriesResponse"
      ),
      RpcInfo(
        name = "CreateTimetableChange",
        path = "/tokuly.school.v1.TimetableService/CreateTimetableChange",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateTimetableChangeRequest",
        responseType = "tokuly.school.v1.CreateTimetableChangeResponse"
      ),
      RpcInfo(
        name = "DeleteTimetableChange",
        path = "/tokuly.school.v1.TimetableService/DeleteTimetableChange",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteTimetableChangeRequest",
        responseType = "tokuly.school.v1.DeleteTimetableChangeResponse"
      ),
      RpcInfo(
        name = "CreateDayOverride",
        path = "/tokuly.school.v1.TimetableService/CreateDayOverride",
        kind = "unary",
        requestType = "tokuly.school.v1.CreateDayOverrideRequest",
        responseType = "tokuly.school.v1.CreateDayOverrideResponse"
      ),
      RpcInfo(
        name = "DeleteDayOverride",
        path = "/tokuly.school.v1.TimetableService/DeleteDayOverride",
        kind = "unary",
        requestType = "tokuly.school.v1.DeleteDayOverrideRequest",
        responseType = "tokuly.school.v1.DeleteDayOverrideResponse"
      ),
      RpcInfo(
        name = "GetDay",
        path = "/tokuly.school.v1.TimetableService/GetDay",
        kind = "unary",
        requestType = "tokuly.school.v1.GetDayRequest",
        responseType = "tokuly.school.v1.GetDayResponse"
      ),
      RpcInfo(
        name = "ListDays",
        path = "/tokuly.school.v1.TimetableService/ListDays",
        kind = "unary",
        requestType = "tokuly.school.v1.ListDaysRequest",
        responseType = "tokuly.school.v1.ListDaysResponse"
      ),
      RpcInfo(
        name = "GetNow",
        path = "/tokuly.school.v1.TimetableService/GetNow",
        kind = "unary",
        requestType = "tokuly.school.v1.GetNowRequest",
        responseType = "tokuly.school.v1.GetNowResponse"
      ),
      RpcInfo(
        name = "ListFriendTimetables",
        path = "/tokuly.school.v1.TimetableService/ListFriendTimetables",
        kind = "unary",
        requestType = "tokuly.school.v1.ListFriendTimetablesRequest",
        responseType = "tokuly.school.v1.ListFriendTimetablesResponse"
      ),
      RpcInfo(
        name = "GetFriendTimetable",
        path = "/tokuly.school.v1.TimetableService/GetFriendTimetable",
        kind = "unary",
        requestType = "tokuly.school.v1.GetFriendTimetableRequest",
        responseType = "tokuly.school.v1.GetFriendTimetableResponse"
      ),
      RpcInfo(
        name = "CopyFriendTimetable",
        path = "/tokuly.school.v1.TimetableService/CopyFriendTimetable",
        kind = "unary",
        requestType = "tokuly.school.v1.CopyFriendTimetableRequest",
        responseType = "tokuly.school.v1.CopyFriendTimetableResponse"
      ),
      RpcInfo(
        name = "FindCommonFreePeriods",
        path = "/tokuly.school.v1.TimetableService/FindCommonFreePeriods",
        kind = "unary",
        requestType = "tokuly.school.v1.FindCommonFreePeriodsRequest",
        responseType = "tokuly.school.v1.FindCommonFreePeriodsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.search.v1.SearchAdminService",
      methods = listOf(
      RpcInfo(
        name = "GetIndexStats",
        path = "/tokuly.search.v1.SearchAdminService/GetIndexStats",
        kind = "unary",
        requestType = "tokuly.search.v1.GetIndexStatsRequest",
        responseType = "tokuly.search.v1.GetIndexStatsResponse"
      ),
      RpcInfo(
        name = "Reindex",
        path = "/tokuly.search.v1.SearchAdminService/Reindex",
        kind = "unary",
        requestType = "tokuly.search.v1.ReindexRequest",
        responseType = "tokuly.search.v1.ReindexResponse"
      ),
      RpcInfo(
        name = "DeleteDocument",
        path = "/tokuly.search.v1.SearchAdminService/DeleteDocument",
        kind = "unary",
        requestType = "tokuly.search.v1.DeleteDocumentRequest",
        responseType = "tokuly.search.v1.DeleteDocumentResponse"
      ),
      RpcInfo(
        name = "ListBlockedTerms",
        path = "/tokuly.search.v1.SearchAdminService/ListBlockedTerms",
        kind = "unary",
        requestType = "tokuly.search.v1.ListBlockedTermsRequest",
        responseType = "tokuly.search.v1.ListBlockedTermsResponse"
      ),
      RpcInfo(
        name = "AddBlockedTerm",
        path = "/tokuly.search.v1.SearchAdminService/AddBlockedTerm",
        kind = "unary",
        requestType = "tokuly.search.v1.AddBlockedTermRequest",
        responseType = "tokuly.search.v1.AddBlockedTermResponse"
      ),
      RpcInfo(
        name = "RemoveBlockedTerm",
        path = "/tokuly.search.v1.SearchAdminService/RemoveBlockedTerm",
        kind = "unary",
        requestType = "tokuly.search.v1.RemoveBlockedTermRequest",
        responseType = "tokuly.search.v1.RemoveBlockedTermResponse"
      ),
      RpcInfo(
        name = "ListSynonymGroups",
        path = "/tokuly.search.v1.SearchAdminService/ListSynonymGroups",
        kind = "unary",
        requestType = "tokuly.search.v1.ListSynonymGroupsRequest",
        responseType = "tokuly.search.v1.ListSynonymGroupsResponse"
      ),
      RpcInfo(
        name = "SaveSynonymGroup",
        path = "/tokuly.search.v1.SearchAdminService/SaveSynonymGroup",
        kind = "unary",
        requestType = "tokuly.search.v1.SaveSynonymGroupRequest",
        responseType = "tokuly.search.v1.SaveSynonymGroupResponse"
      ),
      RpcInfo(
        name = "DeleteSynonymGroup",
        path = "/tokuly.search.v1.SearchAdminService/DeleteSynonymGroup",
        kind = "unary",
        requestType = "tokuly.search.v1.DeleteSynonymGroupRequest",
        responseType = "tokuly.search.v1.DeleteSynonymGroupResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.search.v1.SearchService",
      methods = listOf(
      RpcInfo(
        name = "Search",
        path = "/tokuly.search.v1.SearchService/Search",
        kind = "unary",
        requestType = "tokuly.search.v1.SearchRequest",
        responseType = "tokuly.search.v1.SearchResponse"
      ),
      RpcInfo(
        name = "Suggest",
        path = "/tokuly.search.v1.SearchService/Suggest",
        kind = "unary",
        requestType = "tokuly.search.v1.SuggestRequest",
        responseType = "tokuly.search.v1.SuggestResponse"
      ),
      RpcInfo(
        name = "GetTrending",
        path = "/tokuly.search.v1.SearchService/GetTrending",
        kind = "unary",
        requestType = "tokuly.search.v1.GetTrendingRequest",
        responseType = "tokuly.search.v1.GetTrendingResponse"
      ),
      RpcInfo(
        name = "ListRecentSearches",
        path = "/tokuly.search.v1.SearchService/ListRecentSearches",
        kind = "unary",
        requestType = "tokuly.search.v1.ListRecentSearchesRequest",
        responseType = "tokuly.search.v1.ListRecentSearchesResponse"
      ),
      RpcInfo(
        name = "DeleteRecentSearch",
        path = "/tokuly.search.v1.SearchService/DeleteRecentSearch",
        kind = "unary",
        requestType = "tokuly.search.v1.DeleteRecentSearchRequest",
        responseType = "tokuly.search.v1.DeleteRecentSearchResponse"
      ),
      RpcInfo(
        name = "ClearRecentSearches",
        path = "/tokuly.search.v1.SearchService/ClearRecentSearches",
        kind = "unary",
        requestType = "tokuly.search.v1.ClearRecentSearchesRequest",
        responseType = "tokuly.search.v1.ClearRecentSearchesResponse"
      ),
      RpcInfo(
        name = "SetHistoryPaused",
        path = "/tokuly.search.v1.SearchService/SetHistoryPaused",
        kind = "unary",
        requestType = "tokuly.search.v1.SetHistoryPausedRequest",
        responseType = "tokuly.search.v1.SetHistoryPausedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.shorts.v1.ShortAnalyticsService",
      methods = listOf(
      RpcInfo(
        name = "GetShortAnalytics",
        path = "/tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetShortAnalyticsRequest",
        responseType = "tokuly.shorts.v1.GetShortAnalyticsResponse"
      ),
      RpcInfo(
        name = "GetChannelShortsAnalytics",
        path = "/tokuly.shorts.v1.ShortAnalyticsService/GetChannelShortsAnalytics",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetChannelShortsAnalyticsRequest",
        responseType = "tokuly.shorts.v1.GetChannelShortsAnalyticsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.shorts.v1.ShortDiscoveryService",
      methods = listOf(
      RpcInfo(
        name = "ListChannelShorts",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/ListChannelShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListChannelShortsRequest",
        responseType = "tokuly.shorts.v1.ListChannelShortsResponse"
      ),
      RpcInfo(
        name = "ListUserShorts",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/ListUserShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListUserShortsRequest",
        responseType = "tokuly.shorts.v1.ListUserShortsResponse"
      ),
      RpcInfo(
        name = "GetHashtag",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/GetHashtag",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetHashtagRequest",
        responseType = "tokuly.shorts.v1.GetHashtagResponse"
      ),
      RpcInfo(
        name = "ListHashtagShorts",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/ListHashtagShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListHashtagShortsRequest",
        responseType = "tokuly.shorts.v1.ListHashtagShortsResponse"
      ),
      RpcInfo(
        name = "ListTrendingHashtags",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/ListTrendingHashtags",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListTrendingHashtagsRequest",
        responseType = "tokuly.shorts.v1.ListTrendingHashtagsResponse"
      ),
      RpcInfo(
        name = "SuggestHashtags",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/SuggestHashtags",
        kind = "unary",
        requestType = "tokuly.shorts.v1.SuggestHashtagsRequest",
        responseType = "tokuly.shorts.v1.SuggestHashtagsResponse"
      ),
      RpcInfo(
        name = "GetSound",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/GetSound",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetSoundRequest",
        responseType = "tokuly.shorts.v1.GetSoundResponse"
      ),
      RpcInfo(
        name = "ListSoundShorts",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/ListSoundShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListSoundShortsRequest",
        responseType = "tokuly.shorts.v1.ListSoundShortsResponse"
      ),
      RpcInfo(
        name = "SuggestSounds",
        path = "/tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds",
        kind = "unary",
        requestType = "tokuly.shorts.v1.SuggestSoundsRequest",
        responseType = "tokuly.shorts.v1.SuggestSoundsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.shorts.v1.ShortFeedService",
      methods = listOf(
      RpcInfo(
        name = "GetForYouFeed",
        path = "/tokuly.shorts.v1.ShortFeedService/GetForYouFeed",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetForYouFeedRequest",
        responseType = "tokuly.shorts.v1.GetForYouFeedResponse"
      ),
      RpcInfo(
        name = "GetFollowingFeed",
        path = "/tokuly.shorts.v1.ShortFeedService/GetFollowingFeed",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetFollowingFeedRequest",
        responseType = "tokuly.shorts.v1.GetFollowingFeedResponse"
      ),
      RpcInfo(
        name = "GetFriendsFeed",
        path = "/tokuly.shorts.v1.ShortFeedService/GetFriendsFeed",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetFriendsFeedRequest",
        responseType = "tokuly.shorts.v1.GetFriendsFeedResponse"
      ),
      RpcInfo(
        name = "ReportPlayback",
        path = "/tokuly.shorts.v1.ShortFeedService/ReportPlayback",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ReportPlaybackRequest",
        responseType = "tokuly.shorts.v1.ReportPlaybackResponse"
      ),
      RpcInfo(
        name = "MarkNotInterested",
        path = "/tokuly.shorts.v1.ShortFeedService/MarkNotInterested",
        kind = "unary",
        requestType = "tokuly.shorts.v1.MarkNotInterestedRequest",
        responseType = "tokuly.shorts.v1.MarkNotInterestedResponse"
      ),
      RpcInfo(
        name = "UndoNotInterested",
        path = "/tokuly.shorts.v1.ShortFeedService/UndoNotInterested",
        kind = "unary",
        requestType = "tokuly.shorts.v1.UndoNotInterestedRequest",
        responseType = "tokuly.shorts.v1.UndoNotInterestedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.shorts.v1.ShortService",
      methods = listOf(
      RpcInfo(
        name = "CreateShort",
        path = "/tokuly.shorts.v1.ShortService/CreateShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.CreateShortRequest",
        responseType = "tokuly.shorts.v1.CreateShortResponse"
      ),
      RpcInfo(
        name = "UpdateShort",
        path = "/tokuly.shorts.v1.ShortService/UpdateShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.UpdateShortRequest",
        responseType = "tokuly.shorts.v1.UpdateShortResponse"
      ),
      RpcInfo(
        name = "DeleteShort",
        path = "/tokuly.shorts.v1.ShortService/DeleteShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.DeleteShortRequest",
        responseType = "tokuly.shorts.v1.DeleteShortResponse"
      ),
      RpcInfo(
        name = "GetShort",
        path = "/tokuly.shorts.v1.ShortService/GetShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.GetShortRequest",
        responseType = "tokuly.shorts.v1.GetShortResponse"
      ),
      RpcInfo(
        name = "BatchGetShorts",
        path = "/tokuly.shorts.v1.ShortService/BatchGetShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.BatchGetShortsRequest",
        responseType = "tokuly.shorts.v1.BatchGetShortsResponse"
      ),
      RpcInfo(
        name = "ListMyShorts",
        path = "/tokuly.shorts.v1.ShortService/ListMyShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListMyShortsRequest",
        responseType = "tokuly.shorts.v1.ListMyShortsResponse"
      ),
      RpcInfo(
        name = "PinShort",
        path = "/tokuly.shorts.v1.ShortService/PinShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.PinShortRequest",
        responseType = "tokuly.shorts.v1.PinShortResponse"
      ),
      RpcInfo(
        name = "UnpinShort",
        path = "/tokuly.shorts.v1.ShortService/UnpinShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.UnpinShortRequest",
        responseType = "tokuly.shorts.v1.UnpinShortResponse"
      ),
      RpcInfo(
        name = "SaveShort",
        path = "/tokuly.shorts.v1.ShortService/SaveShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.SaveShortRequest",
        responseType = "tokuly.shorts.v1.SaveShortResponse"
      ),
      RpcInfo(
        name = "UnsaveShort",
        path = "/tokuly.shorts.v1.ShortService/UnsaveShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.UnsaveShortRequest",
        responseType = "tokuly.shorts.v1.UnsaveShortResponse"
      ),
      RpcInfo(
        name = "ListSavedShorts",
        path = "/tokuly.shorts.v1.ShortService/ListSavedShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListSavedShortsRequest",
        responseType = "tokuly.shorts.v1.ListSavedShortsResponse"
      ),
      RpcInfo(
        name = "ListLikedShorts",
        path = "/tokuly.shorts.v1.ShortService/ListLikedShorts",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListLikedShortsRequest",
        responseType = "tokuly.shorts.v1.ListLikedShortsResponse"
      ),
      RpcInfo(
        name = "ShareShort",
        path = "/tokuly.shorts.v1.ShortService/ShareShort",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ShareShortRequest",
        responseType = "tokuly.shorts.v1.ShareShortResponse"
      ),
      RpcInfo(
        name = "ListRemixes",
        path = "/tokuly.shorts.v1.ShortService/ListRemixes",
        kind = "unary",
        requestType = "tokuly.shorts.v1.ListRemixesRequest",
        responseType = "tokuly.shorts.v1.ListRemixesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.social.v1.CircleService",
      methods = listOf(
      RpcInfo(
        name = "ListCircles",
        path = "/tokuly.social.v1.CircleService/ListCircles",
        kind = "unary",
        requestType = "tokuly.social.v1.ListCirclesRequest",
        responseType = "tokuly.social.v1.ListCirclesResponse"
      ),
      RpcInfo(
        name = "GetCircle",
        path = "/tokuly.social.v1.CircleService/GetCircle",
        kind = "unary",
        requestType = "tokuly.social.v1.GetCircleRequest",
        responseType = "tokuly.social.v1.GetCircleResponse"
      ),
      RpcInfo(
        name = "CreateCircle",
        path = "/tokuly.social.v1.CircleService/CreateCircle",
        kind = "unary",
        requestType = "tokuly.social.v1.CreateCircleRequest",
        responseType = "tokuly.social.v1.CreateCircleResponse"
      ),
      RpcInfo(
        name = "UpdateCircle",
        path = "/tokuly.social.v1.CircleService/UpdateCircle",
        kind = "unary",
        requestType = "tokuly.social.v1.UpdateCircleRequest",
        responseType = "tokuly.social.v1.UpdateCircleResponse"
      ),
      RpcInfo(
        name = "DeleteCircle",
        path = "/tokuly.social.v1.CircleService/DeleteCircle",
        kind = "unary",
        requestType = "tokuly.social.v1.DeleteCircleRequest",
        responseType = "tokuly.social.v1.DeleteCircleResponse"
      ),
      RpcInfo(
        name = "ReorderCircles",
        path = "/tokuly.social.v1.CircleService/ReorderCircles",
        kind = "unary",
        requestType = "tokuly.social.v1.ReorderCirclesRequest",
        responseType = "tokuly.social.v1.ReorderCirclesResponse"
      ),
      RpcInfo(
        name = "AddCircleMembers",
        path = "/tokuly.social.v1.CircleService/AddCircleMembers",
        kind = "unary",
        requestType = "tokuly.social.v1.AddCircleMembersRequest",
        responseType = "tokuly.social.v1.AddCircleMembersResponse"
      ),
      RpcInfo(
        name = "RemoveCircleMembers",
        path = "/tokuly.social.v1.CircleService/RemoveCircleMembers",
        kind = "unary",
        requestType = "tokuly.social.v1.RemoveCircleMembersRequest",
        responseType = "tokuly.social.v1.RemoveCircleMembersResponse"
      ),
      RpcInfo(
        name = "ListCircleMembers",
        path = "/tokuly.social.v1.CircleService/ListCircleMembers",
        kind = "unary",
        requestType = "tokuly.social.v1.ListCircleMembersRequest",
        responseType = "tokuly.social.v1.ListCircleMembersResponse"
      ),
      RpcInfo(
        name = "ListCircleCandidates",
        path = "/tokuly.social.v1.CircleService/ListCircleCandidates",
        kind = "unary",
        requestType = "tokuly.social.v1.ListCircleCandidatesRequest",
        responseType = "tokuly.social.v1.ListCircleCandidatesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.social.v1.FollowService",
      methods = listOf(
      RpcInfo(
        name = "Follow",
        path = "/tokuly.social.v1.FollowService/Follow",
        kind = "unary",
        requestType = "tokuly.social.v1.FollowRequest",
        responseType = "tokuly.social.v1.FollowResponse"
      ),
      RpcInfo(
        name = "Unfollow",
        path = "/tokuly.social.v1.FollowService/Unfollow",
        kind = "unary",
        requestType = "tokuly.social.v1.UnfollowRequest",
        responseType = "tokuly.social.v1.UnfollowResponse"
      ),
      RpcInfo(
        name = "RemoveFollower",
        path = "/tokuly.social.v1.FollowService/RemoveFollower",
        kind = "unary",
        requestType = "tokuly.social.v1.RemoveFollowerRequest",
        responseType = "tokuly.social.v1.RemoveFollowerResponse"
      ),
      RpcInfo(
        name = "ListFollowRequests",
        path = "/tokuly.social.v1.FollowService/ListFollowRequests",
        kind = "unary",
        requestType = "tokuly.social.v1.ListFollowRequestsRequest",
        responseType = "tokuly.social.v1.ListFollowRequestsResponse"
      ),
      RpcInfo(
        name = "RespondFollowRequest",
        path = "/tokuly.social.v1.FollowService/RespondFollowRequest",
        kind = "unary",
        requestType = "tokuly.social.v1.RespondFollowRequestRequest",
        responseType = "tokuly.social.v1.RespondFollowRequestResponse"
      ),
      RpcInfo(
        name = "CancelFollowRequest",
        path = "/tokuly.social.v1.FollowService/CancelFollowRequest",
        kind = "unary",
        requestType = "tokuly.social.v1.CancelFollowRequestRequest",
        responseType = "tokuly.social.v1.CancelFollowRequestResponse"
      ),
      RpcInfo(
        name = "ListFollows",
        path = "/tokuly.social.v1.FollowService/ListFollows",
        kind = "unary",
        requestType = "tokuly.social.v1.ListFollowsRequest",
        responseType = "tokuly.social.v1.ListFollowsResponse"
      ),
      RpcInfo(
        name = "GetFollowSummary",
        path = "/tokuly.social.v1.FollowService/GetFollowSummary",
        kind = "unary",
        requestType = "tokuly.social.v1.GetFollowSummaryRequest",
        responseType = "tokuly.social.v1.GetFollowSummaryResponse"
      ),
      RpcInfo(
        name = "UpdateFollowPrefs",
        path = "/tokuly.social.v1.FollowService/UpdateFollowPrefs",
        kind = "unary",
        requestType = "tokuly.social.v1.UpdateFollowPrefsRequest",
        responseType = "tokuly.social.v1.UpdateFollowPrefsResponse"
      ),
      RpcInfo(
        name = "GetFollowSettings",
        path = "/tokuly.social.v1.FollowService/GetFollowSettings",
        kind = "unary",
        requestType = "tokuly.social.v1.GetFollowSettingsRequest",
        responseType = "tokuly.social.v1.GetFollowSettingsResponse"
      ),
      RpcInfo(
        name = "UpdateFollowSettings",
        path = "/tokuly.social.v1.FollowService/UpdateFollowSettings",
        kind = "unary",
        requestType = "tokuly.social.v1.UpdateFollowSettingsRequest",
        responseType = "tokuly.social.v1.UpdateFollowSettingsResponse"
      ),
      RpcInfo(
        name = "ListFollowSuggestions",
        path = "/tokuly.social.v1.FollowService/ListFollowSuggestions",
        kind = "unary",
        requestType = "tokuly.social.v1.ListFollowSuggestionsRequest",
        responseType = "tokuly.social.v1.ListFollowSuggestionsResponse"
      ),
      RpcInfo(
        name = "DismissFollowSuggestion",
        path = "/tokuly.social.v1.FollowService/DismissFollowSuggestion",
        kind = "unary",
        requestType = "tokuly.social.v1.DismissFollowSuggestionRequest",
        responseType = "tokuly.social.v1.DismissFollowSuggestionResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.social.v1.FriendService",
      methods = listOf(
      RpcInfo(
        name = "SendFriendRequest",
        path = "/tokuly.social.v1.FriendService/SendFriendRequest",
        kind = "unary",
        requestType = "tokuly.social.v1.SendFriendRequestRequest",
        responseType = "tokuly.social.v1.SendFriendRequestResponse"
      ),
      RpcInfo(
        name = "CancelFriendRequest",
        path = "/tokuly.social.v1.FriendService/CancelFriendRequest",
        kind = "unary",
        requestType = "tokuly.social.v1.CancelFriendRequestRequest",
        responseType = "tokuly.social.v1.CancelFriendRequestResponse"
      ),
      RpcInfo(
        name = "RespondFriendRequest",
        path = "/tokuly.social.v1.FriendService/RespondFriendRequest",
        kind = "unary",
        requestType = "tokuly.social.v1.RespondFriendRequestRequest",
        responseType = "tokuly.social.v1.RespondFriendRequestResponse"
      ),
      RpcInfo(
        name = "ListFriendRequests",
        path = "/tokuly.social.v1.FriendService/ListFriendRequests",
        kind = "unary",
        requestType = "tokuly.social.v1.ListFriendRequestsRequest",
        responseType = "tokuly.social.v1.ListFriendRequestsResponse"
      ),
      RpcInfo(
        name = "ListFriends",
        path = "/tokuly.social.v1.FriendService/ListFriends",
        kind = "unary",
        requestType = "tokuly.social.v1.ListFriendsRequest",
        responseType = "tokuly.social.v1.ListFriendsResponse"
      ),
      RpcInfo(
        name = "RemoveFriend",
        path = "/tokuly.social.v1.FriendService/RemoveFriend",
        kind = "unary",
        requestType = "tokuly.social.v1.RemoveFriendRequest",
        responseType = "tokuly.social.v1.RemoveFriendResponse"
      ),
      RpcInfo(
        name = "GetFriendship",
        path = "/tokuly.social.v1.FriendService/GetFriendship",
        kind = "unary",
        requestType = "tokuly.social.v1.GetFriendshipRequest",
        responseType = "tokuly.social.v1.GetFriendshipResponse"
      ),
      RpcInfo(
        name = "UpdateFriendPrefs",
        path = "/tokuly.social.v1.FriendService/UpdateFriendPrefs",
        kind = "unary",
        requestType = "tokuly.social.v1.UpdateFriendPrefsRequest",
        responseType = "tokuly.social.v1.UpdateFriendPrefsResponse"
      ),
      RpcInfo(
        name = "ListBestFriends",
        path = "/tokuly.social.v1.FriendService/ListBestFriends",
        kind = "unary",
        requestType = "tokuly.social.v1.ListBestFriendsRequest",
        responseType = "tokuly.social.v1.ListBestFriendsResponse"
      ),
      RpcInfo(
        name = "ListSuggestions",
        path = "/tokuly.social.v1.FriendService/ListSuggestions",
        kind = "unary",
        requestType = "tokuly.social.v1.ListSuggestionsRequest",
        responseType = "tokuly.social.v1.ListSuggestionsResponse"
      ),
      RpcInfo(
        name = "DismissSuggestion",
        path = "/tokuly.social.v1.FriendService/DismissSuggestion",
        kind = "unary",
        requestType = "tokuly.social.v1.DismissSuggestionRequest",
        responseType = "tokuly.social.v1.DismissSuggestionResponse"
      ),
      RpcInfo(
        name = "MatchContacts",
        path = "/tokuly.social.v1.FriendService/MatchContacts",
        kind = "unary",
        requestType = "tokuly.social.v1.MatchContactsRequest",
        responseType = "tokuly.social.v1.MatchContactsResponse"
      ),
      RpcInfo(
        name = "BlockUser",
        path = "/tokuly.social.v1.FriendService/BlockUser",
        kind = "unary",
        requestType = "tokuly.social.v1.BlockUserRequest",
        responseType = "tokuly.social.v1.BlockUserResponse"
      ),
      RpcInfo(
        name = "UnblockUser",
        path = "/tokuly.social.v1.FriendService/UnblockUser",
        kind = "unary",
        requestType = "tokuly.social.v1.UnblockUserRequest",
        responseType = "tokuly.social.v1.UnblockUserResponse"
      ),
      RpcInfo(
        name = "ListBlockedUsers",
        path = "/tokuly.social.v1.FriendService/ListBlockedUsers",
        kind = "unary",
        requestType = "tokuly.social.v1.ListBlockedUsersRequest",
        responseType = "tokuly.social.v1.ListBlockedUsersResponse"
      ),
      RpcInfo(
        name = "GetMyInvite",
        path = "/tokuly.social.v1.FriendService/GetMyInvite",
        kind = "unary",
        requestType = "tokuly.social.v1.GetMyInviteRequest",
        responseType = "tokuly.social.v1.GetMyInviteResponse"
      ),
      RpcInfo(
        name = "ResetMyInvite",
        path = "/tokuly.social.v1.FriendService/ResetMyInvite",
        kind = "unary",
        requestType = "tokuly.social.v1.ResetMyInviteRequest",
        responseType = "tokuly.social.v1.ResetMyInviteResponse"
      ),
      RpcInfo(
        name = "ResolveInvite",
        path = "/tokuly.social.v1.FriendService/ResolveInvite",
        kind = "unary",
        requestType = "tokuly.social.v1.ResolveInviteRequest",
        responseType = "tokuly.social.v1.ResolveInviteResponse"
      ),
      RpcInfo(
        name = "ListIntros",
        path = "/tokuly.social.v1.FriendService/ListIntros",
        kind = "unary",
        requestType = "tokuly.social.v1.ListIntrosRequest",
        responseType = "tokuly.social.v1.ListIntrosResponse"
      ),
      RpcInfo(
        name = "DiscoverNearby",
        path = "/tokuly.social.v1.FriendService/DiscoverNearby",
        kind = "server_streaming",
        requestType = "tokuly.social.v1.DiscoverNearbyRequest",
        responseType = "tokuly.social.v1.DiscoverNearbyResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.social.v1.InteractionService",
      methods = listOf(
      RpcInfo(
        name = "Bump",
        path = "/tokuly.social.v1.InteractionService/Bump",
        kind = "unary",
        requestType = "tokuly.social.v1.BumpRequest",
        responseType = "tokuly.social.v1.BumpResponse"
      ),
      RpcInfo(
        name = "ListBumps",
        path = "/tokuly.social.v1.InteractionService/ListBumps",
        kind = "unary",
        requestType = "tokuly.social.v1.ListBumpsRequest",
        responseType = "tokuly.social.v1.ListBumpsResponse"
      ),
      RpcInfo(
        name = "Buzz",
        path = "/tokuly.social.v1.InteractionService/Buzz",
        kind = "unary",
        requestType = "tokuly.social.v1.BuzzRequest",
        responseType = "tokuly.social.v1.BuzzResponse"
      ),
      RpcInfo(
        name = "Knock",
        path = "/tokuly.social.v1.InteractionService/Knock",
        kind = "unary",
        requestType = "tokuly.social.v1.KnockRequest",
        responseType = "tokuly.social.v1.KnockResponse"
      ),
      RpcInfo(
        name = "SendMapReaction",
        path = "/tokuly.social.v1.InteractionService/SendMapReaction",
        kind = "unary",
        requestType = "tokuly.social.v1.SendMapReactionRequest",
        responseType = "tokuly.social.v1.SendMapReactionResponse"
      ),
      RpcInfo(
        name = "ListPendingMapReactions",
        path = "/tokuly.social.v1.InteractionService/ListPendingMapReactions",
        kind = "unary",
        requestType = "tokuly.social.v1.ListPendingMapReactionsRequest",
        responseType = "tokuly.social.v1.ListPendingMapReactionsResponse"
      ),
      RpcInfo(
        name = "AckMapReactions",
        path = "/tokuly.social.v1.InteractionService/AckMapReactions",
        kind = "unary",
        requestType = "tokuly.social.v1.AckMapReactionsRequest",
        responseType = "tokuly.social.v1.AckMapReactionsResponse"
      ),
      RpcInfo(
        name = "RecordMapView",
        path = "/tokuly.social.v1.InteractionService/RecordMapView",
        kind = "unary",
        requestType = "tokuly.social.v1.RecordMapViewRequest",
        responseType = "tokuly.social.v1.RecordMapViewResponse"
      ),
      RpcInfo(
        name = "GetMapViews",
        path = "/tokuly.social.v1.InteractionService/GetMapViews",
        kind = "unary",
        requestType = "tokuly.social.v1.GetMapViewsRequest",
        responseType = "tokuly.social.v1.GetMapViewsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.spaces.v1.HangoutService",
      methods = listOf(
      RpcInfo(
        name = "CreateHangout",
        path = "/tokuly.spaces.v1.HangoutService/CreateHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.CreateHangoutRequest",
        responseType = "tokuly.spaces.v1.CreateHangoutResponse"
      ),
      RpcInfo(
        name = "UpdateHangout",
        path = "/tokuly.spaces.v1.HangoutService/UpdateHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.UpdateHangoutRequest",
        responseType = "tokuly.spaces.v1.UpdateHangoutResponse"
      ),
      RpcInfo(
        name = "DeleteHangout",
        path = "/tokuly.spaces.v1.HangoutService/DeleteHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.DeleteHangoutRequest",
        responseType = "tokuly.spaces.v1.DeleteHangoutResponse"
      ),
      RpcInfo(
        name = "GetHangout",
        path = "/tokuly.spaces.v1.HangoutService/GetHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.GetHangoutRequest",
        responseType = "tokuly.spaces.v1.GetHangoutResponse"
      ),
      RpcInfo(
        name = "ListHangouts",
        path = "/tokuly.spaces.v1.HangoutService/ListHangouts",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListHangoutsRequest",
        responseType = "tokuly.spaces.v1.ListHangoutsResponse"
      ),
      RpcInfo(
        name = "InviteToHangout",
        path = "/tokuly.spaces.v1.HangoutService/InviteToHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.InviteToHangoutRequest",
        responseType = "tokuly.spaces.v1.InviteToHangoutResponse"
      ),
      RpcInfo(
        name = "RespondToHangoutInvite",
        path = "/tokuly.spaces.v1.HangoutService/RespondToHangoutInvite",
        kind = "unary",
        requestType = "tokuly.spaces.v1.RespondToHangoutInviteRequest",
        responseType = "tokuly.spaces.v1.RespondToHangoutInviteResponse"
      ),
      RpcInfo(
        name = "RemoveHangoutMember",
        path = "/tokuly.spaces.v1.HangoutService/RemoveHangoutMember",
        kind = "unary",
        requestType = "tokuly.spaces.v1.RemoveHangoutMemberRequest",
        responseType = "tokuly.spaces.v1.RemoveHangoutMemberResponse"
      ),
      RpcInfo(
        name = "QuitHangout",
        path = "/tokuly.spaces.v1.HangoutService/QuitHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.QuitHangoutRequest",
        responseType = "tokuly.spaces.v1.QuitHangoutResponse"
      ),
      RpcInfo(
        name = "TransferHangout",
        path = "/tokuly.spaces.v1.HangoutService/TransferHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.TransferHangoutRequest",
        responseType = "tokuly.spaces.v1.TransferHangoutResponse"
      ),
      RpcInfo(
        name = "SetHangoutMuted",
        path = "/tokuly.spaces.v1.HangoutService/SetHangoutMuted",
        kind = "unary",
        requestType = "tokuly.spaces.v1.SetHangoutMutedRequest",
        responseType = "tokuly.spaces.v1.SetHangoutMutedResponse"
      ),
      RpcInfo(
        name = "JoinHangout",
        path = "/tokuly.spaces.v1.HangoutService/JoinHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.JoinHangoutRequest",
        responseType = "tokuly.spaces.v1.JoinHangoutResponse"
      ),
      RpcInfo(
        name = "LeaveHangout",
        path = "/tokuly.spaces.v1.HangoutService/LeaveHangout",
        kind = "unary",
        requestType = "tokuly.spaces.v1.LeaveHangoutRequest",
        responseType = "tokuly.spaces.v1.LeaveHangoutResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.spaces.v1.SpaceService",
      methods = listOf(
      RpcInfo(
        name = "GetSpacesConfig",
        path = "/tokuly.spaces.v1.SpaceService/GetSpacesConfig",
        kind = "unary",
        requestType = "tokuly.spaces.v1.GetSpacesConfigRequest",
        responseType = "tokuly.spaces.v1.GetSpacesConfigResponse"
      ),
      RpcInfo(
        name = "CreateSpace",
        path = "/tokuly.spaces.v1.SpaceService/CreateSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.CreateSpaceRequest",
        responseType = "tokuly.spaces.v1.CreateSpaceResponse"
      ),
      RpcInfo(
        name = "UpdateSpace",
        path = "/tokuly.spaces.v1.SpaceService/UpdateSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.UpdateSpaceRequest",
        responseType = "tokuly.spaces.v1.UpdateSpaceResponse"
      ),
      RpcInfo(
        name = "StartSpace",
        path = "/tokuly.spaces.v1.SpaceService/StartSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.StartSpaceRequest",
        responseType = "tokuly.spaces.v1.StartSpaceResponse"
      ),
      RpcInfo(
        name = "CancelSpace",
        path = "/tokuly.spaces.v1.SpaceService/CancelSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.CancelSpaceRequest",
        responseType = "tokuly.spaces.v1.CancelSpaceResponse"
      ),
      RpcInfo(
        name = "EndSpace",
        path = "/tokuly.spaces.v1.SpaceService/EndSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.EndSpaceRequest",
        responseType = "tokuly.spaces.v1.EndSpaceResponse"
      ),
      RpcInfo(
        name = "DeleteSpace",
        path = "/tokuly.spaces.v1.SpaceService/DeleteSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.DeleteSpaceRequest",
        responseType = "tokuly.spaces.v1.DeleteSpaceResponse"
      ),
      RpcInfo(
        name = "GetSpace",
        path = "/tokuly.spaces.v1.SpaceService/GetSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.GetSpaceRequest",
        responseType = "tokuly.spaces.v1.GetSpaceResponse"
      ),
      RpcInfo(
        name = "JoinSpace",
        path = "/tokuly.spaces.v1.SpaceService/JoinSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.JoinSpaceRequest",
        responseType = "tokuly.spaces.v1.JoinSpaceResponse"
      ),
      RpcInfo(
        name = "LeaveSpace",
        path = "/tokuly.spaces.v1.SpaceService/LeaveSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.LeaveSpaceRequest",
        responseType = "tokuly.spaces.v1.LeaveSpaceResponse"
      ),
      RpcInfo(
        name = "ListParticipants",
        path = "/tokuly.spaces.v1.SpaceService/ListParticipants",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListParticipantsRequest",
        responseType = "tokuly.spaces.v1.ListParticipantsResponse"
      ),
      RpcInfo(
        name = "SetHandRaised",
        path = "/tokuly.spaces.v1.SpaceService/SetHandRaised",
        kind = "unary",
        requestType = "tokuly.spaces.v1.SetHandRaisedRequest",
        responseType = "tokuly.spaces.v1.SetHandRaisedResponse"
      ),
      RpcInfo(
        name = "InviteToStage",
        path = "/tokuly.spaces.v1.SpaceService/InviteToStage",
        kind = "unary",
        requestType = "tokuly.spaces.v1.InviteToStageRequest",
        responseType = "tokuly.spaces.v1.InviteToStageResponse"
      ),
      RpcInfo(
        name = "RespondToStageInvite",
        path = "/tokuly.spaces.v1.SpaceService/RespondToStageInvite",
        kind = "unary",
        requestType = "tokuly.spaces.v1.RespondToStageInviteRequest",
        responseType = "tokuly.spaces.v1.RespondToStageInviteResponse"
      ),
      RpcInfo(
        name = "MoveToAudience",
        path = "/tokuly.spaces.v1.SpaceService/MoveToAudience",
        kind = "unary",
        requestType = "tokuly.spaces.v1.MoveToAudienceRequest",
        responseType = "tokuly.spaces.v1.MoveToAudienceResponse"
      ),
      RpcInfo(
        name = "SetCohost",
        path = "/tokuly.spaces.v1.SpaceService/SetCohost",
        kind = "unary",
        requestType = "tokuly.spaces.v1.SetCohostRequest",
        responseType = "tokuly.spaces.v1.SetCohostResponse"
      ),
      RpcInfo(
        name = "TransferHost",
        path = "/tokuly.spaces.v1.SpaceService/TransferHost",
        kind = "unary",
        requestType = "tokuly.spaces.v1.TransferHostRequest",
        responseType = "tokuly.spaces.v1.TransferHostResponse"
      ),
      RpcInfo(
        name = "MuteSpeaker",
        path = "/tokuly.spaces.v1.SpaceService/MuteSpeaker",
        kind = "unary",
        requestType = "tokuly.spaces.v1.MuteSpeakerRequest",
        responseType = "tokuly.spaces.v1.MuteSpeakerResponse"
      ),
      RpcInfo(
        name = "RemoveParticipant",
        path = "/tokuly.spaces.v1.SpaceService/RemoveParticipant",
        kind = "unary",
        requestType = "tokuly.spaces.v1.RemoveParticipantRequest",
        responseType = "tokuly.spaces.v1.RemoveParticipantResponse"
      ),
      RpcInfo(
        name = "UnbanUser",
        path = "/tokuly.spaces.v1.SpaceService/UnbanUser",
        kind = "unary",
        requestType = "tokuly.spaces.v1.UnbanUserRequest",
        responseType = "tokuly.spaces.v1.UnbanUserResponse"
      ),
      RpcInfo(
        name = "ListBans",
        path = "/tokuly.spaces.v1.SpaceService/ListBans",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListBansRequest",
        responseType = "tokuly.spaces.v1.ListBansResponse"
      ),
      RpcInfo(
        name = "SendReaction",
        path = "/tokuly.spaces.v1.SpaceService/SendReaction",
        kind = "unary",
        requestType = "tokuly.spaces.v1.SendReactionRequest",
        responseType = "tokuly.spaces.v1.SendReactionResponse"
      ),
      RpcInfo(
        name = "SetPin",
        path = "/tokuly.spaces.v1.SpaceService/SetPin",
        kind = "unary",
        requestType = "tokuly.spaces.v1.SetPinRequest",
        responseType = "tokuly.spaces.v1.SetPinResponse"
      ),
      RpcInfo(
        name = "InviteToSpace",
        path = "/tokuly.spaces.v1.SpaceService/InviteToSpace",
        kind = "unary",
        requestType = "tokuly.spaces.v1.InviteToSpaceRequest",
        responseType = "tokuly.spaces.v1.InviteToSpaceResponse"
      ),
      RpcInfo(
        name = "RevokeSpaceInvite",
        path = "/tokuly.spaces.v1.SpaceService/RevokeSpaceInvite",
        kind = "unary",
        requestType = "tokuly.spaces.v1.RevokeSpaceInviteRequest",
        responseType = "tokuly.spaces.v1.RevokeSpaceInviteResponse"
      ),
      RpcInfo(
        name = "ListSpaceInvites",
        path = "/tokuly.spaces.v1.SpaceService/ListSpaceInvites",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListSpaceInvitesRequest",
        responseType = "tokuly.spaces.v1.ListSpaceInvitesResponse"
      ),
      RpcInfo(
        name = "SetReminder",
        path = "/tokuly.spaces.v1.SpaceService/SetReminder",
        kind = "unary",
        requestType = "tokuly.spaces.v1.SetReminderRequest",
        responseType = "tokuly.spaces.v1.SetReminderResponse"
      ),
      RpcInfo(
        name = "ListLiveSpaces",
        path = "/tokuly.spaces.v1.SpaceService/ListLiveSpaces",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListLiveSpacesRequest",
        responseType = "tokuly.spaces.v1.ListLiveSpacesResponse"
      ),
      RpcInfo(
        name = "ListUpcomingSpaces",
        path = "/tokuly.spaces.v1.SpaceService/ListUpcomingSpaces",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListUpcomingSpacesRequest",
        responseType = "tokuly.spaces.v1.ListUpcomingSpacesResponse"
      ),
      RpcInfo(
        name = "ListMySpaces",
        path = "/tokuly.spaces.v1.SpaceService/ListMySpaces",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListMySpacesRequest",
        responseType = "tokuly.spaces.v1.ListMySpacesResponse"
      ),
      RpcInfo(
        name = "ListPopularTags",
        path = "/tokuly.spaces.v1.SpaceService/ListPopularTags",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListPopularTagsRequest",
        responseType = "tokuly.spaces.v1.ListPopularTagsResponse"
      ),
      RpcInfo(
        name = "ListFriendsInRooms",
        path = "/tokuly.spaces.v1.SpaceService/ListFriendsInRooms",
        kind = "unary",
        requestType = "tokuly.spaces.v1.ListFriendsInRoomsRequest",
        responseType = "tokuly.spaces.v1.ListFriendsInRoomsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.stamp.v1.StampLibraryService",
      methods = listOf(
      RpcInfo(
        name = "GetLibrary",
        path = "/tokuly.stamp.v1.StampLibraryService/GetLibrary",
        kind = "unary",
        requestType = "tokuly.stamp.v1.GetLibraryRequest",
        responseType = "tokuly.stamp.v1.GetLibraryResponse"
      ),
      RpcInfo(
        name = "ListInstalledPacks",
        path = "/tokuly.stamp.v1.StampLibraryService/ListInstalledPacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListInstalledPacksRequest",
        responseType = "tokuly.stamp.v1.ListInstalledPacksResponse"
      ),
      RpcInfo(
        name = "InstallPack",
        path = "/tokuly.stamp.v1.StampLibraryService/InstallPack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.InstallPackRequest",
        responseType = "tokuly.stamp.v1.InstallPackResponse"
      ),
      RpcInfo(
        name = "UninstallPack",
        path = "/tokuly.stamp.v1.StampLibraryService/UninstallPack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.UninstallPackRequest",
        responseType = "tokuly.stamp.v1.UninstallPackResponse"
      ),
      RpcInfo(
        name = "ReorderInstalledPacks",
        path = "/tokuly.stamp.v1.StampLibraryService/ReorderInstalledPacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ReorderInstalledPacksRequest",
        responseType = "tokuly.stamp.v1.ReorderInstalledPacksResponse"
      ),
      RpcInfo(
        name = "PurchasePack",
        path = "/tokuly.stamp.v1.StampLibraryService/PurchasePack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.PurchasePackRequest",
        responseType = "tokuly.stamp.v1.PurchasePackResponse"
      ),
      RpcInfo(
        name = "ListPurchasedPacks",
        path = "/tokuly.stamp.v1.StampLibraryService/ListPurchasedPacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListPurchasedPacksRequest",
        responseType = "tokuly.stamp.v1.ListPurchasedPacksResponse"
      ),
      RpcInfo(
        name = "ListFavoriteStamps",
        path = "/tokuly.stamp.v1.StampLibraryService/ListFavoriteStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListFavoriteStampsRequest",
        responseType = "tokuly.stamp.v1.ListFavoriteStampsResponse"
      ),
      RpcInfo(
        name = "FavoriteStamp",
        path = "/tokuly.stamp.v1.StampLibraryService/FavoriteStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.FavoriteStampRequest",
        responseType = "tokuly.stamp.v1.FavoriteStampResponse"
      ),
      RpcInfo(
        name = "UnfavoriteStamp",
        path = "/tokuly.stamp.v1.StampLibraryService/UnfavoriteStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.UnfavoriteStampRequest",
        responseType = "tokuly.stamp.v1.UnfavoriteStampResponse"
      ),
      RpcInfo(
        name = "ListRecentStamps",
        path = "/tokuly.stamp.v1.StampLibraryService/ListRecentStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListRecentStampsRequest",
        responseType = "tokuly.stamp.v1.ListRecentStampsResponse"
      ),
      RpcInfo(
        name = "ClearRecentStamps",
        path = "/tokuly.stamp.v1.StampLibraryService/ClearRecentStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ClearRecentStampsRequest",
        responseType = "tokuly.stamp.v1.ClearRecentStampsResponse"
      ),
      RpcInfo(
        name = "SaveStamp",
        path = "/tokuly.stamp.v1.StampLibraryService/SaveStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.SaveStampRequest",
        responseType = "tokuly.stamp.v1.SaveStampResponse"
      ),
      RpcInfo(
        name = "CutOutSubject",
        path = "/tokuly.stamp.v1.StampLibraryService/CutOutSubject",
        kind = "unary",
        requestType = "tokuly.stamp.v1.CutOutSubjectRequest",
        responseType = "tokuly.stamp.v1.CutOutSubjectResponse"
      ),
      RpcInfo(
        name = "CreatePersonalStamp",
        path = "/tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.CreatePersonalStampRequest",
        responseType = "tokuly.stamp.v1.CreatePersonalStampResponse"
      ),
      RpcInfo(
        name = "ListPersonalStamps",
        path = "/tokuly.stamp.v1.StampLibraryService/ListPersonalStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListPersonalStampsRequest",
        responseType = "tokuly.stamp.v1.ListPersonalStampsResponse"
      ),
      RpcInfo(
        name = "UpdatePersonalStamp",
        path = "/tokuly.stamp.v1.StampLibraryService/UpdatePersonalStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.UpdatePersonalStampRequest",
        responseType = "tokuly.stamp.v1.UpdatePersonalStampResponse"
      ),
      RpcInfo(
        name = "DeletePersonalStamp",
        path = "/tokuly.stamp.v1.StampLibraryService/DeletePersonalStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.DeletePersonalStampRequest",
        responseType = "tokuly.stamp.v1.DeletePersonalStampResponse"
      ),
      RpcInfo(
        name = "ReorderPersonalStamps",
        path = "/tokuly.stamp.v1.StampLibraryService/ReorderPersonalStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ReorderPersonalStampsRequest",
        responseType = "tokuly.stamp.v1.ReorderPersonalStampsResponse"
      ),
      RpcInfo(
        name = "SearchLibraryStamps",
        path = "/tokuly.stamp.v1.StampLibraryService/SearchLibraryStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.SearchLibraryStampsRequest",
        responseType = "tokuly.stamp.v1.SearchLibraryStampsResponse"
      ),
      RpcInfo(
        name = "ListUsageLog",
        path = "/tokuly.stamp.v1.StampLibraryService/ListUsageLog",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListUsageLogRequest",
        responseType = "tokuly.stamp.v1.ListUsageLogResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.stamp.v1.StampReviewService",
      methods = listOf(
      RpcInfo(
        name = "ListReviewQueue",
        path = "/tokuly.stamp.v1.StampReviewService/ListReviewQueue",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListReviewQueueRequest",
        responseType = "tokuly.stamp.v1.ListReviewQueueResponse"
      ),
      RpcInfo(
        name = "ApprovePack",
        path = "/tokuly.stamp.v1.StampReviewService/ApprovePack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ApprovePackRequest",
        responseType = "tokuly.stamp.v1.ApprovePackResponse"
      ),
      RpcInfo(
        name = "RejectPack",
        path = "/tokuly.stamp.v1.StampReviewService/RejectPack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.RejectPackRequest",
        responseType = "tokuly.stamp.v1.RejectPackResponse"
      ),
      RpcInfo(
        name = "SetCreatorTrusted",
        path = "/tokuly.stamp.v1.StampReviewService/SetCreatorTrusted",
        kind = "unary",
        requestType = "tokuly.stamp.v1.SetCreatorTrustedRequest",
        responseType = "tokuly.stamp.v1.SetCreatorTrustedResponse"
      ),
      RpcInfo(
        name = "SetPackFeatured",
        path = "/tokuly.stamp.v1.StampReviewService/SetPackFeatured",
        kind = "unary",
        requestType = "tokuly.stamp.v1.SetPackFeaturedRequest",
        responseType = "tokuly.stamp.v1.SetPackFeaturedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.stamp.v1.StampStoreService",
      methods = listOf(
      RpcInfo(
        name = "GetStoreHome",
        path = "/tokuly.stamp.v1.StampStoreService/GetStoreHome",
        kind = "unary",
        requestType = "tokuly.stamp.v1.GetStoreHomeRequest",
        responseType = "tokuly.stamp.v1.GetStoreHomeResponse"
      ),
      RpcInfo(
        name = "ListStorePacks",
        path = "/tokuly.stamp.v1.StampStoreService/ListStorePacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListStorePacksRequest",
        responseType = "tokuly.stamp.v1.ListStorePacksResponse"
      ),
      RpcInfo(
        name = "SearchPacks",
        path = "/tokuly.stamp.v1.StampStoreService/SearchPacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.SearchPacksRequest",
        responseType = "tokuly.stamp.v1.SearchPacksResponse"
      ),
      RpcInfo(
        name = "ListPopularTags",
        path = "/tokuly.stamp.v1.StampStoreService/ListPopularTags",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListPopularTagsRequest",
        responseType = "tokuly.stamp.v1.ListPopularTagsResponse"
      ),
      RpcInfo(
        name = "ListCreatorPacks",
        path = "/tokuly.stamp.v1.StampStoreService/ListCreatorPacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListCreatorPacksRequest",
        responseType = "tokuly.stamp.v1.ListCreatorPacksResponse"
      ),
      RpcInfo(
        name = "GetPack",
        path = "/tokuly.stamp.v1.StampStoreService/GetPack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.GetPackRequest",
        responseType = "tokuly.stamp.v1.GetPackResponse"
      ),
      RpcInfo(
        name = "GetStamp",
        path = "/tokuly.stamp.v1.StampStoreService/GetStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.GetStampRequest",
        responseType = "tokuly.stamp.v1.GetStampResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.stamp.v1.StampStudioService",
      methods = listOf(
      RpcInfo(
        name = "GetCreatorProfile",
        path = "/tokuly.stamp.v1.StampStudioService/GetCreatorProfile",
        kind = "unary",
        requestType = "tokuly.stamp.v1.GetCreatorProfileRequest",
        responseType = "tokuly.stamp.v1.GetCreatorProfileResponse"
      ),
      RpcInfo(
        name = "ListMyPacks",
        path = "/tokuly.stamp.v1.StampStudioService/ListMyPacks",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ListMyPacksRequest",
        responseType = "tokuly.stamp.v1.ListMyPacksResponse"
      ),
      RpcInfo(
        name = "CreatePack",
        path = "/tokuly.stamp.v1.StampStudioService/CreatePack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.CreatePackRequest",
        responseType = "tokuly.stamp.v1.CreatePackResponse"
      ),
      RpcInfo(
        name = "UpdatePack",
        path = "/tokuly.stamp.v1.StampStudioService/UpdatePack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.UpdatePackRequest",
        responseType = "tokuly.stamp.v1.UpdatePackResponse"
      ),
      RpcInfo(
        name = "DeletePack",
        path = "/tokuly.stamp.v1.StampStudioService/DeletePack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.DeletePackRequest",
        responseType = "tokuly.stamp.v1.DeletePackResponse"
      ),
      RpcInfo(
        name = "AddStamps",
        path = "/tokuly.stamp.v1.StampStudioService/AddStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.AddStampsRequest",
        responseType = "tokuly.stamp.v1.AddStampsResponse"
      ),
      RpcInfo(
        name = "UpdateStamp",
        path = "/tokuly.stamp.v1.StampStudioService/UpdateStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.UpdateStampRequest",
        responseType = "tokuly.stamp.v1.UpdateStampResponse"
      ),
      RpcInfo(
        name = "RemoveStamp",
        path = "/tokuly.stamp.v1.StampStudioService/RemoveStamp",
        kind = "unary",
        requestType = "tokuly.stamp.v1.RemoveStampRequest",
        responseType = "tokuly.stamp.v1.RemoveStampResponse"
      ),
      RpcInfo(
        name = "ReorderStamps",
        path = "/tokuly.stamp.v1.StampStudioService/ReorderStamps",
        kind = "unary",
        requestType = "tokuly.stamp.v1.ReorderStampsRequest",
        responseType = "tokuly.stamp.v1.ReorderStampsResponse"
      ),
      RpcInfo(
        name = "SubmitPack",
        path = "/tokuly.stamp.v1.StampStudioService/SubmitPack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.SubmitPackRequest",
        responseType = "tokuly.stamp.v1.SubmitPackResponse"
      ),
      RpcInfo(
        name = "UnpublishPack",
        path = "/tokuly.stamp.v1.StampStudioService/UnpublishPack",
        kind = "unary",
        requestType = "tokuly.stamp.v1.UnpublishPackRequest",
        responseType = "tokuly.stamp.v1.UnpublishPackResponse"
      ),
      RpcInfo(
        name = "GetPackStats",
        path = "/tokuly.stamp.v1.StampStudioService/GetPackStats",
        kind = "unary",
        requestType = "tokuly.stamp.v1.GetPackStatsRequest",
        responseType = "tokuly.stamp.v1.GetPackStatsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.ChannelService",
      methods = listOf(
      RpcInfo(
        name = "CreateChannel",
        path = "/tokuly.video.v1.ChannelService/CreateChannel",
        kind = "unary",
        requestType = "tokuly.video.v1.CreateChannelRequest",
        responseType = "tokuly.video.v1.CreateChannelResponse"
      ),
      RpcInfo(
        name = "UpdateChannel",
        path = "/tokuly.video.v1.ChannelService/UpdateChannel",
        kind = "unary",
        requestType = "tokuly.video.v1.UpdateChannelRequest",
        responseType = "tokuly.video.v1.UpdateChannelResponse"
      ),
      RpcInfo(
        name = "DeleteChannel",
        path = "/tokuly.video.v1.ChannelService/DeleteChannel",
        kind = "unary",
        requestType = "tokuly.video.v1.DeleteChannelRequest",
        responseType = "tokuly.video.v1.DeleteChannelResponse"
      ),
      RpcInfo(
        name = "ListMyChannels",
        path = "/tokuly.video.v1.ChannelService/ListMyChannels",
        kind = "unary",
        requestType = "tokuly.video.v1.ListMyChannelsRequest",
        responseType = "tokuly.video.v1.ListMyChannelsResponse"
      ),
      RpcInfo(
        name = "SetDefaultChannel",
        path = "/tokuly.video.v1.ChannelService/SetDefaultChannel",
        kind = "unary",
        requestType = "tokuly.video.v1.SetDefaultChannelRequest",
        responseType = "tokuly.video.v1.SetDefaultChannelResponse"
      ),
      RpcInfo(
        name = "CheckChannelHandle",
        path = "/tokuly.video.v1.ChannelService/CheckChannelHandle",
        kind = "unary",
        requestType = "tokuly.video.v1.CheckChannelHandleRequest",
        responseType = "tokuly.video.v1.CheckChannelHandleResponse"
      ),
      RpcInfo(
        name = "GetChannel",
        path = "/tokuly.video.v1.ChannelService/GetChannel",
        kind = "unary",
        requestType = "tokuly.video.v1.GetChannelRequest",
        responseType = "tokuly.video.v1.GetChannelResponse"
      ),
      RpcInfo(
        name = "GetChannelPage",
        path = "/tokuly.video.v1.ChannelService/GetChannelPage",
        kind = "unary",
        requestType = "tokuly.video.v1.GetChannelPageRequest",
        responseType = "tokuly.video.v1.GetChannelPageResponse"
      ),
      RpcInfo(
        name = "ListChannelVideos",
        path = "/tokuly.video.v1.ChannelService/ListChannelVideos",
        kind = "unary",
        requestType = "tokuly.video.v1.ListChannelVideosRequest",
        responseType = "tokuly.video.v1.ListChannelVideosResponse"
      ),
      RpcInfo(
        name = "Subscribe",
        path = "/tokuly.video.v1.ChannelService/Subscribe",
        kind = "unary",
        requestType = "tokuly.video.v1.SubscribeRequest",
        responseType = "tokuly.video.v1.SubscribeResponse"
      ),
      RpcInfo(
        name = "Unsubscribe",
        path = "/tokuly.video.v1.ChannelService/Unsubscribe",
        kind = "unary",
        requestType = "tokuly.video.v1.UnsubscribeRequest",
        responseType = "tokuly.video.v1.UnsubscribeResponse"
      ),
      RpcInfo(
        name = "ListSubscriptions",
        path = "/tokuly.video.v1.ChannelService/ListSubscriptions",
        kind = "unary",
        requestType = "tokuly.video.v1.ListSubscriptionsRequest",
        responseType = "tokuly.video.v1.ListSubscriptionsResponse"
      ),
      RpcInfo(
        name = "ListSubscribers",
        path = "/tokuly.video.v1.ChannelService/ListSubscribers",
        kind = "unary",
        requestType = "tokuly.video.v1.ListSubscribersRequest",
        responseType = "tokuly.video.v1.ListSubscribersResponse"
      ),
      RpcInfo(
        name = "ListRecommendedChannels",
        path = "/tokuly.video.v1.ChannelService/ListRecommendedChannels",
        kind = "unary",
        requestType = "tokuly.video.v1.ListRecommendedChannelsRequest",
        responseType = "tokuly.video.v1.ListRecommendedChannelsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.PlaybackService",
      methods = listOf(
      RpcInfo(
        name = "StartPlayback",
        path = "/tokuly.video.v1.PlaybackService/StartPlayback",
        kind = "unary",
        requestType = "tokuly.video.v1.StartPlaybackRequest",
        responseType = "tokuly.video.v1.StartPlaybackResponse"
      ),
      RpcInfo(
        name = "ReportPlayback",
        path = "/tokuly.video.v1.PlaybackService/ReportPlayback",
        kind = "unary",
        requestType = "tokuly.video.v1.ReportPlaybackRequest",
        responseType = "tokuly.video.v1.ReportPlaybackResponse"
      ),
      RpcInfo(
        name = "ListWatchHistory",
        path = "/tokuly.video.v1.PlaybackService/ListWatchHistory",
        kind = "unary",
        requestType = "tokuly.video.v1.ListWatchHistoryRequest",
        responseType = "tokuly.video.v1.ListWatchHistoryResponse"
      ),
      RpcInfo(
        name = "RemoveWatchHistoryItem",
        path = "/tokuly.video.v1.PlaybackService/RemoveWatchHistoryItem",
        kind = "unary",
        requestType = "tokuly.video.v1.RemoveWatchHistoryItemRequest",
        responseType = "tokuly.video.v1.RemoveWatchHistoryItemResponse"
      ),
      RpcInfo(
        name = "ClearWatchHistory",
        path = "/tokuly.video.v1.PlaybackService/ClearWatchHistory",
        kind = "unary",
        requestType = "tokuly.video.v1.ClearWatchHistoryRequest",
        responseType = "tokuly.video.v1.ClearWatchHistoryResponse"
      ),
      RpcInfo(
        name = "GetWatchHistorySettings",
        path = "/tokuly.video.v1.PlaybackService/GetWatchHistorySettings",
        kind = "unary",
        requestType = "tokuly.video.v1.GetWatchHistorySettingsRequest",
        responseType = "tokuly.video.v1.GetWatchHistorySettingsResponse"
      ),
      RpcInfo(
        name = "SetWatchHistoryPaused",
        path = "/tokuly.video.v1.PlaybackService/SetWatchHistoryPaused",
        kind = "unary",
        requestType = "tokuly.video.v1.SetWatchHistoryPausedRequest",
        responseType = "tokuly.video.v1.SetWatchHistoryPausedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.PlaylistService",
      methods = listOf(
      RpcInfo(
        name = "CreatePlaylist",
        path = "/tokuly.video.v1.PlaylistService/CreatePlaylist",
        kind = "unary",
        requestType = "tokuly.video.v1.CreatePlaylistRequest",
        responseType = "tokuly.video.v1.CreatePlaylistResponse"
      ),
      RpcInfo(
        name = "UpdatePlaylist",
        path = "/tokuly.video.v1.PlaylistService/UpdatePlaylist",
        kind = "unary",
        requestType = "tokuly.video.v1.UpdatePlaylistRequest",
        responseType = "tokuly.video.v1.UpdatePlaylistResponse"
      ),
      RpcInfo(
        name = "DeletePlaylist",
        path = "/tokuly.video.v1.PlaylistService/DeletePlaylist",
        kind = "unary",
        requestType = "tokuly.video.v1.DeletePlaylistRequest",
        responseType = "tokuly.video.v1.DeletePlaylistResponse"
      ),
      RpcInfo(
        name = "GetPlaylist",
        path = "/tokuly.video.v1.PlaylistService/GetPlaylist",
        kind = "unary",
        requestType = "tokuly.video.v1.GetPlaylistRequest",
        responseType = "tokuly.video.v1.GetPlaylistResponse"
      ),
      RpcInfo(
        name = "ListMyPlaylists",
        path = "/tokuly.video.v1.PlaylistService/ListMyPlaylists",
        kind = "unary",
        requestType = "tokuly.video.v1.ListMyPlaylistsRequest",
        responseType = "tokuly.video.v1.ListMyPlaylistsResponse"
      ),
      RpcInfo(
        name = "ListChannelPlaylists",
        path = "/tokuly.video.v1.PlaylistService/ListChannelPlaylists",
        kind = "unary",
        requestType = "tokuly.video.v1.ListChannelPlaylistsRequest",
        responseType = "tokuly.video.v1.ListChannelPlaylistsResponse"
      ),
      RpcInfo(
        name = "ListPlaylistItems",
        path = "/tokuly.video.v1.PlaylistService/ListPlaylistItems",
        kind = "unary",
        requestType = "tokuly.video.v1.ListPlaylistItemsRequest",
        responseType = "tokuly.video.v1.ListPlaylistItemsResponse"
      ),
      RpcInfo(
        name = "AddPlaylistItem",
        path = "/tokuly.video.v1.PlaylistService/AddPlaylistItem",
        kind = "unary",
        requestType = "tokuly.video.v1.AddPlaylistItemRequest",
        responseType = "tokuly.video.v1.AddPlaylistItemResponse"
      ),
      RpcInfo(
        name = "RemovePlaylistItem",
        path = "/tokuly.video.v1.PlaylistService/RemovePlaylistItem",
        kind = "unary",
        requestType = "tokuly.video.v1.RemovePlaylistItemRequest",
        responseType = "tokuly.video.v1.RemovePlaylistItemResponse"
      ),
      RpcInfo(
        name = "MovePlaylistItem",
        path = "/tokuly.video.v1.PlaylistService/MovePlaylistItem",
        kind = "unary",
        requestType = "tokuly.video.v1.MovePlaylistItemRequest",
        responseType = "tokuly.video.v1.MovePlaylistItemResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.StudioAnalyticsService",
      methods = listOf(
      RpcInfo(
        name = "GetChannelAnalytics",
        path = "/tokuly.video.v1.StudioAnalyticsService/GetChannelAnalytics",
        kind = "unary",
        requestType = "tokuly.video.v1.GetChannelAnalyticsRequest",
        responseType = "tokuly.video.v1.GetChannelAnalyticsResponse"
      ),
      RpcInfo(
        name = "GetVideoAnalytics",
        path = "/tokuly.video.v1.StudioAnalyticsService/GetVideoAnalytics",
        kind = "unary",
        requestType = "tokuly.video.v1.GetVideoAnalyticsRequest",
        responseType = "tokuly.video.v1.GetVideoAnalyticsResponse"
      ),
      RpcInfo(
        name = "GetRealtimeAnalytics",
        path = "/tokuly.video.v1.StudioAnalyticsService/GetRealtimeAnalytics",
        kind = "unary",
        requestType = "tokuly.video.v1.GetRealtimeAnalyticsRequest",
        responseType = "tokuly.video.v1.GetRealtimeAnalyticsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.VideoFeedService",
      methods = listOf(
      RpcInfo(
        name = "GetHomeFeed",
        path = "/tokuly.video.v1.VideoFeedService/GetHomeFeed",
        kind = "unary",
        requestType = "tokuly.video.v1.GetHomeFeedRequest",
        responseType = "tokuly.video.v1.GetHomeFeedResponse"
      ),
      RpcInfo(
        name = "GetSubscriptionsFeed",
        path = "/tokuly.video.v1.VideoFeedService/GetSubscriptionsFeed",
        kind = "unary",
        requestType = "tokuly.video.v1.GetSubscriptionsFeedRequest",
        responseType = "tokuly.video.v1.GetSubscriptionsFeedResponse"
      ),
      RpcInfo(
        name = "ListTrending",
        path = "/tokuly.video.v1.VideoFeedService/ListTrending",
        kind = "unary",
        requestType = "tokuly.video.v1.ListTrendingRequest",
        responseType = "tokuly.video.v1.ListTrendingResponse"
      ),
      RpcInfo(
        name = "ListRelatedVideos",
        path = "/tokuly.video.v1.VideoFeedService/ListRelatedVideos",
        kind = "unary",
        requestType = "tokuly.video.v1.ListRelatedVideosRequest",
        responseType = "tokuly.video.v1.ListRelatedVideosResponse"
      ),
      RpcInfo(
        name = "MarkNotInterested",
        path = "/tokuly.video.v1.VideoFeedService/MarkNotInterested",
        kind = "unary",
        requestType = "tokuly.video.v1.MarkNotInterestedRequest",
        responseType = "tokuly.video.v1.MarkNotInterestedResponse"
      ),
      RpcInfo(
        name = "UndoNotInterested",
        path = "/tokuly.video.v1.VideoFeedService/UndoNotInterested",
        kind = "unary",
        requestType = "tokuly.video.v1.UndoNotInterestedRequest",
        responseType = "tokuly.video.v1.UndoNotInterestedResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.VideoService",
      methods = listOf(
      RpcInfo(
        name = "CreateVideo",
        path = "/tokuly.video.v1.VideoService/CreateVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.CreateVideoRequest",
        responseType = "tokuly.video.v1.CreateVideoResponse"
      ),
      RpcInfo(
        name = "UpdateVideo",
        path = "/tokuly.video.v1.VideoService/UpdateVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.UpdateVideoRequest",
        responseType = "tokuly.video.v1.UpdateVideoResponse"
      ),
      RpcInfo(
        name = "PublishVideo",
        path = "/tokuly.video.v1.VideoService/PublishVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.PublishVideoRequest",
        responseType = "tokuly.video.v1.PublishVideoResponse"
      ),
      RpcInfo(
        name = "UnpublishVideo",
        path = "/tokuly.video.v1.VideoService/UnpublishVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.UnpublishVideoRequest",
        responseType = "tokuly.video.v1.UnpublishVideoResponse"
      ),
      RpcInfo(
        name = "DeleteVideo",
        path = "/tokuly.video.v1.VideoService/DeleteVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.DeleteVideoRequest",
        responseType = "tokuly.video.v1.DeleteVideoResponse"
      ),
      RpcInfo(
        name = "GetVideo",
        path = "/tokuly.video.v1.VideoService/GetVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.GetVideoRequest",
        responseType = "tokuly.video.v1.GetVideoResponse"
      ),
      RpcInfo(
        name = "BatchGetVideos",
        path = "/tokuly.video.v1.VideoService/BatchGetVideos",
        kind = "unary",
        requestType = "tokuly.video.v1.BatchGetVideosRequest",
        responseType = "tokuly.video.v1.BatchGetVideosResponse"
      ),
      RpcInfo(
        name = "ListStudioVideos",
        path = "/tokuly.video.v1.VideoService/ListStudioVideos",
        kind = "unary",
        requestType = "tokuly.video.v1.ListStudioVideosRequest",
        responseType = "tokuly.video.v1.ListStudioVideosResponse"
      ),
      RpcInfo(
        name = "RateVideo",
        path = "/tokuly.video.v1.VideoService/RateVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.RateVideoRequest",
        responseType = "tokuly.video.v1.RateVideoResponse"
      ),
      RpcInfo(
        name = "SuggestGames",
        path = "/tokuly.video.v1.VideoService/SuggestGames",
        kind = "unary",
        requestType = "tokuly.video.v1.SuggestGamesRequest",
        responseType = "tokuly.video.v1.SuggestGamesResponse"
      ),
      RpcInfo(
        name = "AddSubtitle",
        path = "/tokuly.video.v1.VideoService/AddSubtitle",
        kind = "unary",
        requestType = "tokuly.video.v1.AddSubtitleRequest",
        responseType = "tokuly.video.v1.AddSubtitleResponse"
      ),
      RpcInfo(
        name = "UpdateSubtitle",
        path = "/tokuly.video.v1.VideoService/UpdateSubtitle",
        kind = "unary",
        requestType = "tokuly.video.v1.UpdateSubtitleRequest",
        responseType = "tokuly.video.v1.UpdateSubtitleResponse"
      ),
      RpcInfo(
        name = "DeleteSubtitle",
        path = "/tokuly.video.v1.VideoService/DeleteSubtitle",
        kind = "unary",
        requestType = "tokuly.video.v1.DeleteSubtitleRequest",
        responseType = "tokuly.video.v1.DeleteSubtitleResponse"
      ),
      RpcInfo(
        name = "ListSubtitles",
        path = "/tokuly.video.v1.VideoService/ListSubtitles",
        kind = "unary",
        requestType = "tokuly.video.v1.ListSubtitlesRequest",
        responseType = "tokuly.video.v1.ListSubtitlesResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.video.v1.WatchPartyService",
      methods = listOf(
      RpcInfo(
        name = "CreateParty",
        path = "/tokuly.video.v1.WatchPartyService/CreateParty",
        kind = "unary",
        requestType = "tokuly.video.v1.CreatePartyRequest",
        responseType = "tokuly.video.v1.CreatePartyResponse"
      ),
      RpcInfo(
        name = "PreviewParty",
        path = "/tokuly.video.v1.WatchPartyService/PreviewParty",
        kind = "unary",
        requestType = "tokuly.video.v1.PreviewPartyRequest",
        responseType = "tokuly.video.v1.PreviewPartyResponse"
      ),
      RpcInfo(
        name = "JoinParty",
        path = "/tokuly.video.v1.WatchPartyService/JoinParty",
        kind = "unary",
        requestType = "tokuly.video.v1.JoinPartyRequest",
        responseType = "tokuly.video.v1.JoinPartyResponse"
      ),
      RpcInfo(
        name = "GetParty",
        path = "/tokuly.video.v1.WatchPartyService/GetParty",
        kind = "unary",
        requestType = "tokuly.video.v1.GetPartyRequest",
        responseType = "tokuly.video.v1.GetPartyResponse"
      ),
      RpcInfo(
        name = "HeartbeatParty",
        path = "/tokuly.video.v1.WatchPartyService/HeartbeatParty",
        kind = "unary",
        requestType = "tokuly.video.v1.HeartbeatPartyRequest",
        responseType = "tokuly.video.v1.HeartbeatPartyResponse"
      ),
      RpcInfo(
        name = "LeaveParty",
        path = "/tokuly.video.v1.WatchPartyService/LeaveParty",
        kind = "unary",
        requestType = "tokuly.video.v1.LeavePartyRequest",
        responseType = "tokuly.video.v1.LeavePartyResponse"
      ),
      RpcInfo(
        name = "SetPartyPlayback",
        path = "/tokuly.video.v1.WatchPartyService/SetPartyPlayback",
        kind = "unary",
        requestType = "tokuly.video.v1.SetPartyPlaybackRequest",
        responseType = "tokuly.video.v1.SetPartyPlaybackResponse"
      ),
      RpcInfo(
        name = "SetPartyVideo",
        path = "/tokuly.video.v1.WatchPartyService/SetPartyVideo",
        kind = "unary",
        requestType = "tokuly.video.v1.SetPartyVideoRequest",
        responseType = "tokuly.video.v1.SetPartyVideoResponse"
      ),
      RpcInfo(
        name = "SetPartyMemberRole",
        path = "/tokuly.video.v1.WatchPartyService/SetPartyMemberRole",
        kind = "unary",
        requestType = "tokuly.video.v1.SetPartyMemberRoleRequest",
        responseType = "tokuly.video.v1.SetPartyMemberRoleResponse"
      ),
      RpcInfo(
        name = "RemovePartyMember",
        path = "/tokuly.video.v1.WatchPartyService/RemovePartyMember",
        kind = "unary",
        requestType = "tokuly.video.v1.RemovePartyMemberRequest",
        responseType = "tokuly.video.v1.RemovePartyMemberResponse"
      ),
      RpcInfo(
        name = "UpdateParty",
        path = "/tokuly.video.v1.WatchPartyService/UpdateParty",
        kind = "unary",
        requestType = "tokuly.video.v1.UpdatePartyRequest",
        responseType = "tokuly.video.v1.UpdatePartyResponse"
      ),
      RpcInfo(
        name = "SendPartyMessage",
        path = "/tokuly.video.v1.WatchPartyService/SendPartyMessage",
        kind = "unary",
        requestType = "tokuly.video.v1.SendPartyMessageRequest",
        responseType = "tokuly.video.v1.SendPartyMessageResponse"
      ),
      RpcInfo(
        name = "InviteToParty",
        path = "/tokuly.video.v1.WatchPartyService/InviteToParty",
        kind = "unary",
        requestType = "tokuly.video.v1.InviteToPartyRequest",
        responseType = "tokuly.video.v1.InviteToPartyResponse"
      ),
      RpcInfo(
        name = "EndParty",
        path = "/tokuly.video.v1.WatchPartyService/EndParty",
        kind = "unary",
        requestType = "tokuly.video.v1.EndPartyRequest",
        responseType = "tokuly.video.v1.EndPartyResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.wallet.v1.EarningsService",
      methods = listOf(
      RpcInfo(
        name = "GetEarningsSummary",
        path = "/tokuly.wallet.v1.EarningsService/GetEarningsSummary",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetEarningsSummaryRequest",
        responseType = "tokuly.wallet.v1.GetEarningsSummaryResponse"
      ),
      RpcInfo(
        name = "RequestPayout",
        path = "/tokuly.wallet.v1.EarningsService/RequestPayout",
        kind = "unary",
        requestType = "tokuly.wallet.v1.RequestPayoutRequest",
        responseType = "tokuly.wallet.v1.RequestPayoutResponse"
      ),
      RpcInfo(
        name = "CancelPayoutRequest",
        path = "/tokuly.wallet.v1.EarningsService/CancelPayoutRequest",
        kind = "unary",
        requestType = "tokuly.wallet.v1.CancelPayoutRequestRequest",
        responseType = "tokuly.wallet.v1.CancelPayoutRequestResponse"
      ),
      RpcInfo(
        name = "ListPayoutRequests",
        path = "/tokuly.wallet.v1.EarningsService/ListPayoutRequests",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListPayoutRequestsRequest",
        responseType = "tokuly.wallet.v1.ListPayoutRequestsResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.wallet.v1.WalletAdminService",
      methods = listOf(
      RpcInfo(
        name = "ListPayoutQueue",
        path = "/tokuly.wallet.v1.WalletAdminService/ListPayoutQueue",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListPayoutQueueRequest",
        responseType = "tokuly.wallet.v1.ListPayoutQueueResponse"
      ),
      RpcInfo(
        name = "GetPayoutRequest",
        path = "/tokuly.wallet.v1.WalletAdminService/GetPayoutRequest",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetPayoutRequestRequest",
        responseType = "tokuly.wallet.v1.GetPayoutRequestResponse"
      ),
      RpcInfo(
        name = "ApprovePayout",
        path = "/tokuly.wallet.v1.WalletAdminService/ApprovePayout",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ApprovePayoutRequest",
        responseType = "tokuly.wallet.v1.ApprovePayoutResponse"
      ),
      RpcInfo(
        name = "RejectPayout",
        path = "/tokuly.wallet.v1.WalletAdminService/RejectPayout",
        kind = "unary",
        requestType = "tokuly.wallet.v1.RejectPayoutRequest",
        responseType = "tokuly.wallet.v1.RejectPayoutResponse"
      ),
      RpcInfo(
        name = "MarkPayoutPaid",
        path = "/tokuly.wallet.v1.WalletAdminService/MarkPayoutPaid",
        kind = "unary",
        requestType = "tokuly.wallet.v1.MarkPayoutPaidRequest",
        responseType = "tokuly.wallet.v1.MarkPayoutPaidResponse"
      ),
      RpcInfo(
        name = "GetUserWallet",
        path = "/tokuly.wallet.v1.WalletAdminService/GetUserWallet",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetUserWalletRequest",
        responseType = "tokuly.wallet.v1.GetUserWalletResponse"
      ),
      RpcInfo(
        name = "ListUserLedgerEntries",
        path = "/tokuly.wallet.v1.WalletAdminService/ListUserLedgerEntries",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListUserLedgerEntriesRequest",
        responseType = "tokuly.wallet.v1.ListUserLedgerEntriesResponse"
      ),
      RpcInfo(
        name = "AdjustBalance",
        path = "/tokuly.wallet.v1.WalletAdminService/AdjustBalance",
        kind = "unary",
        requestType = "tokuly.wallet.v1.AdjustBalanceRequest",
        responseType = "tokuly.wallet.v1.AdjustBalanceResponse"
      ),
      RpcInfo(
        name = "ListAdjustments",
        path = "/tokuly.wallet.v1.WalletAdminService/ListAdjustments",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListAdjustmentsRequest",
        responseType = "tokuly.wallet.v1.ListAdjustmentsResponse"
      ),
      RpcInfo(
        name = "ListAllCoinPackages",
        path = "/tokuly.wallet.v1.WalletAdminService/ListAllCoinPackages",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListAllCoinPackagesRequest",
        responseType = "tokuly.wallet.v1.ListAllCoinPackagesResponse"
      ),
      RpcInfo(
        name = "SaveCoinPackage",
        path = "/tokuly.wallet.v1.WalletAdminService/SaveCoinPackage",
        kind = "unary",
        requestType = "tokuly.wallet.v1.SaveCoinPackageRequest",
        responseType = "tokuly.wallet.v1.SaveCoinPackageResponse"
      )
      ),
    ),
    ServiceInfo(
      name = "tokuly.wallet.v1.WalletService",
      methods = listOf(
      RpcInfo(
        name = "GetBalance",
        path = "/tokuly.wallet.v1.WalletService/GetBalance",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetBalanceRequest",
        responseType = "tokuly.wallet.v1.GetBalanceResponse"
      ),
      RpcInfo(
        name = "ListLedgerEntries",
        path = "/tokuly.wallet.v1.WalletService/ListLedgerEntries",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListLedgerEntriesRequest",
        responseType = "tokuly.wallet.v1.ListLedgerEntriesResponse"
      ),
      RpcInfo(
        name = "ListCoinPackages",
        path = "/tokuly.wallet.v1.WalletService/ListCoinPackages",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListCoinPackagesRequest",
        responseType = "tokuly.wallet.v1.ListCoinPackagesResponse"
      ),
      RpcInfo(
        name = "StartPurchase",
        path = "/tokuly.wallet.v1.WalletService/StartPurchase",
        kind = "unary",
        requestType = "tokuly.wallet.v1.StartPurchaseRequest",
        responseType = "tokuly.wallet.v1.StartPurchaseResponse"
      ),
      RpcInfo(
        name = "ConfirmPurchase",
        path = "/tokuly.wallet.v1.WalletService/ConfirmPurchase",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ConfirmPurchaseRequest",
        responseType = "tokuly.wallet.v1.ConfirmPurchaseResponse"
      ),
      RpcInfo(
        name = "CancelPurchase",
        path = "/tokuly.wallet.v1.WalletService/CancelPurchase",
        kind = "unary",
        requestType = "tokuly.wallet.v1.CancelPurchaseRequest",
        responseType = "tokuly.wallet.v1.CancelPurchaseResponse"
      ),
      RpcInfo(
        name = "GetPurchase",
        path = "/tokuly.wallet.v1.WalletService/GetPurchase",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetPurchaseRequest",
        responseType = "tokuly.wallet.v1.GetPurchaseResponse"
      ),
      RpcInfo(
        name = "ListPurchases",
        path = "/tokuly.wallet.v1.WalletService/ListPurchases",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ListPurchasesRequest",
        responseType = "tokuly.wallet.v1.ListPurchasesResponse"
      ),
      RpcInfo(
        name = "GetDailyBonus",
        path = "/tokuly.wallet.v1.WalletService/GetDailyBonus",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetDailyBonusRequest",
        responseType = "tokuly.wallet.v1.GetDailyBonusResponse"
      ),
      RpcInfo(
        name = "ClaimDailyBonus",
        path = "/tokuly.wallet.v1.WalletService/ClaimDailyBonus",
        kind = "unary",
        requestType = "tokuly.wallet.v1.ClaimDailyBonusRequest",
        responseType = "tokuly.wallet.v1.ClaimDailyBonusResponse"
      ),
      RpcInfo(
        name = "GetSpendingLimit",
        path = "/tokuly.wallet.v1.WalletService/GetSpendingLimit",
        kind = "unary",
        requestType = "tokuly.wallet.v1.GetSpendingLimitRequest",
        responseType = "tokuly.wallet.v1.GetSpendingLimitResponse"
      ),
      RpcInfo(
        name = "SetSpendingLimit",
        path = "/tokuly.wallet.v1.WalletService/SetSpendingLimit",
        kind = "unary",
        requestType = "tokuly.wallet.v1.SetSpendingLimitRequest",
        responseType = "tokuly.wallet.v1.SetSpendingLimitResponse"
      )
      ),
    ),
  )
  public fun findByPath(path: String): RpcInfo? =
    services.flatMap { it.methods }.firstOrNull { it.path == path }
}
