// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk

import tokuly.sdk.TokulyClient
import tokuly.sdk.admin.v1.AnnouncementServiceClient
import tokuly.sdk.admin.v1.FeatureFlagServiceClient
import tokuly.sdk.admin.v1.ModerationServiceClient
import tokuly.sdk.admin.v1.ServerSettingsServiceClient
import tokuly.sdk.admin.v1.SystemServiceClient
import tokuly.sdk.admin.v1.UserAdminServiceClient
import tokuly.sdk.ask.v1.AskModerationServiceClient
import tokuly.sdk.ask.v1.ComplimentServiceClient
import tokuly.sdk.ask.v1.PromptServiceClient
import tokuly.sdk.ask.v1.QuestionBoxServiceClient
import tokuly.sdk.chat.v1.AssistAdminServiceClient
import tokuly.sdk.chat.v1.AssistServiceClient
import tokuly.sdk.chat.v1.CallServiceClient
import tokuly.sdk.chat.v1.ConversationServiceClient
import tokuly.sdk.chat.v1.MessageServiceClient
import tokuly.sdk.chat.v1.PovServiceClient
import tokuly.sdk.community.v1.CommunityBoardServiceClient
import tokuly.sdk.community.v1.CommunityDiscoveryServiceClient
import tokuly.sdk.community.v1.CommunityEventServiceClient
import tokuly.sdk.community.v1.CommunityModerationServiceClient
import tokuly.sdk.community.v1.CommunityServiceClient
import tokuly.sdk.dev.v1.AppServiceClient
import tokuly.sdk.dev.v1.AuthorizationServiceClient
import tokuly.sdk.dev.v1.BotServiceClient
import tokuly.sdk.dev.v1.MiniAppReviewServiceClient
import tokuly.sdk.dev.v1.MiniAppServiceClient
import tokuly.sdk.dev.v1.ReferenceServiceClient
import tokuly.sdk.dev.v1.TokenServiceClient
import tokuly.sdk.dev.v1.UsageServiceClient
import tokuly.sdk.dev.v1.WebhookServiceClient
import tokuly.sdk.emoji.v1.EmojiAdminServiceClient
import tokuly.sdk.emoji.v1.EmojiServiceClient
import tokuly.sdk.emoji.v1.EmojiSubmissionServiceClient
import tokuly.sdk.engagement.v1.BookmarkServiceClient
import tokuly.sdk.engagement.v1.CommentModerationServiceClient
import tokuly.sdk.engagement.v1.CommentServiceClient
import tokuly.sdk.engagement.v1.EngagementServiceClient
import tokuly.sdk.engagement.v1.ReactionServiceClient
import tokuly.sdk.engagement.v1.ReportServiceClient
import tokuly.sdk.federation.v1.FederationAdminServiceClient
import tokuly.sdk.federation.v1.FederationServiceClient
import tokuly.sdk.feed.v1.ActivityServiceClient
import tokuly.sdk.feed.v1.HomeFeedServiceClient
import tokuly.sdk.feed.v1.MapStoryServiceClient
import tokuly.sdk.feed.v1.NewsAdminServiceClient
import tokuly.sdk.feed.v1.NewsServiceClient
import tokuly.sdk.feed.v1.RecapServiceClient
import tokuly.sdk.geo.v1.FootprintServiceClient
import tokuly.sdk.geo.v1.HistoryServiceClient
import tokuly.sdk.geo.v1.ImportServiceClient
import tokuly.sdk.geo.v1.LocationServiceClient
import tokuly.sdk.geo.v1.PlaceServiceClient
import tokuly.sdk.geo.v1.SafetyServiceClient
import tokuly.sdk.geo.v1.TripServiceClient
import tokuly.sdk.identity.v1.AccountServiceClient
import tokuly.sdk.identity.v1.AuthServiceClient
import tokuly.sdk.identity.v1.ProfileServiceClient
import tokuly.sdk.live.v1.LiveAnalyticsServiceClient
import tokuly.sdk.live.v1.LiveChatServiceClient
import tokuly.sdk.live.v1.LiveGiftServiceClient
import tokuly.sdk.live.v1.LivePollServiceClient
import tokuly.sdk.live.v1.LiveStreamServiceClient
import tokuly.sdk.live.v1.OverlayServiceClient
import tokuly.sdk.media.v1.MediaServiceClient
import tokuly.sdk.moments.v1.MomentAdminServiceClient
import tokuly.sdk.moments.v1.MomentReactionServiceClient
import tokuly.sdk.moments.v1.MomentServiceClient
import tokuly.sdk.notes.v1.AntennaServiceClient
import tokuly.sdk.notes.v1.NoteChannelServiceClient
import tokuly.sdk.notes.v1.NoteDraftServiceClient
import tokuly.sdk.notes.v1.NoteListServiceClient
import tokuly.sdk.notes.v1.NoteMuteServiceClient
import tokuly.sdk.notes.v1.NoteServiceClient
import tokuly.sdk.notes.v1.StoryServiceClient
import tokuly.sdk.notify.v1.InboxServiceClient
import tokuly.sdk.notify.v1.PreferencesServiceClient
import tokuly.sdk.notify.v1.PushServiceClient
import tokuly.sdk.plans.v1.AnniversaryServiceClient
import tokuly.sdk.plans.v1.CalendarServiceClient
import tokuly.sdk.plans.v1.FreeServiceClient
import tokuly.sdk.plans.v1.PlanServiceClient
import tokuly.sdk.plans.v1.PollServiceClient
import tokuly.sdk.quest.v1.BadgeServiceClient
import tokuly.sdk.quest.v1.LeaderboardServiceClient
import tokuly.sdk.quest.v1.MissionServiceClient
import tokuly.sdk.quest.v1.QuestAdminServiceClient
import tokuly.sdk.quest.v1.QuestServiceClient
import tokuly.sdk.quest.v1.StreakServiceClient
import tokuly.sdk.realtime.v1.RealtimeServiceClient
import tokuly.sdk.school.v1.AssignmentServiceClient
import tokuly.sdk.school.v1.ExamServiceClient
import tokuly.sdk.school.v1.SchoolServiceClient
import tokuly.sdk.school.v1.StudyRoomServiceClient
import tokuly.sdk.school.v1.StudyServiceClient
import tokuly.sdk.school.v1.TimetableServiceClient
import tokuly.sdk.search.v1.SearchAdminServiceClient
import tokuly.sdk.search.v1.SearchServiceClient
import tokuly.sdk.shorts.v1.ShortAnalyticsServiceClient
import tokuly.sdk.shorts.v1.ShortDiscoveryServiceClient
import tokuly.sdk.shorts.v1.ShortFeedServiceClient
import tokuly.sdk.shorts.v1.ShortServiceClient
import tokuly.sdk.social.v1.CircleServiceClient
import tokuly.sdk.social.v1.FollowServiceClient
import tokuly.sdk.social.v1.FriendServiceClient
import tokuly.sdk.social.v1.InteractionServiceClient
import tokuly.sdk.spaces.v1.HangoutServiceClient
import tokuly.sdk.spaces.v1.SpaceServiceClient
import tokuly.sdk.stamp.v1.StampLibraryServiceClient
import tokuly.sdk.stamp.v1.StampReviewServiceClient
import tokuly.sdk.stamp.v1.StampStoreServiceClient
import tokuly.sdk.stamp.v1.StampStudioServiceClient
import tokuly.sdk.video.v1.ChannelServiceClient
import tokuly.sdk.video.v1.PlaybackServiceClient
import tokuly.sdk.video.v1.PlaylistServiceClient
import tokuly.sdk.video.v1.StudioAnalyticsServiceClient
import tokuly.sdk.video.v1.VideoFeedServiceClient
import tokuly.sdk.video.v1.VideoServiceClient
import tokuly.sdk.video.v1.WatchPartyServiceClient
import tokuly.sdk.wallet.v1.EarningsServiceClient
import tokuly.sdk.wallet.v1.WalletAdminServiceClient
import tokuly.sdk.wallet.v1.WalletServiceClient

/** Generated idiomatic accessors: `client.auth`, `client.geo`, ... */
/** Typed client for `tokuly.identity.v1.AccountService`. */
public val TokulyClient.account: AccountServiceClient get() = service({ transport -> AccountServiceClient(transport) })

/** Typed client for `tokuly.feed.v1.ActivityService`. */
public val TokulyClient.activity: ActivityServiceClient get() = service({ transport -> ActivityServiceClient(transport) })

/** Typed client for `tokuly.plans.v1.AnniversaryService`. */
public val TokulyClient.anniversary: AnniversaryServiceClient get() = service({ transport -> AnniversaryServiceClient(transport) })

/** Typed client for `tokuly.admin.v1.AnnouncementService`. */
public val TokulyClient.announcement: AnnouncementServiceClient get() = service({ transport -> AnnouncementServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.AntennaService`. */
public val TokulyClient.antenna: AntennaServiceClient get() = service({ transport -> AntennaServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.AppService`. */
public val TokulyClient.app: AppServiceClient get() = service({ transport -> AppServiceClient(transport) })

/** Typed client for `tokuly.ask.v1.AskModerationService`. */
public val TokulyClient.askModeration: AskModerationServiceClient get() = service({ transport -> AskModerationServiceClient(transport) })

/** Typed client for `tokuly.school.v1.AssignmentService`. */
public val TokulyClient.assignment: AssignmentServiceClient get() = service({ transport -> AssignmentServiceClient(transport) })

/** Typed client for `tokuly.chat.v1.AssistService`. */
public val TokulyClient.assist: AssistServiceClient get() = service({ transport -> AssistServiceClient(transport) })

/** Typed client for `tokuly.chat.v1.AssistAdminService`. */
public val TokulyClient.assistAdmin: AssistAdminServiceClient get() = service({ transport -> AssistAdminServiceClient(transport) })

/** Typed client for `tokuly.identity.v1.AuthService`. */
public val TokulyClient.auth: AuthServiceClient get() = service({ transport -> AuthServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.AuthorizationService`. */
public val TokulyClient.authorization: AuthorizationServiceClient get() = service({ transport -> AuthorizationServiceClient(transport) })

/** Typed client for `tokuly.quest.v1.BadgeService`. */
public val TokulyClient.badge: BadgeServiceClient get() = service({ transport -> BadgeServiceClient(transport) })

/** Typed client for `tokuly.engagement.v1.BookmarkService`. */
public val TokulyClient.bookmark: BookmarkServiceClient get() = service({ transport -> BookmarkServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.BotService`. */
public val TokulyClient.bot: BotServiceClient get() = service({ transport -> BotServiceClient(transport) })

/** Typed client for `tokuly.plans.v1.CalendarService`. */
public val TokulyClient.calendar: CalendarServiceClient get() = service({ transport -> CalendarServiceClient(transport) })

/** Typed client for `tokuly.chat.v1.CallService`. */
public val TokulyClient.call: CallServiceClient get() = service({ transport -> CallServiceClient(transport) })

/** Typed client for `tokuly.video.v1.ChannelService`. */
public val TokulyClient.channel: ChannelServiceClient get() = service({ transport -> ChannelServiceClient(transport) })

/** Typed client for `tokuly.social.v1.CircleService`. */
public val TokulyClient.circle: CircleServiceClient get() = service({ transport -> CircleServiceClient(transport) })

/** Typed client for `tokuly.engagement.v1.CommentService`. */
public val TokulyClient.comment: CommentServiceClient get() = service({ transport -> CommentServiceClient(transport) })

/** Typed client for `tokuly.engagement.v1.CommentModerationService`. */
public val TokulyClient.commentModeration: CommentModerationServiceClient get() = service({ transport -> CommentModerationServiceClient(transport) })

/** Typed client for `tokuly.community.v1.CommunityService`. */
public val TokulyClient.community: CommunityServiceClient get() = service({ transport -> CommunityServiceClient(transport) })

/** Typed client for `tokuly.community.v1.CommunityBoardService`. */
public val TokulyClient.communityBoard: CommunityBoardServiceClient get() = service({ transport -> CommunityBoardServiceClient(transport) })

/** Typed client for `tokuly.community.v1.CommunityDiscoveryService`. */
public val TokulyClient.communityDiscovery: CommunityDiscoveryServiceClient get() = service({ transport -> CommunityDiscoveryServiceClient(transport) })

/** Typed client for `tokuly.community.v1.CommunityEventService`. */
public val TokulyClient.communityEvent: CommunityEventServiceClient get() = service({ transport -> CommunityEventServiceClient(transport) })

/** Typed client for `tokuly.community.v1.CommunityModerationService`. */
public val TokulyClient.communityModeration: CommunityModerationServiceClient get() = service({ transport -> CommunityModerationServiceClient(transport) })

/** Typed client for `tokuly.ask.v1.ComplimentService`. */
public val TokulyClient.compliment: ComplimentServiceClient get() = service({ transport -> ComplimentServiceClient(transport) })

/** Typed client for `tokuly.chat.v1.ConversationService`. */
public val TokulyClient.conversation: ConversationServiceClient get() = service({ transport -> ConversationServiceClient(transport) })

/** Typed client for `tokuly.wallet.v1.EarningsService`. */
public val TokulyClient.earnings: EarningsServiceClient get() = service({ transport -> EarningsServiceClient(transport) })

/** Typed client for `tokuly.emoji.v1.EmojiService`. */
public val TokulyClient.emoji: EmojiServiceClient get() = service({ transport -> EmojiServiceClient(transport) })

/** Typed client for `tokuly.emoji.v1.EmojiAdminService`. */
public val TokulyClient.emojiAdmin: EmojiAdminServiceClient get() = service({ transport -> EmojiAdminServiceClient(transport) })

/** Typed client for `tokuly.emoji.v1.EmojiSubmissionService`. */
public val TokulyClient.emojiSubmission: EmojiSubmissionServiceClient get() = service({ transport -> EmojiSubmissionServiceClient(transport) })

/** Typed client for `tokuly.engagement.v1.EngagementService`. */
public val TokulyClient.engagement: EngagementServiceClient get() = service({ transport -> EngagementServiceClient(transport) })

/** Typed client for `tokuly.school.v1.ExamService`. */
public val TokulyClient.exam: ExamServiceClient get() = service({ transport -> ExamServiceClient(transport) })

/** Typed client for `tokuly.admin.v1.FeatureFlagService`. */
public val TokulyClient.featureFlag: FeatureFlagServiceClient get() = service({ transport -> FeatureFlagServiceClient(transport) })

/** Typed client for `tokuly.federation.v1.FederationService`. */
public val TokulyClient.federation: FederationServiceClient get() = service({ transport -> FederationServiceClient(transport) })

/** Typed client for `tokuly.federation.v1.FederationAdminService`. */
public val TokulyClient.federationAdmin: FederationAdminServiceClient get() = service({ transport -> FederationAdminServiceClient(transport) })

/** Typed client for `tokuly.social.v1.FollowService`. */
public val TokulyClient.follow: FollowServiceClient get() = service({ transport -> FollowServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.FootprintService`. */
public val TokulyClient.footprint: FootprintServiceClient get() = service({ transport -> FootprintServiceClient(transport) })

/** Typed client for `tokuly.plans.v1.FreeService`. */
public val TokulyClient.free: FreeServiceClient get() = service({ transport -> FreeServiceClient(transport) })

/** Typed client for `tokuly.social.v1.FriendService`. */
public val TokulyClient.friend: FriendServiceClient get() = service({ transport -> FriendServiceClient(transport) })

/** Typed client for `tokuly.spaces.v1.HangoutService`. */
public val TokulyClient.hangout: HangoutServiceClient get() = service({ transport -> HangoutServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.HistoryService`. */
public val TokulyClient.history: HistoryServiceClient get() = service({ transport -> HistoryServiceClient(transport) })

/** Typed client for `tokuly.feed.v1.HomeFeedService`. */
public val TokulyClient.homeFeed: HomeFeedServiceClient get() = service({ transport -> HomeFeedServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.ImportService`. */
public val TokulyClient.import: ImportServiceClient get() = service({ transport -> ImportServiceClient(transport) })

/** Typed client for `tokuly.notify.v1.InboxService`. */
public val TokulyClient.inbox: InboxServiceClient get() = service({ transport -> InboxServiceClient(transport) })

/** Typed client for `tokuly.social.v1.InteractionService`. */
public val TokulyClient.interaction: InteractionServiceClient get() = service({ transport -> InteractionServiceClient(transport) })

/** Typed client for `tokuly.quest.v1.LeaderboardService`. */
public val TokulyClient.leaderboard: LeaderboardServiceClient get() = service({ transport -> LeaderboardServiceClient(transport) })

/** Typed client for `tokuly.live.v1.LiveAnalyticsService`. */
public val TokulyClient.liveAnalytics: LiveAnalyticsServiceClient get() = service({ transport -> LiveAnalyticsServiceClient(transport) })

/** Typed client for `tokuly.live.v1.LiveChatService`. */
public val TokulyClient.liveChat: LiveChatServiceClient get() = service({ transport -> LiveChatServiceClient(transport) })

/** Typed client for `tokuly.live.v1.ClipService`. */
public val TokulyClient.liveClip: tokuly.sdk.live.v1.ClipServiceClient get() = service({ transport -> tokuly.sdk.live.v1.ClipServiceClient(transport) })

/** Typed client for `tokuly.live.v1.LiveGiftService`. */
public val TokulyClient.liveGift: LiveGiftServiceClient get() = service({ transport -> LiveGiftServiceClient(transport) })

/** Typed client for `tokuly.live.v1.LivePollService`. */
public val TokulyClient.livePoll: LivePollServiceClient get() = service({ transport -> LivePollServiceClient(transport) })

/** Typed client for `tokuly.live.v1.LiveStreamService`. */
public val TokulyClient.liveStream: LiveStreamServiceClient get() = service({ transport -> LiveStreamServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.LocationService`. */
public val TokulyClient.location: LocationServiceClient get() = service({ transport -> LocationServiceClient(transport) })

/** Typed client for `tokuly.feed.v1.MapStoryService`. */
public val TokulyClient.mapStory: MapStoryServiceClient get() = service({ transport -> MapStoryServiceClient(transport) })

/** Typed client for `tokuly.media.v1.MediaService`. */
public val TokulyClient.media: MediaServiceClient get() = service({ transport -> MediaServiceClient(transport) })

/** Typed client for `tokuly.chat.v1.MessageService`. */
public val TokulyClient.message: MessageServiceClient get() = service({ transport -> MessageServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.MiniAppService`. */
public val TokulyClient.miniApp: MiniAppServiceClient get() = service({ transport -> MiniAppServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.MiniAppReviewService`. */
public val TokulyClient.miniAppReview: MiniAppReviewServiceClient get() = service({ transport -> MiniAppReviewServiceClient(transport) })

/** Typed client for `tokuly.quest.v1.MissionService`. */
public val TokulyClient.mission: MissionServiceClient get() = service({ transport -> MissionServiceClient(transport) })

/** Typed client for `tokuly.admin.v1.ModerationService`. */
public val TokulyClient.moderation: ModerationServiceClient get() = service({ transport -> ModerationServiceClient(transport) })

/** Typed client for `tokuly.moments.v1.MomentService`. */
public val TokulyClient.moment: MomentServiceClient get() = service({ transport -> MomentServiceClient(transport) })

/** Typed client for `tokuly.moments.v1.MomentAdminService`. */
public val TokulyClient.momentAdmin: MomentAdminServiceClient get() = service({ transport -> MomentAdminServiceClient(transport) })

/** Typed client for `tokuly.moments.v1.MomentReactionService`. */
public val TokulyClient.momentReaction: MomentReactionServiceClient get() = service({ transport -> MomentReactionServiceClient(transport) })

/** Typed client for `tokuly.feed.v1.NewsService`. */
public val TokulyClient.news: NewsServiceClient get() = service({ transport -> NewsServiceClient(transport) })

/** Typed client for `tokuly.feed.v1.NewsAdminService`. */
public val TokulyClient.newsAdmin: NewsAdminServiceClient get() = service({ transport -> NewsAdminServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.NoteService`. */
public val TokulyClient.note: NoteServiceClient get() = service({ transport -> NoteServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.NoteChannelService`. */
public val TokulyClient.noteChannel: NoteChannelServiceClient get() = service({ transport -> NoteChannelServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.NoteDraftService`. */
public val TokulyClient.noteDraft: NoteDraftServiceClient get() = service({ transport -> NoteDraftServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.NoteListService`. */
public val TokulyClient.noteList: NoteListServiceClient get() = service({ transport -> NoteListServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.NoteMuteService`. */
public val TokulyClient.noteMute: NoteMuteServiceClient get() = service({ transport -> NoteMuteServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.ClipService`. */
public val TokulyClient.notesClip: tokuly.sdk.notes.v1.ClipServiceClient get() = service({ transport -> tokuly.sdk.notes.v1.ClipServiceClient(transport) })

/** Typed client for `tokuly.live.v1.OverlayService`. */
public val TokulyClient.overlay: OverlayServiceClient get() = service({ transport -> OverlayServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.PlaceService`. */
public val TokulyClient.place: PlaceServiceClient get() = service({ transport -> PlaceServiceClient(transport) })

/** Typed client for `tokuly.plans.v1.PlanService`. */
public val TokulyClient.plan: PlanServiceClient get() = service({ transport -> PlanServiceClient(transport) })

/** Typed client for `tokuly.video.v1.PlaybackService`. */
public val TokulyClient.playback: PlaybackServiceClient get() = service({ transport -> PlaybackServiceClient(transport) })

/** Typed client for `tokuly.video.v1.PlaylistService`. */
public val TokulyClient.playlist: PlaylistServiceClient get() = service({ transport -> PlaylistServiceClient(transport) })

/** Typed client for `tokuly.plans.v1.PollService`. */
public val TokulyClient.poll: PollServiceClient get() = service({ transport -> PollServiceClient(transport) })

/** Typed client for `tokuly.chat.v1.PovService`. */
public val TokulyClient.pov: PovServiceClient get() = service({ transport -> PovServiceClient(transport) })

/** Typed client for `tokuly.notify.v1.PreferencesService`. */
public val TokulyClient.preferences: PreferencesServiceClient get() = service({ transport -> PreferencesServiceClient(transport) })

/** Typed client for `tokuly.identity.v1.ProfileService`. */
public val TokulyClient.profile: ProfileServiceClient get() = service({ transport -> ProfileServiceClient(transport) })

/** Typed client for `tokuly.ask.v1.PromptService`. */
public val TokulyClient.prompt: PromptServiceClient get() = service({ transport -> PromptServiceClient(transport) })

/** Typed client for `tokuly.notify.v1.PushService`. */
public val TokulyClient.push: PushServiceClient get() = service({ transport -> PushServiceClient(transport) })

/** Typed client for `tokuly.quest.v1.QuestService`. */
public val TokulyClient.quest: QuestServiceClient get() = service({ transport -> QuestServiceClient(transport) })

/** Typed client for `tokuly.quest.v1.QuestAdminService`. */
public val TokulyClient.questAdmin: QuestAdminServiceClient get() = service({ transport -> QuestAdminServiceClient(transport) })

/** Typed client for `tokuly.ask.v1.QuestionBoxService`. */
public val TokulyClient.questionBox: QuestionBoxServiceClient get() = service({ transport -> QuestionBoxServiceClient(transport) })

/** Typed client for `tokuly.engagement.v1.ReactionService`. */
public val TokulyClient.reaction: ReactionServiceClient get() = service({ transport -> ReactionServiceClient(transport) })

/** Typed client for `tokuly.realtime.v1.RealtimeService`. */
public val TokulyClient.realtime: RealtimeServiceClient get() = service({ transport -> RealtimeServiceClient(transport) })

/** Typed client for `tokuly.feed.v1.RecapService`. */
public val TokulyClient.recap: RecapServiceClient get() = service({ transport -> RecapServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.ReferenceService`. */
public val TokulyClient.reference: ReferenceServiceClient get() = service({ transport -> ReferenceServiceClient(transport) })

/** Typed client for `tokuly.engagement.v1.ReportService`. */
public val TokulyClient.report: ReportServiceClient get() = service({ transport -> ReportServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.SafetyService`. */
public val TokulyClient.safety: SafetyServiceClient get() = service({ transport -> SafetyServiceClient(transport) })

/** Typed client for `tokuly.school.v1.SchoolService`. */
public val TokulyClient.school: SchoolServiceClient get() = service({ transport -> SchoolServiceClient(transport) })

/** Typed client for `tokuly.search.v1.SearchService`. */
public val TokulyClient.search: SearchServiceClient get() = service({ transport -> SearchServiceClient(transport) })

/** Typed client for `tokuly.search.v1.SearchAdminService`. */
public val TokulyClient.searchAdmin: SearchAdminServiceClient get() = service({ transport -> SearchAdminServiceClient(transport) })

/** Typed client for `tokuly.admin.v1.ServerSettingsService`. */
public val TokulyClient.serverSettings: ServerSettingsServiceClient get() = service({ transport -> ServerSettingsServiceClient(transport) })

/** Typed client for `tokuly.shorts.v1.ShortService`. */
public val TokulyClient.short: ShortServiceClient get() = service({ transport -> ShortServiceClient(transport) })

/** Typed client for `tokuly.shorts.v1.ShortAnalyticsService`. */
public val TokulyClient.shortAnalytics: ShortAnalyticsServiceClient get() = service({ transport -> ShortAnalyticsServiceClient(transport) })

/** Typed client for `tokuly.shorts.v1.ShortDiscoveryService`. */
public val TokulyClient.shortDiscovery: ShortDiscoveryServiceClient get() = service({ transport -> ShortDiscoveryServiceClient(transport) })

/** Typed client for `tokuly.shorts.v1.ShortFeedService`. */
public val TokulyClient.shortFeed: ShortFeedServiceClient get() = service({ transport -> ShortFeedServiceClient(transport) })

/** Typed client for `tokuly.spaces.v1.SpaceService`. */
public val TokulyClient.space: SpaceServiceClient get() = service({ transport -> SpaceServiceClient(transport) })

/** Typed client for `tokuly.stamp.v1.StampLibraryService`. */
public val TokulyClient.stampLibrary: StampLibraryServiceClient get() = service({ transport -> StampLibraryServiceClient(transport) })

/** Typed client for `tokuly.stamp.v1.StampReviewService`. */
public val TokulyClient.stampReview: StampReviewServiceClient get() = service({ transport -> StampReviewServiceClient(transport) })

/** Typed client for `tokuly.stamp.v1.StampStoreService`. */
public val TokulyClient.stampStore: StampStoreServiceClient get() = service({ transport -> StampStoreServiceClient(transport) })

/** Typed client for `tokuly.stamp.v1.StampStudioService`. */
public val TokulyClient.stampStudio: StampStudioServiceClient get() = service({ transport -> StampStudioServiceClient(transport) })

/** Typed client for `tokuly.notes.v1.StoryService`. */
public val TokulyClient.story: StoryServiceClient get() = service({ transport -> StoryServiceClient(transport) })

/** Typed client for `tokuly.quest.v1.StreakService`. */
public val TokulyClient.streak: StreakServiceClient get() = service({ transport -> StreakServiceClient(transport) })

/** Typed client for `tokuly.video.v1.StudioAnalyticsService`. */
public val TokulyClient.studioAnalytics: StudioAnalyticsServiceClient get() = service({ transport -> StudioAnalyticsServiceClient(transport) })

/** Typed client for `tokuly.school.v1.StudyService`. */
public val TokulyClient.study: StudyServiceClient get() = service({ transport -> StudyServiceClient(transport) })

/** Typed client for `tokuly.school.v1.StudyRoomService`. */
public val TokulyClient.studyRoom: StudyRoomServiceClient get() = service({ transport -> StudyRoomServiceClient(transport) })

/** Typed client for `tokuly.admin.v1.SystemService`. */
public val TokulyClient.system: SystemServiceClient get() = service({ transport -> SystemServiceClient(transport) })

/** Typed client for `tokuly.school.v1.TimetableService`. */
public val TokulyClient.timetable: TimetableServiceClient get() = service({ transport -> TimetableServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.TokenService`. */
public val TokulyClient.token: TokenServiceClient get() = service({ transport -> TokenServiceClient(transport) })

/** Typed client for `tokuly.geo.v1.TripService`. */
public val TokulyClient.trip: TripServiceClient get() = service({ transport -> TripServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.UsageService`. */
public val TokulyClient.usage: UsageServiceClient get() = service({ transport -> UsageServiceClient(transport) })

/** Typed client for `tokuly.admin.v1.UserAdminService`. */
public val TokulyClient.userAdmin: UserAdminServiceClient get() = service({ transport -> UserAdminServiceClient(transport) })

/** Typed client for `tokuly.video.v1.VideoService`. */
public val TokulyClient.video: VideoServiceClient get() = service({ transport -> VideoServiceClient(transport) })

/** Typed client for `tokuly.video.v1.VideoFeedService`. */
public val TokulyClient.videoFeed: VideoFeedServiceClient get() = service({ transport -> VideoFeedServiceClient(transport) })

/** Typed client for `tokuly.wallet.v1.WalletService`. */
public val TokulyClient.wallet: WalletServiceClient get() = service({ transport -> WalletServiceClient(transport) })

/** Typed client for `tokuly.wallet.v1.WalletAdminService`. */
public val TokulyClient.walletAdmin: WalletAdminServiceClient get() = service({ transport -> WalletAdminServiceClient(transport) })

/** Typed client for `tokuly.video.v1.WatchPartyService`. */
public val TokulyClient.watchParty: WatchPartyServiceClient get() = service({ transport -> WatchPartyServiceClient(transport) })

/** Typed client for `tokuly.dev.v1.WebhookService`. */
public val TokulyClient.webhook: WebhookServiceClient get() = service({ transport -> WebhookServiceClient(transport) })
