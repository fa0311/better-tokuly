<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Client\Identity\V1\AccountServiceClient;
use Tokuly\Sdk\Client\Feed\V1\ActivityServiceClient;
use Tokuly\Sdk\Client\Plans\V1\AnniversaryServiceClient;
use Tokuly\Sdk\Client\Admin\V1\AnnouncementServiceClient;
use Tokuly\Sdk\Client\Notes\V1\AntennaServiceClient;
use Tokuly\Sdk\Client\Dev\V1\AppServiceClient;
use Tokuly\Sdk\Client\Ask\V1\AskModerationServiceClient;
use Tokuly\Sdk\Client\School\V1\AssignmentServiceClient;
use Tokuly\Sdk\Client\Chat\V1\AssistAdminServiceClient;
use Tokuly\Sdk\Client\Chat\V1\AssistServiceClient;
use Tokuly\Sdk\Client\Identity\V1\AuthServiceClient;
use Tokuly\Sdk\Client\Dev\V1\AuthorizationServiceClient;
use Tokuly\Sdk\Client\Quest\V1\BadgeServiceClient;
use Tokuly\Sdk\Client\Engagement\V1\BookmarkServiceClient;
use Tokuly\Sdk\Client\Dev\V1\BotServiceClient;
use Tokuly\Sdk\Client\Plans\V1\CalendarServiceClient;
use Tokuly\Sdk\Client\Chat\V1\CallServiceClient;
use Tokuly\Sdk\Client\Video\V1\ChannelServiceClient;
use Tokuly\Sdk\Client\Social\V1\CircleServiceClient;
use Tokuly\Sdk\Client\Live\V1\ClipServiceClient;
use Tokuly\Sdk\Client\Engagement\V1\CommentModerationServiceClient;
use Tokuly\Sdk\Client\Engagement\V1\CommentServiceClient;
use Tokuly\Sdk\Client\Community\V1\CommunityBoardServiceClient;
use Tokuly\Sdk\Client\Community\V1\CommunityDiscoveryServiceClient;
use Tokuly\Sdk\Client\Community\V1\CommunityEventServiceClient;
use Tokuly\Sdk\Client\Community\V1\CommunityModerationServiceClient;
use Tokuly\Sdk\Client\Community\V1\CommunityServiceClient;
use Tokuly\Sdk\Client\Ask\V1\ComplimentServiceClient;
use Tokuly\Sdk\Client\Chat\V1\ConversationServiceClient;
use Tokuly\Sdk\Client\Wallet\V1\EarningsServiceClient;
use Tokuly\Sdk\Client\Emoji\V1\EmojiAdminServiceClient;
use Tokuly\Sdk\Client\Emoji\V1\EmojiServiceClient;
use Tokuly\Sdk\Client\Emoji\V1\EmojiSubmissionServiceClient;
use Tokuly\Sdk\Client\Engagement\V1\EngagementServiceClient;
use Tokuly\Sdk\Client\School\V1\ExamServiceClient;
use Tokuly\Sdk\Client\Admin\V1\FeatureFlagServiceClient;
use Tokuly\Sdk\Client\Federation\V1\FederationAdminServiceClient;
use Tokuly\Sdk\Client\Federation\V1\FederationServiceClient;
use Tokuly\Sdk\Client\Social\V1\FollowServiceClient;
use Tokuly\Sdk\Client\Geo\V1\FootprintServiceClient;
use Tokuly\Sdk\Client\Plans\V1\FreeServiceClient;
use Tokuly\Sdk\Client\Social\V1\FriendServiceClient;
use Tokuly\Sdk\Client\Spaces\V1\HangoutServiceClient;
use Tokuly\Sdk\Client\Geo\V1\HistoryServiceClient;
use Tokuly\Sdk\Client\Feed\V1\HomeFeedServiceClient;
use Tokuly\Sdk\Client\Geo\V1\ImportServiceClient;
use Tokuly\Sdk\Client\Notify\V1\InboxServiceClient;
use Tokuly\Sdk\Client\Social\V1\InteractionServiceClient;
use Tokuly\Sdk\Client\Quest\V1\LeaderboardServiceClient;
use Tokuly\Sdk\Client\Live\V1\LiveAnalyticsServiceClient;
use Tokuly\Sdk\Client\Live\V1\LiveChatServiceClient;
use Tokuly\Sdk\Client\Live\V1\LiveGiftServiceClient;
use Tokuly\Sdk\Client\Live\V1\LivePollServiceClient;
use Tokuly\Sdk\Client\Live\V1\LiveStreamServiceClient;
use Tokuly\Sdk\Client\Geo\V1\LocationServiceClient;
use Tokuly\Sdk\Client\Feed\V1\MapStoryServiceClient;
use Tokuly\Sdk\Client\Media\V1\MediaServiceClient;
use Tokuly\Sdk\Client\Chat\V1\MessageServiceClient;
use Tokuly\Sdk\Client\Dev\V1\MiniAppReviewServiceClient;
use Tokuly\Sdk\Client\Dev\V1\MiniAppServiceClient;
use Tokuly\Sdk\Client\Quest\V1\MissionServiceClient;
use Tokuly\Sdk\Client\Admin\V1\ModerationServiceClient;
use Tokuly\Sdk\Client\Moments\V1\MomentAdminServiceClient;
use Tokuly\Sdk\Client\Moments\V1\MomentReactionServiceClient;
use Tokuly\Sdk\Client\Moments\V1\MomentServiceClient;
use Tokuly\Sdk\Client\Feed\V1\NewsAdminServiceClient;
use Tokuly\Sdk\Client\Feed\V1\NewsServiceClient;
use Tokuly\Sdk\Client\Notes\V1\NoteChannelServiceClient;
use Tokuly\Sdk\Client\Notes\V1\NoteDraftServiceClient;
use Tokuly\Sdk\Client\Notes\V1\NoteListServiceClient;
use Tokuly\Sdk\Client\Notes\V1\NoteMuteServiceClient;
use Tokuly\Sdk\Client\Notes\V1\NoteServiceClient;
use Tokuly\Sdk\Client\Live\V1\OverlayServiceClient;
use Tokuly\Sdk\Client\Geo\V1\PlaceServiceClient;
use Tokuly\Sdk\Client\Plans\V1\PlanServiceClient;
use Tokuly\Sdk\Client\Video\V1\PlaybackServiceClient;
use Tokuly\Sdk\Client\Video\V1\PlaylistServiceClient;
use Tokuly\Sdk\Client\Plans\V1\PollServiceClient;
use Tokuly\Sdk\Client\Chat\V1\PovServiceClient;
use Tokuly\Sdk\Client\Notify\V1\PreferencesServiceClient;
use Tokuly\Sdk\Client\Identity\V1\ProfileServiceClient;
use Tokuly\Sdk\Client\Ask\V1\PromptServiceClient;
use Tokuly\Sdk\Client\Notify\V1\PushServiceClient;
use Tokuly\Sdk\Client\Quest\V1\QuestAdminServiceClient;
use Tokuly\Sdk\Client\Quest\V1\QuestServiceClient;
use Tokuly\Sdk\Client\Ask\V1\QuestionBoxServiceClient;
use Tokuly\Sdk\Client\Engagement\V1\ReactionServiceClient;
use Tokuly\Sdk\Client\Realtime\V1\RealtimeServiceClient;
use Tokuly\Sdk\Client\Feed\V1\RecapServiceClient;
use Tokuly\Sdk\Client\Dev\V1\ReferenceServiceClient;
use Tokuly\Sdk\Client\Engagement\V1\ReportServiceClient;
use Tokuly\Sdk\Client\Geo\V1\SafetyServiceClient;
use Tokuly\Sdk\Client\School\V1\SchoolServiceClient;
use Tokuly\Sdk\Client\Search\V1\SearchAdminServiceClient;
use Tokuly\Sdk\Client\Search\V1\SearchServiceClient;
use Tokuly\Sdk\Client\Admin\V1\ServerSettingsServiceClient;
use Tokuly\Sdk\Client\Shorts\V1\ShortAnalyticsServiceClient;
use Tokuly\Sdk\Client\Shorts\V1\ShortDiscoveryServiceClient;
use Tokuly\Sdk\Client\Shorts\V1\ShortFeedServiceClient;
use Tokuly\Sdk\Client\Shorts\V1\ShortServiceClient;
use Tokuly\Sdk\Client\Spaces\V1\SpaceServiceClient;
use Tokuly\Sdk\Client\Stamp\V1\StampLibraryServiceClient;
use Tokuly\Sdk\Client\Stamp\V1\StampReviewServiceClient;
use Tokuly\Sdk\Client\Stamp\V1\StampStoreServiceClient;
use Tokuly\Sdk\Client\Stamp\V1\StampStudioServiceClient;
use Tokuly\Sdk\Client\Notes\V1\StoryServiceClient;
use Tokuly\Sdk\Client\Quest\V1\StreakServiceClient;
use Tokuly\Sdk\Client\Video\V1\StudioAnalyticsServiceClient;
use Tokuly\Sdk\Client\School\V1\StudyRoomServiceClient;
use Tokuly\Sdk\Client\School\V1\StudyServiceClient;
use Tokuly\Sdk\Client\Admin\V1\SystemServiceClient;
use Tokuly\Sdk\Client\School\V1\TimetableServiceClient;
use Tokuly\Sdk\Client\Dev\V1\TokenServiceClient;
use Tokuly\Sdk\Client\Geo\V1\TripServiceClient;
use Tokuly\Sdk\Client\Dev\V1\UsageServiceClient;
use Tokuly\Sdk\Client\Admin\V1\UserAdminServiceClient;
use Tokuly\Sdk\Client\Video\V1\VideoFeedServiceClient;
use Tokuly\Sdk\Client\Video\V1\VideoServiceClient;
use Tokuly\Sdk\Client\Wallet\V1\WalletAdminServiceClient;
use Tokuly\Sdk\Client\Wallet\V1\WalletServiceClient;
use Tokuly\Sdk\Client\Video\V1\WatchPartyServiceClient;
use Tokuly\Sdk\Client\Dev\V1\WebhookServiceClient;

/**
 * Convenience accessors for all 123 services, mixed into {@see \Tokuly\Sdk\TokulyClient}.
 */
trait ServiceAccessors
{
    /** Typed client for `tokuly.identity.v1.AccountService`. */
    public function accountService(): AccountServiceClient
    {
        /** @var AccountServiceClient $client */
        $client = $this->service('tokuly.identity.v1.AccountService');
        return $client;
    }

    /** Typed client for `tokuly.feed.v1.ActivityService`. */
    public function activityService(): ActivityServiceClient
    {
        /** @var ActivityServiceClient $client */
        $client = $this->service('tokuly.feed.v1.ActivityService');
        return $client;
    }

    /** Typed client for `tokuly.plans.v1.AnniversaryService`. */
    public function anniversaryService(): AnniversaryServiceClient
    {
        /** @var AnniversaryServiceClient $client */
        $client = $this->service('tokuly.plans.v1.AnniversaryService');
        return $client;
    }

    /** Typed client for `tokuly.admin.v1.AnnouncementService`. */
    public function announcementService(): AnnouncementServiceClient
    {
        /** @var AnnouncementServiceClient $client */
        $client = $this->service('tokuly.admin.v1.AnnouncementService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.AntennaService`. */
    public function antennaService(): AntennaServiceClient
    {
        /** @var AntennaServiceClient $client */
        $client = $this->service('tokuly.notes.v1.AntennaService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.AppService`. */
    public function appService(): AppServiceClient
    {
        /** @var AppServiceClient $client */
        $client = $this->service('tokuly.dev.v1.AppService');
        return $client;
    }

    /** Typed client for `tokuly.ask.v1.AskModerationService`. */
    public function askModerationService(): AskModerationServiceClient
    {
        /** @var AskModerationServiceClient $client */
        $client = $this->service('tokuly.ask.v1.AskModerationService');
        return $client;
    }

    /** Typed client for `tokuly.school.v1.AssignmentService`. */
    public function assignmentService(): AssignmentServiceClient
    {
        /** @var AssignmentServiceClient $client */
        $client = $this->service('tokuly.school.v1.AssignmentService');
        return $client;
    }

    /** Typed client for `tokuly.chat.v1.AssistAdminService`. */
    public function assistAdminService(): AssistAdminServiceClient
    {
        /** @var AssistAdminServiceClient $client */
        $client = $this->service('tokuly.chat.v1.AssistAdminService');
        return $client;
    }

    /** Typed client for `tokuly.chat.v1.AssistService`. */
    public function assistService(): AssistServiceClient
    {
        /** @var AssistServiceClient $client */
        $client = $this->service('tokuly.chat.v1.AssistService');
        return $client;
    }

    /** Typed client for `tokuly.identity.v1.AuthService`. */
    public function authService(): AuthServiceClient
    {
        /** @var AuthServiceClient $client */
        $client = $this->service('tokuly.identity.v1.AuthService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.AuthorizationService`. */
    public function authorizationService(): AuthorizationServiceClient
    {
        /** @var AuthorizationServiceClient $client */
        $client = $this->service('tokuly.dev.v1.AuthorizationService');
        return $client;
    }

    /** Typed client for `tokuly.quest.v1.BadgeService`. */
    public function badgeService(): BadgeServiceClient
    {
        /** @var BadgeServiceClient $client */
        $client = $this->service('tokuly.quest.v1.BadgeService');
        return $client;
    }

    /** Typed client for `tokuly.engagement.v1.BookmarkService`. */
    public function bookmarkService(): BookmarkServiceClient
    {
        /** @var BookmarkServiceClient $client */
        $client = $this->service('tokuly.engagement.v1.BookmarkService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.BotService`. */
    public function botService(): BotServiceClient
    {
        /** @var BotServiceClient $client */
        $client = $this->service('tokuly.dev.v1.BotService');
        return $client;
    }

    /** Typed client for `tokuly.plans.v1.CalendarService`. */
    public function calendarService(): CalendarServiceClient
    {
        /** @var CalendarServiceClient $client */
        $client = $this->service('tokuly.plans.v1.CalendarService');
        return $client;
    }

    /** Typed client for `tokuly.chat.v1.CallService`. */
    public function callService(): CallServiceClient
    {
        /** @var CallServiceClient $client */
        $client = $this->service('tokuly.chat.v1.CallService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.ChannelService`. */
    public function channelService(): ChannelServiceClient
    {
        /** @var ChannelServiceClient $client */
        $client = $this->service('tokuly.video.v1.ChannelService');
        return $client;
    }

    /** Typed client for `tokuly.social.v1.CircleService`. */
    public function circleService(): CircleServiceClient
    {
        /** @var CircleServiceClient $client */
        $client = $this->service('tokuly.social.v1.CircleService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.ClipService`. */
    public function clipService(): ClipServiceClient
    {
        /** @var ClipServiceClient $client */
        $client = $this->service('tokuly.live.v1.ClipService');
        return $client;
    }

    /** Typed client for `tokuly.engagement.v1.CommentModerationService`. */
    public function commentModerationService(): CommentModerationServiceClient
    {
        /** @var CommentModerationServiceClient $client */
        $client = $this->service('tokuly.engagement.v1.CommentModerationService');
        return $client;
    }

    /** Typed client for `tokuly.engagement.v1.CommentService`. */
    public function commentService(): CommentServiceClient
    {
        /** @var CommentServiceClient $client */
        $client = $this->service('tokuly.engagement.v1.CommentService');
        return $client;
    }

    /** Typed client for `tokuly.community.v1.CommunityBoardService`. */
    public function communityBoardService(): CommunityBoardServiceClient
    {
        /** @var CommunityBoardServiceClient $client */
        $client = $this->service('tokuly.community.v1.CommunityBoardService');
        return $client;
    }

    /** Typed client for `tokuly.community.v1.CommunityDiscoveryService`. */
    public function communityDiscoveryService(): CommunityDiscoveryServiceClient
    {
        /** @var CommunityDiscoveryServiceClient $client */
        $client = $this->service('tokuly.community.v1.CommunityDiscoveryService');
        return $client;
    }

    /** Typed client for `tokuly.community.v1.CommunityEventService`. */
    public function communityEventService(): CommunityEventServiceClient
    {
        /** @var CommunityEventServiceClient $client */
        $client = $this->service('tokuly.community.v1.CommunityEventService');
        return $client;
    }

    /** Typed client for `tokuly.community.v1.CommunityModerationService`. */
    public function communityModerationService(): CommunityModerationServiceClient
    {
        /** @var CommunityModerationServiceClient $client */
        $client = $this->service('tokuly.community.v1.CommunityModerationService');
        return $client;
    }

    /** Typed client for `tokuly.community.v1.CommunityService`. */
    public function communityService(): CommunityServiceClient
    {
        /** @var CommunityServiceClient $client */
        $client = $this->service('tokuly.community.v1.CommunityService');
        return $client;
    }

    /** Typed client for `tokuly.ask.v1.ComplimentService`. */
    public function complimentService(): ComplimentServiceClient
    {
        /** @var ComplimentServiceClient $client */
        $client = $this->service('tokuly.ask.v1.ComplimentService');
        return $client;
    }

    /** Typed client for `tokuly.chat.v1.ConversationService`. */
    public function conversationService(): ConversationServiceClient
    {
        /** @var ConversationServiceClient $client */
        $client = $this->service('tokuly.chat.v1.ConversationService');
        return $client;
    }

    /** Typed client for `tokuly.wallet.v1.EarningsService`. */
    public function earningsService(): EarningsServiceClient
    {
        /** @var EarningsServiceClient $client */
        $client = $this->service('tokuly.wallet.v1.EarningsService');
        return $client;
    }

    /** Typed client for `tokuly.emoji.v1.EmojiAdminService`. */
    public function emojiAdminService(): EmojiAdminServiceClient
    {
        /** @var EmojiAdminServiceClient $client */
        $client = $this->service('tokuly.emoji.v1.EmojiAdminService');
        return $client;
    }

    /** Typed client for `tokuly.emoji.v1.EmojiService`. */
    public function emojiService(): EmojiServiceClient
    {
        /** @var EmojiServiceClient $client */
        $client = $this->service('tokuly.emoji.v1.EmojiService');
        return $client;
    }

    /** Typed client for `tokuly.emoji.v1.EmojiSubmissionService`. */
    public function emojiSubmissionService(): EmojiSubmissionServiceClient
    {
        /** @var EmojiSubmissionServiceClient $client */
        $client = $this->service('tokuly.emoji.v1.EmojiSubmissionService');
        return $client;
    }

    /** Typed client for `tokuly.engagement.v1.EngagementService`. */
    public function engagementService(): EngagementServiceClient
    {
        /** @var EngagementServiceClient $client */
        $client = $this->service('tokuly.engagement.v1.EngagementService');
        return $client;
    }

    /** Typed client for `tokuly.school.v1.ExamService`. */
    public function examService(): ExamServiceClient
    {
        /** @var ExamServiceClient $client */
        $client = $this->service('tokuly.school.v1.ExamService');
        return $client;
    }

    /** Typed client for `tokuly.admin.v1.FeatureFlagService`. */
    public function featureFlagService(): FeatureFlagServiceClient
    {
        /** @var FeatureFlagServiceClient $client */
        $client = $this->service('tokuly.admin.v1.FeatureFlagService');
        return $client;
    }

    /** Typed client for `tokuly.federation.v1.FederationAdminService`. */
    public function federationAdminService(): FederationAdminServiceClient
    {
        /** @var FederationAdminServiceClient $client */
        $client = $this->service('tokuly.federation.v1.FederationAdminService');
        return $client;
    }

    /** Typed client for `tokuly.federation.v1.FederationService`. */
    public function federationService(): FederationServiceClient
    {
        /** @var FederationServiceClient $client */
        $client = $this->service('tokuly.federation.v1.FederationService');
        return $client;
    }

    /** Typed client for `tokuly.social.v1.FollowService`. */
    public function followService(): FollowServiceClient
    {
        /** @var FollowServiceClient $client */
        $client = $this->service('tokuly.social.v1.FollowService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.FootprintService`. */
    public function footprintService(): FootprintServiceClient
    {
        /** @var FootprintServiceClient $client */
        $client = $this->service('tokuly.geo.v1.FootprintService');
        return $client;
    }

    /** Typed client for `tokuly.plans.v1.FreeService`. */
    public function freeService(): FreeServiceClient
    {
        /** @var FreeServiceClient $client */
        $client = $this->service('tokuly.plans.v1.FreeService');
        return $client;
    }

    /** Typed client for `tokuly.social.v1.FriendService`. */
    public function friendService(): FriendServiceClient
    {
        /** @var FriendServiceClient $client */
        $client = $this->service('tokuly.social.v1.FriendService');
        return $client;
    }

    /** Typed client for `tokuly.spaces.v1.HangoutService`. */
    public function hangoutService(): HangoutServiceClient
    {
        /** @var HangoutServiceClient $client */
        $client = $this->service('tokuly.spaces.v1.HangoutService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.HistoryService`. */
    public function historyService(): HistoryServiceClient
    {
        /** @var HistoryServiceClient $client */
        $client = $this->service('tokuly.geo.v1.HistoryService');
        return $client;
    }

    /** Typed client for `tokuly.feed.v1.HomeFeedService`. */
    public function homeFeedService(): HomeFeedServiceClient
    {
        /** @var HomeFeedServiceClient $client */
        $client = $this->service('tokuly.feed.v1.HomeFeedService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.ImportService`. */
    public function importService(): ImportServiceClient
    {
        /** @var ImportServiceClient $client */
        $client = $this->service('tokuly.geo.v1.ImportService');
        return $client;
    }

    /** Typed client for `tokuly.notify.v1.InboxService`. */
    public function inboxService(): InboxServiceClient
    {
        /** @var InboxServiceClient $client */
        $client = $this->service('tokuly.notify.v1.InboxService');
        return $client;
    }

    /** Typed client for `tokuly.social.v1.InteractionService`. */
    public function interactionService(): InteractionServiceClient
    {
        /** @var InteractionServiceClient $client */
        $client = $this->service('tokuly.social.v1.InteractionService');
        return $client;
    }

    /** Typed client for `tokuly.quest.v1.LeaderboardService`. */
    public function leaderboardService(): LeaderboardServiceClient
    {
        /** @var LeaderboardServiceClient $client */
        $client = $this->service('tokuly.quest.v1.LeaderboardService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.LiveAnalyticsService`. */
    public function liveAnalyticsService(): LiveAnalyticsServiceClient
    {
        /** @var LiveAnalyticsServiceClient $client */
        $client = $this->service('tokuly.live.v1.LiveAnalyticsService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.LiveChatService`. */
    public function liveChatService(): LiveChatServiceClient
    {
        /** @var LiveChatServiceClient $client */
        $client = $this->service('tokuly.live.v1.LiveChatService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.LiveGiftService`. */
    public function liveGiftService(): LiveGiftServiceClient
    {
        /** @var LiveGiftServiceClient $client */
        $client = $this->service('tokuly.live.v1.LiveGiftService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.LivePollService`. */
    public function livePollService(): LivePollServiceClient
    {
        /** @var LivePollServiceClient $client */
        $client = $this->service('tokuly.live.v1.LivePollService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.LiveStreamService`. */
    public function liveStreamService(): LiveStreamServiceClient
    {
        /** @var LiveStreamServiceClient $client */
        $client = $this->service('tokuly.live.v1.LiveStreamService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.LocationService`. */
    public function locationService(): LocationServiceClient
    {
        /** @var LocationServiceClient $client */
        $client = $this->service('tokuly.geo.v1.LocationService');
        return $client;
    }

    /** Typed client for `tokuly.feed.v1.MapStoryService`. */
    public function mapStoryService(): MapStoryServiceClient
    {
        /** @var MapStoryServiceClient $client */
        $client = $this->service('tokuly.feed.v1.MapStoryService');
        return $client;
    }

    /** Typed client for `tokuly.media.v1.MediaService`. */
    public function mediaService(): MediaServiceClient
    {
        /** @var MediaServiceClient $client */
        $client = $this->service('tokuly.media.v1.MediaService');
        return $client;
    }

    /** Typed client for `tokuly.chat.v1.MessageService`. */
    public function messageService(): MessageServiceClient
    {
        /** @var MessageServiceClient $client */
        $client = $this->service('tokuly.chat.v1.MessageService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.MiniAppReviewService`. */
    public function miniAppReviewService(): MiniAppReviewServiceClient
    {
        /** @var MiniAppReviewServiceClient $client */
        $client = $this->service('tokuly.dev.v1.MiniAppReviewService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.MiniAppService`. */
    public function miniAppService(): MiniAppServiceClient
    {
        /** @var MiniAppServiceClient $client */
        $client = $this->service('tokuly.dev.v1.MiniAppService');
        return $client;
    }

    /** Typed client for `tokuly.quest.v1.MissionService`. */
    public function missionService(): MissionServiceClient
    {
        /** @var MissionServiceClient $client */
        $client = $this->service('tokuly.quest.v1.MissionService');
        return $client;
    }

    /** Typed client for `tokuly.admin.v1.ModerationService`. */
    public function moderationService(): ModerationServiceClient
    {
        /** @var ModerationServiceClient $client */
        $client = $this->service('tokuly.admin.v1.ModerationService');
        return $client;
    }

    /** Typed client for `tokuly.moments.v1.MomentAdminService`. */
    public function momentAdminService(): MomentAdminServiceClient
    {
        /** @var MomentAdminServiceClient $client */
        $client = $this->service('tokuly.moments.v1.MomentAdminService');
        return $client;
    }

    /** Typed client for `tokuly.moments.v1.MomentReactionService`. */
    public function momentReactionService(): MomentReactionServiceClient
    {
        /** @var MomentReactionServiceClient $client */
        $client = $this->service('tokuly.moments.v1.MomentReactionService');
        return $client;
    }

    /** Typed client for `tokuly.moments.v1.MomentService`. */
    public function momentService(): MomentServiceClient
    {
        /** @var MomentServiceClient $client */
        $client = $this->service('tokuly.moments.v1.MomentService');
        return $client;
    }

    /** Typed client for `tokuly.feed.v1.NewsAdminService`. */
    public function newsAdminService(): NewsAdminServiceClient
    {
        /** @var NewsAdminServiceClient $client */
        $client = $this->service('tokuly.feed.v1.NewsAdminService');
        return $client;
    }

    /** Typed client for `tokuly.feed.v1.NewsService`. */
    public function newsService(): NewsServiceClient
    {
        /** @var NewsServiceClient $client */
        $client = $this->service('tokuly.feed.v1.NewsService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.NoteChannelService`. */
    public function noteChannelService(): NoteChannelServiceClient
    {
        /** @var NoteChannelServiceClient $client */
        $client = $this->service('tokuly.notes.v1.NoteChannelService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.NoteDraftService`. */
    public function noteDraftService(): NoteDraftServiceClient
    {
        /** @var NoteDraftServiceClient $client */
        $client = $this->service('tokuly.notes.v1.NoteDraftService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.NoteListService`. */
    public function noteListService(): NoteListServiceClient
    {
        /** @var NoteListServiceClient $client */
        $client = $this->service('tokuly.notes.v1.NoteListService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.NoteMuteService`. */
    public function noteMuteService(): NoteMuteServiceClient
    {
        /** @var NoteMuteServiceClient $client */
        $client = $this->service('tokuly.notes.v1.NoteMuteService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.NoteService`. */
    public function noteService(): NoteServiceClient
    {
        /** @var NoteServiceClient $client */
        $client = $this->service('tokuly.notes.v1.NoteService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.ClipService`. */
    public function notesClipService(): \Tokuly\Sdk\Client\Notes\V1\ClipServiceClient
    {
        /** @var \Tokuly\Sdk\Client\Notes\V1\ClipServiceClient $client */
        $client = $this->service('tokuly.notes.v1.ClipService');
        return $client;
    }

    /** Typed client for `tokuly.live.v1.OverlayService`. */
    public function overlayService(): OverlayServiceClient
    {
        /** @var OverlayServiceClient $client */
        $client = $this->service('tokuly.live.v1.OverlayService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.PlaceService`. */
    public function placeService(): PlaceServiceClient
    {
        /** @var PlaceServiceClient $client */
        $client = $this->service('tokuly.geo.v1.PlaceService');
        return $client;
    }

    /** Typed client for `tokuly.plans.v1.PlanService`. */
    public function planService(): PlanServiceClient
    {
        /** @var PlanServiceClient $client */
        $client = $this->service('tokuly.plans.v1.PlanService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.PlaybackService`. */
    public function playbackService(): PlaybackServiceClient
    {
        /** @var PlaybackServiceClient $client */
        $client = $this->service('tokuly.video.v1.PlaybackService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.PlaylistService`. */
    public function playlistService(): PlaylistServiceClient
    {
        /** @var PlaylistServiceClient $client */
        $client = $this->service('tokuly.video.v1.PlaylistService');
        return $client;
    }

    /** Typed client for `tokuly.plans.v1.PollService`. */
    public function pollService(): PollServiceClient
    {
        /** @var PollServiceClient $client */
        $client = $this->service('tokuly.plans.v1.PollService');
        return $client;
    }

    /** Typed client for `tokuly.chat.v1.PovService`. */
    public function povService(): PovServiceClient
    {
        /** @var PovServiceClient $client */
        $client = $this->service('tokuly.chat.v1.PovService');
        return $client;
    }

    /** Typed client for `tokuly.notify.v1.PreferencesService`. */
    public function preferencesService(): PreferencesServiceClient
    {
        /** @var PreferencesServiceClient $client */
        $client = $this->service('tokuly.notify.v1.PreferencesService');
        return $client;
    }

    /** Typed client for `tokuly.identity.v1.ProfileService`. */
    public function profileService(): ProfileServiceClient
    {
        /** @var ProfileServiceClient $client */
        $client = $this->service('tokuly.identity.v1.ProfileService');
        return $client;
    }

    /** Typed client for `tokuly.ask.v1.PromptService`. */
    public function promptService(): PromptServiceClient
    {
        /** @var PromptServiceClient $client */
        $client = $this->service('tokuly.ask.v1.PromptService');
        return $client;
    }

    /** Typed client for `tokuly.notify.v1.PushService`. */
    public function pushService(): PushServiceClient
    {
        /** @var PushServiceClient $client */
        $client = $this->service('tokuly.notify.v1.PushService');
        return $client;
    }

    /** Typed client for `tokuly.quest.v1.QuestAdminService`. */
    public function questAdminService(): QuestAdminServiceClient
    {
        /** @var QuestAdminServiceClient $client */
        $client = $this->service('tokuly.quest.v1.QuestAdminService');
        return $client;
    }

    /** Typed client for `tokuly.quest.v1.QuestService`. */
    public function questService(): QuestServiceClient
    {
        /** @var QuestServiceClient $client */
        $client = $this->service('tokuly.quest.v1.QuestService');
        return $client;
    }

    /** Typed client for `tokuly.ask.v1.QuestionBoxService`. */
    public function questionBoxService(): QuestionBoxServiceClient
    {
        /** @var QuestionBoxServiceClient $client */
        $client = $this->service('tokuly.ask.v1.QuestionBoxService');
        return $client;
    }

    /** Typed client for `tokuly.engagement.v1.ReactionService`. */
    public function reactionService(): ReactionServiceClient
    {
        /** @var ReactionServiceClient $client */
        $client = $this->service('tokuly.engagement.v1.ReactionService');
        return $client;
    }

    /** Typed client for `tokuly.realtime.v1.RealtimeService`. */
    public function realtimeService(): RealtimeServiceClient
    {
        /** @var RealtimeServiceClient $client */
        $client = $this->service('tokuly.realtime.v1.RealtimeService');
        return $client;
    }

    /** Typed client for `tokuly.feed.v1.RecapService`. */
    public function recapService(): RecapServiceClient
    {
        /** @var RecapServiceClient $client */
        $client = $this->service('tokuly.feed.v1.RecapService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.ReferenceService`. */
    public function referenceService(): ReferenceServiceClient
    {
        /** @var ReferenceServiceClient $client */
        $client = $this->service('tokuly.dev.v1.ReferenceService');
        return $client;
    }

    /** Typed client for `tokuly.engagement.v1.ReportService`. */
    public function reportService(): ReportServiceClient
    {
        /** @var ReportServiceClient $client */
        $client = $this->service('tokuly.engagement.v1.ReportService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.SafetyService`. */
    public function safetyService(): SafetyServiceClient
    {
        /** @var SafetyServiceClient $client */
        $client = $this->service('tokuly.geo.v1.SafetyService');
        return $client;
    }

    /** Typed client for `tokuly.school.v1.SchoolService`. */
    public function schoolService(): SchoolServiceClient
    {
        /** @var SchoolServiceClient $client */
        $client = $this->service('tokuly.school.v1.SchoolService');
        return $client;
    }

    /** Typed client for `tokuly.search.v1.SearchAdminService`. */
    public function searchAdminService(): SearchAdminServiceClient
    {
        /** @var SearchAdminServiceClient $client */
        $client = $this->service('tokuly.search.v1.SearchAdminService');
        return $client;
    }

    /** Typed client for `tokuly.search.v1.SearchService`. */
    public function searchService(): SearchServiceClient
    {
        /** @var SearchServiceClient $client */
        $client = $this->service('tokuly.search.v1.SearchService');
        return $client;
    }

    /** Typed client for `tokuly.admin.v1.ServerSettingsService`. */
    public function serverSettingsService(): ServerSettingsServiceClient
    {
        /** @var ServerSettingsServiceClient $client */
        $client = $this->service('tokuly.admin.v1.ServerSettingsService');
        return $client;
    }

    /** Typed client for `tokuly.shorts.v1.ShortAnalyticsService`. */
    public function shortAnalyticsService(): ShortAnalyticsServiceClient
    {
        /** @var ShortAnalyticsServiceClient $client */
        $client = $this->service('tokuly.shorts.v1.ShortAnalyticsService');
        return $client;
    }

    /** Typed client for `tokuly.shorts.v1.ShortDiscoveryService`. */
    public function shortDiscoveryService(): ShortDiscoveryServiceClient
    {
        /** @var ShortDiscoveryServiceClient $client */
        $client = $this->service('tokuly.shorts.v1.ShortDiscoveryService');
        return $client;
    }

    /** Typed client for `tokuly.shorts.v1.ShortFeedService`. */
    public function shortFeedService(): ShortFeedServiceClient
    {
        /** @var ShortFeedServiceClient $client */
        $client = $this->service('tokuly.shorts.v1.ShortFeedService');
        return $client;
    }

    /** Typed client for `tokuly.shorts.v1.ShortService`. */
    public function shortService(): ShortServiceClient
    {
        /** @var ShortServiceClient $client */
        $client = $this->service('tokuly.shorts.v1.ShortService');
        return $client;
    }

    /** Typed client for `tokuly.spaces.v1.SpaceService`. */
    public function spaceService(): SpaceServiceClient
    {
        /** @var SpaceServiceClient $client */
        $client = $this->service('tokuly.spaces.v1.SpaceService');
        return $client;
    }

    /** Typed client for `tokuly.stamp.v1.StampLibraryService`. */
    public function stampLibraryService(): StampLibraryServiceClient
    {
        /** @var StampLibraryServiceClient $client */
        $client = $this->service('tokuly.stamp.v1.StampLibraryService');
        return $client;
    }

    /** Typed client for `tokuly.stamp.v1.StampReviewService`. */
    public function stampReviewService(): StampReviewServiceClient
    {
        /** @var StampReviewServiceClient $client */
        $client = $this->service('tokuly.stamp.v1.StampReviewService');
        return $client;
    }

    /** Typed client for `tokuly.stamp.v1.StampStoreService`. */
    public function stampStoreService(): StampStoreServiceClient
    {
        /** @var StampStoreServiceClient $client */
        $client = $this->service('tokuly.stamp.v1.StampStoreService');
        return $client;
    }

    /** Typed client for `tokuly.stamp.v1.StampStudioService`. */
    public function stampStudioService(): StampStudioServiceClient
    {
        /** @var StampStudioServiceClient $client */
        $client = $this->service('tokuly.stamp.v1.StampStudioService');
        return $client;
    }

    /** Typed client for `tokuly.notes.v1.StoryService`. */
    public function storyService(): StoryServiceClient
    {
        /** @var StoryServiceClient $client */
        $client = $this->service('tokuly.notes.v1.StoryService');
        return $client;
    }

    /** Typed client for `tokuly.quest.v1.StreakService`. */
    public function streakService(): StreakServiceClient
    {
        /** @var StreakServiceClient $client */
        $client = $this->service('tokuly.quest.v1.StreakService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.StudioAnalyticsService`. */
    public function studioAnalyticsService(): StudioAnalyticsServiceClient
    {
        /** @var StudioAnalyticsServiceClient $client */
        $client = $this->service('tokuly.video.v1.StudioAnalyticsService');
        return $client;
    }

    /** Typed client for `tokuly.school.v1.StudyRoomService`. */
    public function studyRoomService(): StudyRoomServiceClient
    {
        /** @var StudyRoomServiceClient $client */
        $client = $this->service('tokuly.school.v1.StudyRoomService');
        return $client;
    }

    /** Typed client for `tokuly.school.v1.StudyService`. */
    public function studyService(): StudyServiceClient
    {
        /** @var StudyServiceClient $client */
        $client = $this->service('tokuly.school.v1.StudyService');
        return $client;
    }

    /** Typed client for `tokuly.admin.v1.SystemService`. */
    public function systemService(): SystemServiceClient
    {
        /** @var SystemServiceClient $client */
        $client = $this->service('tokuly.admin.v1.SystemService');
        return $client;
    }

    /** Typed client for `tokuly.school.v1.TimetableService`. */
    public function timetableService(): TimetableServiceClient
    {
        /** @var TimetableServiceClient $client */
        $client = $this->service('tokuly.school.v1.TimetableService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.TokenService`. */
    public function tokenService(): TokenServiceClient
    {
        /** @var TokenServiceClient $client */
        $client = $this->service('tokuly.dev.v1.TokenService');
        return $client;
    }

    /** Typed client for `tokuly.geo.v1.TripService`. */
    public function tripService(): TripServiceClient
    {
        /** @var TripServiceClient $client */
        $client = $this->service('tokuly.geo.v1.TripService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.UsageService`. */
    public function usageService(): UsageServiceClient
    {
        /** @var UsageServiceClient $client */
        $client = $this->service('tokuly.dev.v1.UsageService');
        return $client;
    }

    /** Typed client for `tokuly.admin.v1.UserAdminService`. */
    public function userAdminService(): UserAdminServiceClient
    {
        /** @var UserAdminServiceClient $client */
        $client = $this->service('tokuly.admin.v1.UserAdminService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.VideoFeedService`. */
    public function videoFeedService(): VideoFeedServiceClient
    {
        /** @var VideoFeedServiceClient $client */
        $client = $this->service('tokuly.video.v1.VideoFeedService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.VideoService`. */
    public function videoService(): VideoServiceClient
    {
        /** @var VideoServiceClient $client */
        $client = $this->service('tokuly.video.v1.VideoService');
        return $client;
    }

    /** Typed client for `tokuly.wallet.v1.WalletAdminService`. */
    public function walletAdminService(): WalletAdminServiceClient
    {
        /** @var WalletAdminServiceClient $client */
        $client = $this->service('tokuly.wallet.v1.WalletAdminService');
        return $client;
    }

    /** Typed client for `tokuly.wallet.v1.WalletService`. */
    public function walletService(): WalletServiceClient
    {
        /** @var WalletServiceClient $client */
        $client = $this->service('tokuly.wallet.v1.WalletService');
        return $client;
    }

    /** Typed client for `tokuly.video.v1.WatchPartyService`. */
    public function watchPartyService(): WatchPartyServiceClient
    {
        /** @var WatchPartyServiceClient $client */
        $client = $this->service('tokuly.video.v1.WatchPartyService');
        return $client;
    }

    /** Typed client for `tokuly.dev.v1.WebhookService`. */
    public function webhookService(): WebhookServiceClient
    {
        /** @var WebhookServiceClient $client */
        $client = $this->service('tokuly.dev.v1.WebhookService');
        return $client;
    }
}
