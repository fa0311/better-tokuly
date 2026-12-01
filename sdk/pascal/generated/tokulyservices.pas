{ WARNING: generated file. Do not edit by hand. Regenerate with: python3 tools/gen_pascal.py }
unit tokulyservices;
{$mode objfpc}{$H+}

interface

uses
  Classes, SysUtils, tokulyclient, tokulyerrors;

type
  { tokuly.admin.v1.AnnouncementService }
  TAnnouncementServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateAnnouncement(const ARequestJson: string): string;
    function DeleteAnnouncement(const ARequestJson: string): string;
    function GetAnnouncement(const ARequestJson: string): string;
    function GetManagedAnnouncement(const ARequestJson: string): string;
    function ListAnnouncements(const ARequestJson: string): string;
    function ListManagedAnnouncements(const ARequestJson: string): string;
    function PublishAnnouncement(const ARequestJson: string): string;
    function UnpublishAnnouncement(const ARequestJson: string): string;
    function UpdateAnnouncement(const ARequestJson: string): string;
  end;

  { tokuly.admin.v1.FeatureFlagService }
  TFeatureFlagServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateFlag(const ARequestJson: string): string;
    function DeleteFlag(const ARequestJson: string): string;
    function EvaluateFlags(const ARequestJson: string): string;
    function ListFlags(const ARequestJson: string): string;
    function UpdateFlag(const ARequestJson: string): string;
  end;

  { tokuly.admin.v1.ModerationService }
  TModerationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddCaseNote(const ARequestJson: string): string;
    function AssignCase(const ARequestJson: string): string;
    function GetCase(const ARequestJson: string): string;
    function GetReportedProfile(const ARequestJson: string): string;
    function ListCaseReports(const ARequestJson: string): string;
    function ListCases(const ARequestJson: string): string;
    function ListModerationActions(const ARequestJson: string): string;
    function ReopenCase(const ARequestJson: string): string;
    function ResolveCase(const ARequestJson: string): string;
    function TakedownContent(const ARequestJson: string): string;
  end;

  { tokuly.admin.v1.ServerSettingsService }
  TServerSettingsServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ExportServerSettings(const ARequestJson: string): string;
    function ListServerSettingChanges(const ARequestJson: string): string;
    function ListServerSettings(const ARequestJson: string): string;
    function UpdateServerSetting(const ARequestJson: string): string;
  end;

  { tokuly.admin.v1.SystemService }
  TSystemServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetServerStats(const ARequestJson: string): string;
    function ListAuditLog(const ARequestJson: string): string;
    function ListDeadLetters(const ARequestJson: string): string;
    function RedriveDeadLetters(const ARequestJson: string): string;
  end;

  { tokuly.admin.v1.UserAdminService }
  TUserAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetUser(const ARequestJson: string): string;
    function RevokeUserSessions(const ARequestJson: string): string;
    function SearchUsers(const ARequestJson: string): string;
    function SetUserRoles(const ARequestJson: string): string;
    function SetUserVerified(const ARequestJson: string): string;
    function SuspendUser(const ARequestJson: string): string;
    function UnsuspendUser(const ARequestJson: string): string;
    function WarnUser(const ARequestJson: string): string;
  end;

  { tokuly.ask.v1.AskModerationService }
  TAskModerationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddPollQuestion(const ARequestJson: string): string;
    function InspectFlame(const ARequestJson: string): string;
    function InspectPromptResponse(const ARequestJson: string): string;
    function InspectQuestion(const ARequestJson: string): string;
    function ListPollQuestions(const ARequestJson: string): string;
    function SetPollQuestionEnabled(const ARequestJson: string): string;
  end;

  { tokuly.ask.v1.ComplimentService }
  TComplimentServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BuyHint(const ARequestJson: string): string;
    function GetFlameSummary(const ARequestJson: string): string;
    function GetRound(const ARequestJson: string): string;
    function GetTopFlames(const ARequestJson: string): string;
    function ListFlames(const ARequestJson: string): string;
    function MarkFlamesSeen(const ARequestJson: string): string;
    function ShufflePoll(const ARequestJson: string): string;
    function SkipPoll(const ARequestJson: string): string;
    function Vote(const ARequestJson: string): string;
  end;

  { tokuly.ask.v1.PromptService }
  TPromptServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClosePrompt(const ARequestJson: string): string;
    function CreatePrompt(const ARequestJson: string): string;
    function DeletePrompt(const ARequestJson: string): string;
    function DeleteResponse(const ARequestJson: string): string;
    function GetPrompt(const ARequestJson: string): string;
    function ListFriendPrompts(const ARequestJson: string): string;
    function ListPromptResponses(const ARequestJson: string): string;
    function ListPrompts(const ARequestJson: string): string;
    function ListPublishedResponses(const ARequestJson: string): string;
    function ReleaseResponse(const ARequestJson: string): string;
    function RespondToPrompt(const ARequestJson: string): string;
    function SetResponsePublished(const ARequestJson: string): string;
  end;

  { tokuly.ask.v1.QuestionBoxService }
  TQuestionBoxServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AnswerQuestion(const ARequestJson: string): string;
    function AskQuestion(const ARequestJson: string): string;
    function BlockSender(const ARequestJson: string): string;
    function DeleteAnswer(const ARequestJson: string): string;
    function DeleteQuestion(const ARequestJson: string): string;
    function GetBox(const ARequestJson: string): string;
    function GetInboxCounts(const ARequestJson: string): string;
    function GetQuestion(const ARequestJson: string): string;
    function GetSettings(const ARequestJson: string): string;
    function ListAnswers(const ARequestJson: string): string;
    function ListAskedQuestions(const ARequestJson: string): string;
    function ListInbox(const ARequestJson: string): string;
    function ListSenderBlocks(const ARequestJson: string): string;
    function MarkQuestionsRead(const ARequestJson: string): string;
    function MoveQuestion(const ARequestJson: string): string;
    function UnblockSender(const ARequestJson: string): string;
    function UpdateAnswer(const ARequestJson: string): string;
    function UpdateSettings(const ARequestJson: string): string;
    function WithdrawQuestion(const ARequestJson: string): string;
  end;

  { tokuly.chat.v1.AssistAdminService }
  TAssistAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetAssistInstance(const ARequestJson: string): string;
    function SetDefaultAssistProvider(const ARequestJson: string): string;
    function UpdateAssistProvider(const ARequestJson: string): string;
  end;

  { tokuly.chat.v1.AssistService }
  TAssistServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ChooseAssistProvider(const ARequestJson: string): string;
    function GetAssistSettings(const ARequestJson: string): string;
    function OpenBotConversation(const ARequestJson: string): string;
    function RemoveOwnApiKey(const ARequestJson: string): string;
    function RewriteDraft(const ARequestJson: string): string;
    function SetAiMessageConsent(const ARequestJson: string): string;
    function SetBotEnabled(const ARequestJson: string): string;
    function SetBotToolAllowed(const ARequestJson: string): string;
    function SetOwnApiKey(const ARequestJson: string): string;
    function SuggestReplies(const ARequestJson: string): string;
    function TranslateMessage(const ARequestJson: string): string;
  end;

  { tokuly.chat.v1.CallService }
  TCallServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function DeclineCall(const ARequestJson: string): string;
    function GetCall(const ARequestJson: string): string;
    function JoinCall(const ARequestJson: string): string;
    function LeaveCall(const ARequestJson: string): string;
    function ListCalls(const ARequestJson: string): string;
    function StartCall(const ARequestJson: string): string;
  end;

  { tokuly.chat.v1.ConversationService }
  TConversationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddMembers(const ARequestJson: string): string;
    function CreateGroup(const ARequestJson: string): string;
    function GetCapabilities(const ARequestJson: string): string;
    function GetConversation(const ARequestJson: string): string;
    function GetUnreadCounts(const ARequestJson: string): string;
    function HideConversation(const ARequestJson: string): string;
    function LeaveConversation(const ARequestJson: string): string;
    function ListConversations(const ARequestJson: string): string;
    function ListMembers(const ARequestJson: string): string;
    function MarkRead(const ARequestJson: string): string;
    function OpenDirect(const ARequestJson: string): string;
    function RemoveMember(const ARequestJson: string): string;
    function RespondToRequest(const ARequestJson: string): string;
    function SetMemberRole(const ARequestJson: string): string;
    function UpdateGroup(const ARequestJson: string): string;
    function UpdatePreferences(const ARequestJson: string): string;
  end;

  { tokuly.chat.v1.MessageService }
  TMessageServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddReaction(const ARequestJson: string): string;
    function DeleteMessage(const ARequestJson: string): string;
    function EditMessage(const ARequestJson: string): string;
    function ForwardMessages(const ARequestJson: string): string;
    function GetMessage(const ARequestJson: string): string;
    function ListMessages(const ARequestJson: string): string;
    function ListPinnedMessages(const ARequestJson: string): string;
    function ListReactions(const ARequestJson: string): string;
    function ListReadReceipts(const ARequestJson: string): string;
    function ListSharedMedia(const ARequestJson: string): string;
    function PinMessage(const ARequestJson: string): string;
    function RemoveReaction(const ARequestJson: string): string;
    function SearchMessages(const ARequestJson: string): string;
    function SendHello(const ARequestJson: string): string;
    function SendMessage(const ARequestJson: string): string;
    function UnpinMessage(const ARequestJson: string): string;
  end;

  { tokuly.chat.v1.PovService }
  TPovServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AnswerPov(const ARequestJson: string): string;
    function CancelPov(const ARequestJson: string): string;
    function DeclinePov(const ARequestJson: string): string;
    function RequestPov(const ARequestJson: string): string;
    function SavePov(const ARequestJson: string): string;
  end;

  { tokuly.community.v1.CommunityBoardService }
  TCommunityBoardServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClosePoll(const ARequestJson: string): string;
    function CreateChannel(const ARequestJson: string): string;
    function CreateReply(const ARequestJson: string): string;
    function CreateThread(const ARequestJson: string): string;
    function DeleteChannel(const ARequestJson: string): string;
    function DeleteReply(const ARequestJson: string): string;
    function DeleteThread(const ARequestJson: string): string;
    function GetReply(const ARequestJson: string): string;
    function GetThread(const ARequestJson: string): string;
    function ListAnnouncements(const ARequestJson: string): string;
    function ListChannels(const ARequestJson: string): string;
    function ListFollowedThreads(const ARequestJson: string): string;
    function ListReplies(const ARequestJson: string): string;
    function ListThreads(const ARequestJson: string): string;
    function LockThread(const ARequestJson: string): string;
    function MarkRead(const ARequestJson: string): string;
    function PinThread(const ARequestJson: string): string;
    function ReorderChannels(const ARequestJson: string): string;
    function SetAnnouncement(const ARequestJson: string): string;
    function SetThreadFollow(const ARequestJson: string): string;
    function UpdateChannel(const ARequestJson: string): string;
    function UpdateReply(const ARequestJson: string): string;
    function UpdateThread(const ARequestJson: string): string;
    function VotePoll(const ARequestJson: string): string;
  end;

  { tokuly.community.v1.CommunityDiscoveryService }
  TCommunityDiscoveryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ListDirectory(const ARequestJson: string): string;
    function ListFriendsCommunities(const ARequestJson: string): string;
    function ListPopularTags(const ARequestJson: string): string;
    function ListSchoolCommunities(const ARequestJson: string): string;
    function ListTrending(const ARequestJson: string): string;
  end;

  { tokuly.community.v1.CommunityEventService }
  TCommunityEventServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelEvent(const ARequestJson: string): string;
    function CheckIn(const ARequestJson: string): string;
    function CheckInAttendee(const ARequestJson: string): string;
    function CreateEvent(const ARequestJson: string): string;
    function DeleteEvent(const ARequestJson: string): string;
    function GetCheckInCode(const ARequestJson: string): string;
    function GetEvent(const ARequestJson: string): string;
    function ListAttendees(const ARequestJson: string): string;
    function ListEvents(const ARequestJson: string): string;
    function ListMyEvents(const ARequestJson: string): string;
    function Rsvp(const ARequestJson: string): string;
    function UpdateEvent(const ARequestJson: string): string;
  end;

  { tokuly.community.v1.CommunityModerationService }
  TCommunityModerationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BanMember(const ARequestJson: string): string;
    function ClearTimeout(const ARequestJson: string): string;
    function GetContentHistory(const ARequestJson: string): string;
    function GetSafetySettings(const ARequestJson: string): string;
    function ListBans(const ARequestJson: string): string;
    function ListModerationLog(const ARequestJson: string): string;
    function ListReviewQueue(const ARequestJson: string): string;
    function RemoveMember(const ARequestJson: string): string;
    function RevealAuthor(const ARequestJson: string): string;
    function ReviewPost(const ARequestJson: string): string;
    function SetSlowMode(const ARequestJson: string): string;
    function TimeoutMember(const ARequestJson: string): string;
    function UnbanMember(const ARequestJson: string): string;
    function UpdateSafetySettings(const ARequestJson: string): string;
  end;

  { tokuly.community.v1.CommunityService }
  TCommunityServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelJoinRequest(const ARequestJson: string): string;
    function CheckHandle(const ARequestJson: string): string;
    function CreateCommunity(const ARequestJson: string): string;
    function CreateInvite(const ARequestJson: string): string;
    function DeleteCommunity(const ARequestJson: string): string;
    function GetCommunity(const ARequestJson: string): string;
    function GetMember(const ARequestJson: string): string;
    function JoinCommunity(const ARequestJson: string): string;
    function LeaveCommunity(const ARequestJson: string): string;
    function ListInvites(const ARequestJson: string): string;
    function ListJoinRequests(const ARequestJson: string): string;
    function ListMembers(const ARequestJson: string): string;
    function ListMyCommunities(const ARequestJson: string): string;
    function ListUserCommunities(const ARequestJson: string): string;
    function PreviewInvite(const ARequestJson: string): string;
    function RespondJoinRequest(const ARequestJson: string): string;
    function RevokeInvite(const ARequestJson: string): string;
    function SetMemberRole(const ARequestJson: string): string;
    function TransferOwnership(const ARequestJson: string): string;
    function UpdateCommunity(const ARequestJson: string): string;
    function UpdateMembership(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.AppService }
  TAppServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateApp(const ARequestJson: string): string;
    function DeleteApp(const ARequestJson: string): string;
    function GetApp(const ARequestJson: string): string;
    function ListAppUsers(const ARequestJson: string): string;
    function ListApps(const ARequestJson: string): string;
    function RotateClientSecret(const ARequestJson: string): string;
    function UpdateApp(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.AuthorizationService }
  TAuthorizationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ApproveAuthorization(const ARequestJson: string): string;
    function ApproveDevice(const ARequestJson: string): string;
    function DenyAuthorization(const ARequestJson: string): string;
    function DenyDevice(const ARequestJson: string): string;
    function GetConsent(const ARequestJson: string): string;
    function GetDeviceConsent(const ARequestJson: string): string;
    function GetPublicApp(const ARequestJson: string): string;
    function ListAuthorizedApps(const ARequestJson: string): string;
    function RevokeAuthorizedApp(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.BotService }
  TBotServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AcceptBotTransfer(const ARequestJson: string): string;
    function CancelBotTransfer(const ARequestJson: string): string;
    function CreateBot(const ARequestJson: string): string;
    function CreateBotToken(const ARequestJson: string): string;
    function DeleteBot(const ARequestJson: string): string;
    function GetBot(const ARequestJson: string): string;
    function ListBotTokens(const ARequestJson: string): string;
    function ListBotTransfers(const ARequestJson: string): string;
    function ListBots(const ARequestJson: string): string;
    function OfferBotTransfer(const ARequestJson: string): string;
    function RevokeBotToken(const ARequestJson: string): string;
    function SetBotDisabled(const ARequestJson: string): string;
    function UpdateBot(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.MiniAppReviewService }
  TMiniAppReviewServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ListMiniAppReviews(const ARequestJson: string): string;
    function ReviewMiniApp(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.MiniAppService }
  TMiniAppServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CheckMiniAppFriends(const ARequestJson: string): string;
    function DeleteMiniApp(const ARequestJson: string): string;
    function GetMiniApp(const ARequestJson: string): string;
    function GetMiniAppPeople(const ARequestJson: string): string;
    function GetMiniAppReview(const ARequestJson: string): string;
    function GrantMiniApp(const ARequestJson: string): string;
    function ListMiniAppScopes(const ARequestJson: string): string;
    function ListMiniApps(const ARequestJson: string): string;
    function RevokeMiniAppGrant(const ARequestJson: string): string;
    function SetMiniAppManifest(const ARequestJson: string): string;
    function StartMiniAppSignIn(const ARequestJson: string): string;
    function SubmitMiniApp(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.ReferenceService }
  TReferenceServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetMethod(const ARequestJson: string): string;
    function ListServices(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.TokenService }
  TTokenServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateToken(const ARequestJson: string): string;
    function GetCurrentToken(const ARequestJson: string): string;
    function ListScopes(const ARequestJson: string): string;
    function ListTokens(const ARequestJson: string): string;
    function RevokeToken(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.UsageService }
  TUsageServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetUsage(const ARequestJson: string): string;
  end;

  { tokuly.dev.v1.WebhookService }
  TWebhookServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateWebhook(const ARequestJson: string): string;
    function DeleteWebhook(const ARequestJson: string): string;
    function GetDelivery(const ARequestJson: string): string;
    function GetWebhook(const ARequestJson: string): string;
    function ListDeliveries(const ARequestJson: string): string;
    function ListEventTypes(const ARequestJson: string): string;
    function ListWebhooks(const ARequestJson: string): string;
    function PingWebhook(const ARequestJson: string): string;
    function ReplayDelivery(const ARequestJson: string): string;
    function RotateWebhookSecret(const ARequestJson: string): string;
    function UpdateWebhook(const ARequestJson: string): string;
  end;

  { tokuly.emoji.v1.EmojiAdminService }
  TEmojiAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddEmoji(const ARequestJson: string): string;
    function ApproveEmoji(const ARequestJson: string): string;
    function BulkDeleteEmoji(const ARequestJson: string): string;
    function BulkUpdateEmoji(const ARequestJson: string): string;
    function CreateCategory(const ARequestJson: string): string;
    function DeleteCategory(const ARequestJson: string): string;
    function DeleteEmoji(const ARequestJson: string): string;
    function DisableEmoji(const ARequestJson: string): string;
    function EnableEmoji(const ARequestJson: string): string;
    function GetExport(const ARequestJson: string): string;
    function GetImport(const ARequestJson: string): string;
    function ListEmoji(const ARequestJson: string): string;
    function ListExports(const ARequestJson: string): string;
    function ListImports(const ARequestJson: string): string;
    function ListReviewQueue(const ARequestJson: string): string;
    function ListTrustedSubmitters(const ARequestJson: string): string;
    function RejectEmoji(const ARequestJson: string): string;
    function RenameCategory(const ARequestJson: string): string;
    function ReorderCategories(const ARequestJson: string): string;
    function SetSubmitterTrusted(const ARequestJson: string): string;
    function StartExport(const ARequestJson: string): string;
    function StartImport(const ARequestJson: string): string;
    function UpdateEmoji(const ARequestJson: string): string;
  end;

  { tokuly.emoji.v1.EmojiService }
  TEmojiServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClearRecentEmoji(const ARequestJson: string): string;
    function GetCatalog(const ARequestJson: string): string;
    function GetCatalogChanges(const ARequestJson: string): string;
    function GetDeck(const ARequestJson: string): string;
    function GetEmoji(const ARequestJson: string): string;
    function ListAuthorEmoji(const ARequestJson: string): string;
    function ListCategories(const ARequestJson: string): string;
    function ListNewestEmoji(const ARequestJson: string): string;
    function ListPopularEmoji(const ARequestJson: string): string;
    function ListRecentEmoji(const ARequestJson: string): string;
    function RecordUse(const ARequestJson: string): string;
    function ResetDeck(const ARequestJson: string): string;
    function SearchEmoji(const ARequestJson: string): string;
    function SetDeck(const ARequestJson: string): string;
  end;

  { tokuly.emoji.v1.EmojiSubmissionService }
  TEmojiSubmissionServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CheckName(const ARequestJson: string): string;
    function GetSubmitterProfile(const ARequestJson: string): string;
    function ListMySubmissions(const ARequestJson: string): string;
    function SubmitEmoji(const ARequestJson: string): string;
    function UpdateSubmission(const ARequestJson: string): string;
    function WithdrawSubmission(const ARequestJson: string): string;
  end;

  { tokuly.engagement.v1.BookmarkService }
  TBookmarkServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddBookmark(const ARequestJson: string): string;
    function CreateCollection(const ARequestJson: string): string;
    function DeleteCollection(const ARequestJson: string): string;
    function ListBookmarks(const ARequestJson: string): string;
    function ListCollections(const ARequestJson: string): string;
    function RemoveBookmark(const ARequestJson: string): string;
    function UpdateCollection(const ARequestJson: string): string;
  end;

  { tokuly.engagement.v1.CommentModerationService }
  TCommentModerationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ApproveComment(const ARequestJson: string): string;
    function BlockCommenter(const ARequestJson: string): string;
    function GetModerationSettings(const ARequestJson: string): string;
    function HideComment(const ARequestJson: string): string;
    function ListBlockedCommenters(const ARequestJson: string): string;
    function ListReceivedComments(const ARequestJson: string): string;
    function UnblockCommenter(const ARequestJson: string): string;
    function UpdateModerationSettings(const ARequestJson: string): string;
  end;

  { tokuly.engagement.v1.CommentService }
  TCommentServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateComment(const ARequestJson: string): string;
    function DeleteComment(const ARequestJson: string): string;
    function GetComment(const ARequestJson: string): string;
    function ListComments(const ARequestJson: string): string;
    function ListMyComments(const ARequestJson: string): string;
    function ListReplies(const ARequestJson: string): string;
    function PinComment(const ARequestJson: string): string;
    function SetCommentHeart(const ARequestJson: string): string;
    function UnpinComment(const ARequestJson: string): string;
    function UpdateComment(const ARequestJson: string): string;
  end;

  { tokuly.engagement.v1.EngagementService }
  TEngagementServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BatchGetEngagement(const ARequestJson: string): string;
    function GetEngagement(const ARequestJson: string): string;
    function GetShareStats(const ARequestJson: string): string;
    function RecordShare(const ARequestJson: string): string;
  end;

  { tokuly.engagement.v1.ReactionService }
  TReactionServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetReactionSettings(const ARequestJson: string): string;
    function ListMyReactions(const ARequestJson: string): string;
    function ListReactions(const ARequestJson: string): string;
    function RemoveReaction(const ARequestJson: string): string;
    function SetReaction(const ARequestJson: string): string;
    function UpdateReactionSettings(const ARequestJson: string): string;
  end;

  { tokuly.engagement.v1.ReportService }
  TReportServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateReport(const ARequestJson: string): string;
    function ListMyReports(const ARequestJson: string): string;
  end;

  { tokuly.federation.v1.FederationAdminService }
  TFederationAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ListInstanceActions(const ARequestJson: string): string;
    function ListInstances(const ARequestJson: string): string;
    function SetInstancePolicy(const ARequestJson: string): string;
  end;

  { tokuly.federation.v1.FederationService }
  TFederationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BlockRemoteAccount(const ARequestJson: string): string;
    function FollowRemoteAccount(const ARequestJson: string): string;
    function GetFederationSettings(const ARequestJson: string): string;
    function HideRemoteServer(const ARequestJson: string): string;
    function ListHiddenRemoteServers(const ARequestJson: string): string;
    function ListRemoteFollowers(const ARequestJson: string): string;
    function ListRemoteFollowing(const ARequestJson: string): string;
    function LookUpRemoteAccount(const ARequestJson: string): string;
    function RemoveRemoteFollower(const ARequestJson: string): string;
    function RotateFederationKey(const ARequestJson: string): string;
    function UnblockRemoteAccount(const ARequestJson: string): string;
    function UnfollowRemoteAccount(const ARequestJson: string): string;
    function UnhideRemoteServer(const ARequestJson: string): string;
    function UpdateFederationSettings(const ARequestJson: string): string;
  end;

  { tokuly.feed.v1.ActivityService }
  TActivityServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClearActivity(const ARequestJson: string): string;
    function DeleteActivity(const ARequestJson: string): string;
    function GetActivityPreferences(const ARequestJson: string): string;
    function ListFriendsActivity(const ARequestJson: string): string;
    function ListMyActivity(const ARequestJson: string): string;
    function ListUserActivity(const ARequestJson: string): string;
    function SetActivityKindVisibility(const ARequestJson: string): string;
  end;

  { tokuly.feed.v1.HomeFeedService }
  THomeFeedServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ListHomeFeed(const ARequestJson: string): string;
  end;

  { tokuly.feed.v1.MapStoryService }
  TMapStoryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetMapStoryTray(const ARequestJson: string): string;
    function ListMapStories(const ARequestJson: string): string;
    function MarkMapStorySeen(const ARequestJson: string): string;
  end;

  { tokuly.feed.v1.NewsAdminService }
  TNewsAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateNewsSource(const ARequestJson: string): string;
    function DeleteNewsSource(const ARequestJson: string): string;
    function ListManagedNewsSources(const ARequestJson: string): string;
    function RefreshNewsSources(const ARequestJson: string): string;
    function RemoveNewsArticle(const ARequestJson: string): string;
    function UpdateNewsSource(const ARequestJson: string): string;
  end;

  { tokuly.feed.v1.NewsService }
  TNewsServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetNewsArticle(const ARequestJson: string): string;
    function GetNewsTrainingConsent(const ARequestJson: string): string;
    function ListNews(const ARequestJson: string): string;
    function ListNewsSources(const ARequestJson: string): string;
    function ListNewsTags(const ARequestJson: string): string;
    function RecordNewsClick(const ARequestJson: string): string;
    function ResetNewsInterests(const ARequestJson: string): string;
    function SendNewsFeedback(const ARequestJson: string): string;
    function SetNewsTrainingConsent(const ARequestJson: string): string;
  end;

  { tokuly.feed.v1.RecapService }
  TRecapServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetRecap(const ARequestJson: string): string;
  end;

  { tokuly.geo.v1.FootprintService }
  TFootprintServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetCells(const ARequestJson: string): string;
    function GetLeaderboard(const ARequestJson: string): string;
    function GetRecap(const ARequestJson: string): string;
    function GetStats(const ARequestJson: string): string;
  end;

  { tokuly.geo.v1.HistoryService }
  THistoryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function DeleteHistory(const ARequestJson: string): string;
    function GetDay(const ARequestJson: string): string;
    function GetRoute(const ARequestJson: string): string;
    function GetStats(const ARequestJson: string): string;
    function ListActiveDays(const ARequestJson: string): string;
    function ListNights(const ARequestJson: string): string;
    function ListVisits(const ARequestJson: string): string;
    function SetDayMemo(const ARequestJson: string): string;
  end;

  { tokuly.geo.v1.ImportService }
  TImportServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelImport(const ARequestJson: string): string;
    function GetImport(const ARequestJson: string): string;
    function ListImports(const ARequestJson: string): string;
    function SetImportShared(const ARequestJson: string): string;
    function StartImport(const ARequestJson: string): string;
    function UndoImport(const ARequestJson: string): string;
  end;

  { tokuly.geo.v1.LocationService }
  TLocationServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateLiveShare(const ARequestJson: string): string;
    function GetGhostSettings(const ARequestJson: string): string;
    function GetLiveShare(const ARequestJson: string): string;
    function GetMyLocation(const ARequestJson: string): string;
    function ListFriendLocations(const ARequestJson: string): string;
    function ListGatherings(const ARequestJson: string): string;
    function ListLiveShares(const ARequestJson: string): string;
    function ReportLocations(const ARequestJson: string): string;
    function RevokeLiveShare(const ARequestJson: string): string;
    function SetGhostMode(const ARequestJson: string): string;
    function StopSharing(const ARequestJson: string): string;
    procedure WatchFriendLocations(const ARequestJson: string;
      AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
    procedure WatchLiveShare(const ARequestJson: string;
      AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
  end;

  { tokuly.geo.v1.PlaceService }
  TPlaceServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CheckIn(const ARequestJson: string): string;
    function CreatePlace(const ARequestJson: string): string;
    function DeletePlace(const ARequestJson: string): string;
    function DismissPlaceSuggestion(const ARequestJson: string): string;
    function GetPlace(const ARequestJson: string): string;
    function ListMyPlaces(const ARequestJson: string): string;
    function ListPlaceSuggestions(const ARequestJson: string): string;
    function ListSavedPlaces(const ARequestJson: string): string;
    function ReverseGeocode(const ARequestJson: string): string;
    function SavePlace(const ARequestJson: string): string;
    function SearchPlaces(const ARequestJson: string): string;
    function UnsavePlace(const ARequestJson: string): string;
    function UpdatePlace(const ARequestJson: string): string;
  end;

  { tokuly.geo.v1.SafetyService }
  TSafetyServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreatePlaceAlert(const ARequestJson: string): string;
    function DeletePlaceAlert(const ARequestJson: string): string;
    function GetActiveSos(const ARequestJson: string): string;
    function ListPlaceAlerts(const ARequestJson: string): string;
    function ResolveSos(const ARequestJson: string): string;
    function RespondPlaceAlert(const ARequestJson: string): string;
    function TriggerSos(const ARequestJson: string): string;
  end;

  { tokuly.geo.v1.TripService }
  TTripServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function EndTrip(const ARequestJson: string): string;
    function GetDirections(const ARequestJson: string): string;
    function GetTrip(const ARequestJson: string): string;
    function ListActiveTrips(const ARequestJson: string): string;
    function StartTrip(const ARequestJson: string): string;
  end;

  { tokuly.identity.v1.AccountService }
  TAccountServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BeginConnection(const ARequestJson: string): string;
    function BeginTotpSetup(const ARequestJson: string): string;
    function CancelAccountDeletion(const ARequestJson: string): string;
    function ChangeEmail(const ARequestJson: string): string;
    function ChangePassword(const ARequestJson: string): string;
    function DeleteConnection(const ARequestJson: string): string;
    function DeletePasskey(const ARequestJson: string): string;
    function DisableTotp(const ARequestJson: string): string;
    function EnableTotp(const ARequestJson: string): string;
    function FinishConnection(const ARequestJson: string): string;
    function GetMe(const ARequestJson: string): string;
    function GetSettings(const ARequestJson: string): string;
    function ListConnections(const ARequestJson: string): string;
    function ListPasskeys(const ARequestJson: string): string;
    function ListSecurityEvents(const ARequestJson: string): string;
    function ListSessions(const ARequestJson: string): string;
    function PinSong(const ARequestJson: string): string;
    function RecheckProfileLinks(const ARequestJson: string): string;
    function RequestAccountDeletion(const ARequestJson: string): string;
    function RequestDataExport(const ARequestJson: string): string;
    function RevokeSession(const ARequestJson: string): string;
    function SetBirthdate(const ARequestJson: string): string;
    function SetStatus(const ARequestJson: string): string;
    function UpdateProfile(const ARequestJson: string): string;
    function UpdateProfileExtras(const ARequestJson: string): string;
    function UpdateSettings(const ARequestJson: string): string;
  end;

  { tokuly.identity.v1.AuthService }
  TAuthServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ApproveDeviceLogin(const ARequestJson: string): string;
    function BeginPasskeyRegistration(const ARequestJson: string): string;
    function BeginPasskeySignIn(const ARequestJson: string): string;
    function CheckHandle(const ARequestJson: string): string;
    function CreateWebHandoff(const ARequestJson: string): string;
    function FinishPasskeyRegistration(const ARequestJson: string): string;
    function FinishPasskeySignIn(const ARequestJson: string): string;
    function GetAuthCapabilities(const ARequestJson: string): string;
    function GetDeviceLogin(const ARequestJson: string): string;
    function ListDeviceAccounts(const ARequestJson: string): string;
    function PollDeviceLogin(const ARequestJson: string): string;
    function RefreshToken(const ARequestJson: string): string;
    function RemoveDeviceAccount(const ARequestJson: string): string;
    function RequestEmailVerification(const ARequestJson: string): string;
    function RequestPasswordReset(const ARequestJson: string): string;
    function ResetPassword(const ARequestJson: string): string;
    function SignIn(const ARequestJson: string): string;
    function SignOut(const ARequestJson: string): string;
    function SignUp(const ARequestJson: string): string;
    function StartDeviceLogin(const ARequestJson: string): string;
    function SwitchAccount(const ARequestJson: string): string;
    function VerifyEmail(const ARequestJson: string): string;
  end;

  { tokuly.identity.v1.ProfileService }
  TProfileServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BatchGetUsers(const ARequestJson: string): string;
    function GetProfile(const ARequestJson: string): string;
    function GetProfileViews(const ARequestJson: string): string;
    function ListProfilePrompts(const ARequestJson: string): string;
    function RecordProfileView(const ARequestJson: string): string;
    function SearchUsers(const ARequestJson: string): string;
    function SuggestProfileTags(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.ClipService }
  TLiveClipServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateClip(const ARequestJson: string): string;
    function DeleteClip(const ARequestJson: string): string;
    function GetClip(const ARequestJson: string): string;
    function ListClips(const ARequestJson: string): string;
    function UpdateClip(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.LiveAnalyticsService }
  TLiveAnalyticsServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetRealtimeStats(const ARequestJson: string): string;
    function GetStreamAnalytics(const ARequestJson: string): string;
    function ListStreamReports(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.LiveChatService }
  TLiveChatServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddModerator(const ARequestJson: string): string;
    function DeleteChatMessage(const ARequestJson: string): string;
    function GetBannedWords(const ARequestJson: string): string;
    function ListChatMessages(const ARequestJson: string): string;
    function ListChatReplay(const ARequestJson: string): string;
    function ListChatRestrictions(const ARequestJson: string): string;
    function ListModerators(const ARequestJson: string): string;
    function PinChatMessage(const ARequestJson: string): string;
    function RemoveModerator(const ARequestJson: string): string;
    function RestrictChatUser(const ARequestJson: string): string;
    function SendChatMessage(const ARequestJson: string): string;
    function SetBannedWords(const ARequestJson: string): string;
    function UnpinChatMessage(const ARequestJson: string): string;
    function UnrestrictChatUser(const ARequestJson: string): string;
    function UpdateChatSettings(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.LiveGiftService }
  TLiveGiftServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetGiftTiers(const ARequestJson: string): string;
    function ListReceivedGifts(const ARequestJson: string): string;
    function ListSentGifts(const ARequestJson: string): string;
    function ListTopSupporters(const ARequestJson: string): string;
    function SendGift(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.LivePollService }
  TLivePollServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreatePoll(const ARequestJson: string): string;
    function EndPoll(const ARequestJson: string): string;
    function ListPolls(const ARequestJson: string): string;
    function VotePoll(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.LiveStreamService }
  TLiveStreamServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateStream(const ARequestJson: string): string;
    function DeleteStream(const ARequestJson: string): string;
    function EndStream(const ARequestJson: string): string;
    function GetIngestInfo(const ARequestJson: string): string;
    function GetRaidSettings(const ARequestJson: string): string;
    function GetStream(const ARequestJson: string): string;
    function ListChannelStreams(const ARequestJson: string): string;
    function ListFriendStreams(const ARequestJson: string): string;
    function ListLiveStreams(const ARequestJson: string): string;
    function ListSubscribedStreams(const ARequestJson: string): string;
    function ListUpcomingStreams(const ARequestJson: string): string;
    function ListViewers(const ARequestJson: string): string;
    function RaidStream(const ARequestJson: string): string;
    function ReportWatching(const ARequestJson: string): string;
    function RotateStreamKey(const ARequestJson: string): string;
    function SetRaidSettings(const ARequestJson: string): string;
    function SetReminder(const ARequestJson: string): string;
    function StartStream(const ARequestJson: string): string;
    function UpdateStream(const ARequestJson: string): string;
  end;

  { tokuly.live.v1.OverlayService }
  TOverlayServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateOverlay(const ARequestJson: string): string;
    function DeleteOverlay(const ARequestJson: string): string;
    function GetOverlay(const ARequestJson: string): string;
    function ListOverlayPresets(const ARequestJson: string): string;
    function ListOverlays(const ARequestJson: string): string;
    function RotateOverlayToken(const ARequestJson: string): string;
    function SendTestAlert(const ARequestJson: string): string;
    function UpdateOverlay(const ARequestJson: string): string;
  end;

  { tokuly.media.v1.MediaService }
  TMediaServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AbortUpload(const ARequestJson: string): string;
    function BatchGetAssets(const ARequestJson: string): string;
    function CompleteUpload(const ARequestJson: string): string;
    function CreateUpload(const ARequestJson: string): string;
    function DeleteAsset(const ARequestJson: string): string;
    function GetAsset(const ARequestJson: string): string;
    function GetLinkPreview(const ARequestJson: string): string;
    function GetUploadParts(const ARequestJson: string): string;
    procedure WatchAsset(const ARequestJson: string;
      AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
  end;

  { tokuly.moments.v1.MomentAdminService }
  TMomentAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ListPromptRegions(const ARequestJson: string): string;
    function SendPromptNow(const ARequestJson: string): string;
  end;

  { tokuly.moments.v1.MomentReactionService }
  TMomentReactionServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function DeleteRealmoji(const ARequestJson: string): string;
    function ListReactions(const ARequestJson: string): string;
    function ListRealmojis(const ARequestJson: string): string;
    function React(const ARequestJson: string): string;
    function RemoveReaction(const ARequestJson: string): string;
    function SetRealmoji(const ARequestJson: string): string;
  end;

  { tokuly.moments.v1.MomentService }
  TMomentServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function DeleteMoment(const ARequestJson: string): string;
    function GetCalendar(const ARequestJson: string): string;
    function GetMoment(const ARequestJson: string): string;
    function GetMomentSettings(const ARequestJson: string): string;
    function GetToday(const ARequestJson: string): string;
    function ListFriendMoments(const ARequestJson: string): string;
    function ListMapMoments(const ARequestJson: string): string;
    function PostMoment(const ARequestJson: string): string;
    function UpdateMomentSettings(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.AntennaService }
  TAntennaServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateAntenna(const ARequestJson: string): string;
    function DeleteAntenna(const ARequestJson: string): string;
    function GetAntenna(const ARequestJson: string): string;
    function GetAntennaTimeline(const ARequestJson: string): string;
    function ListAntennas(const ARequestJson: string): string;
    function UpdateAntenna(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.ClipService }
  TNotesClipServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddNoteToClip(const ARequestJson: string): string;
    function CreateClip(const ARequestJson: string): string;
    function DeleteClip(const ARequestJson: string): string;
    function GetClip(const ARequestJson: string): string;
    function GetClipNotes(const ARequestJson: string): string;
    function ListClips(const ARequestJson: string): string;
    function ListNoteClips(const ARequestJson: string): string;
    function RemoveNoteFromClip(const ARequestJson: string): string;
    function UpdateClip(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.NoteChannelService }
  TNoteChannelServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddChannelModerator(const ARequestJson: string): string;
    function ArchiveChannel(const ARequestJson: string): string;
    function CreateChannel(const ARequestJson: string): string;
    function FollowChannel(const ARequestJson: string): string;
    function GetChannel(const ARequestJson: string): string;
    function GetChannelTimeline(const ARequestJson: string): string;
    function ListChannelModerators(const ARequestJson: string): string;
    function ListChannels(const ARequestJson: string): string;
    function PinChannelNote(const ARequestJson: string): string;
    function RemoveChannelModerator(const ARequestJson: string): string;
    function RemoveChannelNote(const ARequestJson: string): string;
    function UnfollowChannel(const ARequestJson: string): string;
    function UnpinChannelNote(const ARequestJson: string): string;
    function UpdateChannel(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.NoteDraftService }
  TNoteDraftServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function DeleteDraft(const ARequestJson: string): string;
    function GetDraft(const ARequestJson: string): string;
    function ListDrafts(const ARequestJson: string): string;
    function PublishDraft(const ARequestJson: string): string;
    function SaveDraft(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.NoteListService }
  TNoteListServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddListMembers(const ARequestJson: string): string;
    function CreateList(const ARequestJson: string): string;
    function DeleteList(const ARequestJson: string): string;
    function FollowList(const ARequestJson: string): string;
    function GetList(const ARequestJson: string): string;
    function GetListTimeline(const ARequestJson: string): string;
    function LeaveList(const ARequestJson: string): string;
    function ListFollowedLists(const ARequestJson: string): string;
    function ListListMembers(const ARequestJson: string): string;
    function ListLists(const ARequestJson: string): string;
    function ListListsContainingMe(const ARequestJson: string): string;
    function RemoveListMembers(const ARequestJson: string): string;
    function UnfollowList(const ARequestJson: string): string;
    function UpdateList(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.NoteMuteService }
  TNoteMuteServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetMuteSettings(const ARequestJson: string): string;
    function HideRenotesFrom(const ARequestJson: string): string;
    function MuteThread(const ARequestJson: string): string;
    function ShowRenotesFrom(const ARequestJson: string): string;
    function UnmuteThread(const ARequestJson: string): string;
    function UpdateMutedWords(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.NoteService }
  TNoteServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AgreeToNoteRules(const ARequestJson: string): string;
    function BatchGetNotes(const ARequestJson: string): string;
    function CreateNote(const ARequestJson: string): string;
    function DeleteNote(const ARequestJson: string): string;
    function EditNote(const ARequestJson: string): string;
    function GetFollowingTimeline(const ARequestJson: string): string;
    function GetGlobalTimeline(const ARequestJson: string): string;
    function GetHashtagTimeline(const ARequestJson: string): string;
    function GetHomeTimeline(const ARequestJson: string): string;
    function GetMentionsTimeline(const ARequestJson: string): string;
    function GetNote(const ARequestJson: string): string;
    function GetNoteAnalytics(const ARequestJson: string): string;
    function GetNoteRules(const ARequestJson: string): string;
    function GetNoteThread(const ARequestJson: string): string;
    function GetUserTimeline(const ARequestJson: string): string;
    function LikeNote(const ARequestJson: string): string;
    function ListNoteEdits(const ARequestJson: string): string;
    function ListNoteLikers(const ARequestJson: string): string;
    function ListNoteQuotes(const ARequestJson: string): string;
    function ListNoteRenoters(const ARequestJson: string): string;
    function ListTrendingHashtags(const ARequestJson: string): string;
    function ListTrendingNotes(const ARequestJson: string): string;
    function PinNote(const ARequestJson: string): string;
    function RecordNoteViews(const ARequestJson: string): string;
    function RedraftNote(const ARequestJson: string): string;
    function RenoteNote(const ARequestJson: string): string;
    function SearchHashtags(const ARequestJson: string): string;
    function SetNoteVisibility(const ARequestJson: string): string;
    function UndoRenote(const ARequestJson: string): string;
    function UnlikeNote(const ARequestJson: string): string;
    function UnpinNote(const ARequestJson: string): string;
    function VotePoll(const ARequestJson: string): string;
  end;

  { tokuly.notes.v1.StoryService }
  TStoryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateHighlight(const ARequestJson: string): string;
    function CreateStory(const ARequestJson: string): string;
    function DeleteHighlight(const ARequestJson: string): string;
    function DeleteStory(const ARequestJson: string): string;
    function GetHighlight(const ARequestJson: string): string;
    function GetStory(const ARequestJson: string): string;
    function GetStoryCalendar(const ARequestJson: string): string;
    function GetStoryTray(const ARequestJson: string): string;
    function ListArchivedStories(const ARequestJson: string): string;
    function ListHighlights(const ARequestJson: string): string;
    function ListStoryViewers(const ARequestJson: string): string;
    function ListUserStories(const ARequestJson: string): string;
    function MarkStoryViewed(const ARequestJson: string): string;
    function ReactToStory(const ARequestJson: string): string;
    function RemoveStoryReaction(const ARequestJson: string): string;
    function ReorderHighlights(const ARequestJson: string): string;
    function UpdateHighlight(const ARequestJson: string): string;
  end;

  { tokuly.notify.v1.InboxService }
  TInboxServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClearNotifications(const ARequestJson: string): string;
    function DeleteNotifications(const ARequestJson: string): string;
    function GetUnreadCount(const ARequestJson: string): string;
    function ListNotifications(const ARequestJson: string): string;
    function MarkRead(const ARequestJson: string): string;
  end;

  { tokuly.notify.v1.PreferencesService }
  TPreferencesServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetPreferences(const ARequestJson: string): string;
    function ListMutedUsers(const ARequestJson: string): string;
    function MuteUser(const ARequestJson: string): string;
    function PausePush(const ARequestJson: string): string;
    function ResumePush(const ARequestJson: string): string;
    function UnmuteUser(const ARequestJson: string): string;
    function UpdatePreferences(const ARequestJson: string): string;
  end;

  { tokuly.notify.v1.PushService }
  TPushServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetPushConfig(const ARequestJson: string): string;
    function ListDevices(const ARequestJson: string): string;
    function RegisterDevice(const ARequestJson: string): string;
    function SendTestPush(const ARequestJson: string): string;
    function UnregisterDevice(const ARequestJson: string): string;
  end;

  { tokuly.plans.v1.AnniversaryService }
  TAnniversaryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateCountdown(const ARequestJson: string): string;
    function DeleteCountdown(const ARequestJson: string): string;
    function EndAnniversary(const ARequestJson: string): string;
    function GetCountdown(const ARequestJson: string): string;
    function GetPlansSettings(const ARequestJson: string): string;
    function InviteCouple(const ARequestJson: string): string;
    function ListAnniversaries(const ARequestJson: string): string;
    function ListBirthdays(const ARequestJson: string): string;
    function ListCountdowns(const ARequestJson: string): string;
    function RespondCoupleInvite(const ARequestJson: string): string;
    function StartFriendshipCounter(const ARequestJson: string): string;
    function UpdateAnniversary(const ARequestJson: string): string;
    function UpdateCountdown(const ARequestJson: string): string;
    function UpdatePlansSettings(const ARequestJson: string): string;
  end;

  { tokuly.plans.v1.CalendarService }
  TCalendarServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetCalendar(const ARequestJson: string): string;
  end;

  { tokuly.plans.v1.FreeService }
  TFreeServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AnswerFreeStatus(const ARequestJson: string): string;
    function ClearFreeStatus(const ARequestJson: string): string;
    function GetFreeStatus(const ARequestJson: string): string;
    function ListFreeAlerts(const ARequestJson: string): string;
    function ListFreeAnswers(const ARequestJson: string): string;
    function ListFreeFriends(const ARequestJson: string): string;
    function SetFreeAlert(const ARequestJson: string): string;
    function SetFreeStatus(const ARequestJson: string): string;
  end;

  { tokuly.plans.v1.PlanService }
  TPlanServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddChecklistItem(const ARequestJson: string): string;
    function AddExpense(const ARequestJson: string): string;
    function CancelPlan(const ARequestJson: string): string;
    function CreatePlan(const ARequestJson: string): string;
    function GetPlan(const ARequestJson: string): string;
    function GetSplit(const ARequestJson: string): string;
    function InviteToPlan(const ARequestJson: string): string;
    function LeavePlan(const ARequestJson: string): string;
    function ListExpenses(const ARequestJson: string): string;
    function ListPlans(const ARequestJson: string): string;
    function RemoveChecklistItem(const ARequestJson: string): string;
    function RemoveExpense(const ARequestJson: string): string;
    function RemovePlanParticipant(const ARequestJson: string): string;
    function RemoveSettlement(const ARequestJson: string): string;
    function RespondToPlan(const ARequestJson: string): string;
    function SetPlanRole(const ARequestJson: string): string;
    function SettleTransfer(const ARequestJson: string): string;
    function UpdateChecklistItem(const ARequestJson: string): string;
    function UpdateExpense(const ARequestJson: string): string;
    function UpdatePlan(const ARequestJson: string): string;
  end;

  { tokuly.plans.v1.PollService }
  TPollServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AnswerPoll(const ARequestJson: string): string;
    function ClosePoll(const ARequestJson: string): string;
    function CreatePoll(const ARequestJson: string): string;
    function DeletePoll(const ARequestJson: string): string;
    function FinalizePoll(const ARequestJson: string): string;
    function GetPoll(const ARequestJson: string): string;
    function InviteToPoll(const ARequestJson: string): string;
    function LeavePoll(const ARequestJson: string): string;
    function ListPolls(const ARequestJson: string): string;
    function RemindPollParticipants(const ARequestJson: string): string;
    function RemovePollParticipant(const ARequestJson: string): string;
    function ReopenPoll(const ARequestJson: string): string;
    function UpdatePoll(const ARequestJson: string): string;
  end;

  { tokuly.quest.v1.BadgeService }
  TBadgeServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetBadge(const ARequestJson: string): string;
    function ListBadgeCatalog(const ARequestJson: string): string;
    function ListUserBadges(const ARequestJson: string): string;
    function SetShowcase(const ARequestJson: string): string;
    function SetTitle(const ARequestJson: string): string;
  end;

  { tokuly.quest.v1.LeaderboardService }
  TLeaderboardServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetLeaderboard(const ARequestJson: string): string;
    function GetSeason(const ARequestJson: string): string;
    function ListLeaderboards(const ARequestJson: string): string;
    function ListSeasonResults(const ARequestJson: string): string;
  end;

  { tokuly.quest.v1.MissionService }
  TMissionServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClaimMission(const ARequestJson: string): string;
    function ListMissions(const ARequestJson: string): string;
    function RerollMission(const ARequestJson: string): string;
  end;

  { tokuly.quest.v1.QuestAdminService }
  TQuestAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AwardBadge(const ARequestJson: string): string;
    function ListBadgeActions(const ARequestJson: string): string;
    function RevokeBadge(const ARequestJson: string): string;
  end;

  { tokuly.quest.v1.QuestService }
  TQuestServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetPreferences(const ARequestJson: string): string;
    function GetProfile(const ARequestJson: string): string;
    function GetProgress(const ARequestJson: string): string;
    function ListEarningRules(const ARequestJson: string): string;
    function ListXpHistory(const ARequestJson: string): string;
    function UpdatePreferences(const ARequestJson: string): string;
  end;

  { tokuly.quest.v1.StreakService }
  TStreakServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetStreak(const ARequestJson: string): string;
    function ListStreaks(const ARequestJson: string): string;
    function RestoreStreak(const ARequestJson: string): string;
  end;

  { tokuly.realtime.v1.RealtimeService }
  TRealtimeServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetEndpoints(const ARequestJson: string): string;
  end;

  { tokuly.school.v1.AssignmentService }
  TAssignmentServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateAssignment(const ARequestJson: string): string;
    function DeleteAssignment(const ARequestJson: string): string;
    function ListAssignments(const ARequestJson: string): string;
    function UpdateAssignment(const ARequestJson: string): string;
  end;

  { tokuly.school.v1.ExamService }
  TExamServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateExam(const ARequestJson: string): string;
    function DeleteExam(const ARequestJson: string): string;
    function DeleteExamSubject(const ARequestJson: string): string;
    function GetExam(const ARequestJson: string): string;
    function ListExams(const ARequestJson: string): string;
    function PutExamSubject(const ARequestJson: string): string;
    function SetExamResult(const ARequestJson: string): string;
    function UpdateExam(const ARequestJson: string): string;
  end;

  { tokuly.school.v1.SchoolService }
  TSchoolServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetSchoolSettings(const ARequestJson: string): string;
    function UpdateSchoolSettings(const ARequestJson: string): string;
  end;

  { tokuly.school.v1.StudyRoomService }
  TStudyRoomServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CloseStudyRoom(const ARequestJson: string): string;
    function ControlStudyRoomTimer(const ARequestJson: string): string;
    function CreateStudyRoom(const ARequestJson: string): string;
    function GetStudyRoom(const ARequestJson: string): string;
    function InviteToStudyRoom(const ARequestJson: string): string;
    function JoinStudyRoom(const ARequestJson: string): string;
    function LeaveStudyRoom(const ARequestJson: string): string;
    function ListStudyRooms(const ARequestJson: string): string;
    function RemoveStudyRoomMember(const ARequestJson: string): string;
    function SendStudyRoomReaction(const ARequestJson: string): string;
    function SetStudyRoomSubject(const ARequestJson: string): string;
    function UninviteFromStudyRoom(const ARequestJson: string): string;
    function UpdateStudyRoom(const ARequestJson: string): string;
  end;

  { tokuly.school.v1.StudyService }
  TStudyServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CheerStudy(const ARequestJson: string): string;
    function DeleteStudySession(const ARequestJson: string): string;
    function GetCurrentStudySession(const ARequestJson: string): string;
    function GetStudyHeatmap(const ARequestJson: string): string;
    function GetStudyProgress(const ARequestJson: string): string;
    function GetStudyRanking(const ARequestJson: string): string;
    function GetStudySummary(const ARequestJson: string): string;
    function HeartbeatStudySession(const ARequestJson: string): string;
    function ListStudyCheers(const ARequestJson: string): string;
    function ListStudySessions(const ARequestJson: string): string;
    function ListStudyingFriends(const ARequestJson: string): string;
    function LogStudySession(const ARequestJson: string): string;
    function PauseStudySession(const ARequestJson: string): string;
    function ResumeStudySession(const ARequestJson: string): string;
    function SkipStudyPhase(const ARequestJson: string): string;
    function StartStudySession(const ARequestJson: string): string;
    function StopStudySession(const ARequestJson: string): string;
    function UpdateStudySession(const ARequestJson: string): string;
  end;

  { tokuly.school.v1.TimetableService }
  TTimetableServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CopyFriendTimetable(const ARequestJson: string): string;
    function CreateDayOverride(const ARequestJson: string): string;
    function CreateSubject(const ARequestJson: string): string;
    function CreateTerm(const ARequestJson: string): string;
    function CreateTimetableChange(const ARequestJson: string): string;
    function DeleteDayOverride(const ARequestJson: string): string;
    function DeleteSubject(const ARequestJson: string): string;
    function DeleteTerm(const ARequestJson: string): string;
    function DeleteTimetableChange(const ARequestJson: string): string;
    function DeleteTimetableEntries(const ARequestJson: string): string;
    function FindCommonFreePeriods(const ARequestJson: string): string;
    function GetDay(const ARequestJson: string): string;
    function GetFriendTimetable(const ARequestJson: string): string;
    function GetNow(const ARequestJson: string): string;
    function GetTerm(const ARequestJson: string): string;
    function ListDays(const ARequestJson: string): string;
    function ListFriendTimetables(const ARequestJson: string): string;
    function ListLayoutPresets(const ARequestJson: string): string;
    function ListSubjects(const ARequestJson: string): string;
    function ListTerms(const ARequestJson: string): string;
    function PutTimetableEntries(const ARequestJson: string): string;
    function UpdateSubject(const ARequestJson: string): string;
    function UpdateTerm(const ARequestJson: string): string;
  end;

  { tokuly.search.v1.SearchAdminService }
  TSearchAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddBlockedTerm(const ARequestJson: string): string;
    function DeleteDocument(const ARequestJson: string): string;
    function DeleteSynonymGroup(const ARequestJson: string): string;
    function GetIndexStats(const ARequestJson: string): string;
    function ListBlockedTerms(const ARequestJson: string): string;
    function ListSynonymGroups(const ARequestJson: string): string;
    function Reindex(const ARequestJson: string): string;
    function RemoveBlockedTerm(const ARequestJson: string): string;
    function SaveSynonymGroup(const ARequestJson: string): string;
  end;

  { tokuly.search.v1.SearchService }
  TSearchServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClearRecentSearches(const ARequestJson: string): string;
    function DeleteRecentSearch(const ARequestJson: string): string;
    function GetTrending(const ARequestJson: string): string;
    function ListRecentSearches(const ARequestJson: string): string;
    function Search(const ARequestJson: string): string;
    function SetHistoryPaused(const ARequestJson: string): string;
    function Suggest(const ARequestJson: string): string;
  end;

  { tokuly.shorts.v1.ShortAnalyticsService }
  TShortAnalyticsServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetChannelShortsAnalytics(const ARequestJson: string): string;
    function GetShortAnalytics(const ARequestJson: string): string;
  end;

  { tokuly.shorts.v1.ShortDiscoveryService }
  TShortDiscoveryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetHashtag(const ARequestJson: string): string;
    function GetSound(const ARequestJson: string): string;
    function ListChannelShorts(const ARequestJson: string): string;
    function ListHashtagShorts(const ARequestJson: string): string;
    function ListSoundShorts(const ARequestJson: string): string;
    function ListTrendingHashtags(const ARequestJson: string): string;
    function ListUserShorts(const ARequestJson: string): string;
    function SuggestHashtags(const ARequestJson: string): string;
    function SuggestSounds(const ARequestJson: string): string;
  end;

  { tokuly.shorts.v1.ShortFeedService }
  TShortFeedServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetFollowingFeed(const ARequestJson: string): string;
    function GetForYouFeed(const ARequestJson: string): string;
    function GetFriendsFeed(const ARequestJson: string): string;
    function MarkNotInterested(const ARequestJson: string): string;
    function ReportPlayback(const ARequestJson: string): string;
    function UndoNotInterested(const ARequestJson: string): string;
  end;

  { tokuly.shorts.v1.ShortService }
  TShortServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BatchGetShorts(const ARequestJson: string): string;
    function CreateShort(const ARequestJson: string): string;
    function DeleteShort(const ARequestJson: string): string;
    function GetShort(const ARequestJson: string): string;
    function ListLikedShorts(const ARequestJson: string): string;
    function ListMyShorts(const ARequestJson: string): string;
    function ListRemixes(const ARequestJson: string): string;
    function ListSavedShorts(const ARequestJson: string): string;
    function PinShort(const ARequestJson: string): string;
    function SaveShort(const ARequestJson: string): string;
    function ShareShort(const ARequestJson: string): string;
    function UnpinShort(const ARequestJson: string): string;
    function UnsaveShort(const ARequestJson: string): string;
    function UpdateShort(const ARequestJson: string): string;
  end;

  { tokuly.social.v1.CircleService }
  TCircleServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddCircleMembers(const ARequestJson: string): string;
    function CreateCircle(const ARequestJson: string): string;
    function DeleteCircle(const ARequestJson: string): string;
    function GetCircle(const ARequestJson: string): string;
    function ListCircleCandidates(const ARequestJson: string): string;
    function ListCircleMembers(const ARequestJson: string): string;
    function ListCircles(const ARequestJson: string): string;
    function RemoveCircleMembers(const ARequestJson: string): string;
    function ReorderCircles(const ARequestJson: string): string;
    function UpdateCircle(const ARequestJson: string): string;
  end;

  { tokuly.social.v1.FollowService }
  TFollowServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelFollowRequest(const ARequestJson: string): string;
    function DismissFollowSuggestion(const ARequestJson: string): string;
    function Follow(const ARequestJson: string): string;
    function GetFollowSettings(const ARequestJson: string): string;
    function GetFollowSummary(const ARequestJson: string): string;
    function ListFollowRequests(const ARequestJson: string): string;
    function ListFollowSuggestions(const ARequestJson: string): string;
    function ListFollows(const ARequestJson: string): string;
    function RemoveFollower(const ARequestJson: string): string;
    function RespondFollowRequest(const ARequestJson: string): string;
    function Unfollow(const ARequestJson: string): string;
    function UpdateFollowPrefs(const ARequestJson: string): string;
    function UpdateFollowSettings(const ARequestJson: string): string;
  end;

  { tokuly.social.v1.FriendService }
  TFriendServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function BlockUser(const ARequestJson: string): string;
    function CancelFriendRequest(const ARequestJson: string): string;
    procedure DiscoverNearby(const ARequestJson: string;
      AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
    function DismissSuggestion(const ARequestJson: string): string;
    function GetFriendship(const ARequestJson: string): string;
    function GetMyInvite(const ARequestJson: string): string;
    function ListBestFriends(const ARequestJson: string): string;
    function ListBlockedUsers(const ARequestJson: string): string;
    function ListFriendRequests(const ARequestJson: string): string;
    function ListFriends(const ARequestJson: string): string;
    function ListIntros(const ARequestJson: string): string;
    function ListSuggestions(const ARequestJson: string): string;
    function MatchContacts(const ARequestJson: string): string;
    function RemoveFriend(const ARequestJson: string): string;
    function ResetMyInvite(const ARequestJson: string): string;
    function ResolveInvite(const ARequestJson: string): string;
    function RespondFriendRequest(const ARequestJson: string): string;
    function SendFriendRequest(const ARequestJson: string): string;
    function UnblockUser(const ARequestJson: string): string;
    function UpdateFriendPrefs(const ARequestJson: string): string;
  end;

  { tokuly.social.v1.InteractionService }
  TInteractionServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AckMapReactions(const ARequestJson: string): string;
    function Bump(const ARequestJson: string): string;
    function Buzz(const ARequestJson: string): string;
    function GetMapViews(const ARequestJson: string): string;
    function Knock(const ARequestJson: string): string;
    function ListBumps(const ARequestJson: string): string;
    function ListPendingMapReactions(const ARequestJson: string): string;
    function RecordMapView(const ARequestJson: string): string;
    function SendMapReaction(const ARequestJson: string): string;
  end;

  { tokuly.spaces.v1.HangoutService }
  THangoutServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateHangout(const ARequestJson: string): string;
    function DeleteHangout(const ARequestJson: string): string;
    function GetHangout(const ARequestJson: string): string;
    function InviteToHangout(const ARequestJson: string): string;
    function JoinHangout(const ARequestJson: string): string;
    function LeaveHangout(const ARequestJson: string): string;
    function ListHangouts(const ARequestJson: string): string;
    function QuitHangout(const ARequestJson: string): string;
    function RemoveHangoutMember(const ARequestJson: string): string;
    function RespondToHangoutInvite(const ARequestJson: string): string;
    function SetHangoutMuted(const ARequestJson: string): string;
    function TransferHangout(const ARequestJson: string): string;
    function UpdateHangout(const ARequestJson: string): string;
  end;

  { tokuly.spaces.v1.SpaceService }
  TSpaceServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelSpace(const ARequestJson: string): string;
    function CreateSpace(const ARequestJson: string): string;
    function DeleteSpace(const ARequestJson: string): string;
    function EndSpace(const ARequestJson: string): string;
    function GetSpace(const ARequestJson: string): string;
    function GetSpacesConfig(const ARequestJson: string): string;
    function InviteToSpace(const ARequestJson: string): string;
    function InviteToStage(const ARequestJson: string): string;
    function JoinSpace(const ARequestJson: string): string;
    function LeaveSpace(const ARequestJson: string): string;
    function ListBans(const ARequestJson: string): string;
    function ListFriendsInRooms(const ARequestJson: string): string;
    function ListLiveSpaces(const ARequestJson: string): string;
    function ListMySpaces(const ARequestJson: string): string;
    function ListParticipants(const ARequestJson: string): string;
    function ListPopularTags(const ARequestJson: string): string;
    function ListSpaceInvites(const ARequestJson: string): string;
    function ListUpcomingSpaces(const ARequestJson: string): string;
    function MoveToAudience(const ARequestJson: string): string;
    function MuteSpeaker(const ARequestJson: string): string;
    function RemoveParticipant(const ARequestJson: string): string;
    function RespondToStageInvite(const ARequestJson: string): string;
    function RevokeSpaceInvite(const ARequestJson: string): string;
    function SendReaction(const ARequestJson: string): string;
    function SetCohost(const ARequestJson: string): string;
    function SetHandRaised(const ARequestJson: string): string;
    function SetPin(const ARequestJson: string): string;
    function SetReminder(const ARequestJson: string): string;
    function StartSpace(const ARequestJson: string): string;
    function TransferHost(const ARequestJson: string): string;
    function UnbanUser(const ARequestJson: string): string;
    function UpdateSpace(const ARequestJson: string): string;
  end;

  { tokuly.stamp.v1.StampLibraryService }
  TStampLibraryServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClearRecentStamps(const ARequestJson: string): string;
    function CreatePersonalStamp(const ARequestJson: string): string;
    function CutOutSubject(const ARequestJson: string): string;
    function DeletePersonalStamp(const ARequestJson: string): string;
    function FavoriteStamp(const ARequestJson: string): string;
    function GetLibrary(const ARequestJson: string): string;
    function InstallPack(const ARequestJson: string): string;
    function ListFavoriteStamps(const ARequestJson: string): string;
    function ListInstalledPacks(const ARequestJson: string): string;
    function ListPersonalStamps(const ARequestJson: string): string;
    function ListPurchasedPacks(const ARequestJson: string): string;
    function ListRecentStamps(const ARequestJson: string): string;
    function ListUsageLog(const ARequestJson: string): string;
    function PurchasePack(const ARequestJson: string): string;
    function ReorderInstalledPacks(const ARequestJson: string): string;
    function ReorderPersonalStamps(const ARequestJson: string): string;
    function SaveStamp(const ARequestJson: string): string;
    function SearchLibraryStamps(const ARequestJson: string): string;
    function UnfavoriteStamp(const ARequestJson: string): string;
    function UninstallPack(const ARequestJson: string): string;
    function UpdatePersonalStamp(const ARequestJson: string): string;
  end;

  { tokuly.stamp.v1.StampReviewService }
  TStampReviewServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ApprovePack(const ARequestJson: string): string;
    function ListReviewQueue(const ARequestJson: string): string;
    function RejectPack(const ARequestJson: string): string;
    function SetCreatorTrusted(const ARequestJson: string): string;
    function SetPackFeatured(const ARequestJson: string): string;
  end;

  { tokuly.stamp.v1.StampStoreService }
  TStampStoreServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetPack(const ARequestJson: string): string;
    function GetStamp(const ARequestJson: string): string;
    function GetStoreHome(const ARequestJson: string): string;
    function ListCreatorPacks(const ARequestJson: string): string;
    function ListPopularTags(const ARequestJson: string): string;
    function ListStorePacks(const ARequestJson: string): string;
    function SearchPacks(const ARequestJson: string): string;
  end;

  { tokuly.stamp.v1.StampStudioService }
  TStampStudioServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddStamps(const ARequestJson: string): string;
    function CreatePack(const ARequestJson: string): string;
    function DeletePack(const ARequestJson: string): string;
    function GetCreatorProfile(const ARequestJson: string): string;
    function GetPackStats(const ARequestJson: string): string;
    function ListMyPacks(const ARequestJson: string): string;
    function RemoveStamp(const ARequestJson: string): string;
    function ReorderStamps(const ARequestJson: string): string;
    function SubmitPack(const ARequestJson: string): string;
    function UnpublishPack(const ARequestJson: string): string;
    function UpdatePack(const ARequestJson: string): string;
    function UpdateStamp(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.ChannelService }
  TChannelServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CheckChannelHandle(const ARequestJson: string): string;
    function CreateChannel(const ARequestJson: string): string;
    function DeleteChannel(const ARequestJson: string): string;
    function GetChannel(const ARequestJson: string): string;
    function GetChannelPage(const ARequestJson: string): string;
    function ListChannelVideos(const ARequestJson: string): string;
    function ListMyChannels(const ARequestJson: string): string;
    function ListRecommendedChannels(const ARequestJson: string): string;
    function ListSubscribers(const ARequestJson: string): string;
    function ListSubscriptions(const ARequestJson: string): string;
    function SetDefaultChannel(const ARequestJson: string): string;
    function Subscribe(const ARequestJson: string): string;
    function Unsubscribe(const ARequestJson: string): string;
    function UpdateChannel(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.PlaybackService }
  TPlaybackServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function ClearWatchHistory(const ARequestJson: string): string;
    function GetWatchHistorySettings(const ARequestJson: string): string;
    function ListWatchHistory(const ARequestJson: string): string;
    function RemoveWatchHistoryItem(const ARequestJson: string): string;
    function ReportPlayback(const ARequestJson: string): string;
    function SetWatchHistoryPaused(const ARequestJson: string): string;
    function StartPlayback(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.PlaylistService }
  TPlaylistServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddPlaylistItem(const ARequestJson: string): string;
    function CreatePlaylist(const ARequestJson: string): string;
    function DeletePlaylist(const ARequestJson: string): string;
    function GetPlaylist(const ARequestJson: string): string;
    function ListChannelPlaylists(const ARequestJson: string): string;
    function ListMyPlaylists(const ARequestJson: string): string;
    function ListPlaylistItems(const ARequestJson: string): string;
    function MovePlaylistItem(const ARequestJson: string): string;
    function RemovePlaylistItem(const ARequestJson: string): string;
    function UpdatePlaylist(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.StudioAnalyticsService }
  TStudioAnalyticsServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetChannelAnalytics(const ARequestJson: string): string;
    function GetRealtimeAnalytics(const ARequestJson: string): string;
    function GetVideoAnalytics(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.VideoFeedService }
  TVideoFeedServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function GetHomeFeed(const ARequestJson: string): string;
    function GetSubscriptionsFeed(const ARequestJson: string): string;
    function ListRelatedVideos(const ARequestJson: string): string;
    function ListTrending(const ARequestJson: string): string;
    function MarkNotInterested(const ARequestJson: string): string;
    function UndoNotInterested(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.VideoService }
  TVideoServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AddSubtitle(const ARequestJson: string): string;
    function BatchGetVideos(const ARequestJson: string): string;
    function CreateVideo(const ARequestJson: string): string;
    function DeleteSubtitle(const ARequestJson: string): string;
    function DeleteVideo(const ARequestJson: string): string;
    function GetVideo(const ARequestJson: string): string;
    function ListStudioVideos(const ARequestJson: string): string;
    function ListSubtitles(const ARequestJson: string): string;
    function PublishVideo(const ARequestJson: string): string;
    function RateVideo(const ARequestJson: string): string;
    function SuggestGames(const ARequestJson: string): string;
    function UnpublishVideo(const ARequestJson: string): string;
    function UpdateSubtitle(const ARequestJson: string): string;
    function UpdateVideo(const ARequestJson: string): string;
  end;

  { tokuly.video.v1.WatchPartyService }
  TWatchPartyServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CreateParty(const ARequestJson: string): string;
    function EndParty(const ARequestJson: string): string;
    function GetParty(const ARequestJson: string): string;
    function HeartbeatParty(const ARequestJson: string): string;
    function InviteToParty(const ARequestJson: string): string;
    function JoinParty(const ARequestJson: string): string;
    function LeaveParty(const ARequestJson: string): string;
    function PreviewParty(const ARequestJson: string): string;
    function RemovePartyMember(const ARequestJson: string): string;
    function SendPartyMessage(const ARequestJson: string): string;
    function SetPartyMemberRole(const ARequestJson: string): string;
    function SetPartyPlayback(const ARequestJson: string): string;
    function SetPartyVideo(const ARequestJson: string): string;
    function UpdateParty(const ARequestJson: string): string;
  end;

  { tokuly.wallet.v1.EarningsService }
  TEarningsServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelPayoutRequest(const ARequestJson: string): string;
    function GetEarningsSummary(const ARequestJson: string): string;
    function ListPayoutRequests(const ARequestJson: string): string;
    function RequestPayout(const ARequestJson: string): string;
  end;

  { tokuly.wallet.v1.WalletAdminService }
  TWalletAdminServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function AdjustBalance(const ARequestJson: string): string;
    function ApprovePayout(const ARequestJson: string): string;
    function GetPayoutRequest(const ARequestJson: string): string;
    function GetUserWallet(const ARequestJson: string): string;
    function ListAdjustments(const ARequestJson: string): string;
    function ListAllCoinPackages(const ARequestJson: string): string;
    function ListPayoutQueue(const ARequestJson: string): string;
    function ListUserLedgerEntries(const ARequestJson: string): string;
    function MarkPayoutPaid(const ARequestJson: string): string;
    function RejectPayout(const ARequestJson: string): string;
    function SaveCoinPackage(const ARequestJson: string): string;
  end;

  { tokuly.wallet.v1.WalletService }
  TWalletServiceClient = class(TObject)
  private
    FClient: TTokulyClient;
    FOwnsClient: Boolean;
  public
    constructor Create(AClient: TTokulyClient); overload;
    constructor Create(const ABaseURL: string; const AAccessToken: string = ''); overload;
    destructor Destroy; override;
    function CancelPurchase(const ARequestJson: string): string;
    function ClaimDailyBonus(const ARequestJson: string): string;
    function ConfirmPurchase(const ARequestJson: string): string;
    function GetBalance(const ARequestJson: string): string;
    function GetDailyBonus(const ARequestJson: string): string;
    function GetPurchase(const ARequestJson: string): string;
    function GetSpendingLimit(const ARequestJson: string): string;
    function ListCoinPackages(const ARequestJson: string): string;
    function ListLedgerEntries(const ARequestJson: string): string;
    function ListPurchases(const ARequestJson: string): string;
    function SetSpendingLimit(const ARequestJson: string): string;
    function StartPurchase(const ARequestJson: string): string;
  end;

implementation

{ TAnnouncementServiceClient }

constructor TAnnouncementServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAnnouncementServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAnnouncementServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAnnouncementServiceClient.CreateAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'CreateAnnouncement', '/tokuly.admin.v1.AnnouncementService/CreateAnnouncement', ARequestJson);
end;

function TAnnouncementServiceClient.DeleteAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'DeleteAnnouncement', '/tokuly.admin.v1.AnnouncementService/DeleteAnnouncement', ARequestJson);
end;

function TAnnouncementServiceClient.GetAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'GetAnnouncement', '/tokuly.admin.v1.AnnouncementService/GetAnnouncement', ARequestJson);
end;

function TAnnouncementServiceClient.GetManagedAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'GetManagedAnnouncement', '/tokuly.admin.v1.AnnouncementService/GetManagedAnnouncement', ARequestJson);
end;

function TAnnouncementServiceClient.ListAnnouncements(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'ListAnnouncements', '/tokuly.admin.v1.AnnouncementService/ListAnnouncements', ARequestJson);
end;

function TAnnouncementServiceClient.ListManagedAnnouncements(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'ListManagedAnnouncements', '/tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements', ARequestJson);
end;

function TAnnouncementServiceClient.PublishAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'PublishAnnouncement', '/tokuly.admin.v1.AnnouncementService/PublishAnnouncement', ARequestJson);
end;

function TAnnouncementServiceClient.UnpublishAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'UnpublishAnnouncement', '/tokuly.admin.v1.AnnouncementService/UnpublishAnnouncement', ARequestJson);
end;

function TAnnouncementServiceClient.UpdateAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.AnnouncementService', 'UpdateAnnouncement', '/tokuly.admin.v1.AnnouncementService/UpdateAnnouncement', ARequestJson);
end;

{ TFeatureFlagServiceClient }

constructor TFeatureFlagServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFeatureFlagServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFeatureFlagServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFeatureFlagServiceClient.CreateFlag(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.FeatureFlagService', 'CreateFlag', '/tokuly.admin.v1.FeatureFlagService/CreateFlag', ARequestJson);
end;

function TFeatureFlagServiceClient.DeleteFlag(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.FeatureFlagService', 'DeleteFlag', '/tokuly.admin.v1.FeatureFlagService/DeleteFlag', ARequestJson);
end;

function TFeatureFlagServiceClient.EvaluateFlags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.FeatureFlagService', 'EvaluateFlags', '/tokuly.admin.v1.FeatureFlagService/EvaluateFlags', ARequestJson);
end;

function TFeatureFlagServiceClient.ListFlags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.FeatureFlagService', 'ListFlags', '/tokuly.admin.v1.FeatureFlagService/ListFlags', ARequestJson);
end;

function TFeatureFlagServiceClient.UpdateFlag(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.FeatureFlagService', 'UpdateFlag', '/tokuly.admin.v1.FeatureFlagService/UpdateFlag', ARequestJson);
end;

{ TModerationServiceClient }

constructor TModerationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TModerationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TModerationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TModerationServiceClient.AddCaseNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'AddCaseNote', '/tokuly.admin.v1.ModerationService/AddCaseNote', ARequestJson);
end;

function TModerationServiceClient.AssignCase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'AssignCase', '/tokuly.admin.v1.ModerationService/AssignCase', ARequestJson);
end;

function TModerationServiceClient.GetCase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'GetCase', '/tokuly.admin.v1.ModerationService/GetCase', ARequestJson);
end;

function TModerationServiceClient.GetReportedProfile(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'GetReportedProfile', '/tokuly.admin.v1.ModerationService/GetReportedProfile', ARequestJson);
end;

function TModerationServiceClient.ListCaseReports(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'ListCaseReports', '/tokuly.admin.v1.ModerationService/ListCaseReports', ARequestJson);
end;

function TModerationServiceClient.ListCases(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'ListCases', '/tokuly.admin.v1.ModerationService/ListCases', ARequestJson);
end;

function TModerationServiceClient.ListModerationActions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'ListModerationActions', '/tokuly.admin.v1.ModerationService/ListModerationActions', ARequestJson);
end;

function TModerationServiceClient.ReopenCase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'ReopenCase', '/tokuly.admin.v1.ModerationService/ReopenCase', ARequestJson);
end;

function TModerationServiceClient.ResolveCase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'ResolveCase', '/tokuly.admin.v1.ModerationService/ResolveCase', ARequestJson);
end;

function TModerationServiceClient.TakedownContent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ModerationService', 'TakedownContent', '/tokuly.admin.v1.ModerationService/TakedownContent', ARequestJson);
end;

{ TServerSettingsServiceClient }

constructor TServerSettingsServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TServerSettingsServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TServerSettingsServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TServerSettingsServiceClient.ExportServerSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ServerSettingsService', 'ExportServerSettings', '/tokuly.admin.v1.ServerSettingsService/ExportServerSettings', ARequestJson);
end;

function TServerSettingsServiceClient.ListServerSettingChanges(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ServerSettingsService', 'ListServerSettingChanges', '/tokuly.admin.v1.ServerSettingsService/ListServerSettingChanges', ARequestJson);
end;

function TServerSettingsServiceClient.ListServerSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ServerSettingsService', 'ListServerSettings', '/tokuly.admin.v1.ServerSettingsService/ListServerSettings', ARequestJson);
end;

function TServerSettingsServiceClient.UpdateServerSetting(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.ServerSettingsService', 'UpdateServerSetting', '/tokuly.admin.v1.ServerSettingsService/UpdateServerSetting', ARequestJson);
end;

{ TSystemServiceClient }

constructor TSystemServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TSystemServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TSystemServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TSystemServiceClient.GetServerStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.SystemService', 'GetServerStats', '/tokuly.admin.v1.SystemService/GetServerStats', ARequestJson);
end;

function TSystemServiceClient.ListAuditLog(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.SystemService', 'ListAuditLog', '/tokuly.admin.v1.SystemService/ListAuditLog', ARequestJson);
end;

function TSystemServiceClient.ListDeadLetters(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.SystemService', 'ListDeadLetters', '/tokuly.admin.v1.SystemService/ListDeadLetters', ARequestJson);
end;

function TSystemServiceClient.RedriveDeadLetters(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.SystemService', 'RedriveDeadLetters', '/tokuly.admin.v1.SystemService/RedriveDeadLetters', ARequestJson);
end;

{ TUserAdminServiceClient }

constructor TUserAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TUserAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TUserAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TUserAdminServiceClient.GetUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'GetUser', '/tokuly.admin.v1.UserAdminService/GetUser', ARequestJson);
end;

function TUserAdminServiceClient.RevokeUserSessions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'RevokeUserSessions', '/tokuly.admin.v1.UserAdminService/RevokeUserSessions', ARequestJson);
end;

function TUserAdminServiceClient.SearchUsers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'SearchUsers', '/tokuly.admin.v1.UserAdminService/SearchUsers', ARequestJson);
end;

function TUserAdminServiceClient.SetUserRoles(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'SetUserRoles', '/tokuly.admin.v1.UserAdminService/SetUserRoles', ARequestJson);
end;

function TUserAdminServiceClient.SetUserVerified(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'SetUserVerified', '/tokuly.admin.v1.UserAdminService/SetUserVerified', ARequestJson);
end;

function TUserAdminServiceClient.SuspendUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'SuspendUser', '/tokuly.admin.v1.UserAdminService/SuspendUser', ARequestJson);
end;

function TUserAdminServiceClient.UnsuspendUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'UnsuspendUser', '/tokuly.admin.v1.UserAdminService/UnsuspendUser', ARequestJson);
end;

function TUserAdminServiceClient.WarnUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.admin.v1.UserAdminService', 'WarnUser', '/tokuly.admin.v1.UserAdminService/WarnUser', ARequestJson);
end;

{ TAskModerationServiceClient }

constructor TAskModerationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAskModerationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAskModerationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAskModerationServiceClient.AddPollQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.AskModerationService', 'AddPollQuestion', '/tokuly.ask.v1.AskModerationService/AddPollQuestion', ARequestJson);
end;

function TAskModerationServiceClient.InspectFlame(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.AskModerationService', 'InspectFlame', '/tokuly.ask.v1.AskModerationService/InspectFlame', ARequestJson);
end;

function TAskModerationServiceClient.InspectPromptResponse(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.AskModerationService', 'InspectPromptResponse', '/tokuly.ask.v1.AskModerationService/InspectPromptResponse', ARequestJson);
end;

function TAskModerationServiceClient.InspectQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.AskModerationService', 'InspectQuestion', '/tokuly.ask.v1.AskModerationService/InspectQuestion', ARequestJson);
end;

function TAskModerationServiceClient.ListPollQuestions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.AskModerationService', 'ListPollQuestions', '/tokuly.ask.v1.AskModerationService/ListPollQuestions', ARequestJson);
end;

function TAskModerationServiceClient.SetPollQuestionEnabled(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.AskModerationService', 'SetPollQuestionEnabled', '/tokuly.ask.v1.AskModerationService/SetPollQuestionEnabled', ARequestJson);
end;

{ TComplimentServiceClient }

constructor TComplimentServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TComplimentServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TComplimentServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TComplimentServiceClient.BuyHint(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'BuyHint', '/tokuly.ask.v1.ComplimentService/BuyHint', ARequestJson);
end;

function TComplimentServiceClient.GetFlameSummary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'GetFlameSummary', '/tokuly.ask.v1.ComplimentService/GetFlameSummary', ARequestJson);
end;

function TComplimentServiceClient.GetRound(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'GetRound', '/tokuly.ask.v1.ComplimentService/GetRound', ARequestJson);
end;

function TComplimentServiceClient.GetTopFlames(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'GetTopFlames', '/tokuly.ask.v1.ComplimentService/GetTopFlames', ARequestJson);
end;

function TComplimentServiceClient.ListFlames(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'ListFlames', '/tokuly.ask.v1.ComplimentService/ListFlames', ARequestJson);
end;

function TComplimentServiceClient.MarkFlamesSeen(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'MarkFlamesSeen', '/tokuly.ask.v1.ComplimentService/MarkFlamesSeen', ARequestJson);
end;

function TComplimentServiceClient.ShufflePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'ShufflePoll', '/tokuly.ask.v1.ComplimentService/ShufflePoll', ARequestJson);
end;

function TComplimentServiceClient.SkipPoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'SkipPoll', '/tokuly.ask.v1.ComplimentService/SkipPoll', ARequestJson);
end;

function TComplimentServiceClient.Vote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.ComplimentService', 'Vote', '/tokuly.ask.v1.ComplimentService/Vote', ARequestJson);
end;

{ TPromptServiceClient }

constructor TPromptServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPromptServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPromptServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPromptServiceClient.ClosePrompt(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'ClosePrompt', '/tokuly.ask.v1.PromptService/ClosePrompt', ARequestJson);
end;

function TPromptServiceClient.CreatePrompt(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'CreatePrompt', '/tokuly.ask.v1.PromptService/CreatePrompt', ARequestJson);
end;

function TPromptServiceClient.DeletePrompt(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'DeletePrompt', '/tokuly.ask.v1.PromptService/DeletePrompt', ARequestJson);
end;

function TPromptServiceClient.DeleteResponse(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'DeleteResponse', '/tokuly.ask.v1.PromptService/DeleteResponse', ARequestJson);
end;

function TPromptServiceClient.GetPrompt(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'GetPrompt', '/tokuly.ask.v1.PromptService/GetPrompt', ARequestJson);
end;

function TPromptServiceClient.ListFriendPrompts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'ListFriendPrompts', '/tokuly.ask.v1.PromptService/ListFriendPrompts', ARequestJson);
end;

function TPromptServiceClient.ListPromptResponses(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'ListPromptResponses', '/tokuly.ask.v1.PromptService/ListPromptResponses', ARequestJson);
end;

function TPromptServiceClient.ListPrompts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'ListPrompts', '/tokuly.ask.v1.PromptService/ListPrompts', ARequestJson);
end;

function TPromptServiceClient.ListPublishedResponses(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'ListPublishedResponses', '/tokuly.ask.v1.PromptService/ListPublishedResponses', ARequestJson);
end;

function TPromptServiceClient.ReleaseResponse(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'ReleaseResponse', '/tokuly.ask.v1.PromptService/ReleaseResponse', ARequestJson);
end;

function TPromptServiceClient.RespondToPrompt(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'RespondToPrompt', '/tokuly.ask.v1.PromptService/RespondToPrompt', ARequestJson);
end;

function TPromptServiceClient.SetResponsePublished(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.PromptService', 'SetResponsePublished', '/tokuly.ask.v1.PromptService/SetResponsePublished', ARequestJson);
end;

{ TQuestionBoxServiceClient }

constructor TQuestionBoxServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TQuestionBoxServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TQuestionBoxServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TQuestionBoxServiceClient.AnswerQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'AnswerQuestion', '/tokuly.ask.v1.QuestionBoxService/AnswerQuestion', ARequestJson);
end;

function TQuestionBoxServiceClient.AskQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'AskQuestion', '/tokuly.ask.v1.QuestionBoxService/AskQuestion', ARequestJson);
end;

function TQuestionBoxServiceClient.BlockSender(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'BlockSender', '/tokuly.ask.v1.QuestionBoxService/BlockSender', ARequestJson);
end;

function TQuestionBoxServiceClient.DeleteAnswer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'DeleteAnswer', '/tokuly.ask.v1.QuestionBoxService/DeleteAnswer', ARequestJson);
end;

function TQuestionBoxServiceClient.DeleteQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'DeleteQuestion', '/tokuly.ask.v1.QuestionBoxService/DeleteQuestion', ARequestJson);
end;

function TQuestionBoxServiceClient.GetBox(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'GetBox', '/tokuly.ask.v1.QuestionBoxService/GetBox', ARequestJson);
end;

function TQuestionBoxServiceClient.GetInboxCounts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'GetInboxCounts', '/tokuly.ask.v1.QuestionBoxService/GetInboxCounts', ARequestJson);
end;

function TQuestionBoxServiceClient.GetQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'GetQuestion', '/tokuly.ask.v1.QuestionBoxService/GetQuestion', ARequestJson);
end;

function TQuestionBoxServiceClient.GetSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'GetSettings', '/tokuly.ask.v1.QuestionBoxService/GetSettings', ARequestJson);
end;

function TQuestionBoxServiceClient.ListAnswers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'ListAnswers', '/tokuly.ask.v1.QuestionBoxService/ListAnswers', ARequestJson);
end;

function TQuestionBoxServiceClient.ListAskedQuestions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'ListAskedQuestions', '/tokuly.ask.v1.QuestionBoxService/ListAskedQuestions', ARequestJson);
end;

function TQuestionBoxServiceClient.ListInbox(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'ListInbox', '/tokuly.ask.v1.QuestionBoxService/ListInbox', ARequestJson);
end;

function TQuestionBoxServiceClient.ListSenderBlocks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'ListSenderBlocks', '/tokuly.ask.v1.QuestionBoxService/ListSenderBlocks', ARequestJson);
end;

function TQuestionBoxServiceClient.MarkQuestionsRead(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'MarkQuestionsRead', '/tokuly.ask.v1.QuestionBoxService/MarkQuestionsRead', ARequestJson);
end;

function TQuestionBoxServiceClient.MoveQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'MoveQuestion', '/tokuly.ask.v1.QuestionBoxService/MoveQuestion', ARequestJson);
end;

function TQuestionBoxServiceClient.UnblockSender(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'UnblockSender', '/tokuly.ask.v1.QuestionBoxService/UnblockSender', ARequestJson);
end;

function TQuestionBoxServiceClient.UpdateAnswer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'UpdateAnswer', '/tokuly.ask.v1.QuestionBoxService/UpdateAnswer', ARequestJson);
end;

function TQuestionBoxServiceClient.UpdateSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'UpdateSettings', '/tokuly.ask.v1.QuestionBoxService/UpdateSettings', ARequestJson);
end;

function TQuestionBoxServiceClient.WithdrawQuestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.ask.v1.QuestionBoxService', 'WithdrawQuestion', '/tokuly.ask.v1.QuestionBoxService/WithdrawQuestion', ARequestJson);
end;

{ TAssistAdminServiceClient }

constructor TAssistAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAssistAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAssistAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAssistAdminServiceClient.GetAssistInstance(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistAdminService', 'GetAssistInstance', '/tokuly.chat.v1.AssistAdminService/GetAssistInstance', ARequestJson);
end;

function TAssistAdminServiceClient.SetDefaultAssistProvider(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistAdminService', 'SetDefaultAssistProvider', '/tokuly.chat.v1.AssistAdminService/SetDefaultAssistProvider', ARequestJson);
end;

function TAssistAdminServiceClient.UpdateAssistProvider(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistAdminService', 'UpdateAssistProvider', '/tokuly.chat.v1.AssistAdminService/UpdateAssistProvider', ARequestJson);
end;

{ TAssistServiceClient }

constructor TAssistServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAssistServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAssistServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAssistServiceClient.ChooseAssistProvider(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'ChooseAssistProvider', '/tokuly.chat.v1.AssistService/ChooseAssistProvider', ARequestJson);
end;

function TAssistServiceClient.GetAssistSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'GetAssistSettings', '/tokuly.chat.v1.AssistService/GetAssistSettings', ARequestJson);
end;

function TAssistServiceClient.OpenBotConversation(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'OpenBotConversation', '/tokuly.chat.v1.AssistService/OpenBotConversation', ARequestJson);
end;

function TAssistServiceClient.RemoveOwnApiKey(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'RemoveOwnApiKey', '/tokuly.chat.v1.AssistService/RemoveOwnApiKey', ARequestJson);
end;

function TAssistServiceClient.RewriteDraft(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'RewriteDraft', '/tokuly.chat.v1.AssistService/RewriteDraft', ARequestJson);
end;

function TAssistServiceClient.SetAiMessageConsent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'SetAiMessageConsent', '/tokuly.chat.v1.AssistService/SetAiMessageConsent', ARequestJson);
end;

function TAssistServiceClient.SetBotEnabled(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'SetBotEnabled', '/tokuly.chat.v1.AssistService/SetBotEnabled', ARequestJson);
end;

function TAssistServiceClient.SetBotToolAllowed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'SetBotToolAllowed', '/tokuly.chat.v1.AssistService/SetBotToolAllowed', ARequestJson);
end;

function TAssistServiceClient.SetOwnApiKey(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'SetOwnApiKey', '/tokuly.chat.v1.AssistService/SetOwnApiKey', ARequestJson);
end;

function TAssistServiceClient.SuggestReplies(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'SuggestReplies', '/tokuly.chat.v1.AssistService/SuggestReplies', ARequestJson);
end;

function TAssistServiceClient.TranslateMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.AssistService', 'TranslateMessage', '/tokuly.chat.v1.AssistService/TranslateMessage', ARequestJson);
end;

{ TCallServiceClient }

constructor TCallServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCallServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCallServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCallServiceClient.DeclineCall(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.CallService', 'DeclineCall', '/tokuly.chat.v1.CallService/DeclineCall', ARequestJson);
end;

function TCallServiceClient.GetCall(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.CallService', 'GetCall', '/tokuly.chat.v1.CallService/GetCall', ARequestJson);
end;

function TCallServiceClient.JoinCall(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.CallService', 'JoinCall', '/tokuly.chat.v1.CallService/JoinCall', ARequestJson);
end;

function TCallServiceClient.LeaveCall(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.CallService', 'LeaveCall', '/tokuly.chat.v1.CallService/LeaveCall', ARequestJson);
end;

function TCallServiceClient.ListCalls(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.CallService', 'ListCalls', '/tokuly.chat.v1.CallService/ListCalls', ARequestJson);
end;

function TCallServiceClient.StartCall(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.CallService', 'StartCall', '/tokuly.chat.v1.CallService/StartCall', ARequestJson);
end;

{ TConversationServiceClient }

constructor TConversationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TConversationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TConversationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TConversationServiceClient.AddMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'AddMembers', '/tokuly.chat.v1.ConversationService/AddMembers', ARequestJson);
end;

function TConversationServiceClient.CreateGroup(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'CreateGroup', '/tokuly.chat.v1.ConversationService/CreateGroup', ARequestJson);
end;

function TConversationServiceClient.GetCapabilities(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'GetCapabilities', '/tokuly.chat.v1.ConversationService/GetCapabilities', ARequestJson);
end;

function TConversationServiceClient.GetConversation(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'GetConversation', '/tokuly.chat.v1.ConversationService/GetConversation', ARequestJson);
end;

function TConversationServiceClient.GetUnreadCounts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'GetUnreadCounts', '/tokuly.chat.v1.ConversationService/GetUnreadCounts', ARequestJson);
end;

function TConversationServiceClient.HideConversation(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'HideConversation', '/tokuly.chat.v1.ConversationService/HideConversation', ARequestJson);
end;

function TConversationServiceClient.LeaveConversation(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'LeaveConversation', '/tokuly.chat.v1.ConversationService/LeaveConversation', ARequestJson);
end;

function TConversationServiceClient.ListConversations(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'ListConversations', '/tokuly.chat.v1.ConversationService/ListConversations', ARequestJson);
end;

function TConversationServiceClient.ListMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'ListMembers', '/tokuly.chat.v1.ConversationService/ListMembers', ARequestJson);
end;

function TConversationServiceClient.MarkRead(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'MarkRead', '/tokuly.chat.v1.ConversationService/MarkRead', ARequestJson);
end;

function TConversationServiceClient.OpenDirect(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'OpenDirect', '/tokuly.chat.v1.ConversationService/OpenDirect', ARequestJson);
end;

function TConversationServiceClient.RemoveMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'RemoveMember', '/tokuly.chat.v1.ConversationService/RemoveMember', ARequestJson);
end;

function TConversationServiceClient.RespondToRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'RespondToRequest', '/tokuly.chat.v1.ConversationService/RespondToRequest', ARequestJson);
end;

function TConversationServiceClient.SetMemberRole(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'SetMemberRole', '/tokuly.chat.v1.ConversationService/SetMemberRole', ARequestJson);
end;

function TConversationServiceClient.UpdateGroup(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'UpdateGroup', '/tokuly.chat.v1.ConversationService/UpdateGroup', ARequestJson);
end;

function TConversationServiceClient.UpdatePreferences(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.ConversationService', 'UpdatePreferences', '/tokuly.chat.v1.ConversationService/UpdatePreferences', ARequestJson);
end;

{ TMessageServiceClient }

constructor TMessageServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMessageServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMessageServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMessageServiceClient.AddReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'AddReaction', '/tokuly.chat.v1.MessageService/AddReaction', ARequestJson);
end;

function TMessageServiceClient.DeleteMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'DeleteMessage', '/tokuly.chat.v1.MessageService/DeleteMessage', ARequestJson);
end;

function TMessageServiceClient.EditMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'EditMessage', '/tokuly.chat.v1.MessageService/EditMessage', ARequestJson);
end;

function TMessageServiceClient.ForwardMessages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'ForwardMessages', '/tokuly.chat.v1.MessageService/ForwardMessages', ARequestJson);
end;

function TMessageServiceClient.GetMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'GetMessage', '/tokuly.chat.v1.MessageService/GetMessage', ARequestJson);
end;

function TMessageServiceClient.ListMessages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'ListMessages', '/tokuly.chat.v1.MessageService/ListMessages', ARequestJson);
end;

function TMessageServiceClient.ListPinnedMessages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'ListPinnedMessages', '/tokuly.chat.v1.MessageService/ListPinnedMessages', ARequestJson);
end;

function TMessageServiceClient.ListReactions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'ListReactions', '/tokuly.chat.v1.MessageService/ListReactions', ARequestJson);
end;

function TMessageServiceClient.ListReadReceipts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'ListReadReceipts', '/tokuly.chat.v1.MessageService/ListReadReceipts', ARequestJson);
end;

function TMessageServiceClient.ListSharedMedia(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'ListSharedMedia', '/tokuly.chat.v1.MessageService/ListSharedMedia', ARequestJson);
end;

function TMessageServiceClient.PinMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'PinMessage', '/tokuly.chat.v1.MessageService/PinMessage', ARequestJson);
end;

function TMessageServiceClient.RemoveReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'RemoveReaction', '/tokuly.chat.v1.MessageService/RemoveReaction', ARequestJson);
end;

function TMessageServiceClient.SearchMessages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'SearchMessages', '/tokuly.chat.v1.MessageService/SearchMessages', ARequestJson);
end;

function TMessageServiceClient.SendHello(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'SendHello', '/tokuly.chat.v1.MessageService/SendHello', ARequestJson);
end;

function TMessageServiceClient.SendMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'SendMessage', '/tokuly.chat.v1.MessageService/SendMessage', ARequestJson);
end;

function TMessageServiceClient.UnpinMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.MessageService', 'UnpinMessage', '/tokuly.chat.v1.MessageService/UnpinMessage', ARequestJson);
end;

{ TPovServiceClient }

constructor TPovServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPovServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPovServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPovServiceClient.AnswerPov(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.PovService', 'AnswerPov', '/tokuly.chat.v1.PovService/AnswerPov', ARequestJson);
end;

function TPovServiceClient.CancelPov(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.PovService', 'CancelPov', '/tokuly.chat.v1.PovService/CancelPov', ARequestJson);
end;

function TPovServiceClient.DeclinePov(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.PovService', 'DeclinePov', '/tokuly.chat.v1.PovService/DeclinePov', ARequestJson);
end;

function TPovServiceClient.RequestPov(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.PovService', 'RequestPov', '/tokuly.chat.v1.PovService/RequestPov', ARequestJson);
end;

function TPovServiceClient.SavePov(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.chat.v1.PovService', 'SavePov', '/tokuly.chat.v1.PovService/SavePov', ARequestJson);
end;

{ TCommunityBoardServiceClient }

constructor TCommunityBoardServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommunityBoardServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommunityBoardServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommunityBoardServiceClient.ClosePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ClosePoll', '/tokuly.community.v1.CommunityBoardService/ClosePoll', ARequestJson);
end;

function TCommunityBoardServiceClient.CreateChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'CreateChannel', '/tokuly.community.v1.CommunityBoardService/CreateChannel', ARequestJson);
end;

function TCommunityBoardServiceClient.CreateReply(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'CreateReply', '/tokuly.community.v1.CommunityBoardService/CreateReply', ARequestJson);
end;

function TCommunityBoardServiceClient.CreateThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'CreateThread', '/tokuly.community.v1.CommunityBoardService/CreateThread', ARequestJson);
end;

function TCommunityBoardServiceClient.DeleteChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'DeleteChannel', '/tokuly.community.v1.CommunityBoardService/DeleteChannel', ARequestJson);
end;

function TCommunityBoardServiceClient.DeleteReply(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'DeleteReply', '/tokuly.community.v1.CommunityBoardService/DeleteReply', ARequestJson);
end;

function TCommunityBoardServiceClient.DeleteThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'DeleteThread', '/tokuly.community.v1.CommunityBoardService/DeleteThread', ARequestJson);
end;

function TCommunityBoardServiceClient.GetReply(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'GetReply', '/tokuly.community.v1.CommunityBoardService/GetReply', ARequestJson);
end;

function TCommunityBoardServiceClient.GetThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'GetThread', '/tokuly.community.v1.CommunityBoardService/GetThread', ARequestJson);
end;

function TCommunityBoardServiceClient.ListAnnouncements(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ListAnnouncements', '/tokuly.community.v1.CommunityBoardService/ListAnnouncements', ARequestJson);
end;

function TCommunityBoardServiceClient.ListChannels(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ListChannels', '/tokuly.community.v1.CommunityBoardService/ListChannels', ARequestJson);
end;

function TCommunityBoardServiceClient.ListFollowedThreads(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ListFollowedThreads', '/tokuly.community.v1.CommunityBoardService/ListFollowedThreads', ARequestJson);
end;

function TCommunityBoardServiceClient.ListReplies(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ListReplies', '/tokuly.community.v1.CommunityBoardService/ListReplies', ARequestJson);
end;

function TCommunityBoardServiceClient.ListThreads(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ListThreads', '/tokuly.community.v1.CommunityBoardService/ListThreads', ARequestJson);
end;

function TCommunityBoardServiceClient.LockThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'LockThread', '/tokuly.community.v1.CommunityBoardService/LockThread', ARequestJson);
end;

function TCommunityBoardServiceClient.MarkRead(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'MarkRead', '/tokuly.community.v1.CommunityBoardService/MarkRead', ARequestJson);
end;

function TCommunityBoardServiceClient.PinThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'PinThread', '/tokuly.community.v1.CommunityBoardService/PinThread', ARequestJson);
end;

function TCommunityBoardServiceClient.ReorderChannels(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'ReorderChannels', '/tokuly.community.v1.CommunityBoardService/ReorderChannels', ARequestJson);
end;

function TCommunityBoardServiceClient.SetAnnouncement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'SetAnnouncement', '/tokuly.community.v1.CommunityBoardService/SetAnnouncement', ARequestJson);
end;

function TCommunityBoardServiceClient.SetThreadFollow(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'SetThreadFollow', '/tokuly.community.v1.CommunityBoardService/SetThreadFollow', ARequestJson);
end;

function TCommunityBoardServiceClient.UpdateChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'UpdateChannel', '/tokuly.community.v1.CommunityBoardService/UpdateChannel', ARequestJson);
end;

function TCommunityBoardServiceClient.UpdateReply(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'UpdateReply', '/tokuly.community.v1.CommunityBoardService/UpdateReply', ARequestJson);
end;

function TCommunityBoardServiceClient.UpdateThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'UpdateThread', '/tokuly.community.v1.CommunityBoardService/UpdateThread', ARequestJson);
end;

function TCommunityBoardServiceClient.VotePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityBoardService', 'VotePoll', '/tokuly.community.v1.CommunityBoardService/VotePoll', ARequestJson);
end;

{ TCommunityDiscoveryServiceClient }

constructor TCommunityDiscoveryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommunityDiscoveryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommunityDiscoveryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommunityDiscoveryServiceClient.ListDirectory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityDiscoveryService', 'ListDirectory', '/tokuly.community.v1.CommunityDiscoveryService/ListDirectory', ARequestJson);
end;

function TCommunityDiscoveryServiceClient.ListFriendsCommunities(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityDiscoveryService', 'ListFriendsCommunities', '/tokuly.community.v1.CommunityDiscoveryService/ListFriendsCommunities', ARequestJson);
end;

function TCommunityDiscoveryServiceClient.ListPopularTags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityDiscoveryService', 'ListPopularTags', '/tokuly.community.v1.CommunityDiscoveryService/ListPopularTags', ARequestJson);
end;

function TCommunityDiscoveryServiceClient.ListSchoolCommunities(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityDiscoveryService', 'ListSchoolCommunities', '/tokuly.community.v1.CommunityDiscoveryService/ListSchoolCommunities', ARequestJson);
end;

function TCommunityDiscoveryServiceClient.ListTrending(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityDiscoveryService', 'ListTrending', '/tokuly.community.v1.CommunityDiscoveryService/ListTrending', ARequestJson);
end;

{ TCommunityEventServiceClient }

constructor TCommunityEventServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommunityEventServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommunityEventServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommunityEventServiceClient.CancelEvent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'CancelEvent', '/tokuly.community.v1.CommunityEventService/CancelEvent', ARequestJson);
end;

function TCommunityEventServiceClient.CheckIn(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'CheckIn', '/tokuly.community.v1.CommunityEventService/CheckIn', ARequestJson);
end;

function TCommunityEventServiceClient.CheckInAttendee(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'CheckInAttendee', '/tokuly.community.v1.CommunityEventService/CheckInAttendee', ARequestJson);
end;

function TCommunityEventServiceClient.CreateEvent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'CreateEvent', '/tokuly.community.v1.CommunityEventService/CreateEvent', ARequestJson);
end;

function TCommunityEventServiceClient.DeleteEvent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'DeleteEvent', '/tokuly.community.v1.CommunityEventService/DeleteEvent', ARequestJson);
end;

function TCommunityEventServiceClient.GetCheckInCode(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'GetCheckInCode', '/tokuly.community.v1.CommunityEventService/GetCheckInCode', ARequestJson);
end;

function TCommunityEventServiceClient.GetEvent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'GetEvent', '/tokuly.community.v1.CommunityEventService/GetEvent', ARequestJson);
end;

function TCommunityEventServiceClient.ListAttendees(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'ListAttendees', '/tokuly.community.v1.CommunityEventService/ListAttendees', ARequestJson);
end;

function TCommunityEventServiceClient.ListEvents(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'ListEvents', '/tokuly.community.v1.CommunityEventService/ListEvents', ARequestJson);
end;

function TCommunityEventServiceClient.ListMyEvents(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'ListMyEvents', '/tokuly.community.v1.CommunityEventService/ListMyEvents', ARequestJson);
end;

function TCommunityEventServiceClient.Rsvp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'Rsvp', '/tokuly.community.v1.CommunityEventService/Rsvp', ARequestJson);
end;

function TCommunityEventServiceClient.UpdateEvent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityEventService', 'UpdateEvent', '/tokuly.community.v1.CommunityEventService/UpdateEvent', ARequestJson);
end;

{ TCommunityModerationServiceClient }

constructor TCommunityModerationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommunityModerationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommunityModerationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommunityModerationServiceClient.BanMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'BanMember', '/tokuly.community.v1.CommunityModerationService/BanMember', ARequestJson);
end;

function TCommunityModerationServiceClient.ClearTimeout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'ClearTimeout', '/tokuly.community.v1.CommunityModerationService/ClearTimeout', ARequestJson);
end;

function TCommunityModerationServiceClient.GetContentHistory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'GetContentHistory', '/tokuly.community.v1.CommunityModerationService/GetContentHistory', ARequestJson);
end;

function TCommunityModerationServiceClient.GetSafetySettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'GetSafetySettings', '/tokuly.community.v1.CommunityModerationService/GetSafetySettings', ARequestJson);
end;

function TCommunityModerationServiceClient.ListBans(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'ListBans', '/tokuly.community.v1.CommunityModerationService/ListBans', ARequestJson);
end;

function TCommunityModerationServiceClient.ListModerationLog(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'ListModerationLog', '/tokuly.community.v1.CommunityModerationService/ListModerationLog', ARequestJson);
end;

function TCommunityModerationServiceClient.ListReviewQueue(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'ListReviewQueue', '/tokuly.community.v1.CommunityModerationService/ListReviewQueue', ARequestJson);
end;

function TCommunityModerationServiceClient.RemoveMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'RemoveMember', '/tokuly.community.v1.CommunityModerationService/RemoveMember', ARequestJson);
end;

function TCommunityModerationServiceClient.RevealAuthor(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'RevealAuthor', '/tokuly.community.v1.CommunityModerationService/RevealAuthor', ARequestJson);
end;

function TCommunityModerationServiceClient.ReviewPost(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'ReviewPost', '/tokuly.community.v1.CommunityModerationService/ReviewPost', ARequestJson);
end;

function TCommunityModerationServiceClient.SetSlowMode(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'SetSlowMode', '/tokuly.community.v1.CommunityModerationService/SetSlowMode', ARequestJson);
end;

function TCommunityModerationServiceClient.TimeoutMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'TimeoutMember', '/tokuly.community.v1.CommunityModerationService/TimeoutMember', ARequestJson);
end;

function TCommunityModerationServiceClient.UnbanMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'UnbanMember', '/tokuly.community.v1.CommunityModerationService/UnbanMember', ARequestJson);
end;

function TCommunityModerationServiceClient.UpdateSafetySettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityModerationService', 'UpdateSafetySettings', '/tokuly.community.v1.CommunityModerationService/UpdateSafetySettings', ARequestJson);
end;

{ TCommunityServiceClient }

constructor TCommunityServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommunityServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommunityServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommunityServiceClient.CancelJoinRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'CancelJoinRequest', '/tokuly.community.v1.CommunityService/CancelJoinRequest', ARequestJson);
end;

function TCommunityServiceClient.CheckHandle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'CheckHandle', '/tokuly.community.v1.CommunityService/CheckHandle', ARequestJson);
end;

function TCommunityServiceClient.CreateCommunity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'CreateCommunity', '/tokuly.community.v1.CommunityService/CreateCommunity', ARequestJson);
end;

function TCommunityServiceClient.CreateInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'CreateInvite', '/tokuly.community.v1.CommunityService/CreateInvite', ARequestJson);
end;

function TCommunityServiceClient.DeleteCommunity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'DeleteCommunity', '/tokuly.community.v1.CommunityService/DeleteCommunity', ARequestJson);
end;

function TCommunityServiceClient.GetCommunity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'GetCommunity', '/tokuly.community.v1.CommunityService/GetCommunity', ARequestJson);
end;

function TCommunityServiceClient.GetMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'GetMember', '/tokuly.community.v1.CommunityService/GetMember', ARequestJson);
end;

function TCommunityServiceClient.JoinCommunity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'JoinCommunity', '/tokuly.community.v1.CommunityService/JoinCommunity', ARequestJson);
end;

function TCommunityServiceClient.LeaveCommunity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'LeaveCommunity', '/tokuly.community.v1.CommunityService/LeaveCommunity', ARequestJson);
end;

function TCommunityServiceClient.ListInvites(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'ListInvites', '/tokuly.community.v1.CommunityService/ListInvites', ARequestJson);
end;

function TCommunityServiceClient.ListJoinRequests(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'ListJoinRequests', '/tokuly.community.v1.CommunityService/ListJoinRequests', ARequestJson);
end;

function TCommunityServiceClient.ListMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'ListMembers', '/tokuly.community.v1.CommunityService/ListMembers', ARequestJson);
end;

function TCommunityServiceClient.ListMyCommunities(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'ListMyCommunities', '/tokuly.community.v1.CommunityService/ListMyCommunities', ARequestJson);
end;

function TCommunityServiceClient.ListUserCommunities(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'ListUserCommunities', '/tokuly.community.v1.CommunityService/ListUserCommunities', ARequestJson);
end;

function TCommunityServiceClient.PreviewInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'PreviewInvite', '/tokuly.community.v1.CommunityService/PreviewInvite', ARequestJson);
end;

function TCommunityServiceClient.RespondJoinRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'RespondJoinRequest', '/tokuly.community.v1.CommunityService/RespondJoinRequest', ARequestJson);
end;

function TCommunityServiceClient.RevokeInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'RevokeInvite', '/tokuly.community.v1.CommunityService/RevokeInvite', ARequestJson);
end;

function TCommunityServiceClient.SetMemberRole(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'SetMemberRole', '/tokuly.community.v1.CommunityService/SetMemberRole', ARequestJson);
end;

function TCommunityServiceClient.TransferOwnership(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'TransferOwnership', '/tokuly.community.v1.CommunityService/TransferOwnership', ARequestJson);
end;

function TCommunityServiceClient.UpdateCommunity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'UpdateCommunity', '/tokuly.community.v1.CommunityService/UpdateCommunity', ARequestJson);
end;

function TCommunityServiceClient.UpdateMembership(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.community.v1.CommunityService', 'UpdateMembership', '/tokuly.community.v1.CommunityService/UpdateMembership', ARequestJson);
end;

{ TAppServiceClient }

constructor TAppServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAppServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAppServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAppServiceClient.CreateApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'CreateApp', '/tokuly.dev.v1.AppService/CreateApp', ARequestJson);
end;

function TAppServiceClient.DeleteApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'DeleteApp', '/tokuly.dev.v1.AppService/DeleteApp', ARequestJson);
end;

function TAppServiceClient.GetApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'GetApp', '/tokuly.dev.v1.AppService/GetApp', ARequestJson);
end;

function TAppServiceClient.ListAppUsers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'ListAppUsers', '/tokuly.dev.v1.AppService/ListAppUsers', ARequestJson);
end;

function TAppServiceClient.ListApps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'ListApps', '/tokuly.dev.v1.AppService/ListApps', ARequestJson);
end;

function TAppServiceClient.RotateClientSecret(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'RotateClientSecret', '/tokuly.dev.v1.AppService/RotateClientSecret', ARequestJson);
end;

function TAppServiceClient.UpdateApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AppService', 'UpdateApp', '/tokuly.dev.v1.AppService/UpdateApp', ARequestJson);
end;

{ TAuthorizationServiceClient }

constructor TAuthorizationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAuthorizationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAuthorizationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAuthorizationServiceClient.ApproveAuthorization(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'ApproveAuthorization', '/tokuly.dev.v1.AuthorizationService/ApproveAuthorization', ARequestJson);
end;

function TAuthorizationServiceClient.ApproveDevice(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'ApproveDevice', '/tokuly.dev.v1.AuthorizationService/ApproveDevice', ARequestJson);
end;

function TAuthorizationServiceClient.DenyAuthorization(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'DenyAuthorization', '/tokuly.dev.v1.AuthorizationService/DenyAuthorization', ARequestJson);
end;

function TAuthorizationServiceClient.DenyDevice(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'DenyDevice', '/tokuly.dev.v1.AuthorizationService/DenyDevice', ARequestJson);
end;

function TAuthorizationServiceClient.GetConsent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'GetConsent', '/tokuly.dev.v1.AuthorizationService/GetConsent', ARequestJson);
end;

function TAuthorizationServiceClient.GetDeviceConsent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'GetDeviceConsent', '/tokuly.dev.v1.AuthorizationService/GetDeviceConsent', ARequestJson);
end;

function TAuthorizationServiceClient.GetPublicApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'GetPublicApp', '/tokuly.dev.v1.AuthorizationService/GetPublicApp', ARequestJson);
end;

function TAuthorizationServiceClient.ListAuthorizedApps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'ListAuthorizedApps', '/tokuly.dev.v1.AuthorizationService/ListAuthorizedApps', ARequestJson);
end;

function TAuthorizationServiceClient.RevokeAuthorizedApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.AuthorizationService', 'RevokeAuthorizedApp', '/tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp', ARequestJson);
end;

{ TBotServiceClient }

constructor TBotServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TBotServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TBotServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TBotServiceClient.AcceptBotTransfer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'AcceptBotTransfer', '/tokuly.dev.v1.BotService/AcceptBotTransfer', ARequestJson);
end;

function TBotServiceClient.CancelBotTransfer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'CancelBotTransfer', '/tokuly.dev.v1.BotService/CancelBotTransfer', ARequestJson);
end;

function TBotServiceClient.CreateBot(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'CreateBot', '/tokuly.dev.v1.BotService/CreateBot', ARequestJson);
end;

function TBotServiceClient.CreateBotToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'CreateBotToken', '/tokuly.dev.v1.BotService/CreateBotToken', ARequestJson);
end;

function TBotServiceClient.DeleteBot(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'DeleteBot', '/tokuly.dev.v1.BotService/DeleteBot', ARequestJson);
end;

function TBotServiceClient.GetBot(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'GetBot', '/tokuly.dev.v1.BotService/GetBot', ARequestJson);
end;

function TBotServiceClient.ListBotTokens(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'ListBotTokens', '/tokuly.dev.v1.BotService/ListBotTokens', ARequestJson);
end;

function TBotServiceClient.ListBotTransfers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'ListBotTransfers', '/tokuly.dev.v1.BotService/ListBotTransfers', ARequestJson);
end;

function TBotServiceClient.ListBots(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'ListBots', '/tokuly.dev.v1.BotService/ListBots', ARequestJson);
end;

function TBotServiceClient.OfferBotTransfer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'OfferBotTransfer', '/tokuly.dev.v1.BotService/OfferBotTransfer', ARequestJson);
end;

function TBotServiceClient.RevokeBotToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'RevokeBotToken', '/tokuly.dev.v1.BotService/RevokeBotToken', ARequestJson);
end;

function TBotServiceClient.SetBotDisabled(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'SetBotDisabled', '/tokuly.dev.v1.BotService/SetBotDisabled', ARequestJson);
end;

function TBotServiceClient.UpdateBot(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.BotService', 'UpdateBot', '/tokuly.dev.v1.BotService/UpdateBot', ARequestJson);
end;

{ TMiniAppReviewServiceClient }

constructor TMiniAppReviewServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMiniAppReviewServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMiniAppReviewServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMiniAppReviewServiceClient.ListMiniAppReviews(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppReviewService', 'ListMiniAppReviews', '/tokuly.dev.v1.MiniAppReviewService/ListMiniAppReviews', ARequestJson);
end;

function TMiniAppReviewServiceClient.ReviewMiniApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppReviewService', 'ReviewMiniApp', '/tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp', ARequestJson);
end;

{ TMiniAppServiceClient }

constructor TMiniAppServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMiniAppServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMiniAppServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMiniAppServiceClient.CheckMiniAppFriends(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'CheckMiniAppFriends', '/tokuly.dev.v1.MiniAppService/CheckMiniAppFriends', ARequestJson);
end;

function TMiniAppServiceClient.DeleteMiniApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'DeleteMiniApp', '/tokuly.dev.v1.MiniAppService/DeleteMiniApp', ARequestJson);
end;

function TMiniAppServiceClient.GetMiniApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'GetMiniApp', '/tokuly.dev.v1.MiniAppService/GetMiniApp', ARequestJson);
end;

function TMiniAppServiceClient.GetMiniAppPeople(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'GetMiniAppPeople', '/tokuly.dev.v1.MiniAppService/GetMiniAppPeople', ARequestJson);
end;

function TMiniAppServiceClient.GetMiniAppReview(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'GetMiniAppReview', '/tokuly.dev.v1.MiniAppService/GetMiniAppReview', ARequestJson);
end;

function TMiniAppServiceClient.GrantMiniApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'GrantMiniApp', '/tokuly.dev.v1.MiniAppService/GrantMiniApp', ARequestJson);
end;

function TMiniAppServiceClient.ListMiniAppScopes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'ListMiniAppScopes', '/tokuly.dev.v1.MiniAppService/ListMiniAppScopes', ARequestJson);
end;

function TMiniAppServiceClient.ListMiniApps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'ListMiniApps', '/tokuly.dev.v1.MiniAppService/ListMiniApps', ARequestJson);
end;

function TMiniAppServiceClient.RevokeMiniAppGrant(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'RevokeMiniAppGrant', '/tokuly.dev.v1.MiniAppService/RevokeMiniAppGrant', ARequestJson);
end;

function TMiniAppServiceClient.SetMiniAppManifest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'SetMiniAppManifest', '/tokuly.dev.v1.MiniAppService/SetMiniAppManifest', ARequestJson);
end;

function TMiniAppServiceClient.StartMiniAppSignIn(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'StartMiniAppSignIn', '/tokuly.dev.v1.MiniAppService/StartMiniAppSignIn', ARequestJson);
end;

function TMiniAppServiceClient.SubmitMiniApp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.MiniAppService', 'SubmitMiniApp', '/tokuly.dev.v1.MiniAppService/SubmitMiniApp', ARequestJson);
end;

{ TReferenceServiceClient }

constructor TReferenceServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TReferenceServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TReferenceServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TReferenceServiceClient.GetMethod(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.ReferenceService', 'GetMethod', '/tokuly.dev.v1.ReferenceService/GetMethod', ARequestJson);
end;

function TReferenceServiceClient.ListServices(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.ReferenceService', 'ListServices', '/tokuly.dev.v1.ReferenceService/ListServices', ARequestJson);
end;

{ TTokenServiceClient }

constructor TTokenServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TTokenServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TTokenServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TTokenServiceClient.CreateToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.TokenService', 'CreateToken', '/tokuly.dev.v1.TokenService/CreateToken', ARequestJson);
end;

function TTokenServiceClient.GetCurrentToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.TokenService', 'GetCurrentToken', '/tokuly.dev.v1.TokenService/GetCurrentToken', ARequestJson);
end;

function TTokenServiceClient.ListScopes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.TokenService', 'ListScopes', '/tokuly.dev.v1.TokenService/ListScopes', ARequestJson);
end;

function TTokenServiceClient.ListTokens(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.TokenService', 'ListTokens', '/tokuly.dev.v1.TokenService/ListTokens', ARequestJson);
end;

function TTokenServiceClient.RevokeToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.TokenService', 'RevokeToken', '/tokuly.dev.v1.TokenService/RevokeToken', ARequestJson);
end;

{ TUsageServiceClient }

constructor TUsageServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TUsageServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TUsageServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TUsageServiceClient.GetUsage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.UsageService', 'GetUsage', '/tokuly.dev.v1.UsageService/GetUsage', ARequestJson);
end;

{ TWebhookServiceClient }

constructor TWebhookServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TWebhookServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TWebhookServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TWebhookServiceClient.CreateWebhook(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'CreateWebhook', '/tokuly.dev.v1.WebhookService/CreateWebhook', ARequestJson);
end;

function TWebhookServiceClient.DeleteWebhook(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'DeleteWebhook', '/tokuly.dev.v1.WebhookService/DeleteWebhook', ARequestJson);
end;

function TWebhookServiceClient.GetDelivery(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'GetDelivery', '/tokuly.dev.v1.WebhookService/GetDelivery', ARequestJson);
end;

function TWebhookServiceClient.GetWebhook(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'GetWebhook', '/tokuly.dev.v1.WebhookService/GetWebhook', ARequestJson);
end;

function TWebhookServiceClient.ListDeliveries(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'ListDeliveries', '/tokuly.dev.v1.WebhookService/ListDeliveries', ARequestJson);
end;

function TWebhookServiceClient.ListEventTypes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'ListEventTypes', '/tokuly.dev.v1.WebhookService/ListEventTypes', ARequestJson);
end;

function TWebhookServiceClient.ListWebhooks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'ListWebhooks', '/tokuly.dev.v1.WebhookService/ListWebhooks', ARequestJson);
end;

function TWebhookServiceClient.PingWebhook(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'PingWebhook', '/tokuly.dev.v1.WebhookService/PingWebhook', ARequestJson);
end;

function TWebhookServiceClient.ReplayDelivery(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'ReplayDelivery', '/tokuly.dev.v1.WebhookService/ReplayDelivery', ARequestJson);
end;

function TWebhookServiceClient.RotateWebhookSecret(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'RotateWebhookSecret', '/tokuly.dev.v1.WebhookService/RotateWebhookSecret', ARequestJson);
end;

function TWebhookServiceClient.UpdateWebhook(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.dev.v1.WebhookService', 'UpdateWebhook', '/tokuly.dev.v1.WebhookService/UpdateWebhook', ARequestJson);
end;

{ TEmojiAdminServiceClient }

constructor TEmojiAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TEmojiAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TEmojiAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TEmojiAdminServiceClient.AddEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'AddEmoji', '/tokuly.emoji.v1.EmojiAdminService/AddEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.ApproveEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ApproveEmoji', '/tokuly.emoji.v1.EmojiAdminService/ApproveEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.BulkDeleteEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'BulkDeleteEmoji', '/tokuly.emoji.v1.EmojiAdminService/BulkDeleteEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.BulkUpdateEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'BulkUpdateEmoji', '/tokuly.emoji.v1.EmojiAdminService/BulkUpdateEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.CreateCategory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'CreateCategory', '/tokuly.emoji.v1.EmojiAdminService/CreateCategory', ARequestJson);
end;

function TEmojiAdminServiceClient.DeleteCategory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'DeleteCategory', '/tokuly.emoji.v1.EmojiAdminService/DeleteCategory', ARequestJson);
end;

function TEmojiAdminServiceClient.DeleteEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'DeleteEmoji', '/tokuly.emoji.v1.EmojiAdminService/DeleteEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.DisableEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'DisableEmoji', '/tokuly.emoji.v1.EmojiAdminService/DisableEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.EnableEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'EnableEmoji', '/tokuly.emoji.v1.EmojiAdminService/EnableEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.GetExport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'GetExport', '/tokuly.emoji.v1.EmojiAdminService/GetExport', ARequestJson);
end;

function TEmojiAdminServiceClient.GetImport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'GetImport', '/tokuly.emoji.v1.EmojiAdminService/GetImport', ARequestJson);
end;

function TEmojiAdminServiceClient.ListEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ListEmoji', '/tokuly.emoji.v1.EmojiAdminService/ListEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.ListExports(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ListExports', '/tokuly.emoji.v1.EmojiAdminService/ListExports', ARequestJson);
end;

function TEmojiAdminServiceClient.ListImports(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ListImports', '/tokuly.emoji.v1.EmojiAdminService/ListImports', ARequestJson);
end;

function TEmojiAdminServiceClient.ListReviewQueue(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ListReviewQueue', '/tokuly.emoji.v1.EmojiAdminService/ListReviewQueue', ARequestJson);
end;

function TEmojiAdminServiceClient.ListTrustedSubmitters(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ListTrustedSubmitters', '/tokuly.emoji.v1.EmojiAdminService/ListTrustedSubmitters', ARequestJson);
end;

function TEmojiAdminServiceClient.RejectEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'RejectEmoji', '/tokuly.emoji.v1.EmojiAdminService/RejectEmoji', ARequestJson);
end;

function TEmojiAdminServiceClient.RenameCategory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'RenameCategory', '/tokuly.emoji.v1.EmojiAdminService/RenameCategory', ARequestJson);
end;

function TEmojiAdminServiceClient.ReorderCategories(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'ReorderCategories', '/tokuly.emoji.v1.EmojiAdminService/ReorderCategories', ARequestJson);
end;

function TEmojiAdminServiceClient.SetSubmitterTrusted(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'SetSubmitterTrusted', '/tokuly.emoji.v1.EmojiAdminService/SetSubmitterTrusted', ARequestJson);
end;

function TEmojiAdminServiceClient.StartExport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'StartExport', '/tokuly.emoji.v1.EmojiAdminService/StartExport', ARequestJson);
end;

function TEmojiAdminServiceClient.StartImport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'StartImport', '/tokuly.emoji.v1.EmojiAdminService/StartImport', ARequestJson);
end;

function TEmojiAdminServiceClient.UpdateEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiAdminService', 'UpdateEmoji', '/tokuly.emoji.v1.EmojiAdminService/UpdateEmoji', ARequestJson);
end;

{ TEmojiServiceClient }

constructor TEmojiServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TEmojiServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TEmojiServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TEmojiServiceClient.ClearRecentEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ClearRecentEmoji', '/tokuly.emoji.v1.EmojiService/ClearRecentEmoji', ARequestJson);
end;

function TEmojiServiceClient.GetCatalog(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'GetCatalog', '/tokuly.emoji.v1.EmojiService/GetCatalog', ARequestJson);
end;

function TEmojiServiceClient.GetCatalogChanges(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'GetCatalogChanges', '/tokuly.emoji.v1.EmojiService/GetCatalogChanges', ARequestJson);
end;

function TEmojiServiceClient.GetDeck(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'GetDeck', '/tokuly.emoji.v1.EmojiService/GetDeck', ARequestJson);
end;

function TEmojiServiceClient.GetEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'GetEmoji', '/tokuly.emoji.v1.EmojiService/GetEmoji', ARequestJson);
end;

function TEmojiServiceClient.ListAuthorEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ListAuthorEmoji', '/tokuly.emoji.v1.EmojiService/ListAuthorEmoji', ARequestJson);
end;

function TEmojiServiceClient.ListCategories(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ListCategories', '/tokuly.emoji.v1.EmojiService/ListCategories', ARequestJson);
end;

function TEmojiServiceClient.ListNewestEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ListNewestEmoji', '/tokuly.emoji.v1.EmojiService/ListNewestEmoji', ARequestJson);
end;

function TEmojiServiceClient.ListPopularEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ListPopularEmoji', '/tokuly.emoji.v1.EmojiService/ListPopularEmoji', ARequestJson);
end;

function TEmojiServiceClient.ListRecentEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ListRecentEmoji', '/tokuly.emoji.v1.EmojiService/ListRecentEmoji', ARequestJson);
end;

function TEmojiServiceClient.RecordUse(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'RecordUse', '/tokuly.emoji.v1.EmojiService/RecordUse', ARequestJson);
end;

function TEmojiServiceClient.ResetDeck(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'ResetDeck', '/tokuly.emoji.v1.EmojiService/ResetDeck', ARequestJson);
end;

function TEmojiServiceClient.SearchEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'SearchEmoji', '/tokuly.emoji.v1.EmojiService/SearchEmoji', ARequestJson);
end;

function TEmojiServiceClient.SetDeck(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiService', 'SetDeck', '/tokuly.emoji.v1.EmojiService/SetDeck', ARequestJson);
end;

{ TEmojiSubmissionServiceClient }

constructor TEmojiSubmissionServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TEmojiSubmissionServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TEmojiSubmissionServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TEmojiSubmissionServiceClient.CheckName(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiSubmissionService', 'CheckName', '/tokuly.emoji.v1.EmojiSubmissionService/CheckName', ARequestJson);
end;

function TEmojiSubmissionServiceClient.GetSubmitterProfile(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiSubmissionService', 'GetSubmitterProfile', '/tokuly.emoji.v1.EmojiSubmissionService/GetSubmitterProfile', ARequestJson);
end;

function TEmojiSubmissionServiceClient.ListMySubmissions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiSubmissionService', 'ListMySubmissions', '/tokuly.emoji.v1.EmojiSubmissionService/ListMySubmissions', ARequestJson);
end;

function TEmojiSubmissionServiceClient.SubmitEmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiSubmissionService', 'SubmitEmoji', '/tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji', ARequestJson);
end;

function TEmojiSubmissionServiceClient.UpdateSubmission(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiSubmissionService', 'UpdateSubmission', '/tokuly.emoji.v1.EmojiSubmissionService/UpdateSubmission', ARequestJson);
end;

function TEmojiSubmissionServiceClient.WithdrawSubmission(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.emoji.v1.EmojiSubmissionService', 'WithdrawSubmission', '/tokuly.emoji.v1.EmojiSubmissionService/WithdrawSubmission', ARequestJson);
end;

{ TBookmarkServiceClient }

constructor TBookmarkServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TBookmarkServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TBookmarkServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TBookmarkServiceClient.AddBookmark(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'AddBookmark', '/tokuly.engagement.v1.BookmarkService/AddBookmark', ARequestJson);
end;

function TBookmarkServiceClient.CreateCollection(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'CreateCollection', '/tokuly.engagement.v1.BookmarkService/CreateCollection', ARequestJson);
end;

function TBookmarkServiceClient.DeleteCollection(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'DeleteCollection', '/tokuly.engagement.v1.BookmarkService/DeleteCollection', ARequestJson);
end;

function TBookmarkServiceClient.ListBookmarks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'ListBookmarks', '/tokuly.engagement.v1.BookmarkService/ListBookmarks', ARequestJson);
end;

function TBookmarkServiceClient.ListCollections(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'ListCollections', '/tokuly.engagement.v1.BookmarkService/ListCollections', ARequestJson);
end;

function TBookmarkServiceClient.RemoveBookmark(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'RemoveBookmark', '/tokuly.engagement.v1.BookmarkService/RemoveBookmark', ARequestJson);
end;

function TBookmarkServiceClient.UpdateCollection(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.BookmarkService', 'UpdateCollection', '/tokuly.engagement.v1.BookmarkService/UpdateCollection', ARequestJson);
end;

{ TCommentModerationServiceClient }

constructor TCommentModerationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommentModerationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommentModerationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommentModerationServiceClient.ApproveComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'ApproveComment', '/tokuly.engagement.v1.CommentModerationService/ApproveComment', ARequestJson);
end;

function TCommentModerationServiceClient.BlockCommenter(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'BlockCommenter', '/tokuly.engagement.v1.CommentModerationService/BlockCommenter', ARequestJson);
end;

function TCommentModerationServiceClient.GetModerationSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'GetModerationSettings', '/tokuly.engagement.v1.CommentModerationService/GetModerationSettings', ARequestJson);
end;

function TCommentModerationServiceClient.HideComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'HideComment', '/tokuly.engagement.v1.CommentModerationService/HideComment', ARequestJson);
end;

function TCommentModerationServiceClient.ListBlockedCommenters(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'ListBlockedCommenters', '/tokuly.engagement.v1.CommentModerationService/ListBlockedCommenters', ARequestJson);
end;

function TCommentModerationServiceClient.ListReceivedComments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'ListReceivedComments', '/tokuly.engagement.v1.CommentModerationService/ListReceivedComments', ARequestJson);
end;

function TCommentModerationServiceClient.UnblockCommenter(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'UnblockCommenter', '/tokuly.engagement.v1.CommentModerationService/UnblockCommenter', ARequestJson);
end;

function TCommentModerationServiceClient.UpdateModerationSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentModerationService', 'UpdateModerationSettings', '/tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings', ARequestJson);
end;

{ TCommentServiceClient }

constructor TCommentServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCommentServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCommentServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCommentServiceClient.CreateComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'CreateComment', '/tokuly.engagement.v1.CommentService/CreateComment', ARequestJson);
end;

function TCommentServiceClient.DeleteComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'DeleteComment', '/tokuly.engagement.v1.CommentService/DeleteComment', ARequestJson);
end;

function TCommentServiceClient.GetComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'GetComment', '/tokuly.engagement.v1.CommentService/GetComment', ARequestJson);
end;

function TCommentServiceClient.ListComments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'ListComments', '/tokuly.engagement.v1.CommentService/ListComments', ARequestJson);
end;

function TCommentServiceClient.ListMyComments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'ListMyComments', '/tokuly.engagement.v1.CommentService/ListMyComments', ARequestJson);
end;

function TCommentServiceClient.ListReplies(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'ListReplies', '/tokuly.engagement.v1.CommentService/ListReplies', ARequestJson);
end;

function TCommentServiceClient.PinComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'PinComment', '/tokuly.engagement.v1.CommentService/PinComment', ARequestJson);
end;

function TCommentServiceClient.SetCommentHeart(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'SetCommentHeart', '/tokuly.engagement.v1.CommentService/SetCommentHeart', ARequestJson);
end;

function TCommentServiceClient.UnpinComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'UnpinComment', '/tokuly.engagement.v1.CommentService/UnpinComment', ARequestJson);
end;

function TCommentServiceClient.UpdateComment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.CommentService', 'UpdateComment', '/tokuly.engagement.v1.CommentService/UpdateComment', ARequestJson);
end;

{ TEngagementServiceClient }

constructor TEngagementServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TEngagementServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TEngagementServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TEngagementServiceClient.BatchGetEngagement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.EngagementService', 'BatchGetEngagement', '/tokuly.engagement.v1.EngagementService/BatchGetEngagement', ARequestJson);
end;

function TEngagementServiceClient.GetEngagement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.EngagementService', 'GetEngagement', '/tokuly.engagement.v1.EngagementService/GetEngagement', ARequestJson);
end;

function TEngagementServiceClient.GetShareStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.EngagementService', 'GetShareStats', '/tokuly.engagement.v1.EngagementService/GetShareStats', ARequestJson);
end;

function TEngagementServiceClient.RecordShare(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.EngagementService', 'RecordShare', '/tokuly.engagement.v1.EngagementService/RecordShare', ARequestJson);
end;

{ TReactionServiceClient }

constructor TReactionServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TReactionServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TReactionServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TReactionServiceClient.GetReactionSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReactionService', 'GetReactionSettings', '/tokuly.engagement.v1.ReactionService/GetReactionSettings', ARequestJson);
end;

function TReactionServiceClient.ListMyReactions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReactionService', 'ListMyReactions', '/tokuly.engagement.v1.ReactionService/ListMyReactions', ARequestJson);
end;

function TReactionServiceClient.ListReactions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReactionService', 'ListReactions', '/tokuly.engagement.v1.ReactionService/ListReactions', ARequestJson);
end;

function TReactionServiceClient.RemoveReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReactionService', 'RemoveReaction', '/tokuly.engagement.v1.ReactionService/RemoveReaction', ARequestJson);
end;

function TReactionServiceClient.SetReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReactionService', 'SetReaction', '/tokuly.engagement.v1.ReactionService/SetReaction', ARequestJson);
end;

function TReactionServiceClient.UpdateReactionSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReactionService', 'UpdateReactionSettings', '/tokuly.engagement.v1.ReactionService/UpdateReactionSettings', ARequestJson);
end;

{ TReportServiceClient }

constructor TReportServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TReportServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TReportServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TReportServiceClient.CreateReport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReportService', 'CreateReport', '/tokuly.engagement.v1.ReportService/CreateReport', ARequestJson);
end;

function TReportServiceClient.ListMyReports(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.engagement.v1.ReportService', 'ListMyReports', '/tokuly.engagement.v1.ReportService/ListMyReports', ARequestJson);
end;

{ TFederationAdminServiceClient }

constructor TFederationAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFederationAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFederationAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFederationAdminServiceClient.ListInstanceActions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationAdminService', 'ListInstanceActions', '/tokuly.federation.v1.FederationAdminService/ListInstanceActions', ARequestJson);
end;

function TFederationAdminServiceClient.ListInstances(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationAdminService', 'ListInstances', '/tokuly.federation.v1.FederationAdminService/ListInstances', ARequestJson);
end;

function TFederationAdminServiceClient.SetInstancePolicy(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationAdminService', 'SetInstancePolicy', '/tokuly.federation.v1.FederationAdminService/SetInstancePolicy', ARequestJson);
end;

{ TFederationServiceClient }

constructor TFederationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFederationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFederationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFederationServiceClient.BlockRemoteAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'BlockRemoteAccount', '/tokuly.federation.v1.FederationService/BlockRemoteAccount', ARequestJson);
end;

function TFederationServiceClient.FollowRemoteAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'FollowRemoteAccount', '/tokuly.federation.v1.FederationService/FollowRemoteAccount', ARequestJson);
end;

function TFederationServiceClient.GetFederationSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'GetFederationSettings', '/tokuly.federation.v1.FederationService/GetFederationSettings', ARequestJson);
end;

function TFederationServiceClient.HideRemoteServer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'HideRemoteServer', '/tokuly.federation.v1.FederationService/HideRemoteServer', ARequestJson);
end;

function TFederationServiceClient.ListHiddenRemoteServers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'ListHiddenRemoteServers', '/tokuly.federation.v1.FederationService/ListHiddenRemoteServers', ARequestJson);
end;

function TFederationServiceClient.ListRemoteFollowers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'ListRemoteFollowers', '/tokuly.federation.v1.FederationService/ListRemoteFollowers', ARequestJson);
end;

function TFederationServiceClient.ListRemoteFollowing(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'ListRemoteFollowing', '/tokuly.federation.v1.FederationService/ListRemoteFollowing', ARequestJson);
end;

function TFederationServiceClient.LookUpRemoteAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'LookUpRemoteAccount', '/tokuly.federation.v1.FederationService/LookUpRemoteAccount', ARequestJson);
end;

function TFederationServiceClient.RemoveRemoteFollower(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'RemoveRemoteFollower', '/tokuly.federation.v1.FederationService/RemoveRemoteFollower', ARequestJson);
end;

function TFederationServiceClient.RotateFederationKey(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'RotateFederationKey', '/tokuly.federation.v1.FederationService/RotateFederationKey', ARequestJson);
end;

function TFederationServiceClient.UnblockRemoteAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'UnblockRemoteAccount', '/tokuly.federation.v1.FederationService/UnblockRemoteAccount', ARequestJson);
end;

function TFederationServiceClient.UnfollowRemoteAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'UnfollowRemoteAccount', '/tokuly.federation.v1.FederationService/UnfollowRemoteAccount', ARequestJson);
end;

function TFederationServiceClient.UnhideRemoteServer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'UnhideRemoteServer', '/tokuly.federation.v1.FederationService/UnhideRemoteServer', ARequestJson);
end;

function TFederationServiceClient.UpdateFederationSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.federation.v1.FederationService', 'UpdateFederationSettings', '/tokuly.federation.v1.FederationService/UpdateFederationSettings', ARequestJson);
end;

{ TActivityServiceClient }

constructor TActivityServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TActivityServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TActivityServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TActivityServiceClient.ClearActivity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'ClearActivity', '/tokuly.feed.v1.ActivityService/ClearActivity', ARequestJson);
end;

function TActivityServiceClient.DeleteActivity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'DeleteActivity', '/tokuly.feed.v1.ActivityService/DeleteActivity', ARequestJson);
end;

function TActivityServiceClient.GetActivityPreferences(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'GetActivityPreferences', '/tokuly.feed.v1.ActivityService/GetActivityPreferences', ARequestJson);
end;

function TActivityServiceClient.ListFriendsActivity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'ListFriendsActivity', '/tokuly.feed.v1.ActivityService/ListFriendsActivity', ARequestJson);
end;

function TActivityServiceClient.ListMyActivity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'ListMyActivity', '/tokuly.feed.v1.ActivityService/ListMyActivity', ARequestJson);
end;

function TActivityServiceClient.ListUserActivity(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'ListUserActivity', '/tokuly.feed.v1.ActivityService/ListUserActivity', ARequestJson);
end;

function TActivityServiceClient.SetActivityKindVisibility(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.ActivityService', 'SetActivityKindVisibility', '/tokuly.feed.v1.ActivityService/SetActivityKindVisibility', ARequestJson);
end;

{ THomeFeedServiceClient }

constructor THomeFeedServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor THomeFeedServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor THomeFeedServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function THomeFeedServiceClient.ListHomeFeed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.HomeFeedService', 'ListHomeFeed', '/tokuly.feed.v1.HomeFeedService/ListHomeFeed', ARequestJson);
end;

{ TMapStoryServiceClient }

constructor TMapStoryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMapStoryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMapStoryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMapStoryServiceClient.GetMapStoryTray(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.MapStoryService', 'GetMapStoryTray', '/tokuly.feed.v1.MapStoryService/GetMapStoryTray', ARequestJson);
end;

function TMapStoryServiceClient.ListMapStories(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.MapStoryService', 'ListMapStories', '/tokuly.feed.v1.MapStoryService/ListMapStories', ARequestJson);
end;

function TMapStoryServiceClient.MarkMapStorySeen(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.MapStoryService', 'MarkMapStorySeen', '/tokuly.feed.v1.MapStoryService/MarkMapStorySeen', ARequestJson);
end;

{ TNewsAdminServiceClient }

constructor TNewsAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNewsAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNewsAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNewsAdminServiceClient.CreateNewsSource(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsAdminService', 'CreateNewsSource', '/tokuly.feed.v1.NewsAdminService/CreateNewsSource', ARequestJson);
end;

function TNewsAdminServiceClient.DeleteNewsSource(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsAdminService', 'DeleteNewsSource', '/tokuly.feed.v1.NewsAdminService/DeleteNewsSource', ARequestJson);
end;

function TNewsAdminServiceClient.ListManagedNewsSources(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsAdminService', 'ListManagedNewsSources', '/tokuly.feed.v1.NewsAdminService/ListManagedNewsSources', ARequestJson);
end;

function TNewsAdminServiceClient.RefreshNewsSources(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsAdminService', 'RefreshNewsSources', '/tokuly.feed.v1.NewsAdminService/RefreshNewsSources', ARequestJson);
end;

function TNewsAdminServiceClient.RemoveNewsArticle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsAdminService', 'RemoveNewsArticle', '/tokuly.feed.v1.NewsAdminService/RemoveNewsArticle', ARequestJson);
end;

function TNewsAdminServiceClient.UpdateNewsSource(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsAdminService', 'UpdateNewsSource', '/tokuly.feed.v1.NewsAdminService/UpdateNewsSource', ARequestJson);
end;

{ TNewsServiceClient }

constructor TNewsServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNewsServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNewsServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNewsServiceClient.GetNewsArticle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'GetNewsArticle', '/tokuly.feed.v1.NewsService/GetNewsArticle', ARequestJson);
end;

function TNewsServiceClient.GetNewsTrainingConsent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'GetNewsTrainingConsent', '/tokuly.feed.v1.NewsService/GetNewsTrainingConsent', ARequestJson);
end;

function TNewsServiceClient.ListNews(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'ListNews', '/tokuly.feed.v1.NewsService/ListNews', ARequestJson);
end;

function TNewsServiceClient.ListNewsSources(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'ListNewsSources', '/tokuly.feed.v1.NewsService/ListNewsSources', ARequestJson);
end;

function TNewsServiceClient.ListNewsTags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'ListNewsTags', '/tokuly.feed.v1.NewsService/ListNewsTags', ARequestJson);
end;

function TNewsServiceClient.RecordNewsClick(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'RecordNewsClick', '/tokuly.feed.v1.NewsService/RecordNewsClick', ARequestJson);
end;

function TNewsServiceClient.ResetNewsInterests(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'ResetNewsInterests', '/tokuly.feed.v1.NewsService/ResetNewsInterests', ARequestJson);
end;

function TNewsServiceClient.SendNewsFeedback(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'SendNewsFeedback', '/tokuly.feed.v1.NewsService/SendNewsFeedback', ARequestJson);
end;

function TNewsServiceClient.SetNewsTrainingConsent(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.NewsService', 'SetNewsTrainingConsent', '/tokuly.feed.v1.NewsService/SetNewsTrainingConsent', ARequestJson);
end;

{ TRecapServiceClient }

constructor TRecapServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TRecapServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TRecapServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TRecapServiceClient.GetRecap(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.feed.v1.RecapService', 'GetRecap', '/tokuly.feed.v1.RecapService/GetRecap', ARequestJson);
end;

{ TFootprintServiceClient }

constructor TFootprintServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFootprintServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFootprintServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFootprintServiceClient.GetCells(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.FootprintService', 'GetCells', '/tokuly.geo.v1.FootprintService/GetCells', ARequestJson);
end;

function TFootprintServiceClient.GetLeaderboard(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.FootprintService', 'GetLeaderboard', '/tokuly.geo.v1.FootprintService/GetLeaderboard', ARequestJson);
end;

function TFootprintServiceClient.GetRecap(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.FootprintService', 'GetRecap', '/tokuly.geo.v1.FootprintService/GetRecap', ARequestJson);
end;

function TFootprintServiceClient.GetStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.FootprintService', 'GetStats', '/tokuly.geo.v1.FootprintService/GetStats', ARequestJson);
end;

{ THistoryServiceClient }

constructor THistoryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor THistoryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor THistoryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function THistoryServiceClient.DeleteHistory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'DeleteHistory', '/tokuly.geo.v1.HistoryService/DeleteHistory', ARequestJson);
end;

function THistoryServiceClient.GetDay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'GetDay', '/tokuly.geo.v1.HistoryService/GetDay', ARequestJson);
end;

function THistoryServiceClient.GetRoute(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'GetRoute', '/tokuly.geo.v1.HistoryService/GetRoute', ARequestJson);
end;

function THistoryServiceClient.GetStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'GetStats', '/tokuly.geo.v1.HistoryService/GetStats', ARequestJson);
end;

function THistoryServiceClient.ListActiveDays(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'ListActiveDays', '/tokuly.geo.v1.HistoryService/ListActiveDays', ARequestJson);
end;

function THistoryServiceClient.ListNights(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'ListNights', '/tokuly.geo.v1.HistoryService/ListNights', ARequestJson);
end;

function THistoryServiceClient.ListVisits(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'ListVisits', '/tokuly.geo.v1.HistoryService/ListVisits', ARequestJson);
end;

function THistoryServiceClient.SetDayMemo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.HistoryService', 'SetDayMemo', '/tokuly.geo.v1.HistoryService/SetDayMemo', ARequestJson);
end;

{ TImportServiceClient }

constructor TImportServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TImportServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TImportServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TImportServiceClient.CancelImport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.ImportService', 'CancelImport', '/tokuly.geo.v1.ImportService/CancelImport', ARequestJson);
end;

function TImportServiceClient.GetImport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.ImportService', 'GetImport', '/tokuly.geo.v1.ImportService/GetImport', ARequestJson);
end;

function TImportServiceClient.ListImports(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.ImportService', 'ListImports', '/tokuly.geo.v1.ImportService/ListImports', ARequestJson);
end;

function TImportServiceClient.SetImportShared(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.ImportService', 'SetImportShared', '/tokuly.geo.v1.ImportService/SetImportShared', ARequestJson);
end;

function TImportServiceClient.StartImport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.ImportService', 'StartImport', '/tokuly.geo.v1.ImportService/StartImport', ARequestJson);
end;

function TImportServiceClient.UndoImport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.ImportService', 'UndoImport', '/tokuly.geo.v1.ImportService/UndoImport', ARequestJson);
end;

{ TLocationServiceClient }

constructor TLocationServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLocationServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLocationServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLocationServiceClient.CreateLiveShare(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'CreateLiveShare', '/tokuly.geo.v1.LocationService/CreateLiveShare', ARequestJson);
end;

function TLocationServiceClient.GetGhostSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'GetGhostSettings', '/tokuly.geo.v1.LocationService/GetGhostSettings', ARequestJson);
end;

function TLocationServiceClient.GetLiveShare(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'GetLiveShare', '/tokuly.geo.v1.LocationService/GetLiveShare', ARequestJson);
end;

function TLocationServiceClient.GetMyLocation(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'GetMyLocation', '/tokuly.geo.v1.LocationService/GetMyLocation', ARequestJson);
end;

function TLocationServiceClient.ListFriendLocations(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'ListFriendLocations', '/tokuly.geo.v1.LocationService/ListFriendLocations', ARequestJson);
end;

function TLocationServiceClient.ListGatherings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'ListGatherings', '/tokuly.geo.v1.LocationService/ListGatherings', ARequestJson);
end;

function TLocationServiceClient.ListLiveShares(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'ListLiveShares', '/tokuly.geo.v1.LocationService/ListLiveShares', ARequestJson);
end;

function TLocationServiceClient.ReportLocations(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'ReportLocations', '/tokuly.geo.v1.LocationService/ReportLocations', ARequestJson);
end;

function TLocationServiceClient.RevokeLiveShare(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'RevokeLiveShare', '/tokuly.geo.v1.LocationService/RevokeLiveShare', ARequestJson);
end;

function TLocationServiceClient.SetGhostMode(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'SetGhostMode', '/tokuly.geo.v1.LocationService/SetGhostMode', ARequestJson);
end;

function TLocationServiceClient.StopSharing(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.LocationService', 'StopSharing', '/tokuly.geo.v1.LocationService/StopSharing', ARequestJson);
end;

procedure TLocationServiceClient.WatchFriendLocations(const ARequestJson: string;
  AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
begin
  FClient.CallServerStreaming('tokuly.geo.v1.LocationService', 'WatchFriendLocations', '/tokuly.geo.v1.LocationService/WatchFriendLocations',
    ARequestJson, AOnMessage, AOnEnd);
end;

procedure TLocationServiceClient.WatchLiveShare(const ARequestJson: string;
  AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
begin
  FClient.CallServerStreaming('tokuly.geo.v1.LocationService', 'WatchLiveShare', '/tokuly.geo.v1.LocationService/WatchLiveShare',
    ARequestJson, AOnMessage, AOnEnd);
end;

{ TPlaceServiceClient }

constructor TPlaceServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPlaceServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPlaceServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPlaceServiceClient.CheckIn(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'CheckIn', '/tokuly.geo.v1.PlaceService/CheckIn', ARequestJson);
end;

function TPlaceServiceClient.CreatePlace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'CreatePlace', '/tokuly.geo.v1.PlaceService/CreatePlace', ARequestJson);
end;

function TPlaceServiceClient.DeletePlace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'DeletePlace', '/tokuly.geo.v1.PlaceService/DeletePlace', ARequestJson);
end;

function TPlaceServiceClient.DismissPlaceSuggestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'DismissPlaceSuggestion', '/tokuly.geo.v1.PlaceService/DismissPlaceSuggestion', ARequestJson);
end;

function TPlaceServiceClient.GetPlace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'GetPlace', '/tokuly.geo.v1.PlaceService/GetPlace', ARequestJson);
end;

function TPlaceServiceClient.ListMyPlaces(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'ListMyPlaces', '/tokuly.geo.v1.PlaceService/ListMyPlaces', ARequestJson);
end;

function TPlaceServiceClient.ListPlaceSuggestions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'ListPlaceSuggestions', '/tokuly.geo.v1.PlaceService/ListPlaceSuggestions', ARequestJson);
end;

function TPlaceServiceClient.ListSavedPlaces(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'ListSavedPlaces', '/tokuly.geo.v1.PlaceService/ListSavedPlaces', ARequestJson);
end;

function TPlaceServiceClient.ReverseGeocode(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'ReverseGeocode', '/tokuly.geo.v1.PlaceService/ReverseGeocode', ARequestJson);
end;

function TPlaceServiceClient.SavePlace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'SavePlace', '/tokuly.geo.v1.PlaceService/SavePlace', ARequestJson);
end;

function TPlaceServiceClient.SearchPlaces(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'SearchPlaces', '/tokuly.geo.v1.PlaceService/SearchPlaces', ARequestJson);
end;

function TPlaceServiceClient.UnsavePlace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'UnsavePlace', '/tokuly.geo.v1.PlaceService/UnsavePlace', ARequestJson);
end;

function TPlaceServiceClient.UpdatePlace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.PlaceService', 'UpdatePlace', '/tokuly.geo.v1.PlaceService/UpdatePlace', ARequestJson);
end;

{ TSafetyServiceClient }

constructor TSafetyServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TSafetyServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TSafetyServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TSafetyServiceClient.CreatePlaceAlert(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'CreatePlaceAlert', '/tokuly.geo.v1.SafetyService/CreatePlaceAlert', ARequestJson);
end;

function TSafetyServiceClient.DeletePlaceAlert(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'DeletePlaceAlert', '/tokuly.geo.v1.SafetyService/DeletePlaceAlert', ARequestJson);
end;

function TSafetyServiceClient.GetActiveSos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'GetActiveSos', '/tokuly.geo.v1.SafetyService/GetActiveSos', ARequestJson);
end;

function TSafetyServiceClient.ListPlaceAlerts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'ListPlaceAlerts', '/tokuly.geo.v1.SafetyService/ListPlaceAlerts', ARequestJson);
end;

function TSafetyServiceClient.ResolveSos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'ResolveSos', '/tokuly.geo.v1.SafetyService/ResolveSos', ARequestJson);
end;

function TSafetyServiceClient.RespondPlaceAlert(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'RespondPlaceAlert', '/tokuly.geo.v1.SafetyService/RespondPlaceAlert', ARequestJson);
end;

function TSafetyServiceClient.TriggerSos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.SafetyService', 'TriggerSos', '/tokuly.geo.v1.SafetyService/TriggerSos', ARequestJson);
end;

{ TTripServiceClient }

constructor TTripServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TTripServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TTripServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TTripServiceClient.EndTrip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.TripService', 'EndTrip', '/tokuly.geo.v1.TripService/EndTrip', ARequestJson);
end;

function TTripServiceClient.GetDirections(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.TripService', 'GetDirections', '/tokuly.geo.v1.TripService/GetDirections', ARequestJson);
end;

function TTripServiceClient.GetTrip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.TripService', 'GetTrip', '/tokuly.geo.v1.TripService/GetTrip', ARequestJson);
end;

function TTripServiceClient.ListActiveTrips(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.TripService', 'ListActiveTrips', '/tokuly.geo.v1.TripService/ListActiveTrips', ARequestJson);
end;

function TTripServiceClient.StartTrip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.geo.v1.TripService', 'StartTrip', '/tokuly.geo.v1.TripService/StartTrip', ARequestJson);
end;

{ TAccountServiceClient }

constructor TAccountServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAccountServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAccountServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAccountServiceClient.BeginConnection(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'BeginConnection', '/tokuly.identity.v1.AccountService/BeginConnection', ARequestJson);
end;

function TAccountServiceClient.BeginTotpSetup(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'BeginTotpSetup', '/tokuly.identity.v1.AccountService/BeginTotpSetup', ARequestJson);
end;

function TAccountServiceClient.CancelAccountDeletion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'CancelAccountDeletion', '/tokuly.identity.v1.AccountService/CancelAccountDeletion', ARequestJson);
end;

function TAccountServiceClient.ChangeEmail(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'ChangeEmail', '/tokuly.identity.v1.AccountService/ChangeEmail', ARequestJson);
end;

function TAccountServiceClient.ChangePassword(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'ChangePassword', '/tokuly.identity.v1.AccountService/ChangePassword', ARequestJson);
end;

function TAccountServiceClient.DeleteConnection(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'DeleteConnection', '/tokuly.identity.v1.AccountService/DeleteConnection', ARequestJson);
end;

function TAccountServiceClient.DeletePasskey(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'DeletePasskey', '/tokuly.identity.v1.AccountService/DeletePasskey', ARequestJson);
end;

function TAccountServiceClient.DisableTotp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'DisableTotp', '/tokuly.identity.v1.AccountService/DisableTotp', ARequestJson);
end;

function TAccountServiceClient.EnableTotp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'EnableTotp', '/tokuly.identity.v1.AccountService/EnableTotp', ARequestJson);
end;

function TAccountServiceClient.FinishConnection(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'FinishConnection', '/tokuly.identity.v1.AccountService/FinishConnection', ARequestJson);
end;

function TAccountServiceClient.GetMe(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'GetMe', '/tokuly.identity.v1.AccountService/GetMe', ARequestJson);
end;

function TAccountServiceClient.GetSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'GetSettings', '/tokuly.identity.v1.AccountService/GetSettings', ARequestJson);
end;

function TAccountServiceClient.ListConnections(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'ListConnections', '/tokuly.identity.v1.AccountService/ListConnections', ARequestJson);
end;

function TAccountServiceClient.ListPasskeys(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'ListPasskeys', '/tokuly.identity.v1.AccountService/ListPasskeys', ARequestJson);
end;

function TAccountServiceClient.ListSecurityEvents(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'ListSecurityEvents', '/tokuly.identity.v1.AccountService/ListSecurityEvents', ARequestJson);
end;

function TAccountServiceClient.ListSessions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'ListSessions', '/tokuly.identity.v1.AccountService/ListSessions', ARequestJson);
end;

function TAccountServiceClient.PinSong(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'PinSong', '/tokuly.identity.v1.AccountService/PinSong', ARequestJson);
end;

function TAccountServiceClient.RecheckProfileLinks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'RecheckProfileLinks', '/tokuly.identity.v1.AccountService/RecheckProfileLinks', ARequestJson);
end;

function TAccountServiceClient.RequestAccountDeletion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'RequestAccountDeletion', '/tokuly.identity.v1.AccountService/RequestAccountDeletion', ARequestJson);
end;

function TAccountServiceClient.RequestDataExport(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'RequestDataExport', '/tokuly.identity.v1.AccountService/RequestDataExport', ARequestJson);
end;

function TAccountServiceClient.RevokeSession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'RevokeSession', '/tokuly.identity.v1.AccountService/RevokeSession', ARequestJson);
end;

function TAccountServiceClient.SetBirthdate(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'SetBirthdate', '/tokuly.identity.v1.AccountService/SetBirthdate', ARequestJson);
end;

function TAccountServiceClient.SetStatus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'SetStatus', '/tokuly.identity.v1.AccountService/SetStatus', ARequestJson);
end;

function TAccountServiceClient.UpdateProfile(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'UpdateProfile', '/tokuly.identity.v1.AccountService/UpdateProfile', ARequestJson);
end;

function TAccountServiceClient.UpdateProfileExtras(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'UpdateProfileExtras', '/tokuly.identity.v1.AccountService/UpdateProfileExtras', ARequestJson);
end;

function TAccountServiceClient.UpdateSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AccountService', 'UpdateSettings', '/tokuly.identity.v1.AccountService/UpdateSettings', ARequestJson);
end;

{ TAuthServiceClient }

constructor TAuthServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAuthServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAuthServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAuthServiceClient.ApproveDeviceLogin(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'ApproveDeviceLogin', '/tokuly.identity.v1.AuthService/ApproveDeviceLogin', ARequestJson);
end;

function TAuthServiceClient.BeginPasskeyRegistration(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'BeginPasskeyRegistration', '/tokuly.identity.v1.AuthService/BeginPasskeyRegistration', ARequestJson);
end;

function TAuthServiceClient.BeginPasskeySignIn(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'BeginPasskeySignIn', '/tokuly.identity.v1.AuthService/BeginPasskeySignIn', ARequestJson);
end;

function TAuthServiceClient.CheckHandle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'CheckHandle', '/tokuly.identity.v1.AuthService/CheckHandle', ARequestJson);
end;

function TAuthServiceClient.CreateWebHandoff(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'CreateWebHandoff', '/tokuly.identity.v1.AuthService/CreateWebHandoff', ARequestJson);
end;

function TAuthServiceClient.FinishPasskeyRegistration(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'FinishPasskeyRegistration', '/tokuly.identity.v1.AuthService/FinishPasskeyRegistration', ARequestJson);
end;

function TAuthServiceClient.FinishPasskeySignIn(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'FinishPasskeySignIn', '/tokuly.identity.v1.AuthService/FinishPasskeySignIn', ARequestJson);
end;

function TAuthServiceClient.GetAuthCapabilities(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'GetAuthCapabilities', '/tokuly.identity.v1.AuthService/GetAuthCapabilities', ARequestJson);
end;

function TAuthServiceClient.GetDeviceLogin(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'GetDeviceLogin', '/tokuly.identity.v1.AuthService/GetDeviceLogin', ARequestJson);
end;

function TAuthServiceClient.ListDeviceAccounts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'ListDeviceAccounts', '/tokuly.identity.v1.AuthService/ListDeviceAccounts', ARequestJson);
end;

function TAuthServiceClient.PollDeviceLogin(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'PollDeviceLogin', '/tokuly.identity.v1.AuthService/PollDeviceLogin', ARequestJson);
end;

function TAuthServiceClient.RefreshToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'RefreshToken', '/tokuly.identity.v1.AuthService/RefreshToken', ARequestJson);
end;

function TAuthServiceClient.RemoveDeviceAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'RemoveDeviceAccount', '/tokuly.identity.v1.AuthService/RemoveDeviceAccount', ARequestJson);
end;

function TAuthServiceClient.RequestEmailVerification(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'RequestEmailVerification', '/tokuly.identity.v1.AuthService/RequestEmailVerification', ARequestJson);
end;

function TAuthServiceClient.RequestPasswordReset(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'RequestPasswordReset', '/tokuly.identity.v1.AuthService/RequestPasswordReset', ARequestJson);
end;

function TAuthServiceClient.ResetPassword(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'ResetPassword', '/tokuly.identity.v1.AuthService/ResetPassword', ARequestJson);
end;

function TAuthServiceClient.SignIn(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'SignIn', '/tokuly.identity.v1.AuthService/SignIn', ARequestJson);
end;

function TAuthServiceClient.SignOut(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'SignOut', '/tokuly.identity.v1.AuthService/SignOut', ARequestJson);
end;

function TAuthServiceClient.SignUp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'SignUp', '/tokuly.identity.v1.AuthService/SignUp', ARequestJson);
end;

function TAuthServiceClient.StartDeviceLogin(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'StartDeviceLogin', '/tokuly.identity.v1.AuthService/StartDeviceLogin', ARequestJson);
end;

function TAuthServiceClient.SwitchAccount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'SwitchAccount', '/tokuly.identity.v1.AuthService/SwitchAccount', ARequestJson);
end;

function TAuthServiceClient.VerifyEmail(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.AuthService', 'VerifyEmail', '/tokuly.identity.v1.AuthService/VerifyEmail', ARequestJson);
end;

{ TProfileServiceClient }

constructor TProfileServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TProfileServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TProfileServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TProfileServiceClient.BatchGetUsers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'BatchGetUsers', '/tokuly.identity.v1.ProfileService/BatchGetUsers', ARequestJson);
end;

function TProfileServiceClient.GetProfile(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'GetProfile', '/tokuly.identity.v1.ProfileService/GetProfile', ARequestJson);
end;

function TProfileServiceClient.GetProfileViews(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'GetProfileViews', '/tokuly.identity.v1.ProfileService/GetProfileViews', ARequestJson);
end;

function TProfileServiceClient.ListProfilePrompts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'ListProfilePrompts', '/tokuly.identity.v1.ProfileService/ListProfilePrompts', ARequestJson);
end;

function TProfileServiceClient.RecordProfileView(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'RecordProfileView', '/tokuly.identity.v1.ProfileService/RecordProfileView', ARequestJson);
end;

function TProfileServiceClient.SearchUsers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'SearchUsers', '/tokuly.identity.v1.ProfileService/SearchUsers', ARequestJson);
end;

function TProfileServiceClient.SuggestProfileTags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.identity.v1.ProfileService', 'SuggestProfileTags', '/tokuly.identity.v1.ProfileService/SuggestProfileTags', ARequestJson);
end;

{ TLiveClipServiceClient }

constructor TLiveClipServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLiveClipServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLiveClipServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLiveClipServiceClient.CreateClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.ClipService', 'CreateClip', '/tokuly.live.v1.ClipService/CreateClip', ARequestJson);
end;

function TLiveClipServiceClient.DeleteClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.ClipService', 'DeleteClip', '/tokuly.live.v1.ClipService/DeleteClip', ARequestJson);
end;

function TLiveClipServiceClient.GetClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.ClipService', 'GetClip', '/tokuly.live.v1.ClipService/GetClip', ARequestJson);
end;

function TLiveClipServiceClient.ListClips(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.ClipService', 'ListClips', '/tokuly.live.v1.ClipService/ListClips', ARequestJson);
end;

function TLiveClipServiceClient.UpdateClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.ClipService', 'UpdateClip', '/tokuly.live.v1.ClipService/UpdateClip', ARequestJson);
end;

{ TLiveAnalyticsServiceClient }

constructor TLiveAnalyticsServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLiveAnalyticsServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLiveAnalyticsServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLiveAnalyticsServiceClient.GetRealtimeStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveAnalyticsService', 'GetRealtimeStats', '/tokuly.live.v1.LiveAnalyticsService/GetRealtimeStats', ARequestJson);
end;

function TLiveAnalyticsServiceClient.GetStreamAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveAnalyticsService', 'GetStreamAnalytics', '/tokuly.live.v1.LiveAnalyticsService/GetStreamAnalytics', ARequestJson);
end;

function TLiveAnalyticsServiceClient.ListStreamReports(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveAnalyticsService', 'ListStreamReports', '/tokuly.live.v1.LiveAnalyticsService/ListStreamReports', ARequestJson);
end;

{ TLiveChatServiceClient }

constructor TLiveChatServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLiveChatServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLiveChatServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLiveChatServiceClient.AddModerator(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'AddModerator', '/tokuly.live.v1.LiveChatService/AddModerator', ARequestJson);
end;

function TLiveChatServiceClient.DeleteChatMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'DeleteChatMessage', '/tokuly.live.v1.LiveChatService/DeleteChatMessage', ARequestJson);
end;

function TLiveChatServiceClient.GetBannedWords(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'GetBannedWords', '/tokuly.live.v1.LiveChatService/GetBannedWords', ARequestJson);
end;

function TLiveChatServiceClient.ListChatMessages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'ListChatMessages', '/tokuly.live.v1.LiveChatService/ListChatMessages', ARequestJson);
end;

function TLiveChatServiceClient.ListChatReplay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'ListChatReplay', '/tokuly.live.v1.LiveChatService/ListChatReplay', ARequestJson);
end;

function TLiveChatServiceClient.ListChatRestrictions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'ListChatRestrictions', '/tokuly.live.v1.LiveChatService/ListChatRestrictions', ARequestJson);
end;

function TLiveChatServiceClient.ListModerators(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'ListModerators', '/tokuly.live.v1.LiveChatService/ListModerators', ARequestJson);
end;

function TLiveChatServiceClient.PinChatMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'PinChatMessage', '/tokuly.live.v1.LiveChatService/PinChatMessage', ARequestJson);
end;

function TLiveChatServiceClient.RemoveModerator(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'RemoveModerator', '/tokuly.live.v1.LiveChatService/RemoveModerator', ARequestJson);
end;

function TLiveChatServiceClient.RestrictChatUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'RestrictChatUser', '/tokuly.live.v1.LiveChatService/RestrictChatUser', ARequestJson);
end;

function TLiveChatServiceClient.SendChatMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'SendChatMessage', '/tokuly.live.v1.LiveChatService/SendChatMessage', ARequestJson);
end;

function TLiveChatServiceClient.SetBannedWords(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'SetBannedWords', '/tokuly.live.v1.LiveChatService/SetBannedWords', ARequestJson);
end;

function TLiveChatServiceClient.UnpinChatMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'UnpinChatMessage', '/tokuly.live.v1.LiveChatService/UnpinChatMessage', ARequestJson);
end;

function TLiveChatServiceClient.UnrestrictChatUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'UnrestrictChatUser', '/tokuly.live.v1.LiveChatService/UnrestrictChatUser', ARequestJson);
end;

function TLiveChatServiceClient.UpdateChatSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveChatService', 'UpdateChatSettings', '/tokuly.live.v1.LiveChatService/UpdateChatSettings', ARequestJson);
end;

{ TLiveGiftServiceClient }

constructor TLiveGiftServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLiveGiftServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLiveGiftServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLiveGiftServiceClient.GetGiftTiers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveGiftService', 'GetGiftTiers', '/tokuly.live.v1.LiveGiftService/GetGiftTiers', ARequestJson);
end;

function TLiveGiftServiceClient.ListReceivedGifts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveGiftService', 'ListReceivedGifts', '/tokuly.live.v1.LiveGiftService/ListReceivedGifts', ARequestJson);
end;

function TLiveGiftServiceClient.ListSentGifts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveGiftService', 'ListSentGifts', '/tokuly.live.v1.LiveGiftService/ListSentGifts', ARequestJson);
end;

function TLiveGiftServiceClient.ListTopSupporters(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveGiftService', 'ListTopSupporters', '/tokuly.live.v1.LiveGiftService/ListTopSupporters', ARequestJson);
end;

function TLiveGiftServiceClient.SendGift(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveGiftService', 'SendGift', '/tokuly.live.v1.LiveGiftService/SendGift', ARequestJson);
end;

{ TLivePollServiceClient }

constructor TLivePollServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLivePollServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLivePollServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLivePollServiceClient.CreatePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LivePollService', 'CreatePoll', '/tokuly.live.v1.LivePollService/CreatePoll', ARequestJson);
end;

function TLivePollServiceClient.EndPoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LivePollService', 'EndPoll', '/tokuly.live.v1.LivePollService/EndPoll', ARequestJson);
end;

function TLivePollServiceClient.ListPolls(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LivePollService', 'ListPolls', '/tokuly.live.v1.LivePollService/ListPolls', ARequestJson);
end;

function TLivePollServiceClient.VotePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LivePollService', 'VotePoll', '/tokuly.live.v1.LivePollService/VotePoll', ARequestJson);
end;

{ TLiveStreamServiceClient }

constructor TLiveStreamServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLiveStreamServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLiveStreamServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLiveStreamServiceClient.CreateStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'CreateStream', '/tokuly.live.v1.LiveStreamService/CreateStream', ARequestJson);
end;

function TLiveStreamServiceClient.DeleteStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'DeleteStream', '/tokuly.live.v1.LiveStreamService/DeleteStream', ARequestJson);
end;

function TLiveStreamServiceClient.EndStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'EndStream', '/tokuly.live.v1.LiveStreamService/EndStream', ARequestJson);
end;

function TLiveStreamServiceClient.GetIngestInfo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'GetIngestInfo', '/tokuly.live.v1.LiveStreamService/GetIngestInfo', ARequestJson);
end;

function TLiveStreamServiceClient.GetRaidSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'GetRaidSettings', '/tokuly.live.v1.LiveStreamService/GetRaidSettings', ARequestJson);
end;

function TLiveStreamServiceClient.GetStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'GetStream', '/tokuly.live.v1.LiveStreamService/GetStream', ARequestJson);
end;

function TLiveStreamServiceClient.ListChannelStreams(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ListChannelStreams', '/tokuly.live.v1.LiveStreamService/ListChannelStreams', ARequestJson);
end;

function TLiveStreamServiceClient.ListFriendStreams(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ListFriendStreams', '/tokuly.live.v1.LiveStreamService/ListFriendStreams', ARequestJson);
end;

function TLiveStreamServiceClient.ListLiveStreams(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ListLiveStreams', '/tokuly.live.v1.LiveStreamService/ListLiveStreams', ARequestJson);
end;

function TLiveStreamServiceClient.ListSubscribedStreams(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ListSubscribedStreams', '/tokuly.live.v1.LiveStreamService/ListSubscribedStreams', ARequestJson);
end;

function TLiveStreamServiceClient.ListUpcomingStreams(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ListUpcomingStreams', '/tokuly.live.v1.LiveStreamService/ListUpcomingStreams', ARequestJson);
end;

function TLiveStreamServiceClient.ListViewers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ListViewers', '/tokuly.live.v1.LiveStreamService/ListViewers', ARequestJson);
end;

function TLiveStreamServiceClient.RaidStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'RaidStream', '/tokuly.live.v1.LiveStreamService/RaidStream', ARequestJson);
end;

function TLiveStreamServiceClient.ReportWatching(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'ReportWatching', '/tokuly.live.v1.LiveStreamService/ReportWatching', ARequestJson);
end;

function TLiveStreamServiceClient.RotateStreamKey(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'RotateStreamKey', '/tokuly.live.v1.LiveStreamService/RotateStreamKey', ARequestJson);
end;

function TLiveStreamServiceClient.SetRaidSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'SetRaidSettings', '/tokuly.live.v1.LiveStreamService/SetRaidSettings', ARequestJson);
end;

function TLiveStreamServiceClient.SetReminder(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'SetReminder', '/tokuly.live.v1.LiveStreamService/SetReminder', ARequestJson);
end;

function TLiveStreamServiceClient.StartStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'StartStream', '/tokuly.live.v1.LiveStreamService/StartStream', ARequestJson);
end;

function TLiveStreamServiceClient.UpdateStream(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.LiveStreamService', 'UpdateStream', '/tokuly.live.v1.LiveStreamService/UpdateStream', ARequestJson);
end;

{ TOverlayServiceClient }

constructor TOverlayServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TOverlayServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TOverlayServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TOverlayServiceClient.CreateOverlay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'CreateOverlay', '/tokuly.live.v1.OverlayService/CreateOverlay', ARequestJson);
end;

function TOverlayServiceClient.DeleteOverlay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'DeleteOverlay', '/tokuly.live.v1.OverlayService/DeleteOverlay', ARequestJson);
end;

function TOverlayServiceClient.GetOverlay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'GetOverlay', '/tokuly.live.v1.OverlayService/GetOverlay', ARequestJson);
end;

function TOverlayServiceClient.ListOverlayPresets(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'ListOverlayPresets', '/tokuly.live.v1.OverlayService/ListOverlayPresets', ARequestJson);
end;

function TOverlayServiceClient.ListOverlays(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'ListOverlays', '/tokuly.live.v1.OverlayService/ListOverlays', ARequestJson);
end;

function TOverlayServiceClient.RotateOverlayToken(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'RotateOverlayToken', '/tokuly.live.v1.OverlayService/RotateOverlayToken', ARequestJson);
end;

function TOverlayServiceClient.SendTestAlert(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'SendTestAlert', '/tokuly.live.v1.OverlayService/SendTestAlert', ARequestJson);
end;

function TOverlayServiceClient.UpdateOverlay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.live.v1.OverlayService', 'UpdateOverlay', '/tokuly.live.v1.OverlayService/UpdateOverlay', ARequestJson);
end;

{ TMediaServiceClient }

constructor TMediaServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMediaServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMediaServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMediaServiceClient.AbortUpload(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'AbortUpload', '/tokuly.media.v1.MediaService/AbortUpload', ARequestJson);
end;

function TMediaServiceClient.BatchGetAssets(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'BatchGetAssets', '/tokuly.media.v1.MediaService/BatchGetAssets', ARequestJson);
end;

function TMediaServiceClient.CompleteUpload(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'CompleteUpload', '/tokuly.media.v1.MediaService/CompleteUpload', ARequestJson);
end;

function TMediaServiceClient.CreateUpload(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'CreateUpload', '/tokuly.media.v1.MediaService/CreateUpload', ARequestJson);
end;

function TMediaServiceClient.DeleteAsset(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'DeleteAsset', '/tokuly.media.v1.MediaService/DeleteAsset', ARequestJson);
end;

function TMediaServiceClient.GetAsset(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'GetAsset', '/tokuly.media.v1.MediaService/GetAsset', ARequestJson);
end;

function TMediaServiceClient.GetLinkPreview(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'GetLinkPreview', '/tokuly.media.v1.MediaService/GetLinkPreview', ARequestJson);
end;

function TMediaServiceClient.GetUploadParts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.media.v1.MediaService', 'GetUploadParts', '/tokuly.media.v1.MediaService/GetUploadParts', ARequestJson);
end;

procedure TMediaServiceClient.WatchAsset(const ARequestJson: string;
  AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
begin
  FClient.CallServerStreaming('tokuly.media.v1.MediaService', 'WatchAsset', '/tokuly.media.v1.MediaService/WatchAsset',
    ARequestJson, AOnMessage, AOnEnd);
end;

{ TMomentAdminServiceClient }

constructor TMomentAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMomentAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMomentAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMomentAdminServiceClient.ListPromptRegions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentAdminService', 'ListPromptRegions', '/tokuly.moments.v1.MomentAdminService/ListPromptRegions', ARequestJson);
end;

function TMomentAdminServiceClient.SendPromptNow(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentAdminService', 'SendPromptNow', '/tokuly.moments.v1.MomentAdminService/SendPromptNow', ARequestJson);
end;

{ TMomentReactionServiceClient }

constructor TMomentReactionServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMomentReactionServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMomentReactionServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMomentReactionServiceClient.DeleteRealmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentReactionService', 'DeleteRealmoji', '/tokuly.moments.v1.MomentReactionService/DeleteRealmoji', ARequestJson);
end;

function TMomentReactionServiceClient.ListReactions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentReactionService', 'ListReactions', '/tokuly.moments.v1.MomentReactionService/ListReactions', ARequestJson);
end;

function TMomentReactionServiceClient.ListRealmojis(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentReactionService', 'ListRealmojis', '/tokuly.moments.v1.MomentReactionService/ListRealmojis', ARequestJson);
end;

function TMomentReactionServiceClient.React(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentReactionService', 'React', '/tokuly.moments.v1.MomentReactionService/React', ARequestJson);
end;

function TMomentReactionServiceClient.RemoveReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentReactionService', 'RemoveReaction', '/tokuly.moments.v1.MomentReactionService/RemoveReaction', ARequestJson);
end;

function TMomentReactionServiceClient.SetRealmoji(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentReactionService', 'SetRealmoji', '/tokuly.moments.v1.MomentReactionService/SetRealmoji', ARequestJson);
end;

{ TMomentServiceClient }

constructor TMomentServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMomentServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMomentServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMomentServiceClient.DeleteMoment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'DeleteMoment', '/tokuly.moments.v1.MomentService/DeleteMoment', ARequestJson);
end;

function TMomentServiceClient.GetCalendar(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'GetCalendar', '/tokuly.moments.v1.MomentService/GetCalendar', ARequestJson);
end;

function TMomentServiceClient.GetMoment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'GetMoment', '/tokuly.moments.v1.MomentService/GetMoment', ARequestJson);
end;

function TMomentServiceClient.GetMomentSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'GetMomentSettings', '/tokuly.moments.v1.MomentService/GetMomentSettings', ARequestJson);
end;

function TMomentServiceClient.GetToday(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'GetToday', '/tokuly.moments.v1.MomentService/GetToday', ARequestJson);
end;

function TMomentServiceClient.ListFriendMoments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'ListFriendMoments', '/tokuly.moments.v1.MomentService/ListFriendMoments', ARequestJson);
end;

function TMomentServiceClient.ListMapMoments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'ListMapMoments', '/tokuly.moments.v1.MomentService/ListMapMoments', ARequestJson);
end;

function TMomentServiceClient.PostMoment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'PostMoment', '/tokuly.moments.v1.MomentService/PostMoment', ARequestJson);
end;

function TMomentServiceClient.UpdateMomentSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.moments.v1.MomentService', 'UpdateMomentSettings', '/tokuly.moments.v1.MomentService/UpdateMomentSettings', ARequestJson);
end;

{ TAntennaServiceClient }

constructor TAntennaServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAntennaServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAntennaServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAntennaServiceClient.CreateAntenna(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.AntennaService', 'CreateAntenna', '/tokuly.notes.v1.AntennaService/CreateAntenna', ARequestJson);
end;

function TAntennaServiceClient.DeleteAntenna(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.AntennaService', 'DeleteAntenna', '/tokuly.notes.v1.AntennaService/DeleteAntenna', ARequestJson);
end;

function TAntennaServiceClient.GetAntenna(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.AntennaService', 'GetAntenna', '/tokuly.notes.v1.AntennaService/GetAntenna', ARequestJson);
end;

function TAntennaServiceClient.GetAntennaTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.AntennaService', 'GetAntennaTimeline', '/tokuly.notes.v1.AntennaService/GetAntennaTimeline', ARequestJson);
end;

function TAntennaServiceClient.ListAntennas(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.AntennaService', 'ListAntennas', '/tokuly.notes.v1.AntennaService/ListAntennas', ARequestJson);
end;

function TAntennaServiceClient.UpdateAntenna(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.AntennaService', 'UpdateAntenna', '/tokuly.notes.v1.AntennaService/UpdateAntenna', ARequestJson);
end;

{ TNotesClipServiceClient }

constructor TNotesClipServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNotesClipServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNotesClipServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNotesClipServiceClient.AddNoteToClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'AddNoteToClip', '/tokuly.notes.v1.ClipService/AddNoteToClip', ARequestJson);
end;

function TNotesClipServiceClient.CreateClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'CreateClip', '/tokuly.notes.v1.ClipService/CreateClip', ARequestJson);
end;

function TNotesClipServiceClient.DeleteClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'DeleteClip', '/tokuly.notes.v1.ClipService/DeleteClip', ARequestJson);
end;

function TNotesClipServiceClient.GetClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'GetClip', '/tokuly.notes.v1.ClipService/GetClip', ARequestJson);
end;

function TNotesClipServiceClient.GetClipNotes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'GetClipNotes', '/tokuly.notes.v1.ClipService/GetClipNotes', ARequestJson);
end;

function TNotesClipServiceClient.ListClips(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'ListClips', '/tokuly.notes.v1.ClipService/ListClips', ARequestJson);
end;

function TNotesClipServiceClient.ListNoteClips(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'ListNoteClips', '/tokuly.notes.v1.ClipService/ListNoteClips', ARequestJson);
end;

function TNotesClipServiceClient.RemoveNoteFromClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'RemoveNoteFromClip', '/tokuly.notes.v1.ClipService/RemoveNoteFromClip', ARequestJson);
end;

function TNotesClipServiceClient.UpdateClip(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.ClipService', 'UpdateClip', '/tokuly.notes.v1.ClipService/UpdateClip', ARequestJson);
end;

{ TNoteChannelServiceClient }

constructor TNoteChannelServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNoteChannelServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNoteChannelServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNoteChannelServiceClient.AddChannelModerator(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'AddChannelModerator', '/tokuly.notes.v1.NoteChannelService/AddChannelModerator', ARequestJson);
end;

function TNoteChannelServiceClient.ArchiveChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'ArchiveChannel', '/tokuly.notes.v1.NoteChannelService/ArchiveChannel', ARequestJson);
end;

function TNoteChannelServiceClient.CreateChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'CreateChannel', '/tokuly.notes.v1.NoteChannelService/CreateChannel', ARequestJson);
end;

function TNoteChannelServiceClient.FollowChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'FollowChannel', '/tokuly.notes.v1.NoteChannelService/FollowChannel', ARequestJson);
end;

function TNoteChannelServiceClient.GetChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'GetChannel', '/tokuly.notes.v1.NoteChannelService/GetChannel', ARequestJson);
end;

function TNoteChannelServiceClient.GetChannelTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'GetChannelTimeline', '/tokuly.notes.v1.NoteChannelService/GetChannelTimeline', ARequestJson);
end;

function TNoteChannelServiceClient.ListChannelModerators(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'ListChannelModerators', '/tokuly.notes.v1.NoteChannelService/ListChannelModerators', ARequestJson);
end;

function TNoteChannelServiceClient.ListChannels(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'ListChannels', '/tokuly.notes.v1.NoteChannelService/ListChannels', ARequestJson);
end;

function TNoteChannelServiceClient.PinChannelNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'PinChannelNote', '/tokuly.notes.v1.NoteChannelService/PinChannelNote', ARequestJson);
end;

function TNoteChannelServiceClient.RemoveChannelModerator(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'RemoveChannelModerator', '/tokuly.notes.v1.NoteChannelService/RemoveChannelModerator', ARequestJson);
end;

function TNoteChannelServiceClient.RemoveChannelNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'RemoveChannelNote', '/tokuly.notes.v1.NoteChannelService/RemoveChannelNote', ARequestJson);
end;

function TNoteChannelServiceClient.UnfollowChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'UnfollowChannel', '/tokuly.notes.v1.NoteChannelService/UnfollowChannel', ARequestJson);
end;

function TNoteChannelServiceClient.UnpinChannelNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'UnpinChannelNote', '/tokuly.notes.v1.NoteChannelService/UnpinChannelNote', ARequestJson);
end;

function TNoteChannelServiceClient.UpdateChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteChannelService', 'UpdateChannel', '/tokuly.notes.v1.NoteChannelService/UpdateChannel', ARequestJson);
end;

{ TNoteDraftServiceClient }

constructor TNoteDraftServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNoteDraftServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNoteDraftServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNoteDraftServiceClient.DeleteDraft(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteDraftService', 'DeleteDraft', '/tokuly.notes.v1.NoteDraftService/DeleteDraft', ARequestJson);
end;

function TNoteDraftServiceClient.GetDraft(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteDraftService', 'GetDraft', '/tokuly.notes.v1.NoteDraftService/GetDraft', ARequestJson);
end;

function TNoteDraftServiceClient.ListDrafts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteDraftService', 'ListDrafts', '/tokuly.notes.v1.NoteDraftService/ListDrafts', ARequestJson);
end;

function TNoteDraftServiceClient.PublishDraft(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteDraftService', 'PublishDraft', '/tokuly.notes.v1.NoteDraftService/PublishDraft', ARequestJson);
end;

function TNoteDraftServiceClient.SaveDraft(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteDraftService', 'SaveDraft', '/tokuly.notes.v1.NoteDraftService/SaveDraft', ARequestJson);
end;

{ TNoteListServiceClient }

constructor TNoteListServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNoteListServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNoteListServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNoteListServiceClient.AddListMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'AddListMembers', '/tokuly.notes.v1.NoteListService/AddListMembers', ARequestJson);
end;

function TNoteListServiceClient.CreateList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'CreateList', '/tokuly.notes.v1.NoteListService/CreateList', ARequestJson);
end;

function TNoteListServiceClient.DeleteList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'DeleteList', '/tokuly.notes.v1.NoteListService/DeleteList', ARequestJson);
end;

function TNoteListServiceClient.FollowList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'FollowList', '/tokuly.notes.v1.NoteListService/FollowList', ARequestJson);
end;

function TNoteListServiceClient.GetList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'GetList', '/tokuly.notes.v1.NoteListService/GetList', ARequestJson);
end;

function TNoteListServiceClient.GetListTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'GetListTimeline', '/tokuly.notes.v1.NoteListService/GetListTimeline', ARequestJson);
end;

function TNoteListServiceClient.LeaveList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'LeaveList', '/tokuly.notes.v1.NoteListService/LeaveList', ARequestJson);
end;

function TNoteListServiceClient.ListFollowedLists(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'ListFollowedLists', '/tokuly.notes.v1.NoteListService/ListFollowedLists', ARequestJson);
end;

function TNoteListServiceClient.ListListMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'ListListMembers', '/tokuly.notes.v1.NoteListService/ListListMembers', ARequestJson);
end;

function TNoteListServiceClient.ListLists(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'ListLists', '/tokuly.notes.v1.NoteListService/ListLists', ARequestJson);
end;

function TNoteListServiceClient.ListListsContainingMe(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'ListListsContainingMe', '/tokuly.notes.v1.NoteListService/ListListsContainingMe', ARequestJson);
end;

function TNoteListServiceClient.RemoveListMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'RemoveListMembers', '/tokuly.notes.v1.NoteListService/RemoveListMembers', ARequestJson);
end;

function TNoteListServiceClient.UnfollowList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'UnfollowList', '/tokuly.notes.v1.NoteListService/UnfollowList', ARequestJson);
end;

function TNoteListServiceClient.UpdateList(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteListService', 'UpdateList', '/tokuly.notes.v1.NoteListService/UpdateList', ARequestJson);
end;

{ TNoteMuteServiceClient }

constructor TNoteMuteServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNoteMuteServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNoteMuteServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNoteMuteServiceClient.GetMuteSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteMuteService', 'GetMuteSettings', '/tokuly.notes.v1.NoteMuteService/GetMuteSettings', ARequestJson);
end;

function TNoteMuteServiceClient.HideRenotesFrom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteMuteService', 'HideRenotesFrom', '/tokuly.notes.v1.NoteMuteService/HideRenotesFrom', ARequestJson);
end;

function TNoteMuteServiceClient.MuteThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteMuteService', 'MuteThread', '/tokuly.notes.v1.NoteMuteService/MuteThread', ARequestJson);
end;

function TNoteMuteServiceClient.ShowRenotesFrom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteMuteService', 'ShowRenotesFrom', '/tokuly.notes.v1.NoteMuteService/ShowRenotesFrom', ARequestJson);
end;

function TNoteMuteServiceClient.UnmuteThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteMuteService', 'UnmuteThread', '/tokuly.notes.v1.NoteMuteService/UnmuteThread', ARequestJson);
end;

function TNoteMuteServiceClient.UpdateMutedWords(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteMuteService', 'UpdateMutedWords', '/tokuly.notes.v1.NoteMuteService/UpdateMutedWords', ARequestJson);
end;

{ TNoteServiceClient }

constructor TNoteServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TNoteServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TNoteServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TNoteServiceClient.AgreeToNoteRules(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'AgreeToNoteRules', '/tokuly.notes.v1.NoteService/AgreeToNoteRules', ARequestJson);
end;

function TNoteServiceClient.BatchGetNotes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'BatchGetNotes', '/tokuly.notes.v1.NoteService/BatchGetNotes', ARequestJson);
end;

function TNoteServiceClient.CreateNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'CreateNote', '/tokuly.notes.v1.NoteService/CreateNote', ARequestJson);
end;

function TNoteServiceClient.DeleteNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'DeleteNote', '/tokuly.notes.v1.NoteService/DeleteNote', ARequestJson);
end;

function TNoteServiceClient.EditNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'EditNote', '/tokuly.notes.v1.NoteService/EditNote', ARequestJson);
end;

function TNoteServiceClient.GetFollowingTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetFollowingTimeline', '/tokuly.notes.v1.NoteService/GetFollowingTimeline', ARequestJson);
end;

function TNoteServiceClient.GetGlobalTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetGlobalTimeline', '/tokuly.notes.v1.NoteService/GetGlobalTimeline', ARequestJson);
end;

function TNoteServiceClient.GetHashtagTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetHashtagTimeline', '/tokuly.notes.v1.NoteService/GetHashtagTimeline', ARequestJson);
end;

function TNoteServiceClient.GetHomeTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetHomeTimeline', '/tokuly.notes.v1.NoteService/GetHomeTimeline', ARequestJson);
end;

function TNoteServiceClient.GetMentionsTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetMentionsTimeline', '/tokuly.notes.v1.NoteService/GetMentionsTimeline', ARequestJson);
end;

function TNoteServiceClient.GetNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetNote', '/tokuly.notes.v1.NoteService/GetNote', ARequestJson);
end;

function TNoteServiceClient.GetNoteAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetNoteAnalytics', '/tokuly.notes.v1.NoteService/GetNoteAnalytics', ARequestJson);
end;

function TNoteServiceClient.GetNoteRules(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetNoteRules', '/tokuly.notes.v1.NoteService/GetNoteRules', ARequestJson);
end;

function TNoteServiceClient.GetNoteThread(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetNoteThread', '/tokuly.notes.v1.NoteService/GetNoteThread', ARequestJson);
end;

function TNoteServiceClient.GetUserTimeline(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'GetUserTimeline', '/tokuly.notes.v1.NoteService/GetUserTimeline', ARequestJson);
end;

function TNoteServiceClient.LikeNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'LikeNote', '/tokuly.notes.v1.NoteService/LikeNote', ARequestJson);
end;

function TNoteServiceClient.ListNoteEdits(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'ListNoteEdits', '/tokuly.notes.v1.NoteService/ListNoteEdits', ARequestJson);
end;

function TNoteServiceClient.ListNoteLikers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'ListNoteLikers', '/tokuly.notes.v1.NoteService/ListNoteLikers', ARequestJson);
end;

function TNoteServiceClient.ListNoteQuotes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'ListNoteQuotes', '/tokuly.notes.v1.NoteService/ListNoteQuotes', ARequestJson);
end;

function TNoteServiceClient.ListNoteRenoters(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'ListNoteRenoters', '/tokuly.notes.v1.NoteService/ListNoteRenoters', ARequestJson);
end;

function TNoteServiceClient.ListTrendingHashtags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'ListTrendingHashtags', '/tokuly.notes.v1.NoteService/ListTrendingHashtags', ARequestJson);
end;

function TNoteServiceClient.ListTrendingNotes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'ListTrendingNotes', '/tokuly.notes.v1.NoteService/ListTrendingNotes', ARequestJson);
end;

function TNoteServiceClient.PinNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'PinNote', '/tokuly.notes.v1.NoteService/PinNote', ARequestJson);
end;

function TNoteServiceClient.RecordNoteViews(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'RecordNoteViews', '/tokuly.notes.v1.NoteService/RecordNoteViews', ARequestJson);
end;

function TNoteServiceClient.RedraftNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'RedraftNote', '/tokuly.notes.v1.NoteService/RedraftNote', ARequestJson);
end;

function TNoteServiceClient.RenoteNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'RenoteNote', '/tokuly.notes.v1.NoteService/RenoteNote', ARequestJson);
end;

function TNoteServiceClient.SearchHashtags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'SearchHashtags', '/tokuly.notes.v1.NoteService/SearchHashtags', ARequestJson);
end;

function TNoteServiceClient.SetNoteVisibility(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'SetNoteVisibility', '/tokuly.notes.v1.NoteService/SetNoteVisibility', ARequestJson);
end;

function TNoteServiceClient.UndoRenote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'UndoRenote', '/tokuly.notes.v1.NoteService/UndoRenote', ARequestJson);
end;

function TNoteServiceClient.UnlikeNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'UnlikeNote', '/tokuly.notes.v1.NoteService/UnlikeNote', ARequestJson);
end;

function TNoteServiceClient.UnpinNote(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'UnpinNote', '/tokuly.notes.v1.NoteService/UnpinNote', ARequestJson);
end;

function TNoteServiceClient.VotePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.NoteService', 'VotePoll', '/tokuly.notes.v1.NoteService/VotePoll', ARequestJson);
end;

{ TStoryServiceClient }

constructor TStoryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStoryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStoryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStoryServiceClient.CreateHighlight(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'CreateHighlight', '/tokuly.notes.v1.StoryService/CreateHighlight', ARequestJson);
end;

function TStoryServiceClient.CreateStory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'CreateStory', '/tokuly.notes.v1.StoryService/CreateStory', ARequestJson);
end;

function TStoryServiceClient.DeleteHighlight(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'DeleteHighlight', '/tokuly.notes.v1.StoryService/DeleteHighlight', ARequestJson);
end;

function TStoryServiceClient.DeleteStory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'DeleteStory', '/tokuly.notes.v1.StoryService/DeleteStory', ARequestJson);
end;

function TStoryServiceClient.GetHighlight(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'GetHighlight', '/tokuly.notes.v1.StoryService/GetHighlight', ARequestJson);
end;

function TStoryServiceClient.GetStory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'GetStory', '/tokuly.notes.v1.StoryService/GetStory', ARequestJson);
end;

function TStoryServiceClient.GetStoryCalendar(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'GetStoryCalendar', '/tokuly.notes.v1.StoryService/GetStoryCalendar', ARequestJson);
end;

function TStoryServiceClient.GetStoryTray(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'GetStoryTray', '/tokuly.notes.v1.StoryService/GetStoryTray', ARequestJson);
end;

function TStoryServiceClient.ListArchivedStories(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'ListArchivedStories', '/tokuly.notes.v1.StoryService/ListArchivedStories', ARequestJson);
end;

function TStoryServiceClient.ListHighlights(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'ListHighlights', '/tokuly.notes.v1.StoryService/ListHighlights', ARequestJson);
end;

function TStoryServiceClient.ListStoryViewers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'ListStoryViewers', '/tokuly.notes.v1.StoryService/ListStoryViewers', ARequestJson);
end;

function TStoryServiceClient.ListUserStories(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'ListUserStories', '/tokuly.notes.v1.StoryService/ListUserStories', ARequestJson);
end;

function TStoryServiceClient.MarkStoryViewed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'MarkStoryViewed', '/tokuly.notes.v1.StoryService/MarkStoryViewed', ARequestJson);
end;

function TStoryServiceClient.ReactToStory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'ReactToStory', '/tokuly.notes.v1.StoryService/ReactToStory', ARequestJson);
end;

function TStoryServiceClient.RemoveStoryReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'RemoveStoryReaction', '/tokuly.notes.v1.StoryService/RemoveStoryReaction', ARequestJson);
end;

function TStoryServiceClient.ReorderHighlights(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'ReorderHighlights', '/tokuly.notes.v1.StoryService/ReorderHighlights', ARequestJson);
end;

function TStoryServiceClient.UpdateHighlight(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notes.v1.StoryService', 'UpdateHighlight', '/tokuly.notes.v1.StoryService/UpdateHighlight', ARequestJson);
end;

{ TInboxServiceClient }

constructor TInboxServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TInboxServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TInboxServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TInboxServiceClient.ClearNotifications(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.InboxService', 'ClearNotifications', '/tokuly.notify.v1.InboxService/ClearNotifications', ARequestJson);
end;

function TInboxServiceClient.DeleteNotifications(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.InboxService', 'DeleteNotifications', '/tokuly.notify.v1.InboxService/DeleteNotifications', ARequestJson);
end;

function TInboxServiceClient.GetUnreadCount(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.InboxService', 'GetUnreadCount', '/tokuly.notify.v1.InboxService/GetUnreadCount', ARequestJson);
end;

function TInboxServiceClient.ListNotifications(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.InboxService', 'ListNotifications', '/tokuly.notify.v1.InboxService/ListNotifications', ARequestJson);
end;

function TInboxServiceClient.MarkRead(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.InboxService', 'MarkRead', '/tokuly.notify.v1.InboxService/MarkRead', ARequestJson);
end;

{ TPreferencesServiceClient }

constructor TPreferencesServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPreferencesServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPreferencesServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPreferencesServiceClient.GetPreferences(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'GetPreferences', '/tokuly.notify.v1.PreferencesService/GetPreferences', ARequestJson);
end;

function TPreferencesServiceClient.ListMutedUsers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'ListMutedUsers', '/tokuly.notify.v1.PreferencesService/ListMutedUsers', ARequestJson);
end;

function TPreferencesServiceClient.MuteUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'MuteUser', '/tokuly.notify.v1.PreferencesService/MuteUser', ARequestJson);
end;

function TPreferencesServiceClient.PausePush(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'PausePush', '/tokuly.notify.v1.PreferencesService/PausePush', ARequestJson);
end;

function TPreferencesServiceClient.ResumePush(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'ResumePush', '/tokuly.notify.v1.PreferencesService/ResumePush', ARequestJson);
end;

function TPreferencesServiceClient.UnmuteUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'UnmuteUser', '/tokuly.notify.v1.PreferencesService/UnmuteUser', ARequestJson);
end;

function TPreferencesServiceClient.UpdatePreferences(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PreferencesService', 'UpdatePreferences', '/tokuly.notify.v1.PreferencesService/UpdatePreferences', ARequestJson);
end;

{ TPushServiceClient }

constructor TPushServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPushServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPushServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPushServiceClient.GetPushConfig(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PushService', 'GetPushConfig', '/tokuly.notify.v1.PushService/GetPushConfig', ARequestJson);
end;

function TPushServiceClient.ListDevices(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PushService', 'ListDevices', '/tokuly.notify.v1.PushService/ListDevices', ARequestJson);
end;

function TPushServiceClient.RegisterDevice(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PushService', 'RegisterDevice', '/tokuly.notify.v1.PushService/RegisterDevice', ARequestJson);
end;

function TPushServiceClient.SendTestPush(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PushService', 'SendTestPush', '/tokuly.notify.v1.PushService/SendTestPush', ARequestJson);
end;

function TPushServiceClient.UnregisterDevice(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.notify.v1.PushService', 'UnregisterDevice', '/tokuly.notify.v1.PushService/UnregisterDevice', ARequestJson);
end;

{ TAnniversaryServiceClient }

constructor TAnniversaryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAnniversaryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAnniversaryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAnniversaryServiceClient.CreateCountdown(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'CreateCountdown', '/tokuly.plans.v1.AnniversaryService/CreateCountdown', ARequestJson);
end;

function TAnniversaryServiceClient.DeleteCountdown(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'DeleteCountdown', '/tokuly.plans.v1.AnniversaryService/DeleteCountdown', ARequestJson);
end;

function TAnniversaryServiceClient.EndAnniversary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'EndAnniversary', '/tokuly.plans.v1.AnniversaryService/EndAnniversary', ARequestJson);
end;

function TAnniversaryServiceClient.GetCountdown(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'GetCountdown', '/tokuly.plans.v1.AnniversaryService/GetCountdown', ARequestJson);
end;

function TAnniversaryServiceClient.GetPlansSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'GetPlansSettings', '/tokuly.plans.v1.AnniversaryService/GetPlansSettings', ARequestJson);
end;

function TAnniversaryServiceClient.InviteCouple(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'InviteCouple', '/tokuly.plans.v1.AnniversaryService/InviteCouple', ARequestJson);
end;

function TAnniversaryServiceClient.ListAnniversaries(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'ListAnniversaries', '/tokuly.plans.v1.AnniversaryService/ListAnniversaries', ARequestJson);
end;

function TAnniversaryServiceClient.ListBirthdays(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'ListBirthdays', '/tokuly.plans.v1.AnniversaryService/ListBirthdays', ARequestJson);
end;

function TAnniversaryServiceClient.ListCountdowns(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'ListCountdowns', '/tokuly.plans.v1.AnniversaryService/ListCountdowns', ARequestJson);
end;

function TAnniversaryServiceClient.RespondCoupleInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'RespondCoupleInvite', '/tokuly.plans.v1.AnniversaryService/RespondCoupleInvite', ARequestJson);
end;

function TAnniversaryServiceClient.StartFriendshipCounter(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'StartFriendshipCounter', '/tokuly.plans.v1.AnniversaryService/StartFriendshipCounter', ARequestJson);
end;

function TAnniversaryServiceClient.UpdateAnniversary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'UpdateAnniversary', '/tokuly.plans.v1.AnniversaryService/UpdateAnniversary', ARequestJson);
end;

function TAnniversaryServiceClient.UpdateCountdown(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'UpdateCountdown', '/tokuly.plans.v1.AnniversaryService/UpdateCountdown', ARequestJson);
end;

function TAnniversaryServiceClient.UpdatePlansSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.AnniversaryService', 'UpdatePlansSettings', '/tokuly.plans.v1.AnniversaryService/UpdatePlansSettings', ARequestJson);
end;

{ TCalendarServiceClient }

constructor TCalendarServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCalendarServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCalendarServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCalendarServiceClient.GetCalendar(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.CalendarService', 'GetCalendar', '/tokuly.plans.v1.CalendarService/GetCalendar', ARequestJson);
end;

{ TFreeServiceClient }

constructor TFreeServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFreeServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFreeServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFreeServiceClient.AnswerFreeStatus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'AnswerFreeStatus', '/tokuly.plans.v1.FreeService/AnswerFreeStatus', ARequestJson);
end;

function TFreeServiceClient.ClearFreeStatus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'ClearFreeStatus', '/tokuly.plans.v1.FreeService/ClearFreeStatus', ARequestJson);
end;

function TFreeServiceClient.GetFreeStatus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'GetFreeStatus', '/tokuly.plans.v1.FreeService/GetFreeStatus', ARequestJson);
end;

function TFreeServiceClient.ListFreeAlerts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'ListFreeAlerts', '/tokuly.plans.v1.FreeService/ListFreeAlerts', ARequestJson);
end;

function TFreeServiceClient.ListFreeAnswers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'ListFreeAnswers', '/tokuly.plans.v1.FreeService/ListFreeAnswers', ARequestJson);
end;

function TFreeServiceClient.ListFreeFriends(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'ListFreeFriends', '/tokuly.plans.v1.FreeService/ListFreeFriends', ARequestJson);
end;

function TFreeServiceClient.SetFreeAlert(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'SetFreeAlert', '/tokuly.plans.v1.FreeService/SetFreeAlert', ARequestJson);
end;

function TFreeServiceClient.SetFreeStatus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.FreeService', 'SetFreeStatus', '/tokuly.plans.v1.FreeService/SetFreeStatus', ARequestJson);
end;

{ TPlanServiceClient }

constructor TPlanServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPlanServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPlanServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPlanServiceClient.AddChecklistItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'AddChecklistItem', '/tokuly.plans.v1.PlanService/AddChecklistItem', ARequestJson);
end;

function TPlanServiceClient.AddExpense(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'AddExpense', '/tokuly.plans.v1.PlanService/AddExpense', ARequestJson);
end;

function TPlanServiceClient.CancelPlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'CancelPlan', '/tokuly.plans.v1.PlanService/CancelPlan', ARequestJson);
end;

function TPlanServiceClient.CreatePlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'CreatePlan', '/tokuly.plans.v1.PlanService/CreatePlan', ARequestJson);
end;

function TPlanServiceClient.GetPlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'GetPlan', '/tokuly.plans.v1.PlanService/GetPlan', ARequestJson);
end;

function TPlanServiceClient.GetSplit(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'GetSplit', '/tokuly.plans.v1.PlanService/GetSplit', ARequestJson);
end;

function TPlanServiceClient.InviteToPlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'InviteToPlan', '/tokuly.plans.v1.PlanService/InviteToPlan', ARequestJson);
end;

function TPlanServiceClient.LeavePlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'LeavePlan', '/tokuly.plans.v1.PlanService/LeavePlan', ARequestJson);
end;

function TPlanServiceClient.ListExpenses(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'ListExpenses', '/tokuly.plans.v1.PlanService/ListExpenses', ARequestJson);
end;

function TPlanServiceClient.ListPlans(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'ListPlans', '/tokuly.plans.v1.PlanService/ListPlans', ARequestJson);
end;

function TPlanServiceClient.RemoveChecklistItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'RemoveChecklistItem', '/tokuly.plans.v1.PlanService/RemoveChecklistItem', ARequestJson);
end;

function TPlanServiceClient.RemoveExpense(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'RemoveExpense', '/tokuly.plans.v1.PlanService/RemoveExpense', ARequestJson);
end;

function TPlanServiceClient.RemovePlanParticipant(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'RemovePlanParticipant', '/tokuly.plans.v1.PlanService/RemovePlanParticipant', ARequestJson);
end;

function TPlanServiceClient.RemoveSettlement(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'RemoveSettlement', '/tokuly.plans.v1.PlanService/RemoveSettlement', ARequestJson);
end;

function TPlanServiceClient.RespondToPlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'RespondToPlan', '/tokuly.plans.v1.PlanService/RespondToPlan', ARequestJson);
end;

function TPlanServiceClient.SetPlanRole(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'SetPlanRole', '/tokuly.plans.v1.PlanService/SetPlanRole', ARequestJson);
end;

function TPlanServiceClient.SettleTransfer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'SettleTransfer', '/tokuly.plans.v1.PlanService/SettleTransfer', ARequestJson);
end;

function TPlanServiceClient.UpdateChecklistItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'UpdateChecklistItem', '/tokuly.plans.v1.PlanService/UpdateChecklistItem', ARequestJson);
end;

function TPlanServiceClient.UpdateExpense(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'UpdateExpense', '/tokuly.plans.v1.PlanService/UpdateExpense', ARequestJson);
end;

function TPlanServiceClient.UpdatePlan(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PlanService', 'UpdatePlan', '/tokuly.plans.v1.PlanService/UpdatePlan', ARequestJson);
end;

{ TPollServiceClient }

constructor TPollServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPollServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPollServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPollServiceClient.AnswerPoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'AnswerPoll', '/tokuly.plans.v1.PollService/AnswerPoll', ARequestJson);
end;

function TPollServiceClient.ClosePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'ClosePoll', '/tokuly.plans.v1.PollService/ClosePoll', ARequestJson);
end;

function TPollServiceClient.CreatePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'CreatePoll', '/tokuly.plans.v1.PollService/CreatePoll', ARequestJson);
end;

function TPollServiceClient.DeletePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'DeletePoll', '/tokuly.plans.v1.PollService/DeletePoll', ARequestJson);
end;

function TPollServiceClient.FinalizePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'FinalizePoll', '/tokuly.plans.v1.PollService/FinalizePoll', ARequestJson);
end;

function TPollServiceClient.GetPoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'GetPoll', '/tokuly.plans.v1.PollService/GetPoll', ARequestJson);
end;

function TPollServiceClient.InviteToPoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'InviteToPoll', '/tokuly.plans.v1.PollService/InviteToPoll', ARequestJson);
end;

function TPollServiceClient.LeavePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'LeavePoll', '/tokuly.plans.v1.PollService/LeavePoll', ARequestJson);
end;

function TPollServiceClient.ListPolls(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'ListPolls', '/tokuly.plans.v1.PollService/ListPolls', ARequestJson);
end;

function TPollServiceClient.RemindPollParticipants(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'RemindPollParticipants', '/tokuly.plans.v1.PollService/RemindPollParticipants', ARequestJson);
end;

function TPollServiceClient.RemovePollParticipant(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'RemovePollParticipant', '/tokuly.plans.v1.PollService/RemovePollParticipant', ARequestJson);
end;

function TPollServiceClient.ReopenPoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'ReopenPoll', '/tokuly.plans.v1.PollService/ReopenPoll', ARequestJson);
end;

function TPollServiceClient.UpdatePoll(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.plans.v1.PollService', 'UpdatePoll', '/tokuly.plans.v1.PollService/UpdatePoll', ARequestJson);
end;

{ TBadgeServiceClient }

constructor TBadgeServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TBadgeServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TBadgeServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TBadgeServiceClient.GetBadge(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.BadgeService', 'GetBadge', '/tokuly.quest.v1.BadgeService/GetBadge', ARequestJson);
end;

function TBadgeServiceClient.ListBadgeCatalog(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.BadgeService', 'ListBadgeCatalog', '/tokuly.quest.v1.BadgeService/ListBadgeCatalog', ARequestJson);
end;

function TBadgeServiceClient.ListUserBadges(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.BadgeService', 'ListUserBadges', '/tokuly.quest.v1.BadgeService/ListUserBadges', ARequestJson);
end;

function TBadgeServiceClient.SetShowcase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.BadgeService', 'SetShowcase', '/tokuly.quest.v1.BadgeService/SetShowcase', ARequestJson);
end;

function TBadgeServiceClient.SetTitle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.BadgeService', 'SetTitle', '/tokuly.quest.v1.BadgeService/SetTitle', ARequestJson);
end;

{ TLeaderboardServiceClient }

constructor TLeaderboardServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TLeaderboardServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TLeaderboardServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TLeaderboardServiceClient.GetLeaderboard(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.LeaderboardService', 'GetLeaderboard', '/tokuly.quest.v1.LeaderboardService/GetLeaderboard', ARequestJson);
end;

function TLeaderboardServiceClient.GetSeason(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.LeaderboardService', 'GetSeason', '/tokuly.quest.v1.LeaderboardService/GetSeason', ARequestJson);
end;

function TLeaderboardServiceClient.ListLeaderboards(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.LeaderboardService', 'ListLeaderboards', '/tokuly.quest.v1.LeaderboardService/ListLeaderboards', ARequestJson);
end;

function TLeaderboardServiceClient.ListSeasonResults(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.LeaderboardService', 'ListSeasonResults', '/tokuly.quest.v1.LeaderboardService/ListSeasonResults', ARequestJson);
end;

{ TMissionServiceClient }

constructor TMissionServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TMissionServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TMissionServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TMissionServiceClient.ClaimMission(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.MissionService', 'ClaimMission', '/tokuly.quest.v1.MissionService/ClaimMission', ARequestJson);
end;

function TMissionServiceClient.ListMissions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.MissionService', 'ListMissions', '/tokuly.quest.v1.MissionService/ListMissions', ARequestJson);
end;

function TMissionServiceClient.RerollMission(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.MissionService', 'RerollMission', '/tokuly.quest.v1.MissionService/RerollMission', ARequestJson);
end;

{ TQuestAdminServiceClient }

constructor TQuestAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TQuestAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TQuestAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TQuestAdminServiceClient.AwardBadge(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestAdminService', 'AwardBadge', '/tokuly.quest.v1.QuestAdminService/AwardBadge', ARequestJson);
end;

function TQuestAdminServiceClient.ListBadgeActions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestAdminService', 'ListBadgeActions', '/tokuly.quest.v1.QuestAdminService/ListBadgeActions', ARequestJson);
end;

function TQuestAdminServiceClient.RevokeBadge(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestAdminService', 'RevokeBadge', '/tokuly.quest.v1.QuestAdminService/RevokeBadge', ARequestJson);
end;

{ TQuestServiceClient }

constructor TQuestServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TQuestServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TQuestServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TQuestServiceClient.GetPreferences(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestService', 'GetPreferences', '/tokuly.quest.v1.QuestService/GetPreferences', ARequestJson);
end;

function TQuestServiceClient.GetProfile(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestService', 'GetProfile', '/tokuly.quest.v1.QuestService/GetProfile', ARequestJson);
end;

function TQuestServiceClient.GetProgress(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestService', 'GetProgress', '/tokuly.quest.v1.QuestService/GetProgress', ARequestJson);
end;

function TQuestServiceClient.ListEarningRules(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestService', 'ListEarningRules', '/tokuly.quest.v1.QuestService/ListEarningRules', ARequestJson);
end;

function TQuestServiceClient.ListXpHistory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestService', 'ListXpHistory', '/tokuly.quest.v1.QuestService/ListXpHistory', ARequestJson);
end;

function TQuestServiceClient.UpdatePreferences(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.QuestService', 'UpdatePreferences', '/tokuly.quest.v1.QuestService/UpdatePreferences', ARequestJson);
end;

{ TStreakServiceClient }

constructor TStreakServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStreakServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStreakServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStreakServiceClient.GetStreak(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.StreakService', 'GetStreak', '/tokuly.quest.v1.StreakService/GetStreak', ARequestJson);
end;

function TStreakServiceClient.ListStreaks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.StreakService', 'ListStreaks', '/tokuly.quest.v1.StreakService/ListStreaks', ARequestJson);
end;

function TStreakServiceClient.RestoreStreak(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.quest.v1.StreakService', 'RestoreStreak', '/tokuly.quest.v1.StreakService/RestoreStreak', ARequestJson);
end;

{ TRealtimeServiceClient }

constructor TRealtimeServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TRealtimeServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TRealtimeServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TRealtimeServiceClient.GetEndpoints(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.realtime.v1.RealtimeService', 'GetEndpoints', '/tokuly.realtime.v1.RealtimeService/GetEndpoints', ARequestJson);
end;

{ TAssignmentServiceClient }

constructor TAssignmentServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TAssignmentServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TAssignmentServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TAssignmentServiceClient.CreateAssignment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.AssignmentService', 'CreateAssignment', '/tokuly.school.v1.AssignmentService/CreateAssignment', ARequestJson);
end;

function TAssignmentServiceClient.DeleteAssignment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.AssignmentService', 'DeleteAssignment', '/tokuly.school.v1.AssignmentService/DeleteAssignment', ARequestJson);
end;

function TAssignmentServiceClient.ListAssignments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.AssignmentService', 'ListAssignments', '/tokuly.school.v1.AssignmentService/ListAssignments', ARequestJson);
end;

function TAssignmentServiceClient.UpdateAssignment(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.AssignmentService', 'UpdateAssignment', '/tokuly.school.v1.AssignmentService/UpdateAssignment', ARequestJson);
end;

{ TExamServiceClient }

constructor TExamServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TExamServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TExamServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TExamServiceClient.CreateExam(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'CreateExam', '/tokuly.school.v1.ExamService/CreateExam', ARequestJson);
end;

function TExamServiceClient.DeleteExam(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'DeleteExam', '/tokuly.school.v1.ExamService/DeleteExam', ARequestJson);
end;

function TExamServiceClient.DeleteExamSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'DeleteExamSubject', '/tokuly.school.v1.ExamService/DeleteExamSubject', ARequestJson);
end;

function TExamServiceClient.GetExam(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'GetExam', '/tokuly.school.v1.ExamService/GetExam', ARequestJson);
end;

function TExamServiceClient.ListExams(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'ListExams', '/tokuly.school.v1.ExamService/ListExams', ARequestJson);
end;

function TExamServiceClient.PutExamSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'PutExamSubject', '/tokuly.school.v1.ExamService/PutExamSubject', ARequestJson);
end;

function TExamServiceClient.SetExamResult(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'SetExamResult', '/tokuly.school.v1.ExamService/SetExamResult', ARequestJson);
end;

function TExamServiceClient.UpdateExam(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.ExamService', 'UpdateExam', '/tokuly.school.v1.ExamService/UpdateExam', ARequestJson);
end;

{ TSchoolServiceClient }

constructor TSchoolServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TSchoolServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TSchoolServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TSchoolServiceClient.GetSchoolSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.SchoolService', 'GetSchoolSettings', '/tokuly.school.v1.SchoolService/GetSchoolSettings', ARequestJson);
end;

function TSchoolServiceClient.UpdateSchoolSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.SchoolService', 'UpdateSchoolSettings', '/tokuly.school.v1.SchoolService/UpdateSchoolSettings', ARequestJson);
end;

{ TStudyRoomServiceClient }

constructor TStudyRoomServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStudyRoomServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStudyRoomServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStudyRoomServiceClient.CloseStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'CloseStudyRoom', '/tokuly.school.v1.StudyRoomService/CloseStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.ControlStudyRoomTimer(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'ControlStudyRoomTimer', '/tokuly.school.v1.StudyRoomService/ControlStudyRoomTimer', ARequestJson);
end;

function TStudyRoomServiceClient.CreateStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'CreateStudyRoom', '/tokuly.school.v1.StudyRoomService/CreateStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.GetStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'GetStudyRoom', '/tokuly.school.v1.StudyRoomService/GetStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.InviteToStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'InviteToStudyRoom', '/tokuly.school.v1.StudyRoomService/InviteToStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.JoinStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'JoinStudyRoom', '/tokuly.school.v1.StudyRoomService/JoinStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.LeaveStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'LeaveStudyRoom', '/tokuly.school.v1.StudyRoomService/LeaveStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.ListStudyRooms(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'ListStudyRooms', '/tokuly.school.v1.StudyRoomService/ListStudyRooms', ARequestJson);
end;

function TStudyRoomServiceClient.RemoveStudyRoomMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'RemoveStudyRoomMember', '/tokuly.school.v1.StudyRoomService/RemoveStudyRoomMember', ARequestJson);
end;

function TStudyRoomServiceClient.SendStudyRoomReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'SendStudyRoomReaction', '/tokuly.school.v1.StudyRoomService/SendStudyRoomReaction', ARequestJson);
end;

function TStudyRoomServiceClient.SetStudyRoomSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'SetStudyRoomSubject', '/tokuly.school.v1.StudyRoomService/SetStudyRoomSubject', ARequestJson);
end;

function TStudyRoomServiceClient.UninviteFromStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'UninviteFromStudyRoom', '/tokuly.school.v1.StudyRoomService/UninviteFromStudyRoom', ARequestJson);
end;

function TStudyRoomServiceClient.UpdateStudyRoom(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyRoomService', 'UpdateStudyRoom', '/tokuly.school.v1.StudyRoomService/UpdateStudyRoom', ARequestJson);
end;

{ TStudyServiceClient }

constructor TStudyServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStudyServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStudyServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStudyServiceClient.CheerStudy(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'CheerStudy', '/tokuly.school.v1.StudyService/CheerStudy', ARequestJson);
end;

function TStudyServiceClient.DeleteStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'DeleteStudySession', '/tokuly.school.v1.StudyService/DeleteStudySession', ARequestJson);
end;

function TStudyServiceClient.GetCurrentStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'GetCurrentStudySession', '/tokuly.school.v1.StudyService/GetCurrentStudySession', ARequestJson);
end;

function TStudyServiceClient.GetStudyHeatmap(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'GetStudyHeatmap', '/tokuly.school.v1.StudyService/GetStudyHeatmap', ARequestJson);
end;

function TStudyServiceClient.GetStudyProgress(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'GetStudyProgress', '/tokuly.school.v1.StudyService/GetStudyProgress', ARequestJson);
end;

function TStudyServiceClient.GetStudyRanking(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'GetStudyRanking', '/tokuly.school.v1.StudyService/GetStudyRanking', ARequestJson);
end;

function TStudyServiceClient.GetStudySummary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'GetStudySummary', '/tokuly.school.v1.StudyService/GetStudySummary', ARequestJson);
end;

function TStudyServiceClient.HeartbeatStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'HeartbeatStudySession', '/tokuly.school.v1.StudyService/HeartbeatStudySession', ARequestJson);
end;

function TStudyServiceClient.ListStudyCheers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'ListStudyCheers', '/tokuly.school.v1.StudyService/ListStudyCheers', ARequestJson);
end;

function TStudyServiceClient.ListStudySessions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'ListStudySessions', '/tokuly.school.v1.StudyService/ListStudySessions', ARequestJson);
end;

function TStudyServiceClient.ListStudyingFriends(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'ListStudyingFriends', '/tokuly.school.v1.StudyService/ListStudyingFriends', ARequestJson);
end;

function TStudyServiceClient.LogStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'LogStudySession', '/tokuly.school.v1.StudyService/LogStudySession', ARequestJson);
end;

function TStudyServiceClient.PauseStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'PauseStudySession', '/tokuly.school.v1.StudyService/PauseStudySession', ARequestJson);
end;

function TStudyServiceClient.ResumeStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'ResumeStudySession', '/tokuly.school.v1.StudyService/ResumeStudySession', ARequestJson);
end;

function TStudyServiceClient.SkipStudyPhase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'SkipStudyPhase', '/tokuly.school.v1.StudyService/SkipStudyPhase', ARequestJson);
end;

function TStudyServiceClient.StartStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'StartStudySession', '/tokuly.school.v1.StudyService/StartStudySession', ARequestJson);
end;

function TStudyServiceClient.StopStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'StopStudySession', '/tokuly.school.v1.StudyService/StopStudySession', ARequestJson);
end;

function TStudyServiceClient.UpdateStudySession(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.StudyService', 'UpdateStudySession', '/tokuly.school.v1.StudyService/UpdateStudySession', ARequestJson);
end;

{ TTimetableServiceClient }

constructor TTimetableServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TTimetableServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TTimetableServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TTimetableServiceClient.CopyFriendTimetable(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'CopyFriendTimetable', '/tokuly.school.v1.TimetableService/CopyFriendTimetable', ARequestJson);
end;

function TTimetableServiceClient.CreateDayOverride(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'CreateDayOverride', '/tokuly.school.v1.TimetableService/CreateDayOverride', ARequestJson);
end;

function TTimetableServiceClient.CreateSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'CreateSubject', '/tokuly.school.v1.TimetableService/CreateSubject', ARequestJson);
end;

function TTimetableServiceClient.CreateTerm(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'CreateTerm', '/tokuly.school.v1.TimetableService/CreateTerm', ARequestJson);
end;

function TTimetableServiceClient.CreateTimetableChange(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'CreateTimetableChange', '/tokuly.school.v1.TimetableService/CreateTimetableChange', ARequestJson);
end;

function TTimetableServiceClient.DeleteDayOverride(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'DeleteDayOverride', '/tokuly.school.v1.TimetableService/DeleteDayOverride', ARequestJson);
end;

function TTimetableServiceClient.DeleteSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'DeleteSubject', '/tokuly.school.v1.TimetableService/DeleteSubject', ARequestJson);
end;

function TTimetableServiceClient.DeleteTerm(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'DeleteTerm', '/tokuly.school.v1.TimetableService/DeleteTerm', ARequestJson);
end;

function TTimetableServiceClient.DeleteTimetableChange(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'DeleteTimetableChange', '/tokuly.school.v1.TimetableService/DeleteTimetableChange', ARequestJson);
end;

function TTimetableServiceClient.DeleteTimetableEntries(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'DeleteTimetableEntries', '/tokuly.school.v1.TimetableService/DeleteTimetableEntries', ARequestJson);
end;

function TTimetableServiceClient.FindCommonFreePeriods(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'FindCommonFreePeriods', '/tokuly.school.v1.TimetableService/FindCommonFreePeriods', ARequestJson);
end;

function TTimetableServiceClient.GetDay(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'GetDay', '/tokuly.school.v1.TimetableService/GetDay', ARequestJson);
end;

function TTimetableServiceClient.GetFriendTimetable(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'GetFriendTimetable', '/tokuly.school.v1.TimetableService/GetFriendTimetable', ARequestJson);
end;

function TTimetableServiceClient.GetNow(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'GetNow', '/tokuly.school.v1.TimetableService/GetNow', ARequestJson);
end;

function TTimetableServiceClient.GetTerm(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'GetTerm', '/tokuly.school.v1.TimetableService/GetTerm', ARequestJson);
end;

function TTimetableServiceClient.ListDays(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'ListDays', '/tokuly.school.v1.TimetableService/ListDays', ARequestJson);
end;

function TTimetableServiceClient.ListFriendTimetables(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'ListFriendTimetables', '/tokuly.school.v1.TimetableService/ListFriendTimetables', ARequestJson);
end;

function TTimetableServiceClient.ListLayoutPresets(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'ListLayoutPresets', '/tokuly.school.v1.TimetableService/ListLayoutPresets', ARequestJson);
end;

function TTimetableServiceClient.ListSubjects(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'ListSubjects', '/tokuly.school.v1.TimetableService/ListSubjects', ARequestJson);
end;

function TTimetableServiceClient.ListTerms(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'ListTerms', '/tokuly.school.v1.TimetableService/ListTerms', ARequestJson);
end;

function TTimetableServiceClient.PutTimetableEntries(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'PutTimetableEntries', '/tokuly.school.v1.TimetableService/PutTimetableEntries', ARequestJson);
end;

function TTimetableServiceClient.UpdateSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'UpdateSubject', '/tokuly.school.v1.TimetableService/UpdateSubject', ARequestJson);
end;

function TTimetableServiceClient.UpdateTerm(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.school.v1.TimetableService', 'UpdateTerm', '/tokuly.school.v1.TimetableService/UpdateTerm', ARequestJson);
end;

{ TSearchAdminServiceClient }

constructor TSearchAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TSearchAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TSearchAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TSearchAdminServiceClient.AddBlockedTerm(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'AddBlockedTerm', '/tokuly.search.v1.SearchAdminService/AddBlockedTerm', ARequestJson);
end;

function TSearchAdminServiceClient.DeleteDocument(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'DeleteDocument', '/tokuly.search.v1.SearchAdminService/DeleteDocument', ARequestJson);
end;

function TSearchAdminServiceClient.DeleteSynonymGroup(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'DeleteSynonymGroup', '/tokuly.search.v1.SearchAdminService/DeleteSynonymGroup', ARequestJson);
end;

function TSearchAdminServiceClient.GetIndexStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'GetIndexStats', '/tokuly.search.v1.SearchAdminService/GetIndexStats', ARequestJson);
end;

function TSearchAdminServiceClient.ListBlockedTerms(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'ListBlockedTerms', '/tokuly.search.v1.SearchAdminService/ListBlockedTerms', ARequestJson);
end;

function TSearchAdminServiceClient.ListSynonymGroups(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'ListSynonymGroups', '/tokuly.search.v1.SearchAdminService/ListSynonymGroups', ARequestJson);
end;

function TSearchAdminServiceClient.Reindex(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'Reindex', '/tokuly.search.v1.SearchAdminService/Reindex', ARequestJson);
end;

function TSearchAdminServiceClient.RemoveBlockedTerm(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'RemoveBlockedTerm', '/tokuly.search.v1.SearchAdminService/RemoveBlockedTerm', ARequestJson);
end;

function TSearchAdminServiceClient.SaveSynonymGroup(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchAdminService', 'SaveSynonymGroup', '/tokuly.search.v1.SearchAdminService/SaveSynonymGroup', ARequestJson);
end;

{ TSearchServiceClient }

constructor TSearchServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TSearchServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TSearchServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TSearchServiceClient.ClearRecentSearches(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'ClearRecentSearches', '/tokuly.search.v1.SearchService/ClearRecentSearches', ARequestJson);
end;

function TSearchServiceClient.DeleteRecentSearch(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'DeleteRecentSearch', '/tokuly.search.v1.SearchService/DeleteRecentSearch', ARequestJson);
end;

function TSearchServiceClient.GetTrending(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'GetTrending', '/tokuly.search.v1.SearchService/GetTrending', ARequestJson);
end;

function TSearchServiceClient.ListRecentSearches(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'ListRecentSearches', '/tokuly.search.v1.SearchService/ListRecentSearches', ARequestJson);
end;

function TSearchServiceClient.Search(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'Search', '/tokuly.search.v1.SearchService/Search', ARequestJson);
end;

function TSearchServiceClient.SetHistoryPaused(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'SetHistoryPaused', '/tokuly.search.v1.SearchService/SetHistoryPaused', ARequestJson);
end;

function TSearchServiceClient.Suggest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.search.v1.SearchService', 'Suggest', '/tokuly.search.v1.SearchService/Suggest', ARequestJson);
end;

{ TShortAnalyticsServiceClient }

constructor TShortAnalyticsServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TShortAnalyticsServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TShortAnalyticsServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TShortAnalyticsServiceClient.GetChannelShortsAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortAnalyticsService', 'GetChannelShortsAnalytics', '/tokuly.shorts.v1.ShortAnalyticsService/GetChannelShortsAnalytics', ARequestJson);
end;

function TShortAnalyticsServiceClient.GetShortAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortAnalyticsService', 'GetShortAnalytics', '/tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics', ARequestJson);
end;

{ TShortDiscoveryServiceClient }

constructor TShortDiscoveryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TShortDiscoveryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TShortDiscoveryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TShortDiscoveryServiceClient.GetHashtag(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'GetHashtag', '/tokuly.shorts.v1.ShortDiscoveryService/GetHashtag', ARequestJson);
end;

function TShortDiscoveryServiceClient.GetSound(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'GetSound', '/tokuly.shorts.v1.ShortDiscoveryService/GetSound', ARequestJson);
end;

function TShortDiscoveryServiceClient.ListChannelShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'ListChannelShorts', '/tokuly.shorts.v1.ShortDiscoveryService/ListChannelShorts', ARequestJson);
end;

function TShortDiscoveryServiceClient.ListHashtagShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'ListHashtagShorts', '/tokuly.shorts.v1.ShortDiscoveryService/ListHashtagShorts', ARequestJson);
end;

function TShortDiscoveryServiceClient.ListSoundShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'ListSoundShorts', '/tokuly.shorts.v1.ShortDiscoveryService/ListSoundShorts', ARequestJson);
end;

function TShortDiscoveryServiceClient.ListTrendingHashtags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'ListTrendingHashtags', '/tokuly.shorts.v1.ShortDiscoveryService/ListTrendingHashtags', ARequestJson);
end;

function TShortDiscoveryServiceClient.ListUserShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'ListUserShorts', '/tokuly.shorts.v1.ShortDiscoveryService/ListUserShorts', ARequestJson);
end;

function TShortDiscoveryServiceClient.SuggestHashtags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'SuggestHashtags', '/tokuly.shorts.v1.ShortDiscoveryService/SuggestHashtags', ARequestJson);
end;

function TShortDiscoveryServiceClient.SuggestSounds(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortDiscoveryService', 'SuggestSounds', '/tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds', ARequestJson);
end;

{ TShortFeedServiceClient }

constructor TShortFeedServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TShortFeedServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TShortFeedServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TShortFeedServiceClient.GetFollowingFeed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortFeedService', 'GetFollowingFeed', '/tokuly.shorts.v1.ShortFeedService/GetFollowingFeed', ARequestJson);
end;

function TShortFeedServiceClient.GetForYouFeed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortFeedService', 'GetForYouFeed', '/tokuly.shorts.v1.ShortFeedService/GetForYouFeed', ARequestJson);
end;

function TShortFeedServiceClient.GetFriendsFeed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortFeedService', 'GetFriendsFeed', '/tokuly.shorts.v1.ShortFeedService/GetFriendsFeed', ARequestJson);
end;

function TShortFeedServiceClient.MarkNotInterested(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortFeedService', 'MarkNotInterested', '/tokuly.shorts.v1.ShortFeedService/MarkNotInterested', ARequestJson);
end;

function TShortFeedServiceClient.ReportPlayback(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortFeedService', 'ReportPlayback', '/tokuly.shorts.v1.ShortFeedService/ReportPlayback', ARequestJson);
end;

function TShortFeedServiceClient.UndoNotInterested(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortFeedService', 'UndoNotInterested', '/tokuly.shorts.v1.ShortFeedService/UndoNotInterested', ARequestJson);
end;

{ TShortServiceClient }

constructor TShortServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TShortServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TShortServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TShortServiceClient.BatchGetShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'BatchGetShorts', '/tokuly.shorts.v1.ShortService/BatchGetShorts', ARequestJson);
end;

function TShortServiceClient.CreateShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'CreateShort', '/tokuly.shorts.v1.ShortService/CreateShort', ARequestJson);
end;

function TShortServiceClient.DeleteShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'DeleteShort', '/tokuly.shorts.v1.ShortService/DeleteShort', ARequestJson);
end;

function TShortServiceClient.GetShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'GetShort', '/tokuly.shorts.v1.ShortService/GetShort', ARequestJson);
end;

function TShortServiceClient.ListLikedShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'ListLikedShorts', '/tokuly.shorts.v1.ShortService/ListLikedShorts', ARequestJson);
end;

function TShortServiceClient.ListMyShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'ListMyShorts', '/tokuly.shorts.v1.ShortService/ListMyShorts', ARequestJson);
end;

function TShortServiceClient.ListRemixes(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'ListRemixes', '/tokuly.shorts.v1.ShortService/ListRemixes', ARequestJson);
end;

function TShortServiceClient.ListSavedShorts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'ListSavedShorts', '/tokuly.shorts.v1.ShortService/ListSavedShorts', ARequestJson);
end;

function TShortServiceClient.PinShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'PinShort', '/tokuly.shorts.v1.ShortService/PinShort', ARequestJson);
end;

function TShortServiceClient.SaveShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'SaveShort', '/tokuly.shorts.v1.ShortService/SaveShort', ARequestJson);
end;

function TShortServiceClient.ShareShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'ShareShort', '/tokuly.shorts.v1.ShortService/ShareShort', ARequestJson);
end;

function TShortServiceClient.UnpinShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'UnpinShort', '/tokuly.shorts.v1.ShortService/UnpinShort', ARequestJson);
end;

function TShortServiceClient.UnsaveShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'UnsaveShort', '/tokuly.shorts.v1.ShortService/UnsaveShort', ARequestJson);
end;

function TShortServiceClient.UpdateShort(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.shorts.v1.ShortService', 'UpdateShort', '/tokuly.shorts.v1.ShortService/UpdateShort', ARequestJson);
end;

{ TCircleServiceClient }

constructor TCircleServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TCircleServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TCircleServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TCircleServiceClient.AddCircleMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'AddCircleMembers', '/tokuly.social.v1.CircleService/AddCircleMembers', ARequestJson);
end;

function TCircleServiceClient.CreateCircle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'CreateCircle', '/tokuly.social.v1.CircleService/CreateCircle', ARequestJson);
end;

function TCircleServiceClient.DeleteCircle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'DeleteCircle', '/tokuly.social.v1.CircleService/DeleteCircle', ARequestJson);
end;

function TCircleServiceClient.GetCircle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'GetCircle', '/tokuly.social.v1.CircleService/GetCircle', ARequestJson);
end;

function TCircleServiceClient.ListCircleCandidates(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'ListCircleCandidates', '/tokuly.social.v1.CircleService/ListCircleCandidates', ARequestJson);
end;

function TCircleServiceClient.ListCircleMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'ListCircleMembers', '/tokuly.social.v1.CircleService/ListCircleMembers', ARequestJson);
end;

function TCircleServiceClient.ListCircles(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'ListCircles', '/tokuly.social.v1.CircleService/ListCircles', ARequestJson);
end;

function TCircleServiceClient.RemoveCircleMembers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'RemoveCircleMembers', '/tokuly.social.v1.CircleService/RemoveCircleMembers', ARequestJson);
end;

function TCircleServiceClient.ReorderCircles(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'ReorderCircles', '/tokuly.social.v1.CircleService/ReorderCircles', ARequestJson);
end;

function TCircleServiceClient.UpdateCircle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.CircleService', 'UpdateCircle', '/tokuly.social.v1.CircleService/UpdateCircle', ARequestJson);
end;

{ TFollowServiceClient }

constructor TFollowServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFollowServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFollowServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFollowServiceClient.CancelFollowRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'CancelFollowRequest', '/tokuly.social.v1.FollowService/CancelFollowRequest', ARequestJson);
end;

function TFollowServiceClient.DismissFollowSuggestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'DismissFollowSuggestion', '/tokuly.social.v1.FollowService/DismissFollowSuggestion', ARequestJson);
end;

function TFollowServiceClient.Follow(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'Follow', '/tokuly.social.v1.FollowService/Follow', ARequestJson);
end;

function TFollowServiceClient.GetFollowSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'GetFollowSettings', '/tokuly.social.v1.FollowService/GetFollowSettings', ARequestJson);
end;

function TFollowServiceClient.GetFollowSummary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'GetFollowSummary', '/tokuly.social.v1.FollowService/GetFollowSummary', ARequestJson);
end;

function TFollowServiceClient.ListFollowRequests(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'ListFollowRequests', '/tokuly.social.v1.FollowService/ListFollowRequests', ARequestJson);
end;

function TFollowServiceClient.ListFollowSuggestions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'ListFollowSuggestions', '/tokuly.social.v1.FollowService/ListFollowSuggestions', ARequestJson);
end;

function TFollowServiceClient.ListFollows(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'ListFollows', '/tokuly.social.v1.FollowService/ListFollows', ARequestJson);
end;

function TFollowServiceClient.RemoveFollower(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'RemoveFollower', '/tokuly.social.v1.FollowService/RemoveFollower', ARequestJson);
end;

function TFollowServiceClient.RespondFollowRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'RespondFollowRequest', '/tokuly.social.v1.FollowService/RespondFollowRequest', ARequestJson);
end;

function TFollowServiceClient.Unfollow(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'Unfollow', '/tokuly.social.v1.FollowService/Unfollow', ARequestJson);
end;

function TFollowServiceClient.UpdateFollowPrefs(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'UpdateFollowPrefs', '/tokuly.social.v1.FollowService/UpdateFollowPrefs', ARequestJson);
end;

function TFollowServiceClient.UpdateFollowSettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FollowService', 'UpdateFollowSettings', '/tokuly.social.v1.FollowService/UpdateFollowSettings', ARequestJson);
end;

{ TFriendServiceClient }

constructor TFriendServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TFriendServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TFriendServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TFriendServiceClient.BlockUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'BlockUser', '/tokuly.social.v1.FriendService/BlockUser', ARequestJson);
end;

function TFriendServiceClient.CancelFriendRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'CancelFriendRequest', '/tokuly.social.v1.FriendService/CancelFriendRequest', ARequestJson);
end;

procedure TFriendServiceClient.DiscoverNearby(const ARequestJson: string;
  AOnMessage: TTokulyStreamMessageEvent; AOnEnd: TNotifyEvent = nil);
begin
  FClient.CallServerStreaming('tokuly.social.v1.FriendService', 'DiscoverNearby', '/tokuly.social.v1.FriendService/DiscoverNearby',
    ARequestJson, AOnMessage, AOnEnd);
end;

function TFriendServiceClient.DismissSuggestion(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'DismissSuggestion', '/tokuly.social.v1.FriendService/DismissSuggestion', ARequestJson);
end;

function TFriendServiceClient.GetFriendship(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'GetFriendship', '/tokuly.social.v1.FriendService/GetFriendship', ARequestJson);
end;

function TFriendServiceClient.GetMyInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'GetMyInvite', '/tokuly.social.v1.FriendService/GetMyInvite', ARequestJson);
end;

function TFriendServiceClient.ListBestFriends(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ListBestFriends', '/tokuly.social.v1.FriendService/ListBestFriends', ARequestJson);
end;

function TFriendServiceClient.ListBlockedUsers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ListBlockedUsers', '/tokuly.social.v1.FriendService/ListBlockedUsers', ARequestJson);
end;

function TFriendServiceClient.ListFriendRequests(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ListFriendRequests', '/tokuly.social.v1.FriendService/ListFriendRequests', ARequestJson);
end;

function TFriendServiceClient.ListFriends(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ListFriends', '/tokuly.social.v1.FriendService/ListFriends', ARequestJson);
end;

function TFriendServiceClient.ListIntros(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ListIntros', '/tokuly.social.v1.FriendService/ListIntros', ARequestJson);
end;

function TFriendServiceClient.ListSuggestions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ListSuggestions', '/tokuly.social.v1.FriendService/ListSuggestions', ARequestJson);
end;

function TFriendServiceClient.MatchContacts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'MatchContacts', '/tokuly.social.v1.FriendService/MatchContacts', ARequestJson);
end;

function TFriendServiceClient.RemoveFriend(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'RemoveFriend', '/tokuly.social.v1.FriendService/RemoveFriend', ARequestJson);
end;

function TFriendServiceClient.ResetMyInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ResetMyInvite', '/tokuly.social.v1.FriendService/ResetMyInvite', ARequestJson);
end;

function TFriendServiceClient.ResolveInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'ResolveInvite', '/tokuly.social.v1.FriendService/ResolveInvite', ARequestJson);
end;

function TFriendServiceClient.RespondFriendRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'RespondFriendRequest', '/tokuly.social.v1.FriendService/RespondFriendRequest', ARequestJson);
end;

function TFriendServiceClient.SendFriendRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'SendFriendRequest', '/tokuly.social.v1.FriendService/SendFriendRequest', ARequestJson);
end;

function TFriendServiceClient.UnblockUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'UnblockUser', '/tokuly.social.v1.FriendService/UnblockUser', ARequestJson);
end;

function TFriendServiceClient.UpdateFriendPrefs(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.FriendService', 'UpdateFriendPrefs', '/tokuly.social.v1.FriendService/UpdateFriendPrefs', ARequestJson);
end;

{ TInteractionServiceClient }

constructor TInteractionServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TInteractionServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TInteractionServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TInteractionServiceClient.AckMapReactions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'AckMapReactions', '/tokuly.social.v1.InteractionService/AckMapReactions', ARequestJson);
end;

function TInteractionServiceClient.Bump(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'Bump', '/tokuly.social.v1.InteractionService/Bump', ARequestJson);
end;

function TInteractionServiceClient.Buzz(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'Buzz', '/tokuly.social.v1.InteractionService/Buzz', ARequestJson);
end;

function TInteractionServiceClient.GetMapViews(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'GetMapViews', '/tokuly.social.v1.InteractionService/GetMapViews', ARequestJson);
end;

function TInteractionServiceClient.Knock(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'Knock', '/tokuly.social.v1.InteractionService/Knock', ARequestJson);
end;

function TInteractionServiceClient.ListBumps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'ListBumps', '/tokuly.social.v1.InteractionService/ListBumps', ARequestJson);
end;

function TInteractionServiceClient.ListPendingMapReactions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'ListPendingMapReactions', '/tokuly.social.v1.InteractionService/ListPendingMapReactions', ARequestJson);
end;

function TInteractionServiceClient.RecordMapView(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'RecordMapView', '/tokuly.social.v1.InteractionService/RecordMapView', ARequestJson);
end;

function TInteractionServiceClient.SendMapReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.social.v1.InteractionService', 'SendMapReaction', '/tokuly.social.v1.InteractionService/SendMapReaction', ARequestJson);
end;

{ THangoutServiceClient }

constructor THangoutServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor THangoutServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor THangoutServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function THangoutServiceClient.CreateHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'CreateHangout', '/tokuly.spaces.v1.HangoutService/CreateHangout', ARequestJson);
end;

function THangoutServiceClient.DeleteHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'DeleteHangout', '/tokuly.spaces.v1.HangoutService/DeleteHangout', ARequestJson);
end;

function THangoutServiceClient.GetHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'GetHangout', '/tokuly.spaces.v1.HangoutService/GetHangout', ARequestJson);
end;

function THangoutServiceClient.InviteToHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'InviteToHangout', '/tokuly.spaces.v1.HangoutService/InviteToHangout', ARequestJson);
end;

function THangoutServiceClient.JoinHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'JoinHangout', '/tokuly.spaces.v1.HangoutService/JoinHangout', ARequestJson);
end;

function THangoutServiceClient.LeaveHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'LeaveHangout', '/tokuly.spaces.v1.HangoutService/LeaveHangout', ARequestJson);
end;

function THangoutServiceClient.ListHangouts(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'ListHangouts', '/tokuly.spaces.v1.HangoutService/ListHangouts', ARequestJson);
end;

function THangoutServiceClient.QuitHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'QuitHangout', '/tokuly.spaces.v1.HangoutService/QuitHangout', ARequestJson);
end;

function THangoutServiceClient.RemoveHangoutMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'RemoveHangoutMember', '/tokuly.spaces.v1.HangoutService/RemoveHangoutMember', ARequestJson);
end;

function THangoutServiceClient.RespondToHangoutInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'RespondToHangoutInvite', '/tokuly.spaces.v1.HangoutService/RespondToHangoutInvite', ARequestJson);
end;

function THangoutServiceClient.SetHangoutMuted(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'SetHangoutMuted', '/tokuly.spaces.v1.HangoutService/SetHangoutMuted', ARequestJson);
end;

function THangoutServiceClient.TransferHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'TransferHangout', '/tokuly.spaces.v1.HangoutService/TransferHangout', ARequestJson);
end;

function THangoutServiceClient.UpdateHangout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.HangoutService', 'UpdateHangout', '/tokuly.spaces.v1.HangoutService/UpdateHangout', ARequestJson);
end;

{ TSpaceServiceClient }

constructor TSpaceServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TSpaceServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TSpaceServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TSpaceServiceClient.CancelSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'CancelSpace', '/tokuly.spaces.v1.SpaceService/CancelSpace', ARequestJson);
end;

function TSpaceServiceClient.CreateSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'CreateSpace', '/tokuly.spaces.v1.SpaceService/CreateSpace', ARequestJson);
end;

function TSpaceServiceClient.DeleteSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'DeleteSpace', '/tokuly.spaces.v1.SpaceService/DeleteSpace', ARequestJson);
end;

function TSpaceServiceClient.EndSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'EndSpace', '/tokuly.spaces.v1.SpaceService/EndSpace', ARequestJson);
end;

function TSpaceServiceClient.GetSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'GetSpace', '/tokuly.spaces.v1.SpaceService/GetSpace', ARequestJson);
end;

function TSpaceServiceClient.GetSpacesConfig(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'GetSpacesConfig', '/tokuly.spaces.v1.SpaceService/GetSpacesConfig', ARequestJson);
end;

function TSpaceServiceClient.InviteToSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'InviteToSpace', '/tokuly.spaces.v1.SpaceService/InviteToSpace', ARequestJson);
end;

function TSpaceServiceClient.InviteToStage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'InviteToStage', '/tokuly.spaces.v1.SpaceService/InviteToStage', ARequestJson);
end;

function TSpaceServiceClient.JoinSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'JoinSpace', '/tokuly.spaces.v1.SpaceService/JoinSpace', ARequestJson);
end;

function TSpaceServiceClient.LeaveSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'LeaveSpace', '/tokuly.spaces.v1.SpaceService/LeaveSpace', ARequestJson);
end;

function TSpaceServiceClient.ListBans(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListBans', '/tokuly.spaces.v1.SpaceService/ListBans', ARequestJson);
end;

function TSpaceServiceClient.ListFriendsInRooms(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListFriendsInRooms', '/tokuly.spaces.v1.SpaceService/ListFriendsInRooms', ARequestJson);
end;

function TSpaceServiceClient.ListLiveSpaces(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListLiveSpaces', '/tokuly.spaces.v1.SpaceService/ListLiveSpaces', ARequestJson);
end;

function TSpaceServiceClient.ListMySpaces(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListMySpaces', '/tokuly.spaces.v1.SpaceService/ListMySpaces', ARequestJson);
end;

function TSpaceServiceClient.ListParticipants(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListParticipants', '/tokuly.spaces.v1.SpaceService/ListParticipants', ARequestJson);
end;

function TSpaceServiceClient.ListPopularTags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListPopularTags', '/tokuly.spaces.v1.SpaceService/ListPopularTags', ARequestJson);
end;

function TSpaceServiceClient.ListSpaceInvites(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListSpaceInvites', '/tokuly.spaces.v1.SpaceService/ListSpaceInvites', ARequestJson);
end;

function TSpaceServiceClient.ListUpcomingSpaces(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'ListUpcomingSpaces', '/tokuly.spaces.v1.SpaceService/ListUpcomingSpaces', ARequestJson);
end;

function TSpaceServiceClient.MoveToAudience(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'MoveToAudience', '/tokuly.spaces.v1.SpaceService/MoveToAudience', ARequestJson);
end;

function TSpaceServiceClient.MuteSpeaker(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'MuteSpeaker', '/tokuly.spaces.v1.SpaceService/MuteSpeaker', ARequestJson);
end;

function TSpaceServiceClient.RemoveParticipant(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'RemoveParticipant', '/tokuly.spaces.v1.SpaceService/RemoveParticipant', ARequestJson);
end;

function TSpaceServiceClient.RespondToStageInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'RespondToStageInvite', '/tokuly.spaces.v1.SpaceService/RespondToStageInvite', ARequestJson);
end;

function TSpaceServiceClient.RevokeSpaceInvite(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'RevokeSpaceInvite', '/tokuly.spaces.v1.SpaceService/RevokeSpaceInvite', ARequestJson);
end;

function TSpaceServiceClient.SendReaction(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'SendReaction', '/tokuly.spaces.v1.SpaceService/SendReaction', ARequestJson);
end;

function TSpaceServiceClient.SetCohost(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'SetCohost', '/tokuly.spaces.v1.SpaceService/SetCohost', ARequestJson);
end;

function TSpaceServiceClient.SetHandRaised(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'SetHandRaised', '/tokuly.spaces.v1.SpaceService/SetHandRaised', ARequestJson);
end;

function TSpaceServiceClient.SetPin(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'SetPin', '/tokuly.spaces.v1.SpaceService/SetPin', ARequestJson);
end;

function TSpaceServiceClient.SetReminder(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'SetReminder', '/tokuly.spaces.v1.SpaceService/SetReminder', ARequestJson);
end;

function TSpaceServiceClient.StartSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'StartSpace', '/tokuly.spaces.v1.SpaceService/StartSpace', ARequestJson);
end;

function TSpaceServiceClient.TransferHost(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'TransferHost', '/tokuly.spaces.v1.SpaceService/TransferHost', ARequestJson);
end;

function TSpaceServiceClient.UnbanUser(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'UnbanUser', '/tokuly.spaces.v1.SpaceService/UnbanUser', ARequestJson);
end;

function TSpaceServiceClient.UpdateSpace(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.spaces.v1.SpaceService', 'UpdateSpace', '/tokuly.spaces.v1.SpaceService/UpdateSpace', ARequestJson);
end;

{ TStampLibraryServiceClient }

constructor TStampLibraryServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStampLibraryServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStampLibraryServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStampLibraryServiceClient.ClearRecentStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ClearRecentStamps', '/tokuly.stamp.v1.StampLibraryService/ClearRecentStamps', ARequestJson);
end;

function TStampLibraryServiceClient.CreatePersonalStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'CreatePersonalStamp', '/tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp', ARequestJson);
end;

function TStampLibraryServiceClient.CutOutSubject(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'CutOutSubject', '/tokuly.stamp.v1.StampLibraryService/CutOutSubject', ARequestJson);
end;

function TStampLibraryServiceClient.DeletePersonalStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'DeletePersonalStamp', '/tokuly.stamp.v1.StampLibraryService/DeletePersonalStamp', ARequestJson);
end;

function TStampLibraryServiceClient.FavoriteStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'FavoriteStamp', '/tokuly.stamp.v1.StampLibraryService/FavoriteStamp', ARequestJson);
end;

function TStampLibraryServiceClient.GetLibrary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'GetLibrary', '/tokuly.stamp.v1.StampLibraryService/GetLibrary', ARequestJson);
end;

function TStampLibraryServiceClient.InstallPack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'InstallPack', '/tokuly.stamp.v1.StampLibraryService/InstallPack', ARequestJson);
end;

function TStampLibraryServiceClient.ListFavoriteStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ListFavoriteStamps', '/tokuly.stamp.v1.StampLibraryService/ListFavoriteStamps', ARequestJson);
end;

function TStampLibraryServiceClient.ListInstalledPacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ListInstalledPacks', '/tokuly.stamp.v1.StampLibraryService/ListInstalledPacks', ARequestJson);
end;

function TStampLibraryServiceClient.ListPersonalStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ListPersonalStamps', '/tokuly.stamp.v1.StampLibraryService/ListPersonalStamps', ARequestJson);
end;

function TStampLibraryServiceClient.ListPurchasedPacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ListPurchasedPacks', '/tokuly.stamp.v1.StampLibraryService/ListPurchasedPacks', ARequestJson);
end;

function TStampLibraryServiceClient.ListRecentStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ListRecentStamps', '/tokuly.stamp.v1.StampLibraryService/ListRecentStamps', ARequestJson);
end;

function TStampLibraryServiceClient.ListUsageLog(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ListUsageLog', '/tokuly.stamp.v1.StampLibraryService/ListUsageLog', ARequestJson);
end;

function TStampLibraryServiceClient.PurchasePack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'PurchasePack', '/tokuly.stamp.v1.StampLibraryService/PurchasePack', ARequestJson);
end;

function TStampLibraryServiceClient.ReorderInstalledPacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ReorderInstalledPacks', '/tokuly.stamp.v1.StampLibraryService/ReorderInstalledPacks', ARequestJson);
end;

function TStampLibraryServiceClient.ReorderPersonalStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'ReorderPersonalStamps', '/tokuly.stamp.v1.StampLibraryService/ReorderPersonalStamps', ARequestJson);
end;

function TStampLibraryServiceClient.SaveStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'SaveStamp', '/tokuly.stamp.v1.StampLibraryService/SaveStamp', ARequestJson);
end;

function TStampLibraryServiceClient.SearchLibraryStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'SearchLibraryStamps', '/tokuly.stamp.v1.StampLibraryService/SearchLibraryStamps', ARequestJson);
end;

function TStampLibraryServiceClient.UnfavoriteStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'UnfavoriteStamp', '/tokuly.stamp.v1.StampLibraryService/UnfavoriteStamp', ARequestJson);
end;

function TStampLibraryServiceClient.UninstallPack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'UninstallPack', '/tokuly.stamp.v1.StampLibraryService/UninstallPack', ARequestJson);
end;

function TStampLibraryServiceClient.UpdatePersonalStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampLibraryService', 'UpdatePersonalStamp', '/tokuly.stamp.v1.StampLibraryService/UpdatePersonalStamp', ARequestJson);
end;

{ TStampReviewServiceClient }

constructor TStampReviewServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStampReviewServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStampReviewServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStampReviewServiceClient.ApprovePack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampReviewService', 'ApprovePack', '/tokuly.stamp.v1.StampReviewService/ApprovePack', ARequestJson);
end;

function TStampReviewServiceClient.ListReviewQueue(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampReviewService', 'ListReviewQueue', '/tokuly.stamp.v1.StampReviewService/ListReviewQueue', ARequestJson);
end;

function TStampReviewServiceClient.RejectPack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampReviewService', 'RejectPack', '/tokuly.stamp.v1.StampReviewService/RejectPack', ARequestJson);
end;

function TStampReviewServiceClient.SetCreatorTrusted(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampReviewService', 'SetCreatorTrusted', '/tokuly.stamp.v1.StampReviewService/SetCreatorTrusted', ARequestJson);
end;

function TStampReviewServiceClient.SetPackFeatured(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampReviewService', 'SetPackFeatured', '/tokuly.stamp.v1.StampReviewService/SetPackFeatured', ARequestJson);
end;

{ TStampStoreServiceClient }

constructor TStampStoreServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStampStoreServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStampStoreServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStampStoreServiceClient.GetPack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'GetPack', '/tokuly.stamp.v1.StampStoreService/GetPack', ARequestJson);
end;

function TStampStoreServiceClient.GetStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'GetStamp', '/tokuly.stamp.v1.StampStoreService/GetStamp', ARequestJson);
end;

function TStampStoreServiceClient.GetStoreHome(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'GetStoreHome', '/tokuly.stamp.v1.StampStoreService/GetStoreHome', ARequestJson);
end;

function TStampStoreServiceClient.ListCreatorPacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'ListCreatorPacks', '/tokuly.stamp.v1.StampStoreService/ListCreatorPacks', ARequestJson);
end;

function TStampStoreServiceClient.ListPopularTags(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'ListPopularTags', '/tokuly.stamp.v1.StampStoreService/ListPopularTags', ARequestJson);
end;

function TStampStoreServiceClient.ListStorePacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'ListStorePacks', '/tokuly.stamp.v1.StampStoreService/ListStorePacks', ARequestJson);
end;

function TStampStoreServiceClient.SearchPacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStoreService', 'SearchPacks', '/tokuly.stamp.v1.StampStoreService/SearchPacks', ARequestJson);
end;

{ TStampStudioServiceClient }

constructor TStampStudioServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStampStudioServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStampStudioServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStampStudioServiceClient.AddStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'AddStamps', '/tokuly.stamp.v1.StampStudioService/AddStamps', ARequestJson);
end;

function TStampStudioServiceClient.CreatePack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'CreatePack', '/tokuly.stamp.v1.StampStudioService/CreatePack', ARequestJson);
end;

function TStampStudioServiceClient.DeletePack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'DeletePack', '/tokuly.stamp.v1.StampStudioService/DeletePack', ARequestJson);
end;

function TStampStudioServiceClient.GetCreatorProfile(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'GetCreatorProfile', '/tokuly.stamp.v1.StampStudioService/GetCreatorProfile', ARequestJson);
end;

function TStampStudioServiceClient.GetPackStats(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'GetPackStats', '/tokuly.stamp.v1.StampStudioService/GetPackStats', ARequestJson);
end;

function TStampStudioServiceClient.ListMyPacks(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'ListMyPacks', '/tokuly.stamp.v1.StampStudioService/ListMyPacks', ARequestJson);
end;

function TStampStudioServiceClient.RemoveStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'RemoveStamp', '/tokuly.stamp.v1.StampStudioService/RemoveStamp', ARequestJson);
end;

function TStampStudioServiceClient.ReorderStamps(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'ReorderStamps', '/tokuly.stamp.v1.StampStudioService/ReorderStamps', ARequestJson);
end;

function TStampStudioServiceClient.SubmitPack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'SubmitPack', '/tokuly.stamp.v1.StampStudioService/SubmitPack', ARequestJson);
end;

function TStampStudioServiceClient.UnpublishPack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'UnpublishPack', '/tokuly.stamp.v1.StampStudioService/UnpublishPack', ARequestJson);
end;

function TStampStudioServiceClient.UpdatePack(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'UpdatePack', '/tokuly.stamp.v1.StampStudioService/UpdatePack', ARequestJson);
end;

function TStampStudioServiceClient.UpdateStamp(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.stamp.v1.StampStudioService', 'UpdateStamp', '/tokuly.stamp.v1.StampStudioService/UpdateStamp', ARequestJson);
end;

{ TChannelServiceClient }

constructor TChannelServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TChannelServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TChannelServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TChannelServiceClient.CheckChannelHandle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'CheckChannelHandle', '/tokuly.video.v1.ChannelService/CheckChannelHandle', ARequestJson);
end;

function TChannelServiceClient.CreateChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'CreateChannel', '/tokuly.video.v1.ChannelService/CreateChannel', ARequestJson);
end;

function TChannelServiceClient.DeleteChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'DeleteChannel', '/tokuly.video.v1.ChannelService/DeleteChannel', ARequestJson);
end;

function TChannelServiceClient.GetChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'GetChannel', '/tokuly.video.v1.ChannelService/GetChannel', ARequestJson);
end;

function TChannelServiceClient.GetChannelPage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'GetChannelPage', '/tokuly.video.v1.ChannelService/GetChannelPage', ARequestJson);
end;

function TChannelServiceClient.ListChannelVideos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'ListChannelVideos', '/tokuly.video.v1.ChannelService/ListChannelVideos', ARequestJson);
end;

function TChannelServiceClient.ListMyChannels(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'ListMyChannels', '/tokuly.video.v1.ChannelService/ListMyChannels', ARequestJson);
end;

function TChannelServiceClient.ListRecommendedChannels(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'ListRecommendedChannels', '/tokuly.video.v1.ChannelService/ListRecommendedChannels', ARequestJson);
end;

function TChannelServiceClient.ListSubscribers(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'ListSubscribers', '/tokuly.video.v1.ChannelService/ListSubscribers', ARequestJson);
end;

function TChannelServiceClient.ListSubscriptions(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'ListSubscriptions', '/tokuly.video.v1.ChannelService/ListSubscriptions', ARequestJson);
end;

function TChannelServiceClient.SetDefaultChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'SetDefaultChannel', '/tokuly.video.v1.ChannelService/SetDefaultChannel', ARequestJson);
end;

function TChannelServiceClient.Subscribe(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'Subscribe', '/tokuly.video.v1.ChannelService/Subscribe', ARequestJson);
end;

function TChannelServiceClient.Unsubscribe(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'Unsubscribe', '/tokuly.video.v1.ChannelService/Unsubscribe', ARequestJson);
end;

function TChannelServiceClient.UpdateChannel(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.ChannelService', 'UpdateChannel', '/tokuly.video.v1.ChannelService/UpdateChannel', ARequestJson);
end;

{ TPlaybackServiceClient }

constructor TPlaybackServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPlaybackServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPlaybackServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPlaybackServiceClient.ClearWatchHistory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'ClearWatchHistory', '/tokuly.video.v1.PlaybackService/ClearWatchHistory', ARequestJson);
end;

function TPlaybackServiceClient.GetWatchHistorySettings(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'GetWatchHistorySettings', '/tokuly.video.v1.PlaybackService/GetWatchHistorySettings', ARequestJson);
end;

function TPlaybackServiceClient.ListWatchHistory(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'ListWatchHistory', '/tokuly.video.v1.PlaybackService/ListWatchHistory', ARequestJson);
end;

function TPlaybackServiceClient.RemoveWatchHistoryItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'RemoveWatchHistoryItem', '/tokuly.video.v1.PlaybackService/RemoveWatchHistoryItem', ARequestJson);
end;

function TPlaybackServiceClient.ReportPlayback(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'ReportPlayback', '/tokuly.video.v1.PlaybackService/ReportPlayback', ARequestJson);
end;

function TPlaybackServiceClient.SetWatchHistoryPaused(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'SetWatchHistoryPaused', '/tokuly.video.v1.PlaybackService/SetWatchHistoryPaused', ARequestJson);
end;

function TPlaybackServiceClient.StartPlayback(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaybackService', 'StartPlayback', '/tokuly.video.v1.PlaybackService/StartPlayback', ARequestJson);
end;

{ TPlaylistServiceClient }

constructor TPlaylistServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TPlaylistServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TPlaylistServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TPlaylistServiceClient.AddPlaylistItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'AddPlaylistItem', '/tokuly.video.v1.PlaylistService/AddPlaylistItem', ARequestJson);
end;

function TPlaylistServiceClient.CreatePlaylist(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'CreatePlaylist', '/tokuly.video.v1.PlaylistService/CreatePlaylist', ARequestJson);
end;

function TPlaylistServiceClient.DeletePlaylist(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'DeletePlaylist', '/tokuly.video.v1.PlaylistService/DeletePlaylist', ARequestJson);
end;

function TPlaylistServiceClient.GetPlaylist(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'GetPlaylist', '/tokuly.video.v1.PlaylistService/GetPlaylist', ARequestJson);
end;

function TPlaylistServiceClient.ListChannelPlaylists(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'ListChannelPlaylists', '/tokuly.video.v1.PlaylistService/ListChannelPlaylists', ARequestJson);
end;

function TPlaylistServiceClient.ListMyPlaylists(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'ListMyPlaylists', '/tokuly.video.v1.PlaylistService/ListMyPlaylists', ARequestJson);
end;

function TPlaylistServiceClient.ListPlaylistItems(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'ListPlaylistItems', '/tokuly.video.v1.PlaylistService/ListPlaylistItems', ARequestJson);
end;

function TPlaylistServiceClient.MovePlaylistItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'MovePlaylistItem', '/tokuly.video.v1.PlaylistService/MovePlaylistItem', ARequestJson);
end;

function TPlaylistServiceClient.RemovePlaylistItem(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'RemovePlaylistItem', '/tokuly.video.v1.PlaylistService/RemovePlaylistItem', ARequestJson);
end;

function TPlaylistServiceClient.UpdatePlaylist(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.PlaylistService', 'UpdatePlaylist', '/tokuly.video.v1.PlaylistService/UpdatePlaylist', ARequestJson);
end;

{ TStudioAnalyticsServiceClient }

constructor TStudioAnalyticsServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TStudioAnalyticsServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TStudioAnalyticsServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TStudioAnalyticsServiceClient.GetChannelAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.StudioAnalyticsService', 'GetChannelAnalytics', '/tokuly.video.v1.StudioAnalyticsService/GetChannelAnalytics', ARequestJson);
end;

function TStudioAnalyticsServiceClient.GetRealtimeAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.StudioAnalyticsService', 'GetRealtimeAnalytics', '/tokuly.video.v1.StudioAnalyticsService/GetRealtimeAnalytics', ARequestJson);
end;

function TStudioAnalyticsServiceClient.GetVideoAnalytics(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.StudioAnalyticsService', 'GetVideoAnalytics', '/tokuly.video.v1.StudioAnalyticsService/GetVideoAnalytics', ARequestJson);
end;

{ TVideoFeedServiceClient }

constructor TVideoFeedServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TVideoFeedServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TVideoFeedServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TVideoFeedServiceClient.GetHomeFeed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoFeedService', 'GetHomeFeed', '/tokuly.video.v1.VideoFeedService/GetHomeFeed', ARequestJson);
end;

function TVideoFeedServiceClient.GetSubscriptionsFeed(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoFeedService', 'GetSubscriptionsFeed', '/tokuly.video.v1.VideoFeedService/GetSubscriptionsFeed', ARequestJson);
end;

function TVideoFeedServiceClient.ListRelatedVideos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoFeedService', 'ListRelatedVideos', '/tokuly.video.v1.VideoFeedService/ListRelatedVideos', ARequestJson);
end;

function TVideoFeedServiceClient.ListTrending(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoFeedService', 'ListTrending', '/tokuly.video.v1.VideoFeedService/ListTrending', ARequestJson);
end;

function TVideoFeedServiceClient.MarkNotInterested(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoFeedService', 'MarkNotInterested', '/tokuly.video.v1.VideoFeedService/MarkNotInterested', ARequestJson);
end;

function TVideoFeedServiceClient.UndoNotInterested(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoFeedService', 'UndoNotInterested', '/tokuly.video.v1.VideoFeedService/UndoNotInterested', ARequestJson);
end;

{ TVideoServiceClient }

constructor TVideoServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TVideoServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TVideoServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TVideoServiceClient.AddSubtitle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'AddSubtitle', '/tokuly.video.v1.VideoService/AddSubtitle', ARequestJson);
end;

function TVideoServiceClient.BatchGetVideos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'BatchGetVideos', '/tokuly.video.v1.VideoService/BatchGetVideos', ARequestJson);
end;

function TVideoServiceClient.CreateVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'CreateVideo', '/tokuly.video.v1.VideoService/CreateVideo', ARequestJson);
end;

function TVideoServiceClient.DeleteSubtitle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'DeleteSubtitle', '/tokuly.video.v1.VideoService/DeleteSubtitle', ARequestJson);
end;

function TVideoServiceClient.DeleteVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'DeleteVideo', '/tokuly.video.v1.VideoService/DeleteVideo', ARequestJson);
end;

function TVideoServiceClient.GetVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'GetVideo', '/tokuly.video.v1.VideoService/GetVideo', ARequestJson);
end;

function TVideoServiceClient.ListStudioVideos(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'ListStudioVideos', '/tokuly.video.v1.VideoService/ListStudioVideos', ARequestJson);
end;

function TVideoServiceClient.ListSubtitles(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'ListSubtitles', '/tokuly.video.v1.VideoService/ListSubtitles', ARequestJson);
end;

function TVideoServiceClient.PublishVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'PublishVideo', '/tokuly.video.v1.VideoService/PublishVideo', ARequestJson);
end;

function TVideoServiceClient.RateVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'RateVideo', '/tokuly.video.v1.VideoService/RateVideo', ARequestJson);
end;

function TVideoServiceClient.SuggestGames(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'SuggestGames', '/tokuly.video.v1.VideoService/SuggestGames', ARequestJson);
end;

function TVideoServiceClient.UnpublishVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'UnpublishVideo', '/tokuly.video.v1.VideoService/UnpublishVideo', ARequestJson);
end;

function TVideoServiceClient.UpdateSubtitle(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'UpdateSubtitle', '/tokuly.video.v1.VideoService/UpdateSubtitle', ARequestJson);
end;

function TVideoServiceClient.UpdateVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.VideoService', 'UpdateVideo', '/tokuly.video.v1.VideoService/UpdateVideo', ARequestJson);
end;

{ TWatchPartyServiceClient }

constructor TWatchPartyServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TWatchPartyServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TWatchPartyServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TWatchPartyServiceClient.CreateParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'CreateParty', '/tokuly.video.v1.WatchPartyService/CreateParty', ARequestJson);
end;

function TWatchPartyServiceClient.EndParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'EndParty', '/tokuly.video.v1.WatchPartyService/EndParty', ARequestJson);
end;

function TWatchPartyServiceClient.GetParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'GetParty', '/tokuly.video.v1.WatchPartyService/GetParty', ARequestJson);
end;

function TWatchPartyServiceClient.HeartbeatParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'HeartbeatParty', '/tokuly.video.v1.WatchPartyService/HeartbeatParty', ARequestJson);
end;

function TWatchPartyServiceClient.InviteToParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'InviteToParty', '/tokuly.video.v1.WatchPartyService/InviteToParty', ARequestJson);
end;

function TWatchPartyServiceClient.JoinParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'JoinParty', '/tokuly.video.v1.WatchPartyService/JoinParty', ARequestJson);
end;

function TWatchPartyServiceClient.LeaveParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'LeaveParty', '/tokuly.video.v1.WatchPartyService/LeaveParty', ARequestJson);
end;

function TWatchPartyServiceClient.PreviewParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'PreviewParty', '/tokuly.video.v1.WatchPartyService/PreviewParty', ARequestJson);
end;

function TWatchPartyServiceClient.RemovePartyMember(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'RemovePartyMember', '/tokuly.video.v1.WatchPartyService/RemovePartyMember', ARequestJson);
end;

function TWatchPartyServiceClient.SendPartyMessage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'SendPartyMessage', '/tokuly.video.v1.WatchPartyService/SendPartyMessage', ARequestJson);
end;

function TWatchPartyServiceClient.SetPartyMemberRole(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'SetPartyMemberRole', '/tokuly.video.v1.WatchPartyService/SetPartyMemberRole', ARequestJson);
end;

function TWatchPartyServiceClient.SetPartyPlayback(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'SetPartyPlayback', '/tokuly.video.v1.WatchPartyService/SetPartyPlayback', ARequestJson);
end;

function TWatchPartyServiceClient.SetPartyVideo(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'SetPartyVideo', '/tokuly.video.v1.WatchPartyService/SetPartyVideo', ARequestJson);
end;

function TWatchPartyServiceClient.UpdateParty(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.video.v1.WatchPartyService', 'UpdateParty', '/tokuly.video.v1.WatchPartyService/UpdateParty', ARequestJson);
end;

{ TEarningsServiceClient }

constructor TEarningsServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TEarningsServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TEarningsServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TEarningsServiceClient.CancelPayoutRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.EarningsService', 'CancelPayoutRequest', '/tokuly.wallet.v1.EarningsService/CancelPayoutRequest', ARequestJson);
end;

function TEarningsServiceClient.GetEarningsSummary(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.EarningsService', 'GetEarningsSummary', '/tokuly.wallet.v1.EarningsService/GetEarningsSummary', ARequestJson);
end;

function TEarningsServiceClient.ListPayoutRequests(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.EarningsService', 'ListPayoutRequests', '/tokuly.wallet.v1.EarningsService/ListPayoutRequests', ARequestJson);
end;

function TEarningsServiceClient.RequestPayout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.EarningsService', 'RequestPayout', '/tokuly.wallet.v1.EarningsService/RequestPayout', ARequestJson);
end;

{ TWalletAdminServiceClient }

constructor TWalletAdminServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TWalletAdminServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TWalletAdminServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TWalletAdminServiceClient.AdjustBalance(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'AdjustBalance', '/tokuly.wallet.v1.WalletAdminService/AdjustBalance', ARequestJson);
end;

function TWalletAdminServiceClient.ApprovePayout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'ApprovePayout', '/tokuly.wallet.v1.WalletAdminService/ApprovePayout', ARequestJson);
end;

function TWalletAdminServiceClient.GetPayoutRequest(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'GetPayoutRequest', '/tokuly.wallet.v1.WalletAdminService/GetPayoutRequest', ARequestJson);
end;

function TWalletAdminServiceClient.GetUserWallet(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'GetUserWallet', '/tokuly.wallet.v1.WalletAdminService/GetUserWallet', ARequestJson);
end;

function TWalletAdminServiceClient.ListAdjustments(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'ListAdjustments', '/tokuly.wallet.v1.WalletAdminService/ListAdjustments', ARequestJson);
end;

function TWalletAdminServiceClient.ListAllCoinPackages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'ListAllCoinPackages', '/tokuly.wallet.v1.WalletAdminService/ListAllCoinPackages', ARequestJson);
end;

function TWalletAdminServiceClient.ListPayoutQueue(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'ListPayoutQueue', '/tokuly.wallet.v1.WalletAdminService/ListPayoutQueue', ARequestJson);
end;

function TWalletAdminServiceClient.ListUserLedgerEntries(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'ListUserLedgerEntries', '/tokuly.wallet.v1.WalletAdminService/ListUserLedgerEntries', ARequestJson);
end;

function TWalletAdminServiceClient.MarkPayoutPaid(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'MarkPayoutPaid', '/tokuly.wallet.v1.WalletAdminService/MarkPayoutPaid', ARequestJson);
end;

function TWalletAdminServiceClient.RejectPayout(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'RejectPayout', '/tokuly.wallet.v1.WalletAdminService/RejectPayout', ARequestJson);
end;

function TWalletAdminServiceClient.SaveCoinPackage(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletAdminService', 'SaveCoinPackage', '/tokuly.wallet.v1.WalletAdminService/SaveCoinPackage', ARequestJson);
end;

{ TWalletServiceClient }

constructor TWalletServiceClient.Create(AClient: TTokulyClient);
begin
  inherited Create;
  if AClient = nil then
    raise ETokulyConfigError.Create('TTokulyClient instance is required');
  FClient := AClient;
  FOwnsClient := False;
end;

constructor TWalletServiceClient.Create(const ABaseURL: string; const AAccessToken: string = '');
var
  Options: TTokulyClientOptions;
begin
  inherited Create;
  Options := DefaultTokulyClientOptions(ABaseURL);
  Options.AccessToken := AAccessToken;
  FClient := TTokulyClient.Create(Options);
  FOwnsClient := True;
end;

destructor TWalletServiceClient.Destroy;
begin
  if FOwnsClient then
    FreeAndNil(FClient);
  inherited Destroy;
end;

function TWalletServiceClient.CancelPurchase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'CancelPurchase', '/tokuly.wallet.v1.WalletService/CancelPurchase', ARequestJson);
end;

function TWalletServiceClient.ClaimDailyBonus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'ClaimDailyBonus', '/tokuly.wallet.v1.WalletService/ClaimDailyBonus', ARequestJson);
end;

function TWalletServiceClient.ConfirmPurchase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'ConfirmPurchase', '/tokuly.wallet.v1.WalletService/ConfirmPurchase', ARequestJson);
end;

function TWalletServiceClient.GetBalance(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'GetBalance', '/tokuly.wallet.v1.WalletService/GetBalance', ARequestJson);
end;

function TWalletServiceClient.GetDailyBonus(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'GetDailyBonus', '/tokuly.wallet.v1.WalletService/GetDailyBonus', ARequestJson);
end;

function TWalletServiceClient.GetPurchase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'GetPurchase', '/tokuly.wallet.v1.WalletService/GetPurchase', ARequestJson);
end;

function TWalletServiceClient.GetSpendingLimit(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'GetSpendingLimit', '/tokuly.wallet.v1.WalletService/GetSpendingLimit', ARequestJson);
end;

function TWalletServiceClient.ListCoinPackages(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'ListCoinPackages', '/tokuly.wallet.v1.WalletService/ListCoinPackages', ARequestJson);
end;

function TWalletServiceClient.ListLedgerEntries(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'ListLedgerEntries', '/tokuly.wallet.v1.WalletService/ListLedgerEntries', ARequestJson);
end;

function TWalletServiceClient.ListPurchases(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'ListPurchases', '/tokuly.wallet.v1.WalletService/ListPurchases', ARequestJson);
end;

function TWalletServiceClient.SetSpendingLimit(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'SetSpendingLimit', '/tokuly.wallet.v1.WalletService/SetSpendingLimit', ARequestJson);
end;

function TWalletServiceClient.StartPurchase(const ARequestJson: string): string;
begin
  Result := FClient.CallUnary('tokuly.wallet.v1.WalletService', 'StartPurchase', '/tokuly.wallet.v1.WalletService/StartPurchase', ARequestJson);
end;

end.
