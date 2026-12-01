// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/notes/v1/notes.proto), generator cpp-generate/1
#pragma once

#include <cstdint>
#include <map>
#include <memory>
#include <optional>
#include <string>
#include <variant>
#include <vector>

#include "tokuly/error.hpp"
#include "tokuly/json.hpp"
#include "tokuly/types.hpp"
#include "tokuly/generated/types_common.hpp"
#include "tokuly/generated/types_media.hpp"

namespace tokuly {
namespace notes {
namespace v1 {
struct AddChannelModeratorRequest;
struct AddChannelModeratorResponse;
struct AddListMembersRequest;
struct AddListMembersResponse;
struct AddNoteToClipRequest;
struct AddNoteToClipResponse;
struct AgreeToNoteRulesRequest;
struct AgreeToNoteRulesResponse;
struct Antenna;
struct AntennaInput;
struct ArchiveChannelRequest;
struct ArchiveChannelResponse;
struct AttachmentDetails;
struct AttachmentDetailsInput;
struct BatchGetNotesRequest;
struct BatchGetNotesResponse;
struct ChannelRef;
struct Clip;
struct CreateAntennaRequest;
struct CreateAntennaResponse;
struct CreateChannelRequest;
struct CreateChannelResponse;
struct CreateClipRequest;
struct CreateClipResponse;
struct CreateHighlightRequest;
struct CreateHighlightResponse;
struct CreateListRequest;
struct CreateListResponse;
struct CreateNoteRequest;
struct CreateNoteResponse;
struct CreateStoryRequest;
struct CreateStoryResponse;
struct DeleteAntennaRequest;
struct DeleteAntennaResponse;
struct DeleteClipRequest;
struct DeleteClipResponse;
struct DeleteDraftRequest;
struct DeleteDraftResponse;
struct DeleteHighlightRequest;
struct DeleteHighlightResponse;
struct DeleteListRequest;
struct DeleteListResponse;
struct DeleteNoteRequest;
struct DeleteNoteResponse;
struct DeleteStoryRequest;
struct DeleteStoryResponse;
struct Draft;
struct DraftContent;
struct EditNoteRequest;
struct EditNoteResponse;
struct FollowChannelRequest;
struct FollowChannelResponse;
struct FollowListRequest;
struct FollowListResponse;
struct GetAntennaRequest;
struct GetAntennaResponse;
struct GetAntennaTimelineRequest;
struct GetAntennaTimelineResponse;
struct GetChannelRequest;
struct GetChannelResponse;
struct GetChannelTimelineRequest;
struct GetChannelTimelineResponse;
struct GetClipNotesRequest;
struct GetClipNotesResponse;
struct GetClipRequest;
struct GetClipResponse;
struct GetDraftRequest;
struct GetDraftResponse;
struct GetFollowingTimelineRequest;
struct GetFollowingTimelineResponse;
struct GetGlobalTimelineRequest;
struct GetGlobalTimelineResponse;
struct GetHashtagTimelineRequest;
struct GetHashtagTimelineResponse;
struct GetHighlightRequest;
struct GetHighlightResponse;
struct GetHomeTimelineRequest;
struct GetHomeTimelineResponse;
struct GetListRequest;
struct GetListResponse;
struct GetListTimelineRequest;
struct GetListTimelineResponse;
struct GetMentionsTimelineRequest;
struct GetMentionsTimelineResponse;
struct GetMuteSettingsRequest;
struct GetMuteSettingsResponse;
struct GetNoteAnalyticsRequest;
struct GetNoteAnalyticsResponse;
struct GetNoteRequest;
struct GetNoteResponse;
struct GetNoteRulesRequest;
struct GetNoteRulesResponse;
struct GetNoteThreadRequest;
struct GetNoteThreadResponse;
struct GetStoryCalendarRequest;
struct GetStoryCalendarResponse;
struct GetStoryRequest;
struct GetStoryResponse;
struct GetStoryTrayRequest;
struct GetStoryTrayResponse;
struct GetUserTimelineRequest;
struct GetUserTimelineResponse;
struct Hashtag;
struct HideRenotesFromRequest;
struct HideRenotesFromResponse;
struct Highlight;
struct HourlyCount;
struct KeywordGroup;
struct LeaveListRequest;
struct LeaveListResponse;
struct LikeNoteRequest;
struct LikeNoteResponse;
struct ListAntennasRequest;
struct ListAntennasResponse;
struct ListArchivedStoriesRequest;
struct ListArchivedStoriesResponse;
struct ListChannelModeratorsRequest;
struct ListChannelModeratorsResponse;
struct ListChannelsRequest;
struct ListChannelsResponse;
struct ListClipsRequest;
struct ListClipsResponse;
struct ListDraftsRequest;
struct ListDraftsResponse;
struct ListFollowedListsRequest;
struct ListFollowedListsResponse;
struct ListHighlightsRequest;
struct ListHighlightsResponse;
struct ListListMembersRequest;
struct ListListMembersResponse;
struct ListListsContainingMeRequest;
struct ListListsContainingMeResponse;
struct ListListsRequest;
struct ListListsResponse;
struct ListNoteClipsRequest;
struct ListNoteClipsResponse;
struct ListNoteEditsRequest;
struct ListNoteEditsResponse;
struct ListNoteLikersRequest;
struct ListNoteLikersResponse;
struct ListNoteQuotesRequest;
struct ListNoteQuotesResponse;
struct ListNoteRenotersRequest;
struct ListNoteRenotersResponse;
struct ListStoryViewersRequest;
struct ListStoryViewersResponse;
struct ListTrendingHashtagsRequest;
struct ListTrendingHashtagsResponse;
struct ListTrendingNotesRequest;
struct ListTrendingNotesResponse;
struct ListUserStoriesRequest;
struct ListUserStoriesResponse;
struct MarkStoryViewedRequest;
struct MarkStoryViewedResponse;
struct Mention;
struct MuteThreadRequest;
struct MuteThreadResponse;
struct MutedWord;
struct Note;
struct NoteChannel;
struct NoteCounters;
struct NoteEdit;
struct NoteEdited;
struct NoteLinkPreview;
struct NoteList;
struct NoteRule;
struct NoteViewerState;
struct NotesEvent;
struct PinChannelNoteRequest;
struct PinChannelNoteResponse;
struct PinNoteRequest;
struct PinNoteResponse;
struct PlaceTag;
struct Poll;
struct PollChoice;
struct PollInput;
struct PollTally;
struct PublishDraftRequest;
struct PublishDraftResponse;
struct QuotedNote;
struct ReactToStoryRequest;
struct ReactToStoryResponse;
struct RecordNoteViewsRequest;
struct RecordNoteViewsResponse;
struct RedraftNoteRequest;
struct RedraftNoteResponse;
struct RemoteImage;
struct RemoteMedia;
struct RemoteOrigin;
struct RemoveChannelModeratorRequest;
struct RemoveChannelModeratorResponse;
struct RemoveChannelNoteRequest;
struct RemoveChannelNoteResponse;
struct RemoveListMembersRequest;
struct RemoveListMembersResponse;
struct RemoveNoteFromClipRequest;
struct RemoveNoteFromClipResponse;
struct RemoveStoryReactionRequest;
struct RemoveStoryReactionResponse;
struct RenoteInfo;
struct RenoteNoteRequest;
struct RenoteNoteResponse;
struct ReorderHighlightsRequest;
struct ReorderHighlightsResponse;
struct ReplyTarget;
struct RichText;
struct SaveDraftRequest;
struct SaveDraftResponse;
struct SearchHashtagsRequest;
struct SearchHashtagsResponse;
struct SetNoteVisibilityRequest;
struct SetNoteVisibilityResponse;
struct ShowRenotesFromRequest;
struct ShowRenotesFromResponse;
struct Story;
struct StoryDay;
struct StoryItem;
struct StoryItemInput;
struct StoryReaction;
struct StoryReel;
struct StoryRef;
struct StoryViewCount;
struct StoryViewer;
struct TextBlock;
struct TextCodeBlock;
struct TextEffect;
struct TextEmoji;
struct TextHashtag;
struct TextInline;
struct TextLink;
struct TextMention;
struct TextParagraph;
struct TextParagraphs;
struct TextSpan;
struct TimelineEntry;
struct TrendingHashtag;
struct UndoRenoteRequest;
struct UndoRenoteResponse;
struct UnfollowChannelRequest;
struct UnfollowChannelResponse;
struct UnfollowListRequest;
struct UnfollowListResponse;
struct UnlikeNoteRequest;
struct UnlikeNoteResponse;
struct UnmuteThreadRequest;
struct UnmuteThreadResponse;
struct UnpinChannelNoteRequest;
struct UnpinChannelNoteResponse;
struct UnpinNoteRequest;
struct UnpinNoteResponse;
struct UpdateAntennaRequest;
struct UpdateAntennaResponse;
struct UpdateChannelRequest;
struct UpdateChannelResponse;
struct UpdateClipRequest;
struct UpdateClipResponse;
struct UpdateHighlightRequest;
struct UpdateHighlightResponse;
struct UpdateListRequest;
struct UpdateListResponse;
struct UpdateMutedWordsRequest;
struct UpdateMutedWordsResponse;
struct VotePollRequest;
struct VotePollResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AntennaSource : int32_t {
  ANTENNA_SOURCE_UNSPECIFIED = 0,
  ANTENNA_SOURCE_EVERYONE = 1,
  ANTENNA_SOURCE_FOLLOWING = 2,
  ANTENNA_SOURCE_LIST = 3,
  ANTENNA_SOURCE_USERS = 4,
};

enum class ChannelFilter : int32_t {
  CHANNEL_FILTER_UNSPECIFIED = 0,
  CHANNEL_FILTER_FEATURED = 1,
  CHANNEL_FILTER_FOLLOWED = 2,
  CHANNEL_FILTER_MANAGED = 3,
};

enum class PollResultsVisibility : int32_t {
  POLL_RESULTS_VISIBILITY_UNSPECIFIED = 0,
  POLL_RESULTS_VISIBILITY_ALWAYS = 1,
  POLL_RESULTS_VISIBILITY_AFTER_VOTING = 2,
  POLL_RESULTS_VISIBILITY_AFTER_END = 3,
};

enum class RemoteMediaKind : int32_t {
  REMOTE_MEDIA_KIND_UNSPECIFIED = 0,
  REMOTE_MEDIA_KIND_VIDEO = 1,
  REMOTE_MEDIA_KIND_AUDIO = 2,
};

enum class StoryAudience : int32_t {
  STORY_AUDIENCE_UNSPECIFIED = 0,
  STORY_AUDIENCE_FRIENDS = 1,
  STORY_AUDIENCE_CLOSE_FRIENDS = 2,
};

enum class TextEffectKind : int32_t {
  TEXT_EFFECT_KIND_UNSPECIFIED = 0,
  TEXT_EFFECT_KIND_TADA = 1,
  TEXT_EFFECT_KIND_JELLY = 2,
  TEXT_EFFECT_KIND_JUMP = 3,
  TEXT_EFFECT_KIND_BOUNCE = 4,
  TEXT_EFFECT_KIND_SHAKE = 5,
  TEXT_EFFECT_KIND_SPIN = 6,
  TEXT_EFFECT_KIND_RAINBOW = 7,
  TEXT_EFFECT_KIND_SPARKLE = 8,
  TEXT_EFFECT_KIND_X2 = 9,
};

enum class TextStyle : int32_t {
  TEXT_STYLE_UNSPECIFIED = 0,
  TEXT_STYLE_BOLD = 1,
  TEXT_STYLE_ITALIC = 2,
  TEXT_STYLE_STRIKE = 3,
  TEXT_STYLE_SMALL = 4,
};

enum class UserTimelineFilter : int32_t {
  USER_TIMELINE_FILTER_UNSPECIFIED = 0,
  USER_TIMELINE_FILTER_NOTES = 1,
  USER_TIMELINE_FILTER_WITH_REPLIES = 2,
  USER_TIMELINE_FILTER_MEDIA = 3,
  USER_TIMELINE_FILTER_LIKES = 4,
};

struct AddChannelModeratorRequest {
  std::string channel_id{};
  std::string user_id{};
};

struct AddChannelModeratorResponse {
};

struct AddListMembersRequest {
  std::string list_id{};
  std::vector<std::string> user_ids;
};

struct AddListMembersResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteList> list;
};

struct AddNoteToClipRequest {
  std::string clip_id{};
  std::string note_id{};
};

struct AddNoteToClipResponse {
  std::unique_ptr<::tokuly::notes::v1::Clip> clip;
};

struct AgreeToNoteRulesRequest {
  int32_t version{};
};

struct AgreeToNoteRulesResponse {
  ::tokuly::Timestamp agreed_at{};
};

struct Antenna {
  std::string id{};
  std::string name{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::KeywordGroup>> keywords;
  std::vector<std::string> exclude_words;
  ::tokuly::notes::v1::AntennaSource source{};
  std::string list_id{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
  bool with_replies{};
  bool media_only{};
  bool notify{};
  ::tokuly::Timestamp last_matched_at{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct AntennaInput {
  std::string name{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::KeywordGroup>> keywords;
  std::vector<std::string> exclude_words;
  ::tokuly::notes::v1::AntennaSource source{};
  std::string list_id{};
  std::vector<std::string> user_ids;
  bool with_replies{};
  bool media_only{};
  bool notify{};
};

struct ArchiveChannelRequest {
  std::string channel_id{};
  bool archived{};
};

struct ArchiveChannelResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteChannel> channel;
};

struct AttachmentDetails {
  std::string asset_id{};
  std::string alt_text{};
  bool sensitive{};
};

struct AttachmentDetailsInput {
  std::string asset_id{};
  std::string alt_text{};
  bool sensitive{};
};

struct BatchGetNotesRequest {
  std::vector<std::string> note_ids;
};

struct BatchGetNotesResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> notes;
};

struct ChannelRef {
  std::string id{};
  std::string name{};
  std::string color{};
};

struct Clip {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string name{};
  std::string description{};
  bool public_{};
  int32_t note_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  bool contains_note{};
};

struct CreateAntennaRequest {
  std::unique_ptr<::tokuly::notes::v1::AntennaInput> antenna;
};

struct CreateAntennaResponse {
  std::unique_ptr<::tokuly::notes::v1::Antenna> antenna;
};

struct CreateChannelRequest {
  std::string name{};
  std::string description{};
  std::string banner_asset_id{};
  std::string color{};
};

struct CreateChannelResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteChannel> channel;
};

struct CreateClipRequest {
  std::string name{};
  std::string description{};
  bool public_{};
};

struct CreateClipResponse {
  std::unique_ptr<::tokuly::notes::v1::Clip> clip;
};

struct CreateHighlightRequest {
  std::string title{};
  std::vector<std::string> story_ids;
};

struct CreateHighlightResponse {
  std::unique_ptr<::tokuly::notes::v1::Highlight> highlight;
};

struct CreateListRequest {
  std::string name{};
  std::string description{};
  bool public_{};
};

struct CreateListResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteList> list;
};

struct CreateNoteRequest {
  std::string text{};
  std::vector<std::string> asset_ids;
  std::string stamp_id{};
  std::unique_ptr<::tokuly::notes::v1::PlaceTag> place;
  ::tokuly::common::v1::Visibility visibility{};
  std::string reply_to_id{};
  std::string quote_of_id{};
  bool content_warning{};
  std::string idempotency_key{};
  std::string circle_id{};
  std::vector<std::string> direct_user_ids;
  std::string content_warning_text{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::AttachmentDetailsInput>> attachment_details;
  std::unique_ptr<::tokuly::notes::v1::PollInput> poll;
  std::string channel_id{};
};

struct CreateNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::Note> note;
};

struct CreateStoryRequest {
  std::string title{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::StoryItemInput>> items;
  ::tokuly::notes::v1::StoryAudience audience{};
  std::vector<std::string> audience_user_ids;
  std::string idempotency_key{};
};

struct CreateStoryResponse {
  std::unique_ptr<::tokuly::notes::v1::Story> story;
};

struct DeleteAntennaRequest {
  std::string antenna_id{};
};

struct DeleteAntennaResponse {
};

struct DeleteClipRequest {
  std::string clip_id{};
};

struct DeleteClipResponse {
};

struct DeleteDraftRequest {
  std::string draft_id{};
};

struct DeleteDraftResponse {
};

struct DeleteHighlightRequest {
  std::string highlight_id{};
};

struct DeleteHighlightResponse {
};

struct DeleteListRequest {
  std::string list_id{};
};

struct DeleteListResponse {
};

struct DeleteNoteRequest {
  std::string note_id{};
};

struct DeleteNoteResponse {
};

struct DeleteStoryRequest {
  std::string story_id{};
};

struct DeleteStoryResponse {
};

struct Draft {
  std::string id{};
  std::unique_ptr<::tokuly::notes::v1::DraftContent> content;
  std::vector<std::unique_ptr<::tokuly::media::v1::Attachment>> attachments;
  ::tokuly::Timestamp scheduled_at{};
  std::string failure_reason{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct DraftContent {
  std::string text{};
  std::vector<std::string> asset_ids;
  std::string stamp_id{};
  std::unique_ptr<::tokuly::notes::v1::PlaceTag> place;
  ::tokuly::common::v1::Visibility visibility{};
  std::string reply_to_id{};
  std::string quote_of_id{};
  bool content_warning{};
  std::string circle_id{};
  std::vector<std::string> direct_user_ids;
  std::string content_warning_text{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::AttachmentDetailsInput>> attachment_details;
  std::unique_ptr<::tokuly::notes::v1::PollInput> poll;
  std::string channel_id{};
};

struct EditNoteRequest {
  std::string note_id{};
  std::string text{};
  bool content_warning{};
  std::string content_warning_text{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::AttachmentDetailsInput>> attachment_details;
};

struct EditNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::Note> note;
};

struct FollowChannelRequest {
  std::string channel_id{};
};

struct FollowChannelResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteChannel> channel;
};

struct FollowListRequest {
  std::string list_id{};
};

struct FollowListResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteList> list;
};

struct GetAntennaRequest {
  std::string antenna_id{};
};

struct GetAntennaResponse {
  std::unique_ptr<::tokuly::notes::v1::Antenna> antenna;
};

struct GetAntennaTimelineRequest {
  std::string antenna_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetAntennaTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetChannelRequest {
  std::string channel_id{};
};

struct GetChannelResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteChannel> channel;
};

struct GetChannelTimelineRequest {
  std::string channel_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetChannelTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> pinned_notes;
};

struct GetClipNotesRequest {
  std::string clip_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetClipNotesResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> notes;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetClipRequest {
  std::string clip_id{};
};

struct GetClipResponse {
  std::unique_ptr<::tokuly::notes::v1::Clip> clip;
};

struct GetDraftRequest {
  std::string draft_id{};
};

struct GetDraftResponse {
  std::unique_ptr<::tokuly::notes::v1::Draft> draft;
};

struct GetFollowingTimelineRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetFollowingTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetGlobalTimelineRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetGlobalTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetHashtagTimelineRequest {
  std::string tag{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetHashtagTimelineResponse {
  std::unique_ptr<::tokuly::notes::v1::Hashtag> hashtag;
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetHighlightRequest {
  std::string highlight_id{};
};

struct GetHighlightResponse {
  std::unique_ptr<::tokuly::notes::v1::Highlight> highlight;
  std::vector<std::unique_ptr<::tokuly::notes::v1::Story>> stories;
};

struct GetHomeTimelineRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetHomeTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetListRequest {
  std::string list_id{};
};

struct GetListResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteList> list;
};

struct GetListTimelineRequest {
  std::string list_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetListTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetMentionsTimelineRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetMentionsTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetMuteSettingsRequest {
};

struct GetMuteSettingsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::MutedWord>> words;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> renotes_hidden_from;
  std::vector<std::string> muted_thread_ids;
};

struct GetNoteAnalyticsRequest {
  std::string note_id{};
};

struct GetNoteAnalyticsResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteCounters> counters;
  int64_t impressions{};
  int64_t engagements{};
  double engagement_rate{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::HourlyCount>> impressions_by_hour;
};

struct GetNoteRequest {
  std::string note_id{};
};

struct GetNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::Note> note;
};

struct GetNoteRulesRequest {
};

struct GetNoteRulesResponse {
  int32_t version{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::NoteRule>> rules;
  bool agreed{};
  int32_t agreed_version{};
  ::tokuly::Timestamp agreed_at{};
};

struct GetNoteThreadRequest {
  std::string note_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetNoteThreadResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> ancestors;
  std::unique_ptr<::tokuly::notes::v1::Note> note;
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> replies;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct GetStoryCalendarRequest {
  int32_t year{};
  int32_t month{};
};

struct GetStoryCalendarResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::StoryDay>> days;
};

struct GetStoryRequest {
  std::string story_id{};
};

struct GetStoryResponse {
  std::unique_ptr<::tokuly::notes::v1::Story> story;
};

struct GetStoryTrayRequest {
};

struct GetStoryTrayResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::StoryReel>> reels;
};

struct GetUserTimelineRequest {
  std::string user_id{};
  ::tokuly::notes::v1::UserTimelineFilter filter{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct GetUserTimelineResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TimelineEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> pinned_notes;
};

struct Hashtag {
  std::string tag{};
  int64_t note_count{};
};

struct HideRenotesFromRequest {
  std::string user_id{};
};

struct HideRenotesFromResponse {
};

struct Highlight {
  std::string id{};
  std::string owner_id{};
  std::string title{};
  std::unique_ptr<::tokuly::common::v1::Image> cover;
  int32_t story_count{};
  ::tokuly::Timestamp updated_at{};
};

struct HourlyCount {
  ::tokuly::Timestamp hour{};
  int64_t count{};
};

struct KeywordGroup {
  std::vector<std::string> words;
};

struct LeaveListRequest {
  std::string list_id{};
};

struct LeaveListResponse {
};

struct LikeNoteRequest {
  std::string note_id{};
};

struct LikeNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteCounters> counters;
};

struct ListAntennasRequest {
};

struct ListAntennasResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Antenna>> antennas;
};

struct ListArchivedStoriesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string date{};
};

struct ListArchivedStoriesResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Story>> stories;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListChannelModeratorsRequest {
  std::string channel_id{};
};

struct ListChannelModeratorsResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> moderators;
};

struct ListChannelsRequest {
  ::tokuly::notes::v1::ChannelFilter filter{};
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListChannelsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::NoteChannel>> channels;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListClipsRequest {
  std::string user_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string note_id{};
};

struct ListClipsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Clip>> clips;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListDraftsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  bool scheduled_only{};
};

struct ListDraftsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Draft>> drafts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFollowedListsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFollowedListsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::NoteList>> lists;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListHighlightsRequest {
  std::string user_id{};
};

struct ListHighlightsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Highlight>> highlights;
};

struct ListListMembersRequest {
  std::string list_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListListMembersResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> members;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListListsContainingMeRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListListsContainingMeResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::NoteList>> lists;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListListsRequest {
  std::string user_id{};
};

struct ListListsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::NoteList>> lists;
};

struct ListNoteClipsRequest {
  std::string note_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListNoteClipsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Clip>> clips;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListNoteEditsRequest {
  std::string note_id{};
};

struct ListNoteEditsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::NoteEdit>> edits;
};

struct ListNoteLikersRequest {
  std::string note_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListNoteLikersResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListNoteQuotesRequest {
  std::string note_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListNoteQuotesResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> notes;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListNoteRenotersRequest {
  std::string note_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListNoteRenotersResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListStoryViewersRequest {
  std::string story_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStoryViewersResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::StoryViewer>> viewers;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t view_count{};
  int32_t reaction_count{};
};

struct ListTrendingHashtagsRequest {
  int32_t limit{};
  std::string language{};
};

struct ListTrendingHashtagsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TrendingHashtag>> hashtags;
  ::tokuly::Timestamp computed_at{};
};

struct ListTrendingNotesRequest {
  int32_t limit{};
  std::string language{};
};

struct ListTrendingNotesResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Note>> notes;
  ::tokuly::Timestamp computed_at{};
};

struct ListUserStoriesRequest {
  std::string user_id{};
};

struct ListUserStoriesResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Story>> stories;
};

struct MarkStoryViewedRequest {
  std::string story_id{};
};

struct MarkStoryViewedResponse {
};

struct Mention {
  std::string handle{};
  std::string user_id{};
};

struct MuteThreadRequest {
  std::string note_id{};
};

struct MuteThreadResponse {
};

struct MutedWord {
  std::string text{};
  bool regex{};
};

struct Note {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::string text{};
  std::vector<std::unique_ptr<::tokuly::media::v1::Attachment>> attachments;
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  std::unique_ptr<::tokuly::notes::v1::PlaceTag> place;
  ::tokuly::common::v1::Visibility visibility{};
  bool content_warning{};
  std::unique_ptr<::tokuly::notes::v1::ReplyTarget> reply_to;
  std::unique_ptr<::tokuly::notes::v1::QuotedNote> quote;
  std::vector<std::string> hashtags;
  std::vector<std::unique_ptr<::tokuly::notes::v1::Mention>> mentions;
  std::unique_ptr<::tokuly::media::v1::LinkPreview> link_preview;
  std::unique_ptr<::tokuly::notes::v1::NoteCounters> counters;
  std::unique_ptr<::tokuly::notes::v1::NoteViewerState> viewer;
  bool pinned{};
  ::tokuly::Timestamp created_at{};
  std::string circle_id{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> direct_recipients;
  std::string content_warning_text{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::AttachmentDetails>> attachment_details;
  std::unique_ptr<::tokuly::notes::v1::RichText> body;
  std::unique_ptr<::tokuly::notes::v1::Poll> poll;
  std::unique_ptr<::tokuly::notes::v1::ChannelRef> channel;
  ::tokuly::Timestamp edited_at{};
  int32_t edit_count{};
  std::string language{};
  std::unique_ptr<::tokuly::notes::v1::RemoteOrigin> remote;
};

struct NoteChannel {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string name{};
  std::string description{};
  std::unique_ptr<::tokuly::common::v1::Image> banner;
  std::string color{};
  int64_t follower_count{};
  int64_t note_count{};
  bool archived{};
  ::tokuly::Timestamp last_note_at{};
  ::tokuly::Timestamp created_at{};
  bool following{};
  bool is_owner{};
  bool is_moderator{};
  std::vector<std::string> pinned_note_ids;
};

struct NoteCounters {
  std::string note_id{};
  int64_t reply_count{};
  int64_t renote_count{};
  int64_t quote_count{};
  int64_t like_count{};
  int64_t view_count{};
  int64_t clip_count{};
  int64_t remote_reply_count{};
};

struct NoteEdit {
  int32_t version{};
  std::string text{};
  std::unique_ptr<::tokuly::notes::v1::RichText> body;
  bool content_warning{};
  std::string content_warning_text{};
  ::tokuly::Timestamp replaced_at{};
};

struct NoteEdited {
  std::string note_id{};
  ::tokuly::Timestamp edited_at{};
};

struct NoteLinkPreview {
  std::string note_id{};
  std::unique_ptr<::tokuly::media::v1::LinkPreview> link_preview;
};

struct NoteList {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string name{};
  std::string description{};
  bool public_{};
  int32_t member_count{};
  int32_t follower_count{};
  bool following{};
  bool is_member{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct NoteRule {
  std::string title{};
  std::string body{};
};

struct NoteViewerState {
  bool liked{};
  bool renoted{};
  bool can_renote{};
  bool can_quote{};
  bool can_edit{};
  bool thread_muted{};
};

struct NotesEvent {
  struct Oneof_event_counters_changed { std::unique_ptr<::tokuly::notes::v1::NoteCounters> value; };
  struct Oneof_event_note_deleted_id { std::string value; };
  struct Oneof_event_link_preview_resolved { std::unique_ptr<::tokuly::notes::v1::NoteLinkPreview> value; };
  struct Oneof_event_story_posted { std::unique_ptr<::tokuly::notes::v1::Story> value; };
  struct Oneof_event_story_deleted { std::unique_ptr<::tokuly::notes::v1::StoryRef> value; };
  struct Oneof_event_story_reaction { std::unique_ptr<::tokuly::notes::v1::StoryReaction> value; };
  struct Oneof_event_story_viewed { std::unique_ptr<::tokuly::notes::v1::StoryViewCount> value; };
  struct Oneof_event_poll_updated { std::unique_ptr<::tokuly::notes::v1::PollTally> value; };
  struct Oneof_event_note_edited { std::unique_ptr<::tokuly::notes::v1::NoteEdited> value; };
  enum class EventCase { kNone = 0, kCountersChanged, kNoteDeletedId, kLinkPreviewResolved, kStoryPosted, kStoryDeleted, kStoryReaction, kStoryViewed, kPollUpdated, kNoteEdited };
  std::variant<std::monostate, Oneof_event_counters_changed, Oneof_event_note_deleted_id, Oneof_event_link_preview_resolved, Oneof_event_story_posted, Oneof_event_story_deleted, Oneof_event_story_reaction, Oneof_event_story_viewed, Oneof_event_poll_updated, Oneof_event_note_edited> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_counters_changed>(event)) return EventCase::kCountersChanged;
    if (std::holds_alternative<Oneof_event_note_deleted_id>(event)) return EventCase::kNoteDeletedId;
    if (std::holds_alternative<Oneof_event_link_preview_resolved>(event)) return EventCase::kLinkPreviewResolved;
    if (std::holds_alternative<Oneof_event_story_posted>(event)) return EventCase::kStoryPosted;
    if (std::holds_alternative<Oneof_event_story_deleted>(event)) return EventCase::kStoryDeleted;
    if (std::holds_alternative<Oneof_event_story_reaction>(event)) return EventCase::kStoryReaction;
    if (std::holds_alternative<Oneof_event_story_viewed>(event)) return EventCase::kStoryViewed;
    if (std::holds_alternative<Oneof_event_poll_updated>(event)) return EventCase::kPollUpdated;
    if (std::holds_alternative<Oneof_event_note_edited>(event)) return EventCase::kNoteEdited;
    return EventCase::kNone;
  }
};

struct PinChannelNoteRequest {
  std::string channel_id{};
  std::string note_id{};
};

struct PinChannelNoteResponse {
};

struct PinNoteRequest {
  std::string note_id{};
};

struct PinNoteResponse {
};

struct PlaceTag {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  std::string place_id{};
};

struct Poll {
  std::vector<std::unique_ptr<::tokuly::notes::v1::PollChoice>> choices;
  bool multiple{};
  ::tokuly::Timestamp ends_at{};
  ::tokuly::notes::v1::PollResultsVisibility results_visibility{};
  bool closed{};
  bool results_visible{};
  int64_t voter_count{};
  std::vector<int32_t> my_choices;
};

struct PollChoice {
  std::string text{};
  int64_t votes{};
};

struct PollInput {
  std::vector<std::string> choices;
  bool multiple{};
  int64_t duration_seconds{};
  ::tokuly::notes::v1::PollResultsVisibility results_visibility{};
};

struct PollTally {
  std::string note_id{};
  int64_t voter_count{};
  bool closed{};
};

struct PublishDraftRequest {
  std::string draft_id{};
};

struct PublishDraftResponse {
  std::unique_ptr<::tokuly::notes::v1::Note> note;
};

struct QuotedNote {
  std::string note_id{};
  std::unique_ptr<::tokuly::notes::v1::Note> note;
  bool unavailable{};
};

struct ReactToStoryRequest {
  std::string story_id{};
  std::string emoji{};
};

struct ReactToStoryResponse {
};

struct RecordNoteViewsRequest {
  std::vector<std::string> note_ids;
};

struct RecordNoteViewsResponse {
};

struct RedraftNoteRequest {
  std::string note_id{};
};

struct RedraftNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::Draft> draft;
};

struct RemoteImage {
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::string alt{};
};

struct RemoteMedia {
  ::tokuly::notes::v1::RemoteMediaKind kind{};
  std::string url{};
  std::string alt{};
  uint32_t width{};
  uint32_t height{};
};

struct RemoteOrigin {
  std::string actor_url{};
  std::string address{};
  std::string url{};
  bool has_media{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::RemoteImage>> images;
  std::vector<std::unique_ptr<::tokuly::notes::v1::RemoteMedia>> media;
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextEmoji>> author_emojis;
};

struct RemoveChannelModeratorRequest {
  std::string channel_id{};
  std::string user_id{};
};

struct RemoveChannelModeratorResponse {
};

struct RemoveChannelNoteRequest {
  std::string channel_id{};
  std::string note_id{};
};

struct RemoveChannelNoteResponse {
};

struct RemoveListMembersRequest {
  std::string list_id{};
  std::vector<std::string> user_ids;
};

struct RemoveListMembersResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteList> list;
};

struct RemoveNoteFromClipRequest {
  std::string clip_id{};
  std::string note_id{};
};

struct RemoveNoteFromClipResponse {
  std::unique_ptr<::tokuly::notes::v1::Clip> clip;
};

struct RemoveStoryReactionRequest {
  std::string story_id{};
};

struct RemoveStoryReactionResponse {
};

struct RenoteInfo {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp renoted_at{};
};

struct RenoteNoteRequest {
  std::string note_id{};
};

struct RenoteNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteCounters> counters;
};

struct ReorderHighlightsRequest {
  std::vector<std::string> highlight_ids;
};

struct ReorderHighlightsResponse {
};

struct ReplyTarget {
  std::string note_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  bool unavailable{};
};

struct RichText {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextBlock>> blocks;
};

struct SaveDraftRequest {
  std::string draft_id{};
  std::unique_ptr<::tokuly::notes::v1::DraftContent> content;
  ::tokuly::Timestamp scheduled_at{};
};

struct SaveDraftResponse {
  std::unique_ptr<::tokuly::notes::v1::Draft> draft;
};

struct SearchHashtagsRequest {
  std::string prefix{};
  int32_t limit{};
};

struct SearchHashtagsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::Hashtag>> hashtags;
};

struct SetNoteVisibilityRequest {
  std::string note_id{};
  ::tokuly::common::v1::Visibility visibility{};
  std::string circle_id{};
  std::vector<std::string> direct_user_ids;
};

struct SetNoteVisibilityResponse {
  std::unique_ptr<::tokuly::notes::v1::Note> note;
};

struct ShowRenotesFromRequest {
  std::string user_id{};
};

struct ShowRenotesFromResponse {
};

struct Story {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string title{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::StoryItem>> items;
  ::tokuly::notes::v1::StoryAudience audience{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp expires_at{};
  bool expired{};
  bool viewed{};
  std::string my_reaction{};
  int32_t view_count{};
  int32_t reaction_count{};
  std::vector<std::string> audience_user_ids;
  bool highlighted{};
};

struct StoryDay {
  std::string date{};
  int32_t story_count{};
  std::unique_ptr<::tokuly::common::v1::Image> cover;
};

struct StoryItem {
  std::unique_ptr<::tokuly::media::v1::Attachment> media;
  std::string caption{};
};

struct StoryItemInput {
  std::string asset_id{};
  std::string caption{};
};

struct StoryReaction {
  std::string story_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string emoji{};
  ::tokuly::Timestamp reacted_at{};
};

struct StoryReel {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::vector<std::unique_ptr<::tokuly::notes::v1::Story>> stories;
  bool has_unseen{};
  ::tokuly::Timestamp latest_at{};
};

struct StoryRef {
  std::string story_id{};
  std::string owner_id{};
};

struct StoryViewCount {
  std::string story_id{};
  int32_t view_count{};
};

struct StoryViewer {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp viewed_at{};
  std::string reaction{};
};

struct TextBlock {
  struct Oneof_block_paragraph { std::unique_ptr<::tokuly::notes::v1::TextParagraph> value; };
  struct Oneof_block_quote { std::unique_ptr<::tokuly::notes::v1::TextParagraphs> value; };
  struct Oneof_block_code { std::unique_ptr<::tokuly::notes::v1::TextCodeBlock> value; };
  struct Oneof_block_center { std::unique_ptr<::tokuly::notes::v1::TextParagraphs> value; };
  enum class BlockCase { kNone = 0, kParagraph, kQuote, kCode, kCenter };
  std::variant<std::monostate, Oneof_block_paragraph, Oneof_block_quote, Oneof_block_code, Oneof_block_center> block;
  BlockCase block_case() const {
    if (std::holds_alternative<Oneof_block_paragraph>(block)) return BlockCase::kParagraph;
    if (std::holds_alternative<Oneof_block_quote>(block)) return BlockCase::kQuote;
    if (std::holds_alternative<Oneof_block_code>(block)) return BlockCase::kCode;
    if (std::holds_alternative<Oneof_block_center>(block)) return BlockCase::kCenter;
    return BlockCase::kNone;
  }
};

struct TextCodeBlock {
  std::string language{};
  std::string code{};
};

struct TextEffect {
  ::tokuly::notes::v1::TextEffectKind kind{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextInline>> children;
};

struct TextEmoji {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
};

struct TextHashtag {
  std::string tag{};
  std::string text{};
};

struct TextInline {
  struct Oneof_inline_text { std::string value; };
  struct Oneof_inline_span { std::unique_ptr<::tokuly::notes::v1::TextSpan> value; };
  struct Oneof_inline_code { std::string value; };
  struct Oneof_inline_link { std::unique_ptr<::tokuly::notes::v1::TextLink> value; };
  struct Oneof_inline_mention { std::unique_ptr<::tokuly::notes::v1::TextMention> value; };
  struct Oneof_inline_hashtag { std::unique_ptr<::tokuly::notes::v1::TextHashtag> value; };
  struct Oneof_inline_emoji { std::unique_ptr<::tokuly::notes::v1::TextEmoji> value; };
  struct Oneof_inline_effect { std::unique_ptr<::tokuly::notes::v1::TextEffect> value; };
  enum class InlineCase { kNone = 0, kText, kSpan, kCode, kLink, kMention, kHashtag, kEmoji, kEffect };
  std::variant<std::monostate, Oneof_inline_text, Oneof_inline_span, Oneof_inline_code, Oneof_inline_link, Oneof_inline_mention, Oneof_inline_hashtag, Oneof_inline_emoji, Oneof_inline_effect> inline_;
  InlineCase inline__case() const {
    if (std::holds_alternative<Oneof_inline_text>(inline_)) return InlineCase::kText;
    if (std::holds_alternative<Oneof_inline_span>(inline_)) return InlineCase::kSpan;
    if (std::holds_alternative<Oneof_inline_code>(inline_)) return InlineCase::kCode;
    if (std::holds_alternative<Oneof_inline_link>(inline_)) return InlineCase::kLink;
    if (std::holds_alternative<Oneof_inline_mention>(inline_)) return InlineCase::kMention;
    if (std::holds_alternative<Oneof_inline_hashtag>(inline_)) return InlineCase::kHashtag;
    if (std::holds_alternative<Oneof_inline_emoji>(inline_)) return InlineCase::kEmoji;
    if (std::holds_alternative<Oneof_inline_effect>(inline_)) return InlineCase::kEffect;
    return InlineCase::kNone;
  }
};

struct TextLink {
  std::string url{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextInline>> label;
};

struct TextMention {
  std::string handle{};
  std::string user_id{};
};

struct TextParagraph {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextInline>> inlines;
};

struct TextParagraphs {
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextParagraph>> paragraphs;
};

struct TextSpan {
  ::tokuly::notes::v1::TextStyle style{};
  std::vector<std::unique_ptr<::tokuly::notes::v1::TextInline>> children;
};

struct TimelineEntry {
  std::unique_ptr<::tokuly::notes::v1::Note> note;
  std::unique_ptr<::tokuly::notes::v1::RenoteInfo> renote;
};

struct TrendingHashtag {
  std::unique_ptr<::tokuly::notes::v1::Hashtag> hashtag;
  int32_t rank{};
  int64_t recent_note_count{};
};

struct UndoRenoteRequest {
  std::string note_id{};
};

struct UndoRenoteResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteCounters> counters;
};

struct UnfollowChannelRequest {
  std::string channel_id{};
};

struct UnfollowChannelResponse {
};

struct UnfollowListRequest {
  std::string list_id{};
};

struct UnfollowListResponse {
};

struct UnlikeNoteRequest {
  std::string note_id{};
};

struct UnlikeNoteResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteCounters> counters;
};

struct UnmuteThreadRequest {
  std::string note_id{};
};

struct UnmuteThreadResponse {
};

struct UnpinChannelNoteRequest {
  std::string channel_id{};
  std::string note_id{};
};

struct UnpinChannelNoteResponse {
};

struct UnpinNoteRequest {
  std::string note_id{};
};

struct UnpinNoteResponse {
};

struct UpdateAntennaRequest {
  std::string antenna_id{};
  std::unique_ptr<::tokuly::notes::v1::AntennaInput> antenna;
};

struct UpdateAntennaResponse {
  std::unique_ptr<::tokuly::notes::v1::Antenna> antenna;
};

struct UpdateChannelRequest {
  std::string channel_id{};
  std::string name{};
  std::string description{};
  std::string banner_asset_id{};
  std::string color{};
};

struct UpdateChannelResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteChannel> channel;
};

struct UpdateClipRequest {
  std::string clip_id{};
  std::string name{};
  std::string description{};
  bool public_{};
};

struct UpdateClipResponse {
  std::unique_ptr<::tokuly::notes::v1::Clip> clip;
};

struct UpdateHighlightRequest {
  std::string highlight_id{};
  std::string title{};
  std::vector<std::string> story_ids;
};

struct UpdateHighlightResponse {
  std::unique_ptr<::tokuly::notes::v1::Highlight> highlight;
};

struct UpdateListRequest {
  std::string list_id{};
  std::string name{};
  std::string description{};
  bool public_{};
};

struct UpdateListResponse {
  std::unique_ptr<::tokuly::notes::v1::NoteList> list;
};

struct UpdateMutedWordsRequest {
  std::vector<std::unique_ptr<::tokuly::notes::v1::MutedWord>> words;
};

struct UpdateMutedWordsResponse {
  std::vector<std::unique_ptr<::tokuly::notes::v1::MutedWord>> words;
};

struct VotePollRequest {
  std::string note_id{};
  std::vector<int32_t> choices;
};

struct VotePollResponse {
  std::unique_ptr<::tokuly::notes::v1::Poll> poll;
};

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::AntennaSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AntennaSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::ChannelFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ChannelFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::PollResultsVisibility value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollResultsVisibility& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::RemoteMediaKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteMediaKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::StoryAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::TextEffectKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextEffectKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::TextStyle value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextStyle& out);
inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::UserTimelineFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UserTimelineFilter& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddChannelModeratorRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddChannelModeratorRequest& out);
inline bool operator==(const ::tokuly::notes::v1::AddChannelModeratorRequest& a, const ::tokuly::notes::v1::AddChannelModeratorRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::AddChannelModeratorRequest& a, const ::tokuly::notes::v1::AddChannelModeratorRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddChannelModeratorResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddChannelModeratorResponse& out);
inline bool operator==(const ::tokuly::notes::v1::AddChannelModeratorResponse& a, const ::tokuly::notes::v1::AddChannelModeratorResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::AddChannelModeratorResponse& a, const ::tokuly::notes::v1::AddChannelModeratorResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddListMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddListMembersRequest& out);
inline bool operator==(const ::tokuly::notes::v1::AddListMembersRequest& a, const ::tokuly::notes::v1::AddListMembersRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::AddListMembersRequest& a, const ::tokuly::notes::v1::AddListMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddListMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddListMembersResponse& out);
inline bool operator==(const ::tokuly::notes::v1::AddListMembersResponse& a, const ::tokuly::notes::v1::AddListMembersResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::AddListMembersResponse& a, const ::tokuly::notes::v1::AddListMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddNoteToClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddNoteToClipRequest& out);
inline bool operator==(const ::tokuly::notes::v1::AddNoteToClipRequest& a, const ::tokuly::notes::v1::AddNoteToClipRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::AddNoteToClipRequest& a, const ::tokuly::notes::v1::AddNoteToClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddNoteToClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddNoteToClipResponse& out);
inline bool operator==(const ::tokuly::notes::v1::AddNoteToClipResponse& a, const ::tokuly::notes::v1::AddNoteToClipResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::AddNoteToClipResponse& a, const ::tokuly::notes::v1::AddNoteToClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AgreeToNoteRulesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& a, const ::tokuly::notes::v1::AgreeToNoteRulesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& a, const ::tokuly::notes::v1::AgreeToNoteRulesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AgreeToNoteRulesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AgreeToNoteRulesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::AgreeToNoteRulesResponse& a, const ::tokuly::notes::v1::AgreeToNoteRulesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::AgreeToNoteRulesResponse& a, const ::tokuly::notes::v1::AgreeToNoteRulesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Antenna& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Antenna& out);
inline bool operator==(const ::tokuly::notes::v1::Antenna& a, const ::tokuly::notes::v1::Antenna& b);
inline bool operator!=(const ::tokuly::notes::v1::Antenna& a, const ::tokuly::notes::v1::Antenna& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AntennaInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AntennaInput& out);
inline bool operator==(const ::tokuly::notes::v1::AntennaInput& a, const ::tokuly::notes::v1::AntennaInput& b);
inline bool operator!=(const ::tokuly::notes::v1::AntennaInput& a, const ::tokuly::notes::v1::AntennaInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ArchiveChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ArchiveChannelRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ArchiveChannelRequest& a, const ::tokuly::notes::v1::ArchiveChannelRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ArchiveChannelRequest& a, const ::tokuly::notes::v1::ArchiveChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ArchiveChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ArchiveChannelResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ArchiveChannelResponse& a, const ::tokuly::notes::v1::ArchiveChannelResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ArchiveChannelResponse& a, const ::tokuly::notes::v1::ArchiveChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AttachmentDetails& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AttachmentDetails& out);
inline bool operator==(const ::tokuly::notes::v1::AttachmentDetails& a, const ::tokuly::notes::v1::AttachmentDetails& b);
inline bool operator!=(const ::tokuly::notes::v1::AttachmentDetails& a, const ::tokuly::notes::v1::AttachmentDetails& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AttachmentDetailsInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AttachmentDetailsInput& out);
inline bool operator==(const ::tokuly::notes::v1::AttachmentDetailsInput& a, const ::tokuly::notes::v1::AttachmentDetailsInput& b);
inline bool operator!=(const ::tokuly::notes::v1::AttachmentDetailsInput& a, const ::tokuly::notes::v1::AttachmentDetailsInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::BatchGetNotesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::BatchGetNotesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::BatchGetNotesRequest& a, const ::tokuly::notes::v1::BatchGetNotesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::BatchGetNotesRequest& a, const ::tokuly::notes::v1::BatchGetNotesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::BatchGetNotesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::BatchGetNotesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::BatchGetNotesResponse& a, const ::tokuly::notes::v1::BatchGetNotesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::BatchGetNotesResponse& a, const ::tokuly::notes::v1::BatchGetNotesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ChannelRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ChannelRef& out);
inline bool operator==(const ::tokuly::notes::v1::ChannelRef& a, const ::tokuly::notes::v1::ChannelRef& b);
inline bool operator!=(const ::tokuly::notes::v1::ChannelRef& a, const ::tokuly::notes::v1::ChannelRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Clip& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Clip& out);
inline bool operator==(const ::tokuly::notes::v1::Clip& a, const ::tokuly::notes::v1::Clip& b);
inline bool operator!=(const ::tokuly::notes::v1::Clip& a, const ::tokuly::notes::v1::Clip& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateAntennaRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateAntennaRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateAntennaRequest& a, const ::tokuly::notes::v1::CreateAntennaRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateAntennaRequest& a, const ::tokuly::notes::v1::CreateAntennaRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateAntennaResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateAntennaResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateAntennaResponse& a, const ::tokuly::notes::v1::CreateAntennaResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateAntennaResponse& a, const ::tokuly::notes::v1::CreateAntennaResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateChannelRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateChannelRequest& a, const ::tokuly::notes::v1::CreateChannelRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateChannelRequest& a, const ::tokuly::notes::v1::CreateChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateChannelResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateChannelResponse& a, const ::tokuly::notes::v1::CreateChannelResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateChannelResponse& a, const ::tokuly::notes::v1::CreateChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateClipRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateClipRequest& a, const ::tokuly::notes::v1::CreateClipRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateClipRequest& a, const ::tokuly::notes::v1::CreateClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateClipResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateClipResponse& a, const ::tokuly::notes::v1::CreateClipResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateClipResponse& a, const ::tokuly::notes::v1::CreateClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateHighlightRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateHighlightRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateHighlightRequest& a, const ::tokuly::notes::v1::CreateHighlightRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateHighlightRequest& a, const ::tokuly::notes::v1::CreateHighlightRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateHighlightResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateHighlightResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateHighlightResponse& a, const ::tokuly::notes::v1::CreateHighlightResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateHighlightResponse& a, const ::tokuly::notes::v1::CreateHighlightResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateListRequest& a, const ::tokuly::notes::v1::CreateListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateListRequest& a, const ::tokuly::notes::v1::CreateListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateListResponse& a, const ::tokuly::notes::v1::CreateListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateListResponse& a, const ::tokuly::notes::v1::CreateListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateNoteRequest& a, const ::tokuly::notes::v1::CreateNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateNoteRequest& a, const ::tokuly::notes::v1::CreateNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateNoteResponse& a, const ::tokuly::notes::v1::CreateNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateNoteResponse& a, const ::tokuly::notes::v1::CreateNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateStoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateStoryRequest& out);
inline bool operator==(const ::tokuly::notes::v1::CreateStoryRequest& a, const ::tokuly::notes::v1::CreateStoryRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateStoryRequest& a, const ::tokuly::notes::v1::CreateStoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateStoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateStoryResponse& out);
inline bool operator==(const ::tokuly::notes::v1::CreateStoryResponse& a, const ::tokuly::notes::v1::CreateStoryResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::CreateStoryResponse& a, const ::tokuly::notes::v1::CreateStoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteAntennaRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteAntennaRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteAntennaRequest& a, const ::tokuly::notes::v1::DeleteAntennaRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteAntennaRequest& a, const ::tokuly::notes::v1::DeleteAntennaRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteAntennaResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteAntennaResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteAntennaResponse& a, const ::tokuly::notes::v1::DeleteAntennaResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteAntennaResponse& a, const ::tokuly::notes::v1::DeleteAntennaResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteClipRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteClipRequest& a, const ::tokuly::notes::v1::DeleteClipRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteClipRequest& a, const ::tokuly::notes::v1::DeleteClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteClipResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteClipResponse& a, const ::tokuly::notes::v1::DeleteClipResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteClipResponse& a, const ::tokuly::notes::v1::DeleteClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteDraftRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteDraftRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteDraftRequest& a, const ::tokuly::notes::v1::DeleteDraftRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteDraftRequest& a, const ::tokuly::notes::v1::DeleteDraftRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteDraftResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteDraftResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteDraftResponse& a, const ::tokuly::notes::v1::DeleteDraftResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteDraftResponse& a, const ::tokuly::notes::v1::DeleteDraftResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteHighlightRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteHighlightRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteHighlightRequest& a, const ::tokuly::notes::v1::DeleteHighlightRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteHighlightRequest& a, const ::tokuly::notes::v1::DeleteHighlightRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteHighlightResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteHighlightResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteHighlightResponse& a, const ::tokuly::notes::v1::DeleteHighlightResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteHighlightResponse& a, const ::tokuly::notes::v1::DeleteHighlightResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteListRequest& a, const ::tokuly::notes::v1::DeleteListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteListRequest& a, const ::tokuly::notes::v1::DeleteListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteListResponse& a, const ::tokuly::notes::v1::DeleteListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteListResponse& a, const ::tokuly::notes::v1::DeleteListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteNoteRequest& a, const ::tokuly::notes::v1::DeleteNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteNoteRequest& a, const ::tokuly::notes::v1::DeleteNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteNoteResponse& a, const ::tokuly::notes::v1::DeleteNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteNoteResponse& a, const ::tokuly::notes::v1::DeleteNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteStoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteStoryRequest& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteStoryRequest& a, const ::tokuly::notes::v1::DeleteStoryRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteStoryRequest& a, const ::tokuly::notes::v1::DeleteStoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteStoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteStoryResponse& out);
inline bool operator==(const ::tokuly::notes::v1::DeleteStoryResponse& a, const ::tokuly::notes::v1::DeleteStoryResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::DeleteStoryResponse& a, const ::tokuly::notes::v1::DeleteStoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Draft& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Draft& out);
inline bool operator==(const ::tokuly::notes::v1::Draft& a, const ::tokuly::notes::v1::Draft& b);
inline bool operator!=(const ::tokuly::notes::v1::Draft& a, const ::tokuly::notes::v1::Draft& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DraftContent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DraftContent& out);
inline bool operator==(const ::tokuly::notes::v1::DraftContent& a, const ::tokuly::notes::v1::DraftContent& b);
inline bool operator!=(const ::tokuly::notes::v1::DraftContent& a, const ::tokuly::notes::v1::DraftContent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::EditNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::EditNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::EditNoteRequest& a, const ::tokuly::notes::v1::EditNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::EditNoteRequest& a, const ::tokuly::notes::v1::EditNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::EditNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::EditNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::EditNoteResponse& a, const ::tokuly::notes::v1::EditNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::EditNoteResponse& a, const ::tokuly::notes::v1::EditNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowChannelRequest& out);
inline bool operator==(const ::tokuly::notes::v1::FollowChannelRequest& a, const ::tokuly::notes::v1::FollowChannelRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::FollowChannelRequest& a, const ::tokuly::notes::v1::FollowChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowChannelResponse& out);
inline bool operator==(const ::tokuly::notes::v1::FollowChannelResponse& a, const ::tokuly::notes::v1::FollowChannelResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::FollowChannelResponse& a, const ::tokuly::notes::v1::FollowChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::FollowListRequest& a, const ::tokuly::notes::v1::FollowListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::FollowListRequest& a, const ::tokuly::notes::v1::FollowListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::FollowListResponse& a, const ::tokuly::notes::v1::FollowListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::FollowListResponse& a, const ::tokuly::notes::v1::FollowListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetAntennaRequest& a, const ::tokuly::notes::v1::GetAntennaRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaRequest& a, const ::tokuly::notes::v1::GetAntennaRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetAntennaResponse& a, const ::tokuly::notes::v1::GetAntennaResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaResponse& a, const ::tokuly::notes::v1::GetAntennaResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetAntennaTimelineRequest& a, const ::tokuly::notes::v1::GetAntennaTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaTimelineRequest& a, const ::tokuly::notes::v1::GetAntennaTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetAntennaTimelineResponse& a, const ::tokuly::notes::v1::GetAntennaTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaTimelineResponse& a, const ::tokuly::notes::v1::GetAntennaTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetChannelRequest& a, const ::tokuly::notes::v1::GetChannelRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetChannelRequest& a, const ::tokuly::notes::v1::GetChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetChannelResponse& a, const ::tokuly::notes::v1::GetChannelResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetChannelResponse& a, const ::tokuly::notes::v1::GetChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetChannelTimelineRequest& a, const ::tokuly::notes::v1::GetChannelTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetChannelTimelineRequest& a, const ::tokuly::notes::v1::GetChannelTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetChannelTimelineResponse& a, const ::tokuly::notes::v1::GetChannelTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetChannelTimelineResponse& a, const ::tokuly::notes::v1::GetChannelTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipNotesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipNotesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetClipNotesRequest& a, const ::tokuly::notes::v1::GetClipNotesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetClipNotesRequest& a, const ::tokuly::notes::v1::GetClipNotesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipNotesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipNotesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetClipNotesResponse& a, const ::tokuly::notes::v1::GetClipNotesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetClipNotesResponse& a, const ::tokuly::notes::v1::GetClipNotesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetClipRequest& a, const ::tokuly::notes::v1::GetClipRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetClipRequest& a, const ::tokuly::notes::v1::GetClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetClipResponse& a, const ::tokuly::notes::v1::GetClipResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetClipResponse& a, const ::tokuly::notes::v1::GetClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetDraftRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetDraftRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetDraftRequest& a, const ::tokuly::notes::v1::GetDraftRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetDraftRequest& a, const ::tokuly::notes::v1::GetDraftRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetDraftResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetDraftResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetDraftResponse& a, const ::tokuly::notes::v1::GetDraftResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetDraftResponse& a, const ::tokuly::notes::v1::GetDraftResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetFollowingTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetFollowingTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetFollowingTimelineRequest& a, const ::tokuly::notes::v1::GetFollowingTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetFollowingTimelineRequest& a, const ::tokuly::notes::v1::GetFollowingTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetFollowingTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetFollowingTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetFollowingTimelineResponse& a, const ::tokuly::notes::v1::GetFollowingTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetFollowingTimelineResponse& a, const ::tokuly::notes::v1::GetFollowingTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetGlobalTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetGlobalTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetGlobalTimelineRequest& a, const ::tokuly::notes::v1::GetGlobalTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetGlobalTimelineRequest& a, const ::tokuly::notes::v1::GetGlobalTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetGlobalTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetGlobalTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetGlobalTimelineResponse& a, const ::tokuly::notes::v1::GetGlobalTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetGlobalTimelineResponse& a, const ::tokuly::notes::v1::GetGlobalTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHashtagTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHashtagTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetHashtagTimelineRequest& a, const ::tokuly::notes::v1::GetHashtagTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetHashtagTimelineRequest& a, const ::tokuly::notes::v1::GetHashtagTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHashtagTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHashtagTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetHashtagTimelineResponse& a, const ::tokuly::notes::v1::GetHashtagTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetHashtagTimelineResponse& a, const ::tokuly::notes::v1::GetHashtagTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHighlightRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHighlightRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetHighlightRequest& a, const ::tokuly::notes::v1::GetHighlightRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetHighlightRequest& a, const ::tokuly::notes::v1::GetHighlightRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHighlightResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHighlightResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetHighlightResponse& a, const ::tokuly::notes::v1::GetHighlightResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetHighlightResponse& a, const ::tokuly::notes::v1::GetHighlightResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHomeTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHomeTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetHomeTimelineRequest& a, const ::tokuly::notes::v1::GetHomeTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetHomeTimelineRequest& a, const ::tokuly::notes::v1::GetHomeTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHomeTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHomeTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetHomeTimelineResponse& a, const ::tokuly::notes::v1::GetHomeTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetHomeTimelineResponse& a, const ::tokuly::notes::v1::GetHomeTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetListRequest& a, const ::tokuly::notes::v1::GetListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetListRequest& a, const ::tokuly::notes::v1::GetListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetListResponse& a, const ::tokuly::notes::v1::GetListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetListResponse& a, const ::tokuly::notes::v1::GetListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetListTimelineRequest& a, const ::tokuly::notes::v1::GetListTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetListTimelineRequest& a, const ::tokuly::notes::v1::GetListTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetListTimelineResponse& a, const ::tokuly::notes::v1::GetListTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetListTimelineResponse& a, const ::tokuly::notes::v1::GetListTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMentionsTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMentionsTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetMentionsTimelineRequest& a, const ::tokuly::notes::v1::GetMentionsTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetMentionsTimelineRequest& a, const ::tokuly::notes::v1::GetMentionsTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMentionsTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMentionsTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetMentionsTimelineResponse& a, const ::tokuly::notes::v1::GetMentionsTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetMentionsTimelineResponse& a, const ::tokuly::notes::v1::GetMentionsTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMuteSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMuteSettingsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetMuteSettingsRequest& a, const ::tokuly::notes::v1::GetMuteSettingsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetMuteSettingsRequest& a, const ::tokuly::notes::v1::GetMuteSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMuteSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMuteSettingsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetMuteSettingsResponse& a, const ::tokuly::notes::v1::GetMuteSettingsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetMuteSettingsResponse& a, const ::tokuly::notes::v1::GetMuteSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteAnalyticsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& a, const ::tokuly::notes::v1::GetNoteAnalyticsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& a, const ::tokuly::notes::v1::GetNoteAnalyticsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteAnalyticsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteAnalyticsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteAnalyticsResponse& a, const ::tokuly::notes::v1::GetNoteAnalyticsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteAnalyticsResponse& a, const ::tokuly::notes::v1::GetNoteAnalyticsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteRequest& a, const ::tokuly::notes::v1::GetNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteRequest& a, const ::tokuly::notes::v1::GetNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteResponse& a, const ::tokuly::notes::v1::GetNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteResponse& a, const ::tokuly::notes::v1::GetNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteRulesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteRulesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteRulesRequest& a, const ::tokuly::notes::v1::GetNoteRulesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteRulesRequest& a, const ::tokuly::notes::v1::GetNoteRulesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteRulesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteRulesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteRulesResponse& a, const ::tokuly::notes::v1::GetNoteRulesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteRulesResponse& a, const ::tokuly::notes::v1::GetNoteRulesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteThreadRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteThreadRequest& a, const ::tokuly::notes::v1::GetNoteThreadRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteThreadRequest& a, const ::tokuly::notes::v1::GetNoteThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteThreadResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetNoteThreadResponse& a, const ::tokuly::notes::v1::GetNoteThreadResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetNoteThreadResponse& a, const ::tokuly::notes::v1::GetNoteThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryCalendarRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryCalendarRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetStoryCalendarRequest& a, const ::tokuly::notes::v1::GetStoryCalendarRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetStoryCalendarRequest& a, const ::tokuly::notes::v1::GetStoryCalendarRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryCalendarResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryCalendarResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetStoryCalendarResponse& a, const ::tokuly::notes::v1::GetStoryCalendarResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetStoryCalendarResponse& a, const ::tokuly::notes::v1::GetStoryCalendarResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetStoryRequest& a, const ::tokuly::notes::v1::GetStoryRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetStoryRequest& a, const ::tokuly::notes::v1::GetStoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetStoryResponse& a, const ::tokuly::notes::v1::GetStoryResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetStoryResponse& a, const ::tokuly::notes::v1::GetStoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryTrayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryTrayRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetStoryTrayRequest& a, const ::tokuly::notes::v1::GetStoryTrayRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetStoryTrayRequest& a, const ::tokuly::notes::v1::GetStoryTrayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryTrayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryTrayResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetStoryTrayResponse& a, const ::tokuly::notes::v1::GetStoryTrayResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetStoryTrayResponse& a, const ::tokuly::notes::v1::GetStoryTrayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetUserTimelineRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetUserTimelineRequest& out);
inline bool operator==(const ::tokuly::notes::v1::GetUserTimelineRequest& a, const ::tokuly::notes::v1::GetUserTimelineRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::GetUserTimelineRequest& a, const ::tokuly::notes::v1::GetUserTimelineRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetUserTimelineResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetUserTimelineResponse& out);
inline bool operator==(const ::tokuly::notes::v1::GetUserTimelineResponse& a, const ::tokuly::notes::v1::GetUserTimelineResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::GetUserTimelineResponse& a, const ::tokuly::notes::v1::GetUserTimelineResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Hashtag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Hashtag& out);
inline bool operator==(const ::tokuly::notes::v1::Hashtag& a, const ::tokuly::notes::v1::Hashtag& b);
inline bool operator!=(const ::tokuly::notes::v1::Hashtag& a, const ::tokuly::notes::v1::Hashtag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::HideRenotesFromRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::HideRenotesFromRequest& out);
inline bool operator==(const ::tokuly::notes::v1::HideRenotesFromRequest& a, const ::tokuly::notes::v1::HideRenotesFromRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::HideRenotesFromRequest& a, const ::tokuly::notes::v1::HideRenotesFromRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::HideRenotesFromResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::HideRenotesFromResponse& out);
inline bool operator==(const ::tokuly::notes::v1::HideRenotesFromResponse& a, const ::tokuly::notes::v1::HideRenotesFromResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::HideRenotesFromResponse& a, const ::tokuly::notes::v1::HideRenotesFromResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Highlight& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Highlight& out);
inline bool operator==(const ::tokuly::notes::v1::Highlight& a, const ::tokuly::notes::v1::Highlight& b);
inline bool operator!=(const ::tokuly::notes::v1::Highlight& a, const ::tokuly::notes::v1::Highlight& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::HourlyCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::HourlyCount& out);
inline bool operator==(const ::tokuly::notes::v1::HourlyCount& a, const ::tokuly::notes::v1::HourlyCount& b);
inline bool operator!=(const ::tokuly::notes::v1::HourlyCount& a, const ::tokuly::notes::v1::HourlyCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::KeywordGroup& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::KeywordGroup& out);
inline bool operator==(const ::tokuly::notes::v1::KeywordGroup& a, const ::tokuly::notes::v1::KeywordGroup& b);
inline bool operator!=(const ::tokuly::notes::v1::KeywordGroup& a, const ::tokuly::notes::v1::KeywordGroup& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LeaveListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LeaveListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::LeaveListRequest& a, const ::tokuly::notes::v1::LeaveListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::LeaveListRequest& a, const ::tokuly::notes::v1::LeaveListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LeaveListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LeaveListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::LeaveListResponse& a, const ::tokuly::notes::v1::LeaveListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::LeaveListResponse& a, const ::tokuly::notes::v1::LeaveListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LikeNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LikeNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::LikeNoteRequest& a, const ::tokuly::notes::v1::LikeNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::LikeNoteRequest& a, const ::tokuly::notes::v1::LikeNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LikeNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LikeNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::LikeNoteResponse& a, const ::tokuly::notes::v1::LikeNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::LikeNoteResponse& a, const ::tokuly::notes::v1::LikeNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListAntennasRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListAntennasRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListAntennasRequest& a, const ::tokuly::notes::v1::ListAntennasRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListAntennasRequest& a, const ::tokuly::notes::v1::ListAntennasRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListAntennasResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListAntennasResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListAntennasResponse& a, const ::tokuly::notes::v1::ListAntennasResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListAntennasResponse& a, const ::tokuly::notes::v1::ListAntennasResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListArchivedStoriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListArchivedStoriesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListArchivedStoriesRequest& a, const ::tokuly::notes::v1::ListArchivedStoriesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListArchivedStoriesRequest& a, const ::tokuly::notes::v1::ListArchivedStoriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListArchivedStoriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListArchivedStoriesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListArchivedStoriesResponse& a, const ::tokuly::notes::v1::ListArchivedStoriesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListArchivedStoriesResponse& a, const ::tokuly::notes::v1::ListArchivedStoriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelModeratorsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelModeratorsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListChannelModeratorsRequest& a, const ::tokuly::notes::v1::ListChannelModeratorsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListChannelModeratorsRequest& a, const ::tokuly::notes::v1::ListChannelModeratorsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelModeratorsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelModeratorsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListChannelModeratorsResponse& a, const ::tokuly::notes::v1::ListChannelModeratorsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListChannelModeratorsResponse& a, const ::tokuly::notes::v1::ListChannelModeratorsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListChannelsRequest& a, const ::tokuly::notes::v1::ListChannelsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListChannelsRequest& a, const ::tokuly::notes::v1::ListChannelsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListChannelsResponse& a, const ::tokuly::notes::v1::ListChannelsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListChannelsResponse& a, const ::tokuly::notes::v1::ListChannelsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListClipsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListClipsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListClipsRequest& a, const ::tokuly::notes::v1::ListClipsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListClipsRequest& a, const ::tokuly::notes::v1::ListClipsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListClipsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListClipsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListClipsResponse& a, const ::tokuly::notes::v1::ListClipsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListClipsResponse& a, const ::tokuly::notes::v1::ListClipsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListDraftsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListDraftsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListDraftsRequest& a, const ::tokuly::notes::v1::ListDraftsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListDraftsRequest& a, const ::tokuly::notes::v1::ListDraftsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListDraftsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListDraftsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListDraftsResponse& a, const ::tokuly::notes::v1::ListDraftsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListDraftsResponse& a, const ::tokuly::notes::v1::ListDraftsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListFollowedListsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListFollowedListsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListFollowedListsRequest& a, const ::tokuly::notes::v1::ListFollowedListsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListFollowedListsRequest& a, const ::tokuly::notes::v1::ListFollowedListsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListFollowedListsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListFollowedListsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListFollowedListsResponse& a, const ::tokuly::notes::v1::ListFollowedListsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListFollowedListsResponse& a, const ::tokuly::notes::v1::ListFollowedListsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListHighlightsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListHighlightsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListHighlightsRequest& a, const ::tokuly::notes::v1::ListHighlightsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListHighlightsRequest& a, const ::tokuly::notes::v1::ListHighlightsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListHighlightsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListHighlightsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListHighlightsResponse& a, const ::tokuly::notes::v1::ListHighlightsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListHighlightsResponse& a, const ::tokuly::notes::v1::ListHighlightsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListMembersRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListListMembersRequest& a, const ::tokuly::notes::v1::ListListMembersRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListListMembersRequest& a, const ::tokuly::notes::v1::ListListMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListMembersResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListListMembersResponse& a, const ::tokuly::notes::v1::ListListMembersResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListListMembersResponse& a, const ::tokuly::notes::v1::ListListMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsContainingMeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsContainingMeRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListListsContainingMeRequest& a, const ::tokuly::notes::v1::ListListsContainingMeRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListListsContainingMeRequest& a, const ::tokuly::notes::v1::ListListsContainingMeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsContainingMeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsContainingMeResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListListsContainingMeResponse& a, const ::tokuly::notes::v1::ListListsContainingMeResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListListsContainingMeResponse& a, const ::tokuly::notes::v1::ListListsContainingMeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListListsRequest& a, const ::tokuly::notes::v1::ListListsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListListsRequest& a, const ::tokuly::notes::v1::ListListsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListListsResponse& a, const ::tokuly::notes::v1::ListListsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListListsResponse& a, const ::tokuly::notes::v1::ListListsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteClipsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteClipsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteClipsRequest& a, const ::tokuly::notes::v1::ListNoteClipsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteClipsRequest& a, const ::tokuly::notes::v1::ListNoteClipsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteClipsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteClipsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteClipsResponse& a, const ::tokuly::notes::v1::ListNoteClipsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteClipsResponse& a, const ::tokuly::notes::v1::ListNoteClipsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteEditsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteEditsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteEditsRequest& a, const ::tokuly::notes::v1::ListNoteEditsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteEditsRequest& a, const ::tokuly::notes::v1::ListNoteEditsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteEditsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteEditsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteEditsResponse& a, const ::tokuly::notes::v1::ListNoteEditsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteEditsResponse& a, const ::tokuly::notes::v1::ListNoteEditsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteLikersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteLikersRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteLikersRequest& a, const ::tokuly::notes::v1::ListNoteLikersRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteLikersRequest& a, const ::tokuly::notes::v1::ListNoteLikersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteLikersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteLikersResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteLikersResponse& a, const ::tokuly::notes::v1::ListNoteLikersResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteLikersResponse& a, const ::tokuly::notes::v1::ListNoteLikersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteQuotesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteQuotesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteQuotesRequest& a, const ::tokuly::notes::v1::ListNoteQuotesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteQuotesRequest& a, const ::tokuly::notes::v1::ListNoteQuotesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteQuotesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteQuotesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteQuotesResponse& a, const ::tokuly::notes::v1::ListNoteQuotesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteQuotesResponse& a, const ::tokuly::notes::v1::ListNoteQuotesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteRenotersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteRenotersRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteRenotersRequest& a, const ::tokuly::notes::v1::ListNoteRenotersRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteRenotersRequest& a, const ::tokuly::notes::v1::ListNoteRenotersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteRenotersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteRenotersResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListNoteRenotersResponse& a, const ::tokuly::notes::v1::ListNoteRenotersResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListNoteRenotersResponse& a, const ::tokuly::notes::v1::ListNoteRenotersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListStoryViewersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListStoryViewersRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListStoryViewersRequest& a, const ::tokuly::notes::v1::ListStoryViewersRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListStoryViewersRequest& a, const ::tokuly::notes::v1::ListStoryViewersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListStoryViewersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListStoryViewersResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListStoryViewersResponse& a, const ::tokuly::notes::v1::ListStoryViewersResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListStoryViewersResponse& a, const ::tokuly::notes::v1::ListStoryViewersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingHashtagsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& a, const ::tokuly::notes::v1::ListTrendingHashtagsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& a, const ::tokuly::notes::v1::ListTrendingHashtagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingHashtagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingHashtagsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListTrendingHashtagsResponse& a, const ::tokuly::notes::v1::ListTrendingHashtagsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingHashtagsResponse& a, const ::tokuly::notes::v1::ListTrendingHashtagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingNotesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingNotesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListTrendingNotesRequest& a, const ::tokuly::notes::v1::ListTrendingNotesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingNotesRequest& a, const ::tokuly::notes::v1::ListTrendingNotesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingNotesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingNotesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListTrendingNotesResponse& a, const ::tokuly::notes::v1::ListTrendingNotesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingNotesResponse& a, const ::tokuly::notes::v1::ListTrendingNotesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListUserStoriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListUserStoriesRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ListUserStoriesRequest& a, const ::tokuly::notes::v1::ListUserStoriesRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ListUserStoriesRequest& a, const ::tokuly::notes::v1::ListUserStoriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListUserStoriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListUserStoriesResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ListUserStoriesResponse& a, const ::tokuly::notes::v1::ListUserStoriesResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ListUserStoriesResponse& a, const ::tokuly::notes::v1::ListUserStoriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MarkStoryViewedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MarkStoryViewedRequest& out);
inline bool operator==(const ::tokuly::notes::v1::MarkStoryViewedRequest& a, const ::tokuly::notes::v1::MarkStoryViewedRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::MarkStoryViewedRequest& a, const ::tokuly::notes::v1::MarkStoryViewedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MarkStoryViewedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MarkStoryViewedResponse& out);
inline bool operator==(const ::tokuly::notes::v1::MarkStoryViewedResponse& a, const ::tokuly::notes::v1::MarkStoryViewedResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::MarkStoryViewedResponse& a, const ::tokuly::notes::v1::MarkStoryViewedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Mention& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Mention& out);
inline bool operator==(const ::tokuly::notes::v1::Mention& a, const ::tokuly::notes::v1::Mention& b);
inline bool operator!=(const ::tokuly::notes::v1::Mention& a, const ::tokuly::notes::v1::Mention& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MuteThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MuteThreadRequest& out);
inline bool operator==(const ::tokuly::notes::v1::MuteThreadRequest& a, const ::tokuly::notes::v1::MuteThreadRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::MuteThreadRequest& a, const ::tokuly::notes::v1::MuteThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MuteThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MuteThreadResponse& out);
inline bool operator==(const ::tokuly::notes::v1::MuteThreadResponse& a, const ::tokuly::notes::v1::MuteThreadResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::MuteThreadResponse& a, const ::tokuly::notes::v1::MuteThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MutedWord& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MutedWord& out);
inline bool operator==(const ::tokuly::notes::v1::MutedWord& a, const ::tokuly::notes::v1::MutedWord& b);
inline bool operator!=(const ::tokuly::notes::v1::MutedWord& a, const ::tokuly::notes::v1::MutedWord& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Note& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Note& out);
inline bool operator==(const ::tokuly::notes::v1::Note& a, const ::tokuly::notes::v1::Note& b);
inline bool operator!=(const ::tokuly::notes::v1::Note& a, const ::tokuly::notes::v1::Note& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteChannel& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteChannel& out);
inline bool operator==(const ::tokuly::notes::v1::NoteChannel& a, const ::tokuly::notes::v1::NoteChannel& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteChannel& a, const ::tokuly::notes::v1::NoteChannel& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteCounters& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteCounters& out);
inline bool operator==(const ::tokuly::notes::v1::NoteCounters& a, const ::tokuly::notes::v1::NoteCounters& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteCounters& a, const ::tokuly::notes::v1::NoteCounters& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteEdit& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteEdit& out);
inline bool operator==(const ::tokuly::notes::v1::NoteEdit& a, const ::tokuly::notes::v1::NoteEdit& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteEdit& a, const ::tokuly::notes::v1::NoteEdit& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteEdited& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteEdited& out);
inline bool operator==(const ::tokuly::notes::v1::NoteEdited& a, const ::tokuly::notes::v1::NoteEdited& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteEdited& a, const ::tokuly::notes::v1::NoteEdited& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteLinkPreview& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteLinkPreview& out);
inline bool operator==(const ::tokuly::notes::v1::NoteLinkPreview& a, const ::tokuly::notes::v1::NoteLinkPreview& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteLinkPreview& a, const ::tokuly::notes::v1::NoteLinkPreview& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteList& out);
inline bool operator==(const ::tokuly::notes::v1::NoteList& a, const ::tokuly::notes::v1::NoteList& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteList& a, const ::tokuly::notes::v1::NoteList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteRule& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteRule& out);
inline bool operator==(const ::tokuly::notes::v1::NoteRule& a, const ::tokuly::notes::v1::NoteRule& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteRule& a, const ::tokuly::notes::v1::NoteRule& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteViewerState& out);
inline bool operator==(const ::tokuly::notes::v1::NoteViewerState& a, const ::tokuly::notes::v1::NoteViewerState& b);
inline bool operator!=(const ::tokuly::notes::v1::NoteViewerState& a, const ::tokuly::notes::v1::NoteViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NotesEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NotesEvent& out);
inline bool operator==(const ::tokuly::notes::v1::NotesEvent& a, const ::tokuly::notes::v1::NotesEvent& b);
inline bool operator!=(const ::tokuly::notes::v1::NotesEvent& a, const ::tokuly::notes::v1::NotesEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinChannelNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinChannelNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::PinChannelNoteRequest& a, const ::tokuly::notes::v1::PinChannelNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::PinChannelNoteRequest& a, const ::tokuly::notes::v1::PinChannelNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinChannelNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinChannelNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::PinChannelNoteResponse& a, const ::tokuly::notes::v1::PinChannelNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::PinChannelNoteResponse& a, const ::tokuly::notes::v1::PinChannelNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::PinNoteRequest& a, const ::tokuly::notes::v1::PinNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::PinNoteRequest& a, const ::tokuly::notes::v1::PinNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::PinNoteResponse& a, const ::tokuly::notes::v1::PinNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::PinNoteResponse& a, const ::tokuly::notes::v1::PinNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PlaceTag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PlaceTag& out);
inline bool operator==(const ::tokuly::notes::v1::PlaceTag& a, const ::tokuly::notes::v1::PlaceTag& b);
inline bool operator!=(const ::tokuly::notes::v1::PlaceTag& a, const ::tokuly::notes::v1::PlaceTag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Poll& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Poll& out);
inline bool operator==(const ::tokuly::notes::v1::Poll& a, const ::tokuly::notes::v1::Poll& b);
inline bool operator!=(const ::tokuly::notes::v1::Poll& a, const ::tokuly::notes::v1::Poll& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PollChoice& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollChoice& out);
inline bool operator==(const ::tokuly::notes::v1::PollChoice& a, const ::tokuly::notes::v1::PollChoice& b);
inline bool operator!=(const ::tokuly::notes::v1::PollChoice& a, const ::tokuly::notes::v1::PollChoice& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PollInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollInput& out);
inline bool operator==(const ::tokuly::notes::v1::PollInput& a, const ::tokuly::notes::v1::PollInput& b);
inline bool operator!=(const ::tokuly::notes::v1::PollInput& a, const ::tokuly::notes::v1::PollInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PollTally& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollTally& out);
inline bool operator==(const ::tokuly::notes::v1::PollTally& a, const ::tokuly::notes::v1::PollTally& b);
inline bool operator!=(const ::tokuly::notes::v1::PollTally& a, const ::tokuly::notes::v1::PollTally& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PublishDraftRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PublishDraftRequest& out);
inline bool operator==(const ::tokuly::notes::v1::PublishDraftRequest& a, const ::tokuly::notes::v1::PublishDraftRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::PublishDraftRequest& a, const ::tokuly::notes::v1::PublishDraftRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PublishDraftResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PublishDraftResponse& out);
inline bool operator==(const ::tokuly::notes::v1::PublishDraftResponse& a, const ::tokuly::notes::v1::PublishDraftResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::PublishDraftResponse& a, const ::tokuly::notes::v1::PublishDraftResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::QuotedNote& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::QuotedNote& out);
inline bool operator==(const ::tokuly::notes::v1::QuotedNote& a, const ::tokuly::notes::v1::QuotedNote& b);
inline bool operator!=(const ::tokuly::notes::v1::QuotedNote& a, const ::tokuly::notes::v1::QuotedNote& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReactToStoryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReactToStoryRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ReactToStoryRequest& a, const ::tokuly::notes::v1::ReactToStoryRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ReactToStoryRequest& a, const ::tokuly::notes::v1::ReactToStoryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReactToStoryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReactToStoryResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ReactToStoryResponse& a, const ::tokuly::notes::v1::ReactToStoryResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ReactToStoryResponse& a, const ::tokuly::notes::v1::ReactToStoryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RecordNoteViewsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RecordNoteViewsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RecordNoteViewsRequest& a, const ::tokuly::notes::v1::RecordNoteViewsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RecordNoteViewsRequest& a, const ::tokuly::notes::v1::RecordNoteViewsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RecordNoteViewsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RecordNoteViewsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RecordNoteViewsResponse& a, const ::tokuly::notes::v1::RecordNoteViewsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RecordNoteViewsResponse& a, const ::tokuly::notes::v1::RecordNoteViewsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RedraftNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RedraftNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RedraftNoteRequest& a, const ::tokuly::notes::v1::RedraftNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RedraftNoteRequest& a, const ::tokuly::notes::v1::RedraftNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RedraftNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RedraftNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RedraftNoteResponse& a, const ::tokuly::notes::v1::RedraftNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RedraftNoteResponse& a, const ::tokuly::notes::v1::RedraftNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoteImage& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteImage& out);
inline bool operator==(const ::tokuly::notes::v1::RemoteImage& a, const ::tokuly::notes::v1::RemoteImage& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoteImage& a, const ::tokuly::notes::v1::RemoteImage& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoteMedia& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteMedia& out);
inline bool operator==(const ::tokuly::notes::v1::RemoteMedia& a, const ::tokuly::notes::v1::RemoteMedia& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoteMedia& a, const ::tokuly::notes::v1::RemoteMedia& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoteOrigin& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteOrigin& out);
inline bool operator==(const ::tokuly::notes::v1::RemoteOrigin& a, const ::tokuly::notes::v1::RemoteOrigin& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoteOrigin& a, const ::tokuly::notes::v1::RemoteOrigin& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelModeratorRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& a, const ::tokuly::notes::v1::RemoveChannelModeratorRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& a, const ::tokuly::notes::v1::RemoveChannelModeratorRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelModeratorResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelModeratorResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelModeratorResponse& a, const ::tokuly::notes::v1::RemoveChannelModeratorResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelModeratorResponse& a, const ::tokuly::notes::v1::RemoveChannelModeratorResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelNoteRequest& a, const ::tokuly::notes::v1::RemoveChannelNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelNoteRequest& a, const ::tokuly::notes::v1::RemoveChannelNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelNoteResponse& a, const ::tokuly::notes::v1::RemoveChannelNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelNoteResponse& a, const ::tokuly::notes::v1::RemoveChannelNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveListMembersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveListMembersRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveListMembersRequest& a, const ::tokuly::notes::v1::RemoveListMembersRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveListMembersRequest& a, const ::tokuly::notes::v1::RemoveListMembersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveListMembersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveListMembersResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveListMembersResponse& a, const ::tokuly::notes::v1::RemoveListMembersResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveListMembersResponse& a, const ::tokuly::notes::v1::RemoveListMembersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveNoteFromClipRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& a, const ::tokuly::notes::v1::RemoveNoteFromClipRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& a, const ::tokuly::notes::v1::RemoveNoteFromClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveNoteFromClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveNoteFromClipResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveNoteFromClipResponse& a, const ::tokuly::notes::v1::RemoveNoteFromClipResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveNoteFromClipResponse& a, const ::tokuly::notes::v1::RemoveNoteFromClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveStoryReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveStoryReactionRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveStoryReactionRequest& a, const ::tokuly::notes::v1::RemoveStoryReactionRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveStoryReactionRequest& a, const ::tokuly::notes::v1::RemoveStoryReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveStoryReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveStoryReactionResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RemoveStoryReactionResponse& a, const ::tokuly::notes::v1::RemoveStoryReactionResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RemoveStoryReactionResponse& a, const ::tokuly::notes::v1::RemoveStoryReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RenoteInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RenoteInfo& out);
inline bool operator==(const ::tokuly::notes::v1::RenoteInfo& a, const ::tokuly::notes::v1::RenoteInfo& b);
inline bool operator!=(const ::tokuly::notes::v1::RenoteInfo& a, const ::tokuly::notes::v1::RenoteInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RenoteNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RenoteNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::RenoteNoteRequest& a, const ::tokuly::notes::v1::RenoteNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::RenoteNoteRequest& a, const ::tokuly::notes::v1::RenoteNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RenoteNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RenoteNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::RenoteNoteResponse& a, const ::tokuly::notes::v1::RenoteNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::RenoteNoteResponse& a, const ::tokuly::notes::v1::RenoteNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReorderHighlightsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReorderHighlightsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ReorderHighlightsRequest& a, const ::tokuly::notes::v1::ReorderHighlightsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ReorderHighlightsRequest& a, const ::tokuly::notes::v1::ReorderHighlightsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReorderHighlightsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReorderHighlightsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ReorderHighlightsResponse& a, const ::tokuly::notes::v1::ReorderHighlightsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ReorderHighlightsResponse& a, const ::tokuly::notes::v1::ReorderHighlightsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReplyTarget& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReplyTarget& out);
inline bool operator==(const ::tokuly::notes::v1::ReplyTarget& a, const ::tokuly::notes::v1::ReplyTarget& b);
inline bool operator!=(const ::tokuly::notes::v1::ReplyTarget& a, const ::tokuly::notes::v1::ReplyTarget& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RichText& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RichText& out);
inline bool operator==(const ::tokuly::notes::v1::RichText& a, const ::tokuly::notes::v1::RichText& b);
inline bool operator!=(const ::tokuly::notes::v1::RichText& a, const ::tokuly::notes::v1::RichText& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SaveDraftRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SaveDraftRequest& out);
inline bool operator==(const ::tokuly::notes::v1::SaveDraftRequest& a, const ::tokuly::notes::v1::SaveDraftRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::SaveDraftRequest& a, const ::tokuly::notes::v1::SaveDraftRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SaveDraftResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SaveDraftResponse& out);
inline bool operator==(const ::tokuly::notes::v1::SaveDraftResponse& a, const ::tokuly::notes::v1::SaveDraftResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::SaveDraftResponse& a, const ::tokuly::notes::v1::SaveDraftResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SearchHashtagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SearchHashtagsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::SearchHashtagsRequest& a, const ::tokuly::notes::v1::SearchHashtagsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::SearchHashtagsRequest& a, const ::tokuly::notes::v1::SearchHashtagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SearchHashtagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SearchHashtagsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::SearchHashtagsResponse& a, const ::tokuly::notes::v1::SearchHashtagsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::SearchHashtagsResponse& a, const ::tokuly::notes::v1::SearchHashtagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SetNoteVisibilityRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SetNoteVisibilityRequest& out);
inline bool operator==(const ::tokuly::notes::v1::SetNoteVisibilityRequest& a, const ::tokuly::notes::v1::SetNoteVisibilityRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::SetNoteVisibilityRequest& a, const ::tokuly::notes::v1::SetNoteVisibilityRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SetNoteVisibilityResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SetNoteVisibilityResponse& out);
inline bool operator==(const ::tokuly::notes::v1::SetNoteVisibilityResponse& a, const ::tokuly::notes::v1::SetNoteVisibilityResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::SetNoteVisibilityResponse& a, const ::tokuly::notes::v1::SetNoteVisibilityResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ShowRenotesFromRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ShowRenotesFromRequest& out);
inline bool operator==(const ::tokuly::notes::v1::ShowRenotesFromRequest& a, const ::tokuly::notes::v1::ShowRenotesFromRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::ShowRenotesFromRequest& a, const ::tokuly::notes::v1::ShowRenotesFromRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ShowRenotesFromResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ShowRenotesFromResponse& out);
inline bool operator==(const ::tokuly::notes::v1::ShowRenotesFromResponse& a, const ::tokuly::notes::v1::ShowRenotesFromResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::ShowRenotesFromResponse& a, const ::tokuly::notes::v1::ShowRenotesFromResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Story& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Story& out);
inline bool operator==(const ::tokuly::notes::v1::Story& a, const ::tokuly::notes::v1::Story& b);
inline bool operator!=(const ::tokuly::notes::v1::Story& a, const ::tokuly::notes::v1::Story& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryDay& out);
inline bool operator==(const ::tokuly::notes::v1::StoryDay& a, const ::tokuly::notes::v1::StoryDay& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryDay& a, const ::tokuly::notes::v1::StoryDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryItem& out);
inline bool operator==(const ::tokuly::notes::v1::StoryItem& a, const ::tokuly::notes::v1::StoryItem& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryItem& a, const ::tokuly::notes::v1::StoryItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryItemInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryItemInput& out);
inline bool operator==(const ::tokuly::notes::v1::StoryItemInput& a, const ::tokuly::notes::v1::StoryItemInput& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryItemInput& a, const ::tokuly::notes::v1::StoryItemInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryReaction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryReaction& out);
inline bool operator==(const ::tokuly::notes::v1::StoryReaction& a, const ::tokuly::notes::v1::StoryReaction& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryReaction& a, const ::tokuly::notes::v1::StoryReaction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryReel& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryReel& out);
inline bool operator==(const ::tokuly::notes::v1::StoryReel& a, const ::tokuly::notes::v1::StoryReel& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryReel& a, const ::tokuly::notes::v1::StoryReel& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryRef& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryRef& out);
inline bool operator==(const ::tokuly::notes::v1::StoryRef& a, const ::tokuly::notes::v1::StoryRef& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryRef& a, const ::tokuly::notes::v1::StoryRef& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryViewCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryViewCount& out);
inline bool operator==(const ::tokuly::notes::v1::StoryViewCount& a, const ::tokuly::notes::v1::StoryViewCount& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryViewCount& a, const ::tokuly::notes::v1::StoryViewCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryViewer& out);
inline bool operator==(const ::tokuly::notes::v1::StoryViewer& a, const ::tokuly::notes::v1::StoryViewer& b);
inline bool operator!=(const ::tokuly::notes::v1::StoryViewer& a, const ::tokuly::notes::v1::StoryViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextBlock& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextBlock& out);
inline bool operator==(const ::tokuly::notes::v1::TextBlock& a, const ::tokuly::notes::v1::TextBlock& b);
inline bool operator!=(const ::tokuly::notes::v1::TextBlock& a, const ::tokuly::notes::v1::TextBlock& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextCodeBlock& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextCodeBlock& out);
inline bool operator==(const ::tokuly::notes::v1::TextCodeBlock& a, const ::tokuly::notes::v1::TextCodeBlock& b);
inline bool operator!=(const ::tokuly::notes::v1::TextCodeBlock& a, const ::tokuly::notes::v1::TextCodeBlock& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextEffect& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextEffect& out);
inline bool operator==(const ::tokuly::notes::v1::TextEffect& a, const ::tokuly::notes::v1::TextEffect& b);
inline bool operator!=(const ::tokuly::notes::v1::TextEffect& a, const ::tokuly::notes::v1::TextEffect& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextEmoji& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextEmoji& out);
inline bool operator==(const ::tokuly::notes::v1::TextEmoji& a, const ::tokuly::notes::v1::TextEmoji& b);
inline bool operator!=(const ::tokuly::notes::v1::TextEmoji& a, const ::tokuly::notes::v1::TextEmoji& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextHashtag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextHashtag& out);
inline bool operator==(const ::tokuly::notes::v1::TextHashtag& a, const ::tokuly::notes::v1::TextHashtag& b);
inline bool operator!=(const ::tokuly::notes::v1::TextHashtag& a, const ::tokuly::notes::v1::TextHashtag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextInline& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextInline& out);
inline bool operator==(const ::tokuly::notes::v1::TextInline& a, const ::tokuly::notes::v1::TextInline& b);
inline bool operator!=(const ::tokuly::notes::v1::TextInline& a, const ::tokuly::notes::v1::TextInline& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextLink& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextLink& out);
inline bool operator==(const ::tokuly::notes::v1::TextLink& a, const ::tokuly::notes::v1::TextLink& b);
inline bool operator!=(const ::tokuly::notes::v1::TextLink& a, const ::tokuly::notes::v1::TextLink& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextMention& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextMention& out);
inline bool operator==(const ::tokuly::notes::v1::TextMention& a, const ::tokuly::notes::v1::TextMention& b);
inline bool operator!=(const ::tokuly::notes::v1::TextMention& a, const ::tokuly::notes::v1::TextMention& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextParagraph& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextParagraph& out);
inline bool operator==(const ::tokuly::notes::v1::TextParagraph& a, const ::tokuly::notes::v1::TextParagraph& b);
inline bool operator!=(const ::tokuly::notes::v1::TextParagraph& a, const ::tokuly::notes::v1::TextParagraph& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextParagraphs& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextParagraphs& out);
inline bool operator==(const ::tokuly::notes::v1::TextParagraphs& a, const ::tokuly::notes::v1::TextParagraphs& b);
inline bool operator!=(const ::tokuly::notes::v1::TextParagraphs& a, const ::tokuly::notes::v1::TextParagraphs& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextSpan& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextSpan& out);
inline bool operator==(const ::tokuly::notes::v1::TextSpan& a, const ::tokuly::notes::v1::TextSpan& b);
inline bool operator!=(const ::tokuly::notes::v1::TextSpan& a, const ::tokuly::notes::v1::TextSpan& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TimelineEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TimelineEntry& out);
inline bool operator==(const ::tokuly::notes::v1::TimelineEntry& a, const ::tokuly::notes::v1::TimelineEntry& b);
inline bool operator!=(const ::tokuly::notes::v1::TimelineEntry& a, const ::tokuly::notes::v1::TimelineEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TrendingHashtag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TrendingHashtag& out);
inline bool operator==(const ::tokuly::notes::v1::TrendingHashtag& a, const ::tokuly::notes::v1::TrendingHashtag& b);
inline bool operator!=(const ::tokuly::notes::v1::TrendingHashtag& a, const ::tokuly::notes::v1::TrendingHashtag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UndoRenoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UndoRenoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UndoRenoteRequest& a, const ::tokuly::notes::v1::UndoRenoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UndoRenoteRequest& a, const ::tokuly::notes::v1::UndoRenoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UndoRenoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UndoRenoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UndoRenoteResponse& a, const ::tokuly::notes::v1::UndoRenoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UndoRenoteResponse& a, const ::tokuly::notes::v1::UndoRenoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowChannelRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UnfollowChannelRequest& a, const ::tokuly::notes::v1::UnfollowChannelRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UnfollowChannelRequest& a, const ::tokuly::notes::v1::UnfollowChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowChannelResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UnfollowChannelResponse& a, const ::tokuly::notes::v1::UnfollowChannelResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UnfollowChannelResponse& a, const ::tokuly::notes::v1::UnfollowChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UnfollowListRequest& a, const ::tokuly::notes::v1::UnfollowListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UnfollowListRequest& a, const ::tokuly::notes::v1::UnfollowListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UnfollowListResponse& a, const ::tokuly::notes::v1::UnfollowListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UnfollowListResponse& a, const ::tokuly::notes::v1::UnfollowListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnlikeNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnlikeNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UnlikeNoteRequest& a, const ::tokuly::notes::v1::UnlikeNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UnlikeNoteRequest& a, const ::tokuly::notes::v1::UnlikeNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnlikeNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnlikeNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UnlikeNoteResponse& a, const ::tokuly::notes::v1::UnlikeNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UnlikeNoteResponse& a, const ::tokuly::notes::v1::UnlikeNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnmuteThreadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnmuteThreadRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UnmuteThreadRequest& a, const ::tokuly::notes::v1::UnmuteThreadRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UnmuteThreadRequest& a, const ::tokuly::notes::v1::UnmuteThreadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnmuteThreadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnmuteThreadResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UnmuteThreadResponse& a, const ::tokuly::notes::v1::UnmuteThreadResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UnmuteThreadResponse& a, const ::tokuly::notes::v1::UnmuteThreadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinChannelNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinChannelNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UnpinChannelNoteRequest& a, const ::tokuly::notes::v1::UnpinChannelNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UnpinChannelNoteRequest& a, const ::tokuly::notes::v1::UnpinChannelNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinChannelNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinChannelNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UnpinChannelNoteResponse& a, const ::tokuly::notes::v1::UnpinChannelNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UnpinChannelNoteResponse& a, const ::tokuly::notes::v1::UnpinChannelNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinNoteRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UnpinNoteRequest& a, const ::tokuly::notes::v1::UnpinNoteRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UnpinNoteRequest& a, const ::tokuly::notes::v1::UnpinNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinNoteResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UnpinNoteResponse& a, const ::tokuly::notes::v1::UnpinNoteResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UnpinNoteResponse& a, const ::tokuly::notes::v1::UnpinNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateAntennaRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateAntennaRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateAntennaRequest& a, const ::tokuly::notes::v1::UpdateAntennaRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateAntennaRequest& a, const ::tokuly::notes::v1::UpdateAntennaRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateAntennaResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateAntennaResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateAntennaResponse& a, const ::tokuly::notes::v1::UpdateAntennaResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateAntennaResponse& a, const ::tokuly::notes::v1::UpdateAntennaResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateChannelRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateChannelRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateChannelRequest& a, const ::tokuly::notes::v1::UpdateChannelRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateChannelRequest& a, const ::tokuly::notes::v1::UpdateChannelRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateChannelResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateChannelResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateChannelResponse& a, const ::tokuly::notes::v1::UpdateChannelResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateChannelResponse& a, const ::tokuly::notes::v1::UpdateChannelResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateClipRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateClipRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateClipRequest& a, const ::tokuly::notes::v1::UpdateClipRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateClipRequest& a, const ::tokuly::notes::v1::UpdateClipRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateClipResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateClipResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateClipResponse& a, const ::tokuly::notes::v1::UpdateClipResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateClipResponse& a, const ::tokuly::notes::v1::UpdateClipResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateHighlightRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateHighlightRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateHighlightRequest& a, const ::tokuly::notes::v1::UpdateHighlightRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateHighlightRequest& a, const ::tokuly::notes::v1::UpdateHighlightRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateHighlightResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateHighlightResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateHighlightResponse& a, const ::tokuly::notes::v1::UpdateHighlightResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateHighlightResponse& a, const ::tokuly::notes::v1::UpdateHighlightResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateListRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateListRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateListRequest& a, const ::tokuly::notes::v1::UpdateListRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateListRequest& a, const ::tokuly::notes::v1::UpdateListRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateListResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateListResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateListResponse& a, const ::tokuly::notes::v1::UpdateListResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateListResponse& a, const ::tokuly::notes::v1::UpdateListResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateMutedWordsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateMutedWordsRequest& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateMutedWordsRequest& a, const ::tokuly::notes::v1::UpdateMutedWordsRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateMutedWordsRequest& a, const ::tokuly::notes::v1::UpdateMutedWordsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateMutedWordsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateMutedWordsResponse& out);
inline bool operator==(const ::tokuly::notes::v1::UpdateMutedWordsResponse& a, const ::tokuly::notes::v1::UpdateMutedWordsResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::UpdateMutedWordsResponse& a, const ::tokuly::notes::v1::UpdateMutedWordsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::VotePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::VotePollRequest& out);
inline bool operator==(const ::tokuly::notes::v1::VotePollRequest& a, const ::tokuly::notes::v1::VotePollRequest& b);
inline bool operator!=(const ::tokuly::notes::v1::VotePollRequest& a, const ::tokuly::notes::v1::VotePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::VotePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::VotePollResponse& out);
inline bool operator==(const ::tokuly::notes::v1::VotePollResponse& a, const ::tokuly::notes::v1::VotePollResponse& b);
inline bool operator!=(const ::tokuly::notes::v1::VotePollResponse& a, const ::tokuly::notes::v1::VotePollResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::AntennaSource value) {
  switch (value) {
    case ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_UNSPECIFIED: return ::tokuly::Json("ANTENNA_SOURCE_UNSPECIFIED");
    case ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_EVERYONE: return ::tokuly::Json("ANTENNA_SOURCE_EVERYONE");
    case ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_FOLLOWING: return ::tokuly::Json("ANTENNA_SOURCE_FOLLOWING");
    case ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_LIST: return ::tokuly::Json("ANTENNA_SOURCE_LIST");
    case ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_USERS: return ::tokuly::Json("ANTENNA_SOURCE_USERS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AntennaSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ANTENNA_SOURCE_UNSPECIFIED") { out = ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_UNSPECIFIED; return; }
    if (name == "ANTENNA_SOURCE_EVERYONE") { out = ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_EVERYONE; return; }
    if (name == "ANTENNA_SOURCE_FOLLOWING") { out = ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_FOLLOWING; return; }
    if (name == "ANTENNA_SOURCE_LIST") { out = ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_LIST; return; }
    if (name == "ANTENNA_SOURCE_USERS") { out = ::tokuly::notes::v1::AntennaSource::ANTENNA_SOURCE_USERS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::AntennaSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::ChannelFilter value) {
  switch (value) {
    case ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_UNSPECIFIED: return ::tokuly::Json("CHANNEL_FILTER_UNSPECIFIED");
    case ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_FEATURED: return ::tokuly::Json("CHANNEL_FILTER_FEATURED");
    case ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_FOLLOWED: return ::tokuly::Json("CHANNEL_FILTER_FOLLOWED");
    case ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_MANAGED: return ::tokuly::Json("CHANNEL_FILTER_MANAGED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ChannelFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHANNEL_FILTER_UNSPECIFIED") { out = ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_UNSPECIFIED; return; }
    if (name == "CHANNEL_FILTER_FEATURED") { out = ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_FEATURED; return; }
    if (name == "CHANNEL_FILTER_FOLLOWED") { out = ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_FOLLOWED; return; }
    if (name == "CHANNEL_FILTER_MANAGED") { out = ::tokuly::notes::v1::ChannelFilter::CHANNEL_FILTER_MANAGED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::ChannelFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::PollResultsVisibility value) {
  switch (value) {
    case ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_UNSPECIFIED: return ::tokuly::Json("POLL_RESULTS_VISIBILITY_UNSPECIFIED");
    case ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_ALWAYS: return ::tokuly::Json("POLL_RESULTS_VISIBILITY_ALWAYS");
    case ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_AFTER_VOTING: return ::tokuly::Json("POLL_RESULTS_VISIBILITY_AFTER_VOTING");
    case ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_AFTER_END: return ::tokuly::Json("POLL_RESULTS_VISIBILITY_AFTER_END");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollResultsVisibility& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "POLL_RESULTS_VISIBILITY_UNSPECIFIED") { out = ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_UNSPECIFIED; return; }
    if (name == "POLL_RESULTS_VISIBILITY_ALWAYS") { out = ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_ALWAYS; return; }
    if (name == "POLL_RESULTS_VISIBILITY_AFTER_VOTING") { out = ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_AFTER_VOTING; return; }
    if (name == "POLL_RESULTS_VISIBILITY_AFTER_END") { out = ::tokuly::notes::v1::PollResultsVisibility::POLL_RESULTS_VISIBILITY_AFTER_END; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::PollResultsVisibility>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::RemoteMediaKind value) {
  switch (value) {
    case ::tokuly::notes::v1::RemoteMediaKind::REMOTE_MEDIA_KIND_UNSPECIFIED: return ::tokuly::Json("REMOTE_MEDIA_KIND_UNSPECIFIED");
    case ::tokuly::notes::v1::RemoteMediaKind::REMOTE_MEDIA_KIND_VIDEO: return ::tokuly::Json("REMOTE_MEDIA_KIND_VIDEO");
    case ::tokuly::notes::v1::RemoteMediaKind::REMOTE_MEDIA_KIND_AUDIO: return ::tokuly::Json("REMOTE_MEDIA_KIND_AUDIO");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteMediaKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REMOTE_MEDIA_KIND_UNSPECIFIED") { out = ::tokuly::notes::v1::RemoteMediaKind::REMOTE_MEDIA_KIND_UNSPECIFIED; return; }
    if (name == "REMOTE_MEDIA_KIND_VIDEO") { out = ::tokuly::notes::v1::RemoteMediaKind::REMOTE_MEDIA_KIND_VIDEO; return; }
    if (name == "REMOTE_MEDIA_KIND_AUDIO") { out = ::tokuly::notes::v1::RemoteMediaKind::REMOTE_MEDIA_KIND_AUDIO; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::RemoteMediaKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::StoryAudience value) {
  switch (value) {
    case ::tokuly::notes::v1::StoryAudience::STORY_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("STORY_AUDIENCE_UNSPECIFIED");
    case ::tokuly::notes::v1::StoryAudience::STORY_AUDIENCE_FRIENDS: return ::tokuly::Json("STORY_AUDIENCE_FRIENDS");
    case ::tokuly::notes::v1::StoryAudience::STORY_AUDIENCE_CLOSE_FRIENDS: return ::tokuly::Json("STORY_AUDIENCE_CLOSE_FRIENDS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STORY_AUDIENCE_UNSPECIFIED") { out = ::tokuly::notes::v1::StoryAudience::STORY_AUDIENCE_UNSPECIFIED; return; }
    if (name == "STORY_AUDIENCE_FRIENDS") { out = ::tokuly::notes::v1::StoryAudience::STORY_AUDIENCE_FRIENDS; return; }
    if (name == "STORY_AUDIENCE_CLOSE_FRIENDS") { out = ::tokuly::notes::v1::StoryAudience::STORY_AUDIENCE_CLOSE_FRIENDS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::StoryAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::TextEffectKind value) {
  switch (value) {
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_UNSPECIFIED: return ::tokuly::Json("TEXT_EFFECT_KIND_UNSPECIFIED");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_TADA: return ::tokuly::Json("TEXT_EFFECT_KIND_TADA");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_JELLY: return ::tokuly::Json("TEXT_EFFECT_KIND_JELLY");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_JUMP: return ::tokuly::Json("TEXT_EFFECT_KIND_JUMP");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_BOUNCE: return ::tokuly::Json("TEXT_EFFECT_KIND_BOUNCE");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_SHAKE: return ::tokuly::Json("TEXT_EFFECT_KIND_SHAKE");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_SPIN: return ::tokuly::Json("TEXT_EFFECT_KIND_SPIN");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_RAINBOW: return ::tokuly::Json("TEXT_EFFECT_KIND_RAINBOW");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_SPARKLE: return ::tokuly::Json("TEXT_EFFECT_KIND_SPARKLE");
    case ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_X2: return ::tokuly::Json("TEXT_EFFECT_KIND_X2");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextEffectKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TEXT_EFFECT_KIND_UNSPECIFIED") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_UNSPECIFIED; return; }
    if (name == "TEXT_EFFECT_KIND_TADA") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_TADA; return; }
    if (name == "TEXT_EFFECT_KIND_JELLY") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_JELLY; return; }
    if (name == "TEXT_EFFECT_KIND_JUMP") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_JUMP; return; }
    if (name == "TEXT_EFFECT_KIND_BOUNCE") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_BOUNCE; return; }
    if (name == "TEXT_EFFECT_KIND_SHAKE") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_SHAKE; return; }
    if (name == "TEXT_EFFECT_KIND_SPIN") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_SPIN; return; }
    if (name == "TEXT_EFFECT_KIND_RAINBOW") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_RAINBOW; return; }
    if (name == "TEXT_EFFECT_KIND_SPARKLE") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_SPARKLE; return; }
    if (name == "TEXT_EFFECT_KIND_X2") { out = ::tokuly::notes::v1::TextEffectKind::TEXT_EFFECT_KIND_X2; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::TextEffectKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::TextStyle value) {
  switch (value) {
    case ::tokuly::notes::v1::TextStyle::TEXT_STYLE_UNSPECIFIED: return ::tokuly::Json("TEXT_STYLE_UNSPECIFIED");
    case ::tokuly::notes::v1::TextStyle::TEXT_STYLE_BOLD: return ::tokuly::Json("TEXT_STYLE_BOLD");
    case ::tokuly::notes::v1::TextStyle::TEXT_STYLE_ITALIC: return ::tokuly::Json("TEXT_STYLE_ITALIC");
    case ::tokuly::notes::v1::TextStyle::TEXT_STYLE_STRIKE: return ::tokuly::Json("TEXT_STYLE_STRIKE");
    case ::tokuly::notes::v1::TextStyle::TEXT_STYLE_SMALL: return ::tokuly::Json("TEXT_STYLE_SMALL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextStyle& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TEXT_STYLE_UNSPECIFIED") { out = ::tokuly::notes::v1::TextStyle::TEXT_STYLE_UNSPECIFIED; return; }
    if (name == "TEXT_STYLE_BOLD") { out = ::tokuly::notes::v1::TextStyle::TEXT_STYLE_BOLD; return; }
    if (name == "TEXT_STYLE_ITALIC") { out = ::tokuly::notes::v1::TextStyle::TEXT_STYLE_ITALIC; return; }
    if (name == "TEXT_STYLE_STRIKE") { out = ::tokuly::notes::v1::TextStyle::TEXT_STYLE_STRIKE; return; }
    if (name == "TEXT_STYLE_SMALL") { out = ::tokuly::notes::v1::TextStyle::TEXT_STYLE_SMALL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::TextStyle>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notes::v1::UserTimelineFilter value) {
  switch (value) {
    case ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_UNSPECIFIED: return ::tokuly::Json("USER_TIMELINE_FILTER_UNSPECIFIED");
    case ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_NOTES: return ::tokuly::Json("USER_TIMELINE_FILTER_NOTES");
    case ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_WITH_REPLIES: return ::tokuly::Json("USER_TIMELINE_FILTER_WITH_REPLIES");
    case ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_MEDIA: return ::tokuly::Json("USER_TIMELINE_FILTER_MEDIA");
    case ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_LIKES: return ::tokuly::Json("USER_TIMELINE_FILTER_LIKES");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UserTimelineFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "USER_TIMELINE_FILTER_UNSPECIFIED") { out = ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_UNSPECIFIED; return; }
    if (name == "USER_TIMELINE_FILTER_NOTES") { out = ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_NOTES; return; }
    if (name == "USER_TIMELINE_FILTER_WITH_REPLIES") { out = ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_WITH_REPLIES; return; }
    if (name == "USER_TIMELINE_FILTER_MEDIA") { out = ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_MEDIA; return; }
    if (name == "USER_TIMELINE_FILTER_LIKES") { out = ::tokuly::notes::v1::UserTimelineFilter::USER_TIMELINE_FILTER_LIKES; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notes::v1::UserTimelineFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddChannelModeratorRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddChannelModeratorRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::AddChannelModeratorRequest& a, const ::tokuly::notes::v1::AddChannelModeratorRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AddChannelModeratorRequest& a, const ::tokuly::notes::v1::AddChannelModeratorRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddChannelModeratorResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddChannelModeratorResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::AddChannelModeratorResponse& a, const ::tokuly::notes::v1::AddChannelModeratorResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AddChannelModeratorResponse& a, const ::tokuly::notes::v1::AddChannelModeratorResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddListMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddListMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::notes::v1::AddListMembersRequest& a, const ::tokuly::notes::v1::AddListMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AddListMembersRequest& a, const ::tokuly::notes::v1::AddListMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddListMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.list) obj["list"] = toJsonValue(*value.list);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddListMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
}
inline bool operator==(const ::tokuly::notes::v1::AddListMembersResponse& a, const ::tokuly::notes::v1::AddListMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AddListMembersResponse& a, const ::tokuly::notes::v1::AddListMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddNoteToClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddNoteToClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::AddNoteToClipRequest& a, const ::tokuly::notes::v1::AddNoteToClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AddNoteToClipRequest& a, const ::tokuly::notes::v1::AddNoteToClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AddNoteToClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AddNoteToClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::notes::v1::AddNoteToClipResponse& a, const ::tokuly::notes::v1::AddNoteToClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AddNoteToClipResponse& a, const ::tokuly::notes::v1::AddNoteToClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.version != 0) obj["version"] = toJsonValue(value.version);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AgreeToNoteRulesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("version")) fromJsonValue(json["version"], out.version);
}
inline bool operator==(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& a, const ::tokuly::notes::v1::AgreeToNoteRulesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& a, const ::tokuly::notes::v1::AgreeToNoteRulesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AgreeToNoteRulesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.agreed_at.seconds != 0 || value.agreed_at.nanos != 0) obj["agreedAt"] = toJsonValue(value.agreed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AgreeToNoteRulesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("agreedAt")) fromJsonValue(json["agreedAt"], out.agreed_at);
}
inline bool operator==(const ::tokuly::notes::v1::AgreeToNoteRulesResponse& a, const ::tokuly::notes::v1::AgreeToNoteRulesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AgreeToNoteRulesResponse& a, const ::tokuly::notes::v1::AgreeToNoteRulesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Antenna& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.keywords.empty()) obj["keywords"] = toJsonValue(value.keywords);
  if (!value.exclude_words.empty()) obj["excludeWords"] = toJsonValue(value.exclude_words);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.with_replies != 0) obj["withReplies"] = toJsonValue(value.with_replies);
  if (value.media_only != 0) obj["mediaOnly"] = toJsonValue(value.media_only);
  if (value.notify != 0) obj["notify"] = toJsonValue(value.notify);
  if (value.last_matched_at.seconds != 0 || value.last_matched_at.nanos != 0) obj["lastMatchedAt"] = toJsonValue(value.last_matched_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Antenna& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
  if (json.contains("excludeWords")) fromJsonValue(json["excludeWords"], out.exclude_words);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("withReplies")) fromJsonValue(json["withReplies"], out.with_replies);
  if (json.contains("mediaOnly")) fromJsonValue(json["mediaOnly"], out.media_only);
  if (json.contains("notify")) fromJsonValue(json["notify"], out.notify);
  if (json.contains("lastMatchedAt")) fromJsonValue(json["lastMatchedAt"], out.last_matched_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::notes::v1::Antenna& a, const ::tokuly::notes::v1::Antenna& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Antenna& a, const ::tokuly::notes::v1::Antenna& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AntennaInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.keywords.empty()) obj["keywords"] = toJsonValue(value.keywords);
  if (!value.exclude_words.empty()) obj["excludeWords"] = toJsonValue(value.exclude_words);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  if (value.with_replies != 0) obj["withReplies"] = toJsonValue(value.with_replies);
  if (value.media_only != 0) obj["mediaOnly"] = toJsonValue(value.media_only);
  if (value.notify != 0) obj["notify"] = toJsonValue(value.notify);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AntennaInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("keywords")) fromJsonValue(json["keywords"], out.keywords);
  if (json.contains("excludeWords")) fromJsonValue(json["excludeWords"], out.exclude_words);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
  if (json.contains("withReplies")) fromJsonValue(json["withReplies"], out.with_replies);
  if (json.contains("mediaOnly")) fromJsonValue(json["mediaOnly"], out.media_only);
  if (json.contains("notify")) fromJsonValue(json["notify"], out.notify);
}
inline bool operator==(const ::tokuly::notes::v1::AntennaInput& a, const ::tokuly::notes::v1::AntennaInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AntennaInput& a, const ::tokuly::notes::v1::AntennaInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ArchiveChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.archived != 0) obj["archived"] = toJsonValue(value.archived);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ArchiveChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
}
inline bool operator==(const ::tokuly::notes::v1::ArchiveChannelRequest& a, const ::tokuly::notes::v1::ArchiveChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ArchiveChannelRequest& a, const ::tokuly::notes::v1::ArchiveChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ArchiveChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ArchiveChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::notes::v1::ArchiveChannelResponse& a, const ::tokuly::notes::v1::ArchiveChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ArchiveChannelResponse& a, const ::tokuly::notes::v1::ArchiveChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AttachmentDetails& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.alt_text.empty()) obj["altText"] = toJsonValue(value.alt_text);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AttachmentDetails& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("altText")) fromJsonValue(json["altText"], out.alt_text);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
}
inline bool operator==(const ::tokuly::notes::v1::AttachmentDetails& a, const ::tokuly::notes::v1::AttachmentDetails& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AttachmentDetails& a, const ::tokuly::notes::v1::AttachmentDetails& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::AttachmentDetailsInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.alt_text.empty()) obj["altText"] = toJsonValue(value.alt_text);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::AttachmentDetailsInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("altText")) fromJsonValue(json["altText"], out.alt_text);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
}
inline bool operator==(const ::tokuly::notes::v1::AttachmentDetailsInput& a, const ::tokuly::notes::v1::AttachmentDetailsInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::AttachmentDetailsInput& a, const ::tokuly::notes::v1::AttachmentDetailsInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::BatchGetNotesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_ids.empty()) obj["noteIds"] = toJsonValue(value.note_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::BatchGetNotesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteIds")) fromJsonValue(json["noteIds"], out.note_ids);
}
inline bool operator==(const ::tokuly::notes::v1::BatchGetNotesRequest& a, const ::tokuly::notes::v1::BatchGetNotesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::BatchGetNotesRequest& a, const ::tokuly::notes::v1::BatchGetNotesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::BatchGetNotesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notes.empty()) obj["notes"] = toJsonValue(value.notes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::BatchGetNotesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notes")) fromJsonValue(json["notes"], out.notes);
}
inline bool operator==(const ::tokuly::notes::v1::BatchGetNotesResponse& a, const ::tokuly::notes::v1::BatchGetNotesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::BatchGetNotesResponse& a, const ::tokuly::notes::v1::BatchGetNotesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ChannelRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ChannelRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
}
inline bool operator==(const ::tokuly::notes::v1::ChannelRef& a, const ::tokuly::notes::v1::ChannelRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ChannelRef& a, const ::tokuly::notes::v1::ChannelRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Clip& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.public_ != 0) obj["public"] = toJsonValue(value.public_);
  if (value.note_count != 0) obj["noteCount"] = toJsonValue(value.note_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.contains_note != 0) obj["containsNote"] = toJsonValue(value.contains_note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Clip& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("public")) fromJsonValue(json["public"], out.public_);
  if (json.contains("noteCount")) fromJsonValue(json["noteCount"], out.note_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("containsNote")) fromJsonValue(json["containsNote"], out.contains_note);
}
inline bool operator==(const ::tokuly::notes::v1::Clip& a, const ::tokuly::notes::v1::Clip& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Clip& a, const ::tokuly::notes::v1::Clip& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateAntennaRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.antenna) obj["antenna"] = toJsonValue(*value.antenna);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateAntennaRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antenna")) fromJsonValue(json["antenna"], out.antenna);
}
inline bool operator==(const ::tokuly::notes::v1::CreateAntennaRequest& a, const ::tokuly::notes::v1::CreateAntennaRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateAntennaRequest& a, const ::tokuly::notes::v1::CreateAntennaRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateAntennaResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.antenna) obj["antenna"] = toJsonValue(*value.antenna);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateAntennaResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antenna")) fromJsonValue(json["antenna"], out.antenna);
}
inline bool operator==(const ::tokuly::notes::v1::CreateAntennaResponse& a, const ::tokuly::notes::v1::CreateAntennaResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateAntennaResponse& a, const ::tokuly::notes::v1::CreateAntennaResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.banner_asset_id.empty()) obj["bannerAssetId"] = toJsonValue(value.banner_asset_id);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
}
inline bool operator==(const ::tokuly::notes::v1::CreateChannelRequest& a, const ::tokuly::notes::v1::CreateChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateChannelRequest& a, const ::tokuly::notes::v1::CreateChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::notes::v1::CreateChannelResponse& a, const ::tokuly::notes::v1::CreateChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateChannelResponse& a, const ::tokuly::notes::v1::CreateChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.public_ != 0) obj["public"] = toJsonValue(value.public_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("public")) fromJsonValue(json["public"], out.public_);
}
inline bool operator==(const ::tokuly::notes::v1::CreateClipRequest& a, const ::tokuly::notes::v1::CreateClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateClipRequest& a, const ::tokuly::notes::v1::CreateClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::notes::v1::CreateClipResponse& a, const ::tokuly::notes::v1::CreateClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateClipResponse& a, const ::tokuly::notes::v1::CreateClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateHighlightRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.story_ids.empty()) obj["storyIds"] = toJsonValue(value.story_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateHighlightRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("storyIds")) fromJsonValue(json["storyIds"], out.story_ids);
}
inline bool operator==(const ::tokuly::notes::v1::CreateHighlightRequest& a, const ::tokuly::notes::v1::CreateHighlightRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateHighlightRequest& a, const ::tokuly::notes::v1::CreateHighlightRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateHighlightResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.highlight) obj["highlight"] = toJsonValue(*value.highlight);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateHighlightResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlight")) fromJsonValue(json["highlight"], out.highlight);
}
inline bool operator==(const ::tokuly::notes::v1::CreateHighlightResponse& a, const ::tokuly::notes::v1::CreateHighlightResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateHighlightResponse& a, const ::tokuly::notes::v1::CreateHighlightResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.public_ != 0) obj["public"] = toJsonValue(value.public_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("public")) fromJsonValue(json["public"], out.public_);
}
inline bool operator==(const ::tokuly::notes::v1::CreateListRequest& a, const ::tokuly::notes::v1::CreateListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateListRequest& a, const ::tokuly::notes::v1::CreateListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateListResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.list) obj["list"] = toJsonValue(*value.list);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
}
inline bool operator==(const ::tokuly::notes::v1::CreateListResponse& a, const ::tokuly::notes::v1::CreateListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateListResponse& a, const ::tokuly::notes::v1::CreateListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.asset_ids.empty()) obj["assetIds"] = toJsonValue(value.asset_ids);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.reply_to_id.empty()) obj["replyToId"] = toJsonValue(value.reply_to_id);
  if (!value.quote_of_id.empty()) obj["quoteOfId"] = toJsonValue(value.quote_of_id);
  if (value.content_warning != 0) obj["contentWarning"] = toJsonValue(value.content_warning);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.direct_user_ids.empty()) obj["directUserIds"] = toJsonValue(value.direct_user_ids);
  if (!value.content_warning_text.empty()) obj["contentWarningText"] = toJsonValue(value.content_warning_text);
  if (!value.attachment_details.empty()) obj["attachmentDetails"] = toJsonValue(value.attachment_details);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("assetIds")) fromJsonValue(json["assetIds"], out.asset_ids);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("replyToId")) fromJsonValue(json["replyToId"], out.reply_to_id);
  if (json.contains("quoteOfId")) fromJsonValue(json["quoteOfId"], out.quote_of_id);
  if (json.contains("contentWarning")) fromJsonValue(json["contentWarning"], out.content_warning);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("directUserIds")) fromJsonValue(json["directUserIds"], out.direct_user_ids);
  if (json.contains("contentWarningText")) fromJsonValue(json["contentWarningText"], out.content_warning_text);
  if (json.contains("attachmentDetails")) fromJsonValue(json["attachmentDetails"], out.attachment_details);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::notes::v1::CreateNoteRequest& a, const ::tokuly::notes::v1::CreateNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateNoteRequest& a, const ::tokuly::notes::v1::CreateNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::notes::v1::CreateNoteResponse& a, const ::tokuly::notes::v1::CreateNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateNoteResponse& a, const ::tokuly::notes::v1::CreateNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateStoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (!value.audience_user_ids.empty()) obj["audienceUserIds"] = toJsonValue(value.audience_user_ids);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateStoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("audienceUserIds")) fromJsonValue(json["audienceUserIds"], out.audience_user_ids);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
}
inline bool operator==(const ::tokuly::notes::v1::CreateStoryRequest& a, const ::tokuly::notes::v1::CreateStoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateStoryRequest& a, const ::tokuly::notes::v1::CreateStoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::CreateStoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.story) obj["story"] = toJsonValue(*value.story);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::CreateStoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("story")) fromJsonValue(json["story"], out.story);
}
inline bool operator==(const ::tokuly::notes::v1::CreateStoryResponse& a, const ::tokuly::notes::v1::CreateStoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::CreateStoryResponse& a, const ::tokuly::notes::v1::CreateStoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteAntennaRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.antenna_id.empty()) obj["antennaId"] = toJsonValue(value.antenna_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteAntennaRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antennaId")) fromJsonValue(json["antennaId"], out.antenna_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteAntennaRequest& a, const ::tokuly::notes::v1::DeleteAntennaRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteAntennaRequest& a, const ::tokuly::notes::v1::DeleteAntennaRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteAntennaResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteAntennaResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteAntennaResponse& a, const ::tokuly::notes::v1::DeleteAntennaResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteAntennaResponse& a, const ::tokuly::notes::v1::DeleteAntennaResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteClipRequest& a, const ::tokuly::notes::v1::DeleteClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteClipRequest& a, const ::tokuly::notes::v1::DeleteClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteClipResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteClipResponse& a, const ::tokuly::notes::v1::DeleteClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteClipResponse& a, const ::tokuly::notes::v1::DeleteClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteDraftRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.draft_id.empty()) obj["draftId"] = toJsonValue(value.draft_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteDraftRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draftId")) fromJsonValue(json["draftId"], out.draft_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteDraftRequest& a, const ::tokuly::notes::v1::DeleteDraftRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteDraftRequest& a, const ::tokuly::notes::v1::DeleteDraftRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteDraftResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteDraftResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteDraftResponse& a, const ::tokuly::notes::v1::DeleteDraftResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteDraftResponse& a, const ::tokuly::notes::v1::DeleteDraftResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteHighlightRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.highlight_id.empty()) obj["highlightId"] = toJsonValue(value.highlight_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteHighlightRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlightId")) fromJsonValue(json["highlightId"], out.highlight_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteHighlightRequest& a, const ::tokuly::notes::v1::DeleteHighlightRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteHighlightRequest& a, const ::tokuly::notes::v1::DeleteHighlightRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteHighlightResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteHighlightResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteHighlightResponse& a, const ::tokuly::notes::v1::DeleteHighlightResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteHighlightResponse& a, const ::tokuly::notes::v1::DeleteHighlightResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteListRequest& a, const ::tokuly::notes::v1::DeleteListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteListRequest& a, const ::tokuly::notes::v1::DeleteListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteListResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteListResponse& a, const ::tokuly::notes::v1::DeleteListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteListResponse& a, const ::tokuly::notes::v1::DeleteListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteNoteRequest& a, const ::tokuly::notes::v1::DeleteNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteNoteRequest& a, const ::tokuly::notes::v1::DeleteNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteNoteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteNoteResponse& a, const ::tokuly::notes::v1::DeleteNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteNoteResponse& a, const ::tokuly::notes::v1::DeleteNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteStoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteStoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
}
inline bool operator==(const ::tokuly::notes::v1::DeleteStoryRequest& a, const ::tokuly::notes::v1::DeleteStoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteStoryRequest& a, const ::tokuly::notes::v1::DeleteStoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DeleteStoryResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DeleteStoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::DeleteStoryResponse& a, const ::tokuly::notes::v1::DeleteStoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DeleteStoryResponse& a, const ::tokuly::notes::v1::DeleteStoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Draft& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.content) obj["content"] = toJsonValue(*value.content);
  if (!value.attachments.empty()) obj["attachments"] = toJsonValue(value.attachments);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  if (!value.failure_reason.empty()) obj["failureReason"] = toJsonValue(value.failure_reason);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Draft& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("content")) fromJsonValue(json["content"], out.content);
  if (json.contains("attachments")) fromJsonValue(json["attachments"], out.attachments);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
  if (json.contains("failureReason")) fromJsonValue(json["failureReason"], out.failure_reason);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::notes::v1::Draft& a, const ::tokuly::notes::v1::Draft& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Draft& a, const ::tokuly::notes::v1::Draft& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::DraftContent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.asset_ids.empty()) obj["assetIds"] = toJsonValue(value.asset_ids);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.reply_to_id.empty()) obj["replyToId"] = toJsonValue(value.reply_to_id);
  if (!value.quote_of_id.empty()) obj["quoteOfId"] = toJsonValue(value.quote_of_id);
  if (value.content_warning != 0) obj["contentWarning"] = toJsonValue(value.content_warning);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.direct_user_ids.empty()) obj["directUserIds"] = toJsonValue(value.direct_user_ids);
  if (!value.content_warning_text.empty()) obj["contentWarningText"] = toJsonValue(value.content_warning_text);
  if (!value.attachment_details.empty()) obj["attachmentDetails"] = toJsonValue(value.attachment_details);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::DraftContent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("assetIds")) fromJsonValue(json["assetIds"], out.asset_ids);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("replyToId")) fromJsonValue(json["replyToId"], out.reply_to_id);
  if (json.contains("quoteOfId")) fromJsonValue(json["quoteOfId"], out.quote_of_id);
  if (json.contains("contentWarning")) fromJsonValue(json["contentWarning"], out.content_warning);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("directUserIds")) fromJsonValue(json["directUserIds"], out.direct_user_ids);
  if (json.contains("contentWarningText")) fromJsonValue(json["contentWarningText"], out.content_warning_text);
  if (json.contains("attachmentDetails")) fromJsonValue(json["attachmentDetails"], out.attachment_details);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::notes::v1::DraftContent& a, const ::tokuly::notes::v1::DraftContent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::DraftContent& a, const ::tokuly::notes::v1::DraftContent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::EditNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.content_warning != 0) obj["contentWarning"] = toJsonValue(value.content_warning);
  if (!value.content_warning_text.empty()) obj["contentWarningText"] = toJsonValue(value.content_warning_text);
  if (!value.attachment_details.empty()) obj["attachmentDetails"] = toJsonValue(value.attachment_details);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::EditNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("contentWarning")) fromJsonValue(json["contentWarning"], out.content_warning);
  if (json.contains("contentWarningText")) fromJsonValue(json["contentWarningText"], out.content_warning_text);
  if (json.contains("attachmentDetails")) fromJsonValue(json["attachmentDetails"], out.attachment_details);
}
inline bool operator==(const ::tokuly::notes::v1::EditNoteRequest& a, const ::tokuly::notes::v1::EditNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::EditNoteRequest& a, const ::tokuly::notes::v1::EditNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::EditNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::EditNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::notes::v1::EditNoteResponse& a, const ::tokuly::notes::v1::EditNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::EditNoteResponse& a, const ::tokuly::notes::v1::EditNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::notes::v1::FollowChannelRequest& a, const ::tokuly::notes::v1::FollowChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::FollowChannelRequest& a, const ::tokuly::notes::v1::FollowChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::notes::v1::FollowChannelResponse& a, const ::tokuly::notes::v1::FollowChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::FollowChannelResponse& a, const ::tokuly::notes::v1::FollowChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
}
inline bool operator==(const ::tokuly::notes::v1::FollowListRequest& a, const ::tokuly::notes::v1::FollowListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::FollowListRequest& a, const ::tokuly::notes::v1::FollowListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::FollowListResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.list) obj["list"] = toJsonValue(*value.list);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::FollowListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
}
inline bool operator==(const ::tokuly::notes::v1::FollowListResponse& a, const ::tokuly::notes::v1::FollowListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::FollowListResponse& a, const ::tokuly::notes::v1::FollowListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.antenna_id.empty()) obj["antennaId"] = toJsonValue(value.antenna_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antennaId")) fromJsonValue(json["antennaId"], out.antenna_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetAntennaRequest& a, const ::tokuly::notes::v1::GetAntennaRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaRequest& a, const ::tokuly::notes::v1::GetAntennaRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.antenna) obj["antenna"] = toJsonValue(*value.antenna);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antenna")) fromJsonValue(json["antenna"], out.antenna);
}
inline bool operator==(const ::tokuly::notes::v1::GetAntennaResponse& a, const ::tokuly::notes::v1::GetAntennaResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaResponse& a, const ::tokuly::notes::v1::GetAntennaResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.antenna_id.empty()) obj["antennaId"] = toJsonValue(value.antenna_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antennaId")) fromJsonValue(json["antennaId"], out.antenna_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetAntennaTimelineRequest& a, const ::tokuly::notes::v1::GetAntennaTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaTimelineRequest& a, const ::tokuly::notes::v1::GetAntennaTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetAntennaTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetAntennaTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetAntennaTimelineResponse& a, const ::tokuly::notes::v1::GetAntennaTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetAntennaTimelineResponse& a, const ::tokuly::notes::v1::GetAntennaTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetChannelRequest& a, const ::tokuly::notes::v1::GetChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetChannelRequest& a, const ::tokuly::notes::v1::GetChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::notes::v1::GetChannelResponse& a, const ::tokuly::notes::v1::GetChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetChannelResponse& a, const ::tokuly::notes::v1::GetChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetChannelTimelineRequest& a, const ::tokuly::notes::v1::GetChannelTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetChannelTimelineRequest& a, const ::tokuly::notes::v1::GetChannelTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetChannelTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.pinned_notes.empty()) obj["pinnedNotes"] = toJsonValue(value.pinned_notes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetChannelTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("pinnedNotes")) fromJsonValue(json["pinnedNotes"], out.pinned_notes);
}
inline bool operator==(const ::tokuly::notes::v1::GetChannelTimelineResponse& a, const ::tokuly::notes::v1::GetChannelTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetChannelTimelineResponse& a, const ::tokuly::notes::v1::GetChannelTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipNotesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipNotesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetClipNotesRequest& a, const ::tokuly::notes::v1::GetClipNotesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetClipNotesRequest& a, const ::tokuly::notes::v1::GetClipNotesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipNotesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notes.empty()) obj["notes"] = toJsonValue(value.notes);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipNotesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notes")) fromJsonValue(json["notes"], out.notes);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetClipNotesResponse& a, const ::tokuly::notes::v1::GetClipNotesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetClipNotesResponse& a, const ::tokuly::notes::v1::GetClipNotesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetClipRequest& a, const ::tokuly::notes::v1::GetClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetClipRequest& a, const ::tokuly::notes::v1::GetClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::notes::v1::GetClipResponse& a, const ::tokuly::notes::v1::GetClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetClipResponse& a, const ::tokuly::notes::v1::GetClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetDraftRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.draft_id.empty()) obj["draftId"] = toJsonValue(value.draft_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetDraftRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draftId")) fromJsonValue(json["draftId"], out.draft_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetDraftRequest& a, const ::tokuly::notes::v1::GetDraftRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetDraftRequest& a, const ::tokuly::notes::v1::GetDraftRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetDraftResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.draft) obj["draft"] = toJsonValue(*value.draft);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetDraftResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draft")) fromJsonValue(json["draft"], out.draft);
}
inline bool operator==(const ::tokuly::notes::v1::GetDraftResponse& a, const ::tokuly::notes::v1::GetDraftResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetDraftResponse& a, const ::tokuly::notes::v1::GetDraftResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetFollowingTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetFollowingTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetFollowingTimelineRequest& a, const ::tokuly::notes::v1::GetFollowingTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetFollowingTimelineRequest& a, const ::tokuly::notes::v1::GetFollowingTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetFollowingTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetFollowingTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetFollowingTimelineResponse& a, const ::tokuly::notes::v1::GetFollowingTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetFollowingTimelineResponse& a, const ::tokuly::notes::v1::GetFollowingTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetGlobalTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetGlobalTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetGlobalTimelineRequest& a, const ::tokuly::notes::v1::GetGlobalTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetGlobalTimelineRequest& a, const ::tokuly::notes::v1::GetGlobalTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetGlobalTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetGlobalTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetGlobalTimelineResponse& a, const ::tokuly::notes::v1::GetGlobalTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetGlobalTimelineResponse& a, const ::tokuly::notes::v1::GetGlobalTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHashtagTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHashtagTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetHashtagTimelineRequest& a, const ::tokuly::notes::v1::GetHashtagTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetHashtagTimelineRequest& a, const ::tokuly::notes::v1::GetHashtagTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHashtagTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hashtag) obj["hashtag"] = toJsonValue(*value.hashtag);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHashtagTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtag")) fromJsonValue(json["hashtag"], out.hashtag);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetHashtagTimelineResponse& a, const ::tokuly::notes::v1::GetHashtagTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetHashtagTimelineResponse& a, const ::tokuly::notes::v1::GetHashtagTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHighlightRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.highlight_id.empty()) obj["highlightId"] = toJsonValue(value.highlight_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHighlightRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlightId")) fromJsonValue(json["highlightId"], out.highlight_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetHighlightRequest& a, const ::tokuly::notes::v1::GetHighlightRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetHighlightRequest& a, const ::tokuly::notes::v1::GetHighlightRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHighlightResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.highlight) obj["highlight"] = toJsonValue(*value.highlight);
  if (!value.stories.empty()) obj["stories"] = toJsonValue(value.stories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHighlightResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlight")) fromJsonValue(json["highlight"], out.highlight);
  if (json.contains("stories")) fromJsonValue(json["stories"], out.stories);
}
inline bool operator==(const ::tokuly::notes::v1::GetHighlightResponse& a, const ::tokuly::notes::v1::GetHighlightResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetHighlightResponse& a, const ::tokuly::notes::v1::GetHighlightResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHomeTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHomeTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetHomeTimelineRequest& a, const ::tokuly::notes::v1::GetHomeTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetHomeTimelineRequest& a, const ::tokuly::notes::v1::GetHomeTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetHomeTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetHomeTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetHomeTimelineResponse& a, const ::tokuly::notes::v1::GetHomeTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetHomeTimelineResponse& a, const ::tokuly::notes::v1::GetHomeTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetListRequest& a, const ::tokuly::notes::v1::GetListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetListRequest& a, const ::tokuly::notes::v1::GetListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.list) obj["list"] = toJsonValue(*value.list);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
}
inline bool operator==(const ::tokuly::notes::v1::GetListResponse& a, const ::tokuly::notes::v1::GetListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetListResponse& a, const ::tokuly::notes::v1::GetListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetListTimelineRequest& a, const ::tokuly::notes::v1::GetListTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetListTimelineRequest& a, const ::tokuly::notes::v1::GetListTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetListTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetListTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetListTimelineResponse& a, const ::tokuly::notes::v1::GetListTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetListTimelineResponse& a, const ::tokuly::notes::v1::GetListTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMentionsTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMentionsTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetMentionsTimelineRequest& a, const ::tokuly::notes::v1::GetMentionsTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetMentionsTimelineRequest& a, const ::tokuly::notes::v1::GetMentionsTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMentionsTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMentionsTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetMentionsTimelineResponse& a, const ::tokuly::notes::v1::GetMentionsTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetMentionsTimelineResponse& a, const ::tokuly::notes::v1::GetMentionsTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMuteSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMuteSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::GetMuteSettingsRequest& a, const ::tokuly::notes::v1::GetMuteSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetMuteSettingsRequest& a, const ::tokuly::notes::v1::GetMuteSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetMuteSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  if (!value.renotes_hidden_from.empty()) obj["renotesHiddenFrom"] = toJsonValue(value.renotes_hidden_from);
  if (!value.muted_thread_ids.empty()) obj["mutedThreadIds"] = toJsonValue(value.muted_thread_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetMuteSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
  if (json.contains("renotesHiddenFrom")) fromJsonValue(json["renotesHiddenFrom"], out.renotes_hidden_from);
  if (json.contains("mutedThreadIds")) fromJsonValue(json["mutedThreadIds"], out.muted_thread_ids);
}
inline bool operator==(const ::tokuly::notes::v1::GetMuteSettingsResponse& a, const ::tokuly::notes::v1::GetMuteSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetMuteSettingsResponse& a, const ::tokuly::notes::v1::GetMuteSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteAnalyticsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& a, const ::tokuly::notes::v1::GetNoteAnalyticsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& a, const ::tokuly::notes::v1::GetNoteAnalyticsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteAnalyticsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counters) obj["counters"] = toJsonValue(*value.counters);
  if (value.impressions != 0) obj["impressions"] = toJsonValue(value.impressions);
  if (value.engagements != 0) obj["engagements"] = toJsonValue(value.engagements);
  if (value.engagement_rate != 0) obj["engagementRate"] = toJsonValue(value.engagement_rate);
  if (!value.impressions_by_hour.empty()) obj["impressionsByHour"] = toJsonValue(value.impressions_by_hour);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteAnalyticsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counters")) fromJsonValue(json["counters"], out.counters);
  if (json.contains("impressions")) fromJsonValue(json["impressions"], out.impressions);
  if (json.contains("engagements")) fromJsonValue(json["engagements"], out.engagements);
  if (json.contains("engagementRate")) fromJsonValue(json["engagementRate"], out.engagement_rate);
  if (json.contains("impressionsByHour")) fromJsonValue(json["impressionsByHour"], out.impressions_by_hour);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteAnalyticsResponse& a, const ::tokuly::notes::v1::GetNoteAnalyticsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteAnalyticsResponse& a, const ::tokuly::notes::v1::GetNoteAnalyticsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteRequest& a, const ::tokuly::notes::v1::GetNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteRequest& a, const ::tokuly::notes::v1::GetNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteResponse& a, const ::tokuly::notes::v1::GetNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteResponse& a, const ::tokuly::notes::v1::GetNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteRulesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteRulesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteRulesRequest& a, const ::tokuly::notes::v1::GetNoteRulesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteRulesRequest& a, const ::tokuly::notes::v1::GetNoteRulesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteRulesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.version != 0) obj["version"] = toJsonValue(value.version);
  if (!value.rules.empty()) obj["rules"] = toJsonValue(value.rules);
  if (value.agreed != 0) obj["agreed"] = toJsonValue(value.agreed);
  if (value.agreed_version != 0) obj["agreedVersion"] = toJsonValue(value.agreed_version);
  if (value.agreed_at.seconds != 0 || value.agreed_at.nanos != 0) obj["agreedAt"] = toJsonValue(value.agreed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteRulesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("version")) fromJsonValue(json["version"], out.version);
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
  if (json.contains("agreed")) fromJsonValue(json["agreed"], out.agreed);
  if (json.contains("agreedVersion")) fromJsonValue(json["agreedVersion"], out.agreed_version);
  if (json.contains("agreedAt")) fromJsonValue(json["agreedAt"], out.agreed_at);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteRulesResponse& a, const ::tokuly::notes::v1::GetNoteRulesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteRulesResponse& a, const ::tokuly::notes::v1::GetNoteRulesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteThreadRequest& a, const ::tokuly::notes::v1::GetNoteThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteThreadRequest& a, const ::tokuly::notes::v1::GetNoteThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetNoteThreadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.ancestors.empty()) obj["ancestors"] = toJsonValue(value.ancestors);
  if (value.note) obj["note"] = toJsonValue(*value.note);
  if (!value.replies.empty()) obj["replies"] = toJsonValue(value.replies);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetNoteThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ancestors")) fromJsonValue(json["ancestors"], out.ancestors);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("replies")) fromJsonValue(json["replies"], out.replies);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetNoteThreadResponse& a, const ::tokuly::notes::v1::GetNoteThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetNoteThreadResponse& a, const ::tokuly::notes::v1::GetNoteThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryCalendarRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.year != 0) obj["year"] = toJsonValue(value.year);
  if (value.month != 0) obj["month"] = toJsonValue(value.month);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryCalendarRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("year")) fromJsonValue(json["year"], out.year);
  if (json.contains("month")) fromJsonValue(json["month"], out.month);
}
inline bool operator==(const ::tokuly::notes::v1::GetStoryCalendarRequest& a, const ::tokuly::notes::v1::GetStoryCalendarRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetStoryCalendarRequest& a, const ::tokuly::notes::v1::GetStoryCalendarRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryCalendarResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryCalendarResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
}
inline bool operator==(const ::tokuly::notes::v1::GetStoryCalendarResponse& a, const ::tokuly::notes::v1::GetStoryCalendarResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetStoryCalendarResponse& a, const ::tokuly::notes::v1::GetStoryCalendarResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
}
inline bool operator==(const ::tokuly::notes::v1::GetStoryRequest& a, const ::tokuly::notes::v1::GetStoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetStoryRequest& a, const ::tokuly::notes::v1::GetStoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.story) obj["story"] = toJsonValue(*value.story);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("story")) fromJsonValue(json["story"], out.story);
}
inline bool operator==(const ::tokuly::notes::v1::GetStoryResponse& a, const ::tokuly::notes::v1::GetStoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetStoryResponse& a, const ::tokuly::notes::v1::GetStoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryTrayRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryTrayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::GetStoryTrayRequest& a, const ::tokuly::notes::v1::GetStoryTrayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetStoryTrayRequest& a, const ::tokuly::notes::v1::GetStoryTrayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetStoryTrayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reels.empty()) obj["reels"] = toJsonValue(value.reels);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetStoryTrayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reels")) fromJsonValue(json["reels"], out.reels);
}
inline bool operator==(const ::tokuly::notes::v1::GetStoryTrayResponse& a, const ::tokuly::notes::v1::GetStoryTrayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetStoryTrayResponse& a, const ::tokuly::notes::v1::GetStoryTrayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetUserTimelineRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetUserTimelineRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::GetUserTimelineRequest& a, const ::tokuly::notes::v1::GetUserTimelineRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetUserTimelineRequest& a, const ::tokuly::notes::v1::GetUserTimelineRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::GetUserTimelineResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.pinned_notes.empty()) obj["pinnedNotes"] = toJsonValue(value.pinned_notes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::GetUserTimelineResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("pinnedNotes")) fromJsonValue(json["pinnedNotes"], out.pinned_notes);
}
inline bool operator==(const ::tokuly::notes::v1::GetUserTimelineResponse& a, const ::tokuly::notes::v1::GetUserTimelineResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::GetUserTimelineResponse& a, const ::tokuly::notes::v1::GetUserTimelineResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Hashtag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (value.note_count != 0) obj["noteCount"] = toJsonValue(value.note_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Hashtag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("noteCount")) fromJsonValue(json["noteCount"], out.note_count);
}
inline bool operator==(const ::tokuly::notes::v1::Hashtag& a, const ::tokuly::notes::v1::Hashtag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Hashtag& a, const ::tokuly::notes::v1::Hashtag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::HideRenotesFromRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::HideRenotesFromRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::HideRenotesFromRequest& a, const ::tokuly::notes::v1::HideRenotesFromRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::HideRenotesFromRequest& a, const ::tokuly::notes::v1::HideRenotesFromRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::HideRenotesFromResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::HideRenotesFromResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::HideRenotesFromResponse& a, const ::tokuly::notes::v1::HideRenotesFromResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::HideRenotesFromResponse& a, const ::tokuly::notes::v1::HideRenotesFromResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Highlight& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  if (value.story_count != 0) obj["storyCount"] = toJsonValue(value.story_count);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Highlight& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
  if (json.contains("storyCount")) fromJsonValue(json["storyCount"], out.story_count);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::notes::v1::Highlight& a, const ::tokuly::notes::v1::Highlight& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Highlight& a, const ::tokuly::notes::v1::Highlight& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::HourlyCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hour.seconds != 0 || value.hour.nanos != 0) obj["hour"] = toJsonValue(value.hour);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::HourlyCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hour")) fromJsonValue(json["hour"], out.hour);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::notes::v1::HourlyCount& a, const ::tokuly::notes::v1::HourlyCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::HourlyCount& a, const ::tokuly::notes::v1::HourlyCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::KeywordGroup& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::KeywordGroup& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::notes::v1::KeywordGroup& a, const ::tokuly::notes::v1::KeywordGroup& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::KeywordGroup& a, const ::tokuly::notes::v1::KeywordGroup& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LeaveListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LeaveListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
}
inline bool operator==(const ::tokuly::notes::v1::LeaveListRequest& a, const ::tokuly::notes::v1::LeaveListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::LeaveListRequest& a, const ::tokuly::notes::v1::LeaveListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LeaveListResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LeaveListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::LeaveListResponse& a, const ::tokuly::notes::v1::LeaveListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::LeaveListResponse& a, const ::tokuly::notes::v1::LeaveListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LikeNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LikeNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::LikeNoteRequest& a, const ::tokuly::notes::v1::LikeNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::LikeNoteRequest& a, const ::tokuly::notes::v1::LikeNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::LikeNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counters) obj["counters"] = toJsonValue(*value.counters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::LikeNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counters")) fromJsonValue(json["counters"], out.counters);
}
inline bool operator==(const ::tokuly::notes::v1::LikeNoteResponse& a, const ::tokuly::notes::v1::LikeNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::LikeNoteResponse& a, const ::tokuly::notes::v1::LikeNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListAntennasRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListAntennasRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::ListAntennasRequest& a, const ::tokuly::notes::v1::ListAntennasRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListAntennasRequest& a, const ::tokuly::notes::v1::ListAntennasRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListAntennasResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.antennas.empty()) obj["antennas"] = toJsonValue(value.antennas);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListAntennasResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antennas")) fromJsonValue(json["antennas"], out.antennas);
}
inline bool operator==(const ::tokuly::notes::v1::ListAntennasResponse& a, const ::tokuly::notes::v1::ListAntennasResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListAntennasResponse& a, const ::tokuly::notes::v1::ListAntennasResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListArchivedStoriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListArchivedStoriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
}
inline bool operator==(const ::tokuly::notes::v1::ListArchivedStoriesRequest& a, const ::tokuly::notes::v1::ListArchivedStoriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListArchivedStoriesRequest& a, const ::tokuly::notes::v1::ListArchivedStoriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListArchivedStoriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stories.empty()) obj["stories"] = toJsonValue(value.stories);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListArchivedStoriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stories")) fromJsonValue(json["stories"], out.stories);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListArchivedStoriesResponse& a, const ::tokuly::notes::v1::ListArchivedStoriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListArchivedStoriesResponse& a, const ::tokuly::notes::v1::ListArchivedStoriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelModeratorsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelModeratorsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::notes::v1::ListChannelModeratorsRequest& a, const ::tokuly::notes::v1::ListChannelModeratorsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListChannelModeratorsRequest& a, const ::tokuly::notes::v1::ListChannelModeratorsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelModeratorsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.moderators.empty()) obj["moderators"] = toJsonValue(value.moderators);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelModeratorsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderators")) fromJsonValue(json["moderators"], out.moderators);
}
inline bool operator==(const ::tokuly::notes::v1::ListChannelModeratorsResponse& a, const ::tokuly::notes::v1::ListChannelModeratorsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListChannelModeratorsResponse& a, const ::tokuly::notes::v1::ListChannelModeratorsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListChannelsRequest& a, const ::tokuly::notes::v1::ListChannelsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListChannelsRequest& a, const ::tokuly::notes::v1::ListChannelsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListChannelsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channels.empty()) obj["channels"] = toJsonValue(value.channels);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListChannelsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channels")) fromJsonValue(json["channels"], out.channels);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListChannelsResponse& a, const ::tokuly::notes::v1::ListChannelsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListChannelsResponse& a, const ::tokuly::notes::v1::ListChannelsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListClipsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListClipsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::ListClipsRequest& a, const ::tokuly::notes::v1::ListClipsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListClipsRequest& a, const ::tokuly::notes::v1::ListClipsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListClipsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clips.empty()) obj["clips"] = toJsonValue(value.clips);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListClipsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clips")) fromJsonValue(json["clips"], out.clips);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListClipsResponse& a, const ::tokuly::notes::v1::ListClipsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListClipsResponse& a, const ::tokuly::notes::v1::ListClipsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListDraftsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.scheduled_only != 0) obj["scheduledOnly"] = toJsonValue(value.scheduled_only);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListDraftsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("scheduledOnly")) fromJsonValue(json["scheduledOnly"], out.scheduled_only);
}
inline bool operator==(const ::tokuly::notes::v1::ListDraftsRequest& a, const ::tokuly::notes::v1::ListDraftsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListDraftsRequest& a, const ::tokuly::notes::v1::ListDraftsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListDraftsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.drafts.empty()) obj["drafts"] = toJsonValue(value.drafts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListDraftsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("drafts")) fromJsonValue(json["drafts"], out.drafts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListDraftsResponse& a, const ::tokuly::notes::v1::ListDraftsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListDraftsResponse& a, const ::tokuly::notes::v1::ListDraftsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListFollowedListsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListFollowedListsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListFollowedListsRequest& a, const ::tokuly::notes::v1::ListFollowedListsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListFollowedListsRequest& a, const ::tokuly::notes::v1::ListFollowedListsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListFollowedListsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.lists.empty()) obj["lists"] = toJsonValue(value.lists);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListFollowedListsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("lists")) fromJsonValue(json["lists"], out.lists);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListFollowedListsResponse& a, const ::tokuly::notes::v1::ListFollowedListsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListFollowedListsResponse& a, const ::tokuly::notes::v1::ListFollowedListsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListHighlightsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListHighlightsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::ListHighlightsRequest& a, const ::tokuly::notes::v1::ListHighlightsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListHighlightsRequest& a, const ::tokuly::notes::v1::ListHighlightsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListHighlightsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.highlights.empty()) obj["highlights"] = toJsonValue(value.highlights);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListHighlightsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlights")) fromJsonValue(json["highlights"], out.highlights);
}
inline bool operator==(const ::tokuly::notes::v1::ListHighlightsResponse& a, const ::tokuly::notes::v1::ListHighlightsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListHighlightsResponse& a, const ::tokuly::notes::v1::ListHighlightsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListListMembersRequest& a, const ::tokuly::notes::v1::ListListMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListListMembersRequest& a, const ::tokuly::notes::v1::ListListMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListListMembersResponse& a, const ::tokuly::notes::v1::ListListMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListListMembersResponse& a, const ::tokuly::notes::v1::ListListMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsContainingMeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsContainingMeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListListsContainingMeRequest& a, const ::tokuly::notes::v1::ListListsContainingMeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListListsContainingMeRequest& a, const ::tokuly::notes::v1::ListListsContainingMeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsContainingMeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.lists.empty()) obj["lists"] = toJsonValue(value.lists);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsContainingMeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("lists")) fromJsonValue(json["lists"], out.lists);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListListsContainingMeResponse& a, const ::tokuly::notes::v1::ListListsContainingMeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListListsContainingMeResponse& a, const ::tokuly::notes::v1::ListListsContainingMeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::ListListsRequest& a, const ::tokuly::notes::v1::ListListsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListListsRequest& a, const ::tokuly::notes::v1::ListListsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListListsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.lists.empty()) obj["lists"] = toJsonValue(value.lists);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListListsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("lists")) fromJsonValue(json["lists"], out.lists);
}
inline bool operator==(const ::tokuly::notes::v1::ListListsResponse& a, const ::tokuly::notes::v1::ListListsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListListsResponse& a, const ::tokuly::notes::v1::ListListsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteClipsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteClipsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteClipsRequest& a, const ::tokuly::notes::v1::ListNoteClipsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteClipsRequest& a, const ::tokuly::notes::v1::ListNoteClipsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteClipsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clips.empty()) obj["clips"] = toJsonValue(value.clips);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteClipsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clips")) fromJsonValue(json["clips"], out.clips);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteClipsResponse& a, const ::tokuly::notes::v1::ListNoteClipsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteClipsResponse& a, const ::tokuly::notes::v1::ListNoteClipsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteEditsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteEditsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteEditsRequest& a, const ::tokuly::notes::v1::ListNoteEditsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteEditsRequest& a, const ::tokuly::notes::v1::ListNoteEditsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteEditsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.edits.empty()) obj["edits"] = toJsonValue(value.edits);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteEditsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("edits")) fromJsonValue(json["edits"], out.edits);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteEditsResponse& a, const ::tokuly::notes::v1::ListNoteEditsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteEditsResponse& a, const ::tokuly::notes::v1::ListNoteEditsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteLikersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteLikersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteLikersRequest& a, const ::tokuly::notes::v1::ListNoteLikersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteLikersRequest& a, const ::tokuly::notes::v1::ListNoteLikersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteLikersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteLikersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteLikersResponse& a, const ::tokuly::notes::v1::ListNoteLikersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteLikersResponse& a, const ::tokuly::notes::v1::ListNoteLikersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteQuotesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteQuotesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteQuotesRequest& a, const ::tokuly::notes::v1::ListNoteQuotesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteQuotesRequest& a, const ::tokuly::notes::v1::ListNoteQuotesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteQuotesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notes.empty()) obj["notes"] = toJsonValue(value.notes);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteQuotesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notes")) fromJsonValue(json["notes"], out.notes);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteQuotesResponse& a, const ::tokuly::notes::v1::ListNoteQuotesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteQuotesResponse& a, const ::tokuly::notes::v1::ListNoteQuotesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteRenotersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteRenotersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteRenotersRequest& a, const ::tokuly::notes::v1::ListNoteRenotersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteRenotersRequest& a, const ::tokuly::notes::v1::ListNoteRenotersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListNoteRenotersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListNoteRenotersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListNoteRenotersResponse& a, const ::tokuly::notes::v1::ListNoteRenotersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListNoteRenotersResponse& a, const ::tokuly::notes::v1::ListNoteRenotersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListStoryViewersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListStoryViewersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notes::v1::ListStoryViewersRequest& a, const ::tokuly::notes::v1::ListStoryViewersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListStoryViewersRequest& a, const ::tokuly::notes::v1::ListStoryViewersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListStoryViewersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.viewers.empty()) obj["viewers"] = toJsonValue(value.viewers);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.reaction_count != 0) obj["reactionCount"] = toJsonValue(value.reaction_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListStoryViewersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("viewers")) fromJsonValue(json["viewers"], out.viewers);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("reactionCount")) fromJsonValue(json["reactionCount"], out.reaction_count);
}
inline bool operator==(const ::tokuly::notes::v1::ListStoryViewersResponse& a, const ::tokuly::notes::v1::ListStoryViewersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListStoryViewersResponse& a, const ::tokuly::notes::v1::ListStoryViewersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingHashtagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
}
inline bool operator==(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& a, const ::tokuly::notes::v1::ListTrendingHashtagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& a, const ::tokuly::notes::v1::ListTrendingHashtagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingHashtagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hashtags.empty()) obj["hashtags"] = toJsonValue(value.hashtags);
  if (value.computed_at.seconds != 0 || value.computed_at.nanos != 0) obj["computedAt"] = toJsonValue(value.computed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingHashtagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtags")) fromJsonValue(json["hashtags"], out.hashtags);
  if (json.contains("computedAt")) fromJsonValue(json["computedAt"], out.computed_at);
}
inline bool operator==(const ::tokuly::notes::v1::ListTrendingHashtagsResponse& a, const ::tokuly::notes::v1::ListTrendingHashtagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingHashtagsResponse& a, const ::tokuly::notes::v1::ListTrendingHashtagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingNotesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingNotesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
}
inline bool operator==(const ::tokuly::notes::v1::ListTrendingNotesRequest& a, const ::tokuly::notes::v1::ListTrendingNotesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingNotesRequest& a, const ::tokuly::notes::v1::ListTrendingNotesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListTrendingNotesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notes.empty()) obj["notes"] = toJsonValue(value.notes);
  if (value.computed_at.seconds != 0 || value.computed_at.nanos != 0) obj["computedAt"] = toJsonValue(value.computed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListTrendingNotesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notes")) fromJsonValue(json["notes"], out.notes);
  if (json.contains("computedAt")) fromJsonValue(json["computedAt"], out.computed_at);
}
inline bool operator==(const ::tokuly::notes::v1::ListTrendingNotesResponse& a, const ::tokuly::notes::v1::ListTrendingNotesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListTrendingNotesResponse& a, const ::tokuly::notes::v1::ListTrendingNotesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListUserStoriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListUserStoriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::ListUserStoriesRequest& a, const ::tokuly::notes::v1::ListUserStoriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListUserStoriesRequest& a, const ::tokuly::notes::v1::ListUserStoriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ListUserStoriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.stories.empty()) obj["stories"] = toJsonValue(value.stories);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ListUserStoriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("stories")) fromJsonValue(json["stories"], out.stories);
}
inline bool operator==(const ::tokuly::notes::v1::ListUserStoriesResponse& a, const ::tokuly::notes::v1::ListUserStoriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ListUserStoriesResponse& a, const ::tokuly::notes::v1::ListUserStoriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MarkStoryViewedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MarkStoryViewedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
}
inline bool operator==(const ::tokuly::notes::v1::MarkStoryViewedRequest& a, const ::tokuly::notes::v1::MarkStoryViewedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::MarkStoryViewedRequest& a, const ::tokuly::notes::v1::MarkStoryViewedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MarkStoryViewedResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MarkStoryViewedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::MarkStoryViewedResponse& a, const ::tokuly::notes::v1::MarkStoryViewedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::MarkStoryViewedResponse& a, const ::tokuly::notes::v1::MarkStoryViewedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Mention& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Mention& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::Mention& a, const ::tokuly::notes::v1::Mention& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Mention& a, const ::tokuly::notes::v1::Mention& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MuteThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MuteThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::MuteThreadRequest& a, const ::tokuly::notes::v1::MuteThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::MuteThreadRequest& a, const ::tokuly::notes::v1::MuteThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MuteThreadResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MuteThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::MuteThreadResponse& a, const ::tokuly::notes::v1::MuteThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::MuteThreadResponse& a, const ::tokuly::notes::v1::MuteThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::MutedWord& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.regex != 0) obj["regex"] = toJsonValue(value.regex);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::MutedWord& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("regex")) fromJsonValue(json["regex"], out.regex);
}
inline bool operator==(const ::tokuly::notes::v1::MutedWord& a, const ::tokuly::notes::v1::MutedWord& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::MutedWord& a, const ::tokuly::notes::v1::MutedWord& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Note& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.attachments.empty()) obj["attachments"] = toJsonValue(value.attachments);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (value.content_warning != 0) obj["contentWarning"] = toJsonValue(value.content_warning);
  if (value.reply_to) obj["replyTo"] = toJsonValue(*value.reply_to);
  if (value.quote) obj["quote"] = toJsonValue(*value.quote);
  if (!value.hashtags.empty()) obj["hashtags"] = toJsonValue(value.hashtags);
  if (!value.mentions.empty()) obj["mentions"] = toJsonValue(value.mentions);
  if (value.link_preview) obj["linkPreview"] = toJsonValue(*value.link_preview);
  if (value.counters) obj["counters"] = toJsonValue(*value.counters);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.direct_recipients.empty()) obj["directRecipients"] = toJsonValue(value.direct_recipients);
  if (!value.content_warning_text.empty()) obj["contentWarningText"] = toJsonValue(value.content_warning_text);
  if (!value.attachment_details.empty()) obj["attachmentDetails"] = toJsonValue(value.attachment_details);
  if (value.body) obj["body"] = toJsonValue(*value.body);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  if (value.edit_count != 0) obj["editCount"] = toJsonValue(value.edit_count);
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (value.remote) obj["remote"] = toJsonValue(*value.remote);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Note& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("attachments")) fromJsonValue(json["attachments"], out.attachments);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("contentWarning")) fromJsonValue(json["contentWarning"], out.content_warning);
  if (json.contains("replyTo")) fromJsonValue(json["replyTo"], out.reply_to);
  if (json.contains("quote")) fromJsonValue(json["quote"], out.quote);
  if (json.contains("hashtags")) fromJsonValue(json["hashtags"], out.hashtags);
  if (json.contains("mentions")) fromJsonValue(json["mentions"], out.mentions);
  if (json.contains("linkPreview")) fromJsonValue(json["linkPreview"], out.link_preview);
  if (json.contains("counters")) fromJsonValue(json["counters"], out.counters);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("directRecipients")) fromJsonValue(json["directRecipients"], out.direct_recipients);
  if (json.contains("contentWarningText")) fromJsonValue(json["contentWarningText"], out.content_warning_text);
  if (json.contains("attachmentDetails")) fromJsonValue(json["attachmentDetails"], out.attachment_details);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
  if (json.contains("editCount")) fromJsonValue(json["editCount"], out.edit_count);
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("remote")) fromJsonValue(json["remote"], out.remote);
}
inline bool operator==(const ::tokuly::notes::v1::Note& a, const ::tokuly::notes::v1::Note& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Note& a, const ::tokuly::notes::v1::Note& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteChannel& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.banner) obj["banner"] = toJsonValue(*value.banner);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (value.follower_count != 0) obj["followerCount"] = toJsonValue(value.follower_count);
  if (value.note_count != 0) obj["noteCount"] = toJsonValue(value.note_count);
  if (value.archived != 0) obj["archived"] = toJsonValue(value.archived);
  if (value.last_note_at.seconds != 0 || value.last_note_at.nanos != 0) obj["lastNoteAt"] = toJsonValue(value.last_note_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.following != 0) obj["following"] = toJsonValue(value.following);
  if (value.is_owner != 0) obj["isOwner"] = toJsonValue(value.is_owner);
  if (value.is_moderator != 0) obj["isModerator"] = toJsonValue(value.is_moderator);
  if (!value.pinned_note_ids.empty()) obj["pinnedNoteIds"] = toJsonValue(value.pinned_note_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteChannel& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("banner")) fromJsonValue(json["banner"], out.banner);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("followerCount")) fromJsonValue(json["followerCount"], out.follower_count);
  if (json.contains("noteCount")) fromJsonValue(json["noteCount"], out.note_count);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
  if (json.contains("lastNoteAt")) fromJsonValue(json["lastNoteAt"], out.last_note_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("following")) fromJsonValue(json["following"], out.following);
  if (json.contains("isOwner")) fromJsonValue(json["isOwner"], out.is_owner);
  if (json.contains("isModerator")) fromJsonValue(json["isModerator"], out.is_moderator);
  if (json.contains("pinnedNoteIds")) fromJsonValue(json["pinnedNoteIds"], out.pinned_note_ids);
}
inline bool operator==(const ::tokuly::notes::v1::NoteChannel& a, const ::tokuly::notes::v1::NoteChannel& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteChannel& a, const ::tokuly::notes::v1::NoteChannel& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteCounters& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.reply_count != 0) obj["replyCount"] = toJsonValue(value.reply_count);
  if (value.renote_count != 0) obj["renoteCount"] = toJsonValue(value.renote_count);
  if (value.quote_count != 0) obj["quoteCount"] = toJsonValue(value.quote_count);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.clip_count != 0) obj["clipCount"] = toJsonValue(value.clip_count);
  if (value.remote_reply_count != 0) obj["remoteReplyCount"] = toJsonValue(value.remote_reply_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteCounters& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("replyCount")) fromJsonValue(json["replyCount"], out.reply_count);
  if (json.contains("renoteCount")) fromJsonValue(json["renoteCount"], out.renote_count);
  if (json.contains("quoteCount")) fromJsonValue(json["quoteCount"], out.quote_count);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("clipCount")) fromJsonValue(json["clipCount"], out.clip_count);
  if (json.contains("remoteReplyCount")) fromJsonValue(json["remoteReplyCount"], out.remote_reply_count);
}
inline bool operator==(const ::tokuly::notes::v1::NoteCounters& a, const ::tokuly::notes::v1::NoteCounters& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteCounters& a, const ::tokuly::notes::v1::NoteCounters& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteEdit& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.version != 0) obj["version"] = toJsonValue(value.version);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.body) obj["body"] = toJsonValue(*value.body);
  if (value.content_warning != 0) obj["contentWarning"] = toJsonValue(value.content_warning);
  if (!value.content_warning_text.empty()) obj["contentWarningText"] = toJsonValue(value.content_warning_text);
  if (value.replaced_at.seconds != 0 || value.replaced_at.nanos != 0) obj["replacedAt"] = toJsonValue(value.replaced_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteEdit& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("version")) fromJsonValue(json["version"], out.version);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("contentWarning")) fromJsonValue(json["contentWarning"], out.content_warning);
  if (json.contains("contentWarningText")) fromJsonValue(json["contentWarningText"], out.content_warning_text);
  if (json.contains("replacedAt")) fromJsonValue(json["replacedAt"], out.replaced_at);
}
inline bool operator==(const ::tokuly::notes::v1::NoteEdit& a, const ::tokuly::notes::v1::NoteEdit& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteEdit& a, const ::tokuly::notes::v1::NoteEdit& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteEdited& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteEdited& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
}
inline bool operator==(const ::tokuly::notes::v1::NoteEdited& a, const ::tokuly::notes::v1::NoteEdited& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteEdited& a, const ::tokuly::notes::v1::NoteEdited& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteLinkPreview& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.link_preview) obj["linkPreview"] = toJsonValue(*value.link_preview);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteLinkPreview& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("linkPreview")) fromJsonValue(json["linkPreview"], out.link_preview);
}
inline bool operator==(const ::tokuly::notes::v1::NoteLinkPreview& a, const ::tokuly::notes::v1::NoteLinkPreview& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteLinkPreview& a, const ::tokuly::notes::v1::NoteLinkPreview& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.public_ != 0) obj["public"] = toJsonValue(value.public_);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.follower_count != 0) obj["followerCount"] = toJsonValue(value.follower_count);
  if (value.following != 0) obj["following"] = toJsonValue(value.following);
  if (value.is_member != 0) obj["isMember"] = toJsonValue(value.is_member);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("public")) fromJsonValue(json["public"], out.public_);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("followerCount")) fromJsonValue(json["followerCount"], out.follower_count);
  if (json.contains("following")) fromJsonValue(json["following"], out.following);
  if (json.contains("isMember")) fromJsonValue(json["isMember"], out.is_member);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::notes::v1::NoteList& a, const ::tokuly::notes::v1::NoteList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteList& a, const ::tokuly::notes::v1::NoteList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteRule& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteRule& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
}
inline bool operator==(const ::tokuly::notes::v1::NoteRule& a, const ::tokuly::notes::v1::NoteRule& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteRule& a, const ::tokuly::notes::v1::NoteRule& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NoteViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.liked != 0) obj["liked"] = toJsonValue(value.liked);
  if (value.renoted != 0) obj["renoted"] = toJsonValue(value.renoted);
  if (value.can_renote != 0) obj["canRenote"] = toJsonValue(value.can_renote);
  if (value.can_quote != 0) obj["canQuote"] = toJsonValue(value.can_quote);
  if (value.can_edit != 0) obj["canEdit"] = toJsonValue(value.can_edit);
  if (value.thread_muted != 0) obj["threadMuted"] = toJsonValue(value.thread_muted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NoteViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("liked")) fromJsonValue(json["liked"], out.liked);
  if (json.contains("renoted")) fromJsonValue(json["renoted"], out.renoted);
  if (json.contains("canRenote")) fromJsonValue(json["canRenote"], out.can_renote);
  if (json.contains("canQuote")) fromJsonValue(json["canQuote"], out.can_quote);
  if (json.contains("canEdit")) fromJsonValue(json["canEdit"], out.can_edit);
  if (json.contains("threadMuted")) fromJsonValue(json["threadMuted"], out.thread_muted);
}
inline bool operator==(const ::tokuly::notes::v1::NoteViewerState& a, const ::tokuly::notes::v1::NoteViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NoteViewerState& a, const ::tokuly::notes::v1::NoteViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::NotesEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_counters_changed>(&value.event)) {
    if (alt->value) obj["countersChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_note_deleted_id>(&value.event)) {
    obj["noteDeletedId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_link_preview_resolved>(&value.event)) {
    if (alt->value) obj["linkPreviewResolved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_story_posted>(&value.event)) {
    if (alt->value) obj["storyPosted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_story_deleted>(&value.event)) {
    if (alt->value) obj["storyDeleted"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_story_reaction>(&value.event)) {
    if (alt->value) obj["storyReaction"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_story_viewed>(&value.event)) {
    if (alt->value) obj["storyViewed"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_poll_updated>(&value.event)) {
    if (alt->value) obj["pollUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::NotesEvent::Oneof_event_note_edited>(&value.event)) {
    if (alt->value) obj["noteEdited"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::NotesEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countersChanged")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::NoteCounters>();
    fromJsonValue(json["countersChanged"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_counters_changed{std::move(tmp)};
  }
  if (json.contains("noteDeletedId")) {
    ::tokuly::notes::v1::NotesEvent::Oneof_event_note_deleted_id alt;
    fromJsonValue(json["noteDeletedId"], alt.value);
    out.event = std::move(alt);
  }
  if (json.contains("linkPreviewResolved")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::NoteLinkPreview>();
    fromJsonValue(json["linkPreviewResolved"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_link_preview_resolved{std::move(tmp)};
  }
  if (json.contains("storyPosted")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::Story>();
    fromJsonValue(json["storyPosted"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_story_posted{std::move(tmp)};
  }
  if (json.contains("storyDeleted")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::StoryRef>();
    fromJsonValue(json["storyDeleted"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_story_deleted{std::move(tmp)};
  }
  if (json.contains("storyReaction")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::StoryReaction>();
    fromJsonValue(json["storyReaction"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_story_reaction{std::move(tmp)};
  }
  if (json.contains("storyViewed")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::StoryViewCount>();
    fromJsonValue(json["storyViewed"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_story_viewed{std::move(tmp)};
  }
  if (json.contains("pollUpdated")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::PollTally>();
    fromJsonValue(json["pollUpdated"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_poll_updated{std::move(tmp)};
  }
  if (json.contains("noteEdited")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::NoteEdited>();
    fromJsonValue(json["noteEdited"], *tmp);
    out.event = ::tokuly::notes::v1::NotesEvent::Oneof_event_note_edited{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::notes::v1::NotesEvent& a, const ::tokuly::notes::v1::NotesEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::NotesEvent& a, const ::tokuly::notes::v1::NotesEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinChannelNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinChannelNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::PinChannelNoteRequest& a, const ::tokuly::notes::v1::PinChannelNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PinChannelNoteRequest& a, const ::tokuly::notes::v1::PinChannelNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinChannelNoteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinChannelNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::PinChannelNoteResponse& a, const ::tokuly::notes::v1::PinChannelNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PinChannelNoteResponse& a, const ::tokuly::notes::v1::PinChannelNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::PinNoteRequest& a, const ::tokuly::notes::v1::PinNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PinNoteRequest& a, const ::tokuly::notes::v1::PinNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PinNoteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PinNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::PinNoteResponse& a, const ::tokuly::notes::v1::PinNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PinNoteResponse& a, const ::tokuly::notes::v1::PinNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PlaceTag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PlaceTag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
}
inline bool operator==(const ::tokuly::notes::v1::PlaceTag& a, const ::tokuly::notes::v1::PlaceTag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PlaceTag& a, const ::tokuly::notes::v1::PlaceTag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Poll& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.choices.empty()) obj["choices"] = toJsonValue(value.choices);
  if (value.multiple != 0) obj["multiple"] = toJsonValue(value.multiple);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (static_cast<int32_t>(value.results_visibility) != 0) obj["resultsVisibility"] = toJsonValue(value.results_visibility);
  if (value.closed != 0) obj["closed"] = toJsonValue(value.closed);
  if (value.results_visible != 0) obj["resultsVisible"] = toJsonValue(value.results_visible);
  if (value.voter_count != 0) obj["voterCount"] = toJsonValue(value.voter_count);
  if (!value.my_choices.empty()) obj["myChoices"] = toJsonValue(value.my_choices);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Poll& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("choices")) fromJsonValue(json["choices"], out.choices);
  if (json.contains("multiple")) fromJsonValue(json["multiple"], out.multiple);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("resultsVisibility")) fromJsonValue(json["resultsVisibility"], out.results_visibility);
  if (json.contains("closed")) fromJsonValue(json["closed"], out.closed);
  if (json.contains("resultsVisible")) fromJsonValue(json["resultsVisible"], out.results_visible);
  if (json.contains("voterCount")) fromJsonValue(json["voterCount"], out.voter_count);
  if (json.contains("myChoices")) fromJsonValue(json["myChoices"], out.my_choices);
}
inline bool operator==(const ::tokuly::notes::v1::Poll& a, const ::tokuly::notes::v1::Poll& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Poll& a, const ::tokuly::notes::v1::Poll& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PollChoice& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.votes != 0) obj["votes"] = toJsonValue(value.votes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollChoice& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("votes")) fromJsonValue(json["votes"], out.votes);
}
inline bool operator==(const ::tokuly::notes::v1::PollChoice& a, const ::tokuly::notes::v1::PollChoice& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PollChoice& a, const ::tokuly::notes::v1::PollChoice& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PollInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.choices.empty()) obj["choices"] = toJsonValue(value.choices);
  if (value.multiple != 0) obj["multiple"] = toJsonValue(value.multiple);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  if (static_cast<int32_t>(value.results_visibility) != 0) obj["resultsVisibility"] = toJsonValue(value.results_visibility);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("choices")) fromJsonValue(json["choices"], out.choices);
  if (json.contains("multiple")) fromJsonValue(json["multiple"], out.multiple);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
  if (json.contains("resultsVisibility")) fromJsonValue(json["resultsVisibility"], out.results_visibility);
}
inline bool operator==(const ::tokuly::notes::v1::PollInput& a, const ::tokuly::notes::v1::PollInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PollInput& a, const ::tokuly::notes::v1::PollInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PollTally& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.voter_count != 0) obj["voterCount"] = toJsonValue(value.voter_count);
  if (value.closed != 0) obj["closed"] = toJsonValue(value.closed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PollTally& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("voterCount")) fromJsonValue(json["voterCount"], out.voter_count);
  if (json.contains("closed")) fromJsonValue(json["closed"], out.closed);
}
inline bool operator==(const ::tokuly::notes::v1::PollTally& a, const ::tokuly::notes::v1::PollTally& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PollTally& a, const ::tokuly::notes::v1::PollTally& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PublishDraftRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.draft_id.empty()) obj["draftId"] = toJsonValue(value.draft_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PublishDraftRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draftId")) fromJsonValue(json["draftId"], out.draft_id);
}
inline bool operator==(const ::tokuly::notes::v1::PublishDraftRequest& a, const ::tokuly::notes::v1::PublishDraftRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PublishDraftRequest& a, const ::tokuly::notes::v1::PublishDraftRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::PublishDraftResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::PublishDraftResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::notes::v1::PublishDraftResponse& a, const ::tokuly::notes::v1::PublishDraftResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::PublishDraftResponse& a, const ::tokuly::notes::v1::PublishDraftResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::QuotedNote& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.note) obj["note"] = toJsonValue(*value.note);
  if (value.unavailable != 0) obj["unavailable"] = toJsonValue(value.unavailable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::QuotedNote& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("unavailable")) fromJsonValue(json["unavailable"], out.unavailable);
}
inline bool operator==(const ::tokuly::notes::v1::QuotedNote& a, const ::tokuly::notes::v1::QuotedNote& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::QuotedNote& a, const ::tokuly::notes::v1::QuotedNote& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReactToStoryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReactToStoryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::notes::v1::ReactToStoryRequest& a, const ::tokuly::notes::v1::ReactToStoryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ReactToStoryRequest& a, const ::tokuly::notes::v1::ReactToStoryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReactToStoryResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReactToStoryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::ReactToStoryResponse& a, const ::tokuly::notes::v1::ReactToStoryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ReactToStoryResponse& a, const ::tokuly::notes::v1::ReactToStoryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RecordNoteViewsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_ids.empty()) obj["noteIds"] = toJsonValue(value.note_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RecordNoteViewsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteIds")) fromJsonValue(json["noteIds"], out.note_ids);
}
inline bool operator==(const ::tokuly::notes::v1::RecordNoteViewsRequest& a, const ::tokuly::notes::v1::RecordNoteViewsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RecordNoteViewsRequest& a, const ::tokuly::notes::v1::RecordNoteViewsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RecordNoteViewsResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RecordNoteViewsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::RecordNoteViewsResponse& a, const ::tokuly::notes::v1::RecordNoteViewsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RecordNoteViewsResponse& a, const ::tokuly::notes::v1::RecordNoteViewsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RedraftNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RedraftNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::RedraftNoteRequest& a, const ::tokuly::notes::v1::RedraftNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RedraftNoteRequest& a, const ::tokuly::notes::v1::RedraftNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RedraftNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.draft) obj["draft"] = toJsonValue(*value.draft);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RedraftNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draft")) fromJsonValue(json["draft"], out.draft);
}
inline bool operator==(const ::tokuly::notes::v1::RedraftNoteResponse& a, const ::tokuly::notes::v1::RedraftNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RedraftNoteResponse& a, const ::tokuly::notes::v1::RedraftNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoteImage& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (!value.alt.empty()) obj["alt"] = toJsonValue(value.alt);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteImage& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("alt")) fromJsonValue(json["alt"], out.alt);
}
inline bool operator==(const ::tokuly::notes::v1::RemoteImage& a, const ::tokuly::notes::v1::RemoteImage& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoteImage& a, const ::tokuly::notes::v1::RemoteImage& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoteMedia& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.alt.empty()) obj["alt"] = toJsonValue(value.alt);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  if (value.height != 0) obj["height"] = toJsonValue(value.height);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteMedia& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("alt")) fromJsonValue(json["alt"], out.alt);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
  if (json.contains("height")) fromJsonValue(json["height"], out.height);
}
inline bool operator==(const ::tokuly::notes::v1::RemoteMedia& a, const ::tokuly::notes::v1::RemoteMedia& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoteMedia& a, const ::tokuly::notes::v1::RemoteMedia& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoteOrigin& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.has_media != 0) obj["hasMedia"] = toJsonValue(value.has_media);
  if (!value.images.empty()) obj["images"] = toJsonValue(value.images);
  if (!value.media.empty()) obj["media"] = toJsonValue(value.media);
  if (!value.author_emojis.empty()) obj["authorEmojis"] = toJsonValue(value.author_emojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoteOrigin& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("hasMedia")) fromJsonValue(json["hasMedia"], out.has_media);
  if (json.contains("images")) fromJsonValue(json["images"], out.images);
  if (json.contains("media")) fromJsonValue(json["media"], out.media);
  if (json.contains("authorEmojis")) fromJsonValue(json["authorEmojis"], out.author_emojis);
}
inline bool operator==(const ::tokuly::notes::v1::RemoteOrigin& a, const ::tokuly::notes::v1::RemoteOrigin& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoteOrigin& a, const ::tokuly::notes::v1::RemoteOrigin& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelModeratorRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& a, const ::tokuly::notes::v1::RemoveChannelModeratorRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& a, const ::tokuly::notes::v1::RemoveChannelModeratorRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelModeratorResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelModeratorResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelModeratorResponse& a, const ::tokuly::notes::v1::RemoveChannelModeratorResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelModeratorResponse& a, const ::tokuly::notes::v1::RemoveChannelModeratorResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelNoteRequest& a, const ::tokuly::notes::v1::RemoveChannelNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelNoteRequest& a, const ::tokuly::notes::v1::RemoveChannelNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveChannelNoteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveChannelNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::RemoveChannelNoteResponse& a, const ::tokuly::notes::v1::RemoveChannelNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveChannelNoteResponse& a, const ::tokuly::notes::v1::RemoveChannelNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveListMembersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveListMembersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveListMembersRequest& a, const ::tokuly::notes::v1::RemoveListMembersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveListMembersRequest& a, const ::tokuly::notes::v1::RemoveListMembersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveListMembersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.list) obj["list"] = toJsonValue(*value.list);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveListMembersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveListMembersResponse& a, const ::tokuly::notes::v1::RemoveListMembersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveListMembersResponse& a, const ::tokuly::notes::v1::RemoveListMembersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveNoteFromClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& a, const ::tokuly::notes::v1::RemoveNoteFromClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& a, const ::tokuly::notes::v1::RemoveNoteFromClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveNoteFromClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveNoteFromClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveNoteFromClipResponse& a, const ::tokuly::notes::v1::RemoveNoteFromClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveNoteFromClipResponse& a, const ::tokuly::notes::v1::RemoveNoteFromClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveStoryReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveStoryReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
}
inline bool operator==(const ::tokuly::notes::v1::RemoveStoryReactionRequest& a, const ::tokuly::notes::v1::RemoveStoryReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveStoryReactionRequest& a, const ::tokuly::notes::v1::RemoveStoryReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RemoveStoryReactionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RemoveStoryReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::RemoveStoryReactionResponse& a, const ::tokuly::notes::v1::RemoveStoryReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RemoveStoryReactionResponse& a, const ::tokuly::notes::v1::RemoveStoryReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RenoteInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.renoted_at.seconds != 0 || value.renoted_at.nanos != 0) obj["renotedAt"] = toJsonValue(value.renoted_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RenoteInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("renotedAt")) fromJsonValue(json["renotedAt"], out.renoted_at);
}
inline bool operator==(const ::tokuly::notes::v1::RenoteInfo& a, const ::tokuly::notes::v1::RenoteInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RenoteInfo& a, const ::tokuly::notes::v1::RenoteInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RenoteNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RenoteNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::RenoteNoteRequest& a, const ::tokuly::notes::v1::RenoteNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RenoteNoteRequest& a, const ::tokuly::notes::v1::RenoteNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RenoteNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counters) obj["counters"] = toJsonValue(*value.counters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RenoteNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counters")) fromJsonValue(json["counters"], out.counters);
}
inline bool operator==(const ::tokuly::notes::v1::RenoteNoteResponse& a, const ::tokuly::notes::v1::RenoteNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RenoteNoteResponse& a, const ::tokuly::notes::v1::RenoteNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReorderHighlightsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.highlight_ids.empty()) obj["highlightIds"] = toJsonValue(value.highlight_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReorderHighlightsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlightIds")) fromJsonValue(json["highlightIds"], out.highlight_ids);
}
inline bool operator==(const ::tokuly::notes::v1::ReorderHighlightsRequest& a, const ::tokuly::notes::v1::ReorderHighlightsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ReorderHighlightsRequest& a, const ::tokuly::notes::v1::ReorderHighlightsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReorderHighlightsResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReorderHighlightsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::ReorderHighlightsResponse& a, const ::tokuly::notes::v1::ReorderHighlightsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ReorderHighlightsResponse& a, const ::tokuly::notes::v1::ReorderHighlightsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ReplyTarget& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (value.unavailable != 0) obj["unavailable"] = toJsonValue(value.unavailable);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ReplyTarget& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("unavailable")) fromJsonValue(json["unavailable"], out.unavailable);
}
inline bool operator==(const ::tokuly::notes::v1::ReplyTarget& a, const ::tokuly::notes::v1::ReplyTarget& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ReplyTarget& a, const ::tokuly::notes::v1::ReplyTarget& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::RichText& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.blocks.empty()) obj["blocks"] = toJsonValue(value.blocks);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::RichText& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("blocks")) fromJsonValue(json["blocks"], out.blocks);
}
inline bool operator==(const ::tokuly::notes::v1::RichText& a, const ::tokuly::notes::v1::RichText& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::RichText& a, const ::tokuly::notes::v1::RichText& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SaveDraftRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.draft_id.empty()) obj["draftId"] = toJsonValue(value.draft_id);
  if (value.content) obj["content"] = toJsonValue(*value.content);
  if (value.scheduled_at.seconds != 0 || value.scheduled_at.nanos != 0) obj["scheduledAt"] = toJsonValue(value.scheduled_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SaveDraftRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draftId")) fromJsonValue(json["draftId"], out.draft_id);
  if (json.contains("content")) fromJsonValue(json["content"], out.content);
  if (json.contains("scheduledAt")) fromJsonValue(json["scheduledAt"], out.scheduled_at);
}
inline bool operator==(const ::tokuly::notes::v1::SaveDraftRequest& a, const ::tokuly::notes::v1::SaveDraftRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::SaveDraftRequest& a, const ::tokuly::notes::v1::SaveDraftRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SaveDraftResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.draft) obj["draft"] = toJsonValue(*value.draft);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SaveDraftResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("draft")) fromJsonValue(json["draft"], out.draft);
}
inline bool operator==(const ::tokuly::notes::v1::SaveDraftResponse& a, const ::tokuly::notes::v1::SaveDraftResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::SaveDraftResponse& a, const ::tokuly::notes::v1::SaveDraftResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SearchHashtagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prefix.empty()) obj["prefix"] = toJsonValue(value.prefix);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SearchHashtagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prefix")) fromJsonValue(json["prefix"], out.prefix);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::notes::v1::SearchHashtagsRequest& a, const ::tokuly::notes::v1::SearchHashtagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::SearchHashtagsRequest& a, const ::tokuly::notes::v1::SearchHashtagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SearchHashtagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hashtags.empty()) obj["hashtags"] = toJsonValue(value.hashtags);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SearchHashtagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtags")) fromJsonValue(json["hashtags"], out.hashtags);
}
inline bool operator==(const ::tokuly::notes::v1::SearchHashtagsResponse& a, const ::tokuly::notes::v1::SearchHashtagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::SearchHashtagsResponse& a, const ::tokuly::notes::v1::SearchHashtagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SetNoteVisibilityRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (static_cast<int32_t>(value.visibility) != 0) obj["visibility"] = toJsonValue(value.visibility);
  if (!value.circle_id.empty()) obj["circleId"] = toJsonValue(value.circle_id);
  if (!value.direct_user_ids.empty()) obj["directUserIds"] = toJsonValue(value.direct_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SetNoteVisibilityRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("circleId")) fromJsonValue(json["circleId"], out.circle_id);
  if (json.contains("directUserIds")) fromJsonValue(json["directUserIds"], out.direct_user_ids);
}
inline bool operator==(const ::tokuly::notes::v1::SetNoteVisibilityRequest& a, const ::tokuly::notes::v1::SetNoteVisibilityRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::SetNoteVisibilityRequest& a, const ::tokuly::notes::v1::SetNoteVisibilityRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::SetNoteVisibilityResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::SetNoteVisibilityResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::notes::v1::SetNoteVisibilityResponse& a, const ::tokuly::notes::v1::SetNoteVisibilityResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::SetNoteVisibilityResponse& a, const ::tokuly::notes::v1::SetNoteVisibilityResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ShowRenotesFromRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ShowRenotesFromRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::ShowRenotesFromRequest& a, const ::tokuly::notes::v1::ShowRenotesFromRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ShowRenotesFromRequest& a, const ::tokuly::notes::v1::ShowRenotesFromRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::ShowRenotesFromResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::ShowRenotesFromResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::ShowRenotesFromResponse& a, const ::tokuly::notes::v1::ShowRenotesFromResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::ShowRenotesFromResponse& a, const ::tokuly::notes::v1::ShowRenotesFromResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::Story& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.expired != 0) obj["expired"] = toJsonValue(value.expired);
  if (value.viewed != 0) obj["viewed"] = toJsonValue(value.viewed);
  if (!value.my_reaction.empty()) obj["myReaction"] = toJsonValue(value.my_reaction);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  if (value.reaction_count != 0) obj["reactionCount"] = toJsonValue(value.reaction_count);
  if (!value.audience_user_ids.empty()) obj["audienceUserIds"] = toJsonValue(value.audience_user_ids);
  if (value.highlighted != 0) obj["highlighted"] = toJsonValue(value.highlighted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::Story& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("expired")) fromJsonValue(json["expired"], out.expired);
  if (json.contains("viewed")) fromJsonValue(json["viewed"], out.viewed);
  if (json.contains("myReaction")) fromJsonValue(json["myReaction"], out.my_reaction);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
  if (json.contains("reactionCount")) fromJsonValue(json["reactionCount"], out.reaction_count);
  if (json.contains("audienceUserIds")) fromJsonValue(json["audienceUserIds"], out.audience_user_ids);
  if (json.contains("highlighted")) fromJsonValue(json["highlighted"], out.highlighted);
}
inline bool operator==(const ::tokuly::notes::v1::Story& a, const ::tokuly::notes::v1::Story& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::Story& a, const ::tokuly::notes::v1::Story& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.story_count != 0) obj["storyCount"] = toJsonValue(value.story_count);
  if (value.cover) obj["cover"] = toJsonValue(*value.cover);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("storyCount")) fromJsonValue(json["storyCount"], out.story_count);
  if (json.contains("cover")) fromJsonValue(json["cover"], out.cover);
}
inline bool operator==(const ::tokuly::notes::v1::StoryDay& a, const ::tokuly::notes::v1::StoryDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryDay& a, const ::tokuly::notes::v1::StoryDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.media) obj["media"] = toJsonValue(*value.media);
  if (!value.caption.empty()) obj["caption"] = toJsonValue(value.caption);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("media")) fromJsonValue(json["media"], out.media);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
}
inline bool operator==(const ::tokuly::notes::v1::StoryItem& a, const ::tokuly::notes::v1::StoryItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryItem& a, const ::tokuly::notes::v1::StoryItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryItemInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.asset_id.empty()) obj["assetId"] = toJsonValue(value.asset_id);
  if (!value.caption.empty()) obj["caption"] = toJsonValue(value.caption);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryItemInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assetId")) fromJsonValue(json["assetId"], out.asset_id);
  if (json.contains("caption")) fromJsonValue(json["caption"], out.caption);
}
inline bool operator==(const ::tokuly::notes::v1::StoryItemInput& a, const ::tokuly::notes::v1::StoryItemInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryItemInput& a, const ::tokuly::notes::v1::StoryItemInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryReaction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.reacted_at.seconds != 0 || value.reacted_at.nanos != 0) obj["reactedAt"] = toJsonValue(value.reacted_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryReaction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("reactedAt")) fromJsonValue(json["reactedAt"], out.reacted_at);
}
inline bool operator==(const ::tokuly::notes::v1::StoryReaction& a, const ::tokuly::notes::v1::StoryReaction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryReaction& a, const ::tokuly::notes::v1::StoryReaction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryReel& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.stories.empty()) obj["stories"] = toJsonValue(value.stories);
  if (value.has_unseen != 0) obj["hasUnseen"] = toJsonValue(value.has_unseen);
  if (value.latest_at.seconds != 0 || value.latest_at.nanos != 0) obj["latestAt"] = toJsonValue(value.latest_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryReel& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("stories")) fromJsonValue(json["stories"], out.stories);
  if (json.contains("hasUnseen")) fromJsonValue(json["hasUnseen"], out.has_unseen);
  if (json.contains("latestAt")) fromJsonValue(json["latestAt"], out.latest_at);
}
inline bool operator==(const ::tokuly::notes::v1::StoryReel& a, const ::tokuly::notes::v1::StoryReel& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryReel& a, const ::tokuly::notes::v1::StoryReel& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryRef& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryRef& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
}
inline bool operator==(const ::tokuly::notes::v1::StoryRef& a, const ::tokuly::notes::v1::StoryRef& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryRef& a, const ::tokuly::notes::v1::StoryRef& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryViewCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.story_id.empty()) obj["storyId"] = toJsonValue(value.story_id);
  if (value.view_count != 0) obj["viewCount"] = toJsonValue(value.view_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryViewCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("storyId")) fromJsonValue(json["storyId"], out.story_id);
  if (json.contains("viewCount")) fromJsonValue(json["viewCount"], out.view_count);
}
inline bool operator==(const ::tokuly::notes::v1::StoryViewCount& a, const ::tokuly::notes::v1::StoryViewCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryViewCount& a, const ::tokuly::notes::v1::StoryViewCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::StoryViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.viewed_at.seconds != 0 || value.viewed_at.nanos != 0) obj["viewedAt"] = toJsonValue(value.viewed_at);
  if (!value.reaction.empty()) obj["reaction"] = toJsonValue(value.reaction);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::StoryViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("viewedAt")) fromJsonValue(json["viewedAt"], out.viewed_at);
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
}
inline bool operator==(const ::tokuly::notes::v1::StoryViewer& a, const ::tokuly::notes::v1::StoryViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::StoryViewer& a, const ::tokuly::notes::v1::StoryViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextBlock& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextBlock::Oneof_block_paragraph>(&value.block)) {
    if (alt->value) obj["paragraph"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextBlock::Oneof_block_quote>(&value.block)) {
    if (alt->value) obj["quote"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextBlock::Oneof_block_code>(&value.block)) {
    if (alt->value) obj["code"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextBlock::Oneof_block_center>(&value.block)) {
    if (alt->value) obj["center"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextBlock& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paragraph")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextParagraph>();
    fromJsonValue(json["paragraph"], *tmp);
    out.block = ::tokuly::notes::v1::TextBlock::Oneof_block_paragraph{std::move(tmp)};
  }
  if (json.contains("quote")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextParagraphs>();
    fromJsonValue(json["quote"], *tmp);
    out.block = ::tokuly::notes::v1::TextBlock::Oneof_block_quote{std::move(tmp)};
  }
  if (json.contains("code")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextCodeBlock>();
    fromJsonValue(json["code"], *tmp);
    out.block = ::tokuly::notes::v1::TextBlock::Oneof_block_code{std::move(tmp)};
  }
  if (json.contains("center")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextParagraphs>();
    fromJsonValue(json["center"], *tmp);
    out.block = ::tokuly::notes::v1::TextBlock::Oneof_block_center{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::notes::v1::TextBlock& a, const ::tokuly::notes::v1::TextBlock& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextBlock& a, const ::tokuly::notes::v1::TextBlock& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextCodeBlock& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.language.empty()) obj["language"] = toJsonValue(value.language);
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextCodeBlock& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("language")) fromJsonValue(json["language"], out.language);
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
}
inline bool operator==(const ::tokuly::notes::v1::TextCodeBlock& a, const ::tokuly::notes::v1::TextCodeBlock& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextCodeBlock& a, const ::tokuly::notes::v1::TextCodeBlock& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextEffect& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.children.empty()) obj["children"] = toJsonValue(value.children);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextEffect& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("children")) fromJsonValue(json["children"], out.children);
}
inline bool operator==(const ::tokuly::notes::v1::TextEffect& a, const ::tokuly::notes::v1::TextEffect& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextEffect& a, const ::tokuly::notes::v1::TextEffect& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextEmoji& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextEmoji& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
}
inline bool operator==(const ::tokuly::notes::v1::TextEmoji& a, const ::tokuly::notes::v1::TextEmoji& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextEmoji& a, const ::tokuly::notes::v1::TextEmoji& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextHashtag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tag.empty()) obj["tag"] = toJsonValue(value.tag);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextHashtag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tag")) fromJsonValue(json["tag"], out.tag);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::notes::v1::TextHashtag& a, const ::tokuly::notes::v1::TextHashtag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextHashtag& a, const ::tokuly::notes::v1::TextHashtag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextInline& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_text>(&value.inline_)) {
    obj["text"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_span>(&value.inline_)) {
    if (alt->value) obj["span"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_code>(&value.inline_)) {
    obj["code"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_link>(&value.inline_)) {
    if (alt->value) obj["link"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_mention>(&value.inline_)) {
    if (alt->value) obj["mention"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_hashtag>(&value.inline_)) {
    if (alt->value) obj["hashtag"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_emoji>(&value.inline_)) {
    if (alt->value) obj["emoji"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notes::v1::TextInline::Oneof_inline_effect>(&value.inline_)) {
    if (alt->value) obj["effect"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextInline& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) {
    ::tokuly::notes::v1::TextInline::Oneof_inline_text alt;
    fromJsonValue(json["text"], alt.value);
    out.inline_ = std::move(alt);
  }
  if (json.contains("span")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextSpan>();
    fromJsonValue(json["span"], *tmp);
    out.inline_ = ::tokuly::notes::v1::TextInline::Oneof_inline_span{std::move(tmp)};
  }
  if (json.contains("code")) {
    ::tokuly::notes::v1::TextInline::Oneof_inline_code alt;
    fromJsonValue(json["code"], alt.value);
    out.inline_ = std::move(alt);
  }
  if (json.contains("link")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextLink>();
    fromJsonValue(json["link"], *tmp);
    out.inline_ = ::tokuly::notes::v1::TextInline::Oneof_inline_link{std::move(tmp)};
  }
  if (json.contains("mention")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextMention>();
    fromJsonValue(json["mention"], *tmp);
    out.inline_ = ::tokuly::notes::v1::TextInline::Oneof_inline_mention{std::move(tmp)};
  }
  if (json.contains("hashtag")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextHashtag>();
    fromJsonValue(json["hashtag"], *tmp);
    out.inline_ = ::tokuly::notes::v1::TextInline::Oneof_inline_hashtag{std::move(tmp)};
  }
  if (json.contains("emoji")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextEmoji>();
    fromJsonValue(json["emoji"], *tmp);
    out.inline_ = ::tokuly::notes::v1::TextInline::Oneof_inline_emoji{std::move(tmp)};
  }
  if (json.contains("effect")) {
    auto tmp = std::make_unique<::tokuly::notes::v1::TextEffect>();
    fromJsonValue(json["effect"], *tmp);
    out.inline_ = ::tokuly::notes::v1::TextInline::Oneof_inline_effect{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::notes::v1::TextInline& a, const ::tokuly::notes::v1::TextInline& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextInline& a, const ::tokuly::notes::v1::TextInline& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextLink& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextLink& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
}
inline bool operator==(const ::tokuly::notes::v1::TextLink& a, const ::tokuly::notes::v1::TextLink& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextLink& a, const ::tokuly::notes::v1::TextLink& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextMention& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextMention& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notes::v1::TextMention& a, const ::tokuly::notes::v1::TextMention& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextMention& a, const ::tokuly::notes::v1::TextMention& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextParagraph& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.inlines.empty()) obj["inlines"] = toJsonValue(value.inlines);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextParagraph& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("inlines")) fromJsonValue(json["inlines"], out.inlines);
}
inline bool operator==(const ::tokuly::notes::v1::TextParagraph& a, const ::tokuly::notes::v1::TextParagraph& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextParagraph& a, const ::tokuly::notes::v1::TextParagraph& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextParagraphs& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.paragraphs.empty()) obj["paragraphs"] = toJsonValue(value.paragraphs);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextParagraphs& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paragraphs")) fromJsonValue(json["paragraphs"], out.paragraphs);
}
inline bool operator==(const ::tokuly::notes::v1::TextParagraphs& a, const ::tokuly::notes::v1::TextParagraphs& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextParagraphs& a, const ::tokuly::notes::v1::TextParagraphs& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TextSpan& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.style) != 0) obj["style"] = toJsonValue(value.style);
  if (!value.children.empty()) obj["children"] = toJsonValue(value.children);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TextSpan& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("style")) fromJsonValue(json["style"], out.style);
  if (json.contains("children")) fromJsonValue(json["children"], out.children);
}
inline bool operator==(const ::tokuly::notes::v1::TextSpan& a, const ::tokuly::notes::v1::TextSpan& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TextSpan& a, const ::tokuly::notes::v1::TextSpan& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TimelineEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  if (value.renote) obj["renote"] = toJsonValue(*value.renote);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TimelineEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("renote")) fromJsonValue(json["renote"], out.renote);
}
inline bool operator==(const ::tokuly::notes::v1::TimelineEntry& a, const ::tokuly::notes::v1::TimelineEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TimelineEntry& a, const ::tokuly::notes::v1::TimelineEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::TrendingHashtag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hashtag) obj["hashtag"] = toJsonValue(*value.hashtag);
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  if (value.recent_note_count != 0) obj["recentNoteCount"] = toJsonValue(value.recent_note_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::TrendingHashtag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hashtag")) fromJsonValue(json["hashtag"], out.hashtag);
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
  if (json.contains("recentNoteCount")) fromJsonValue(json["recentNoteCount"], out.recent_note_count);
}
inline bool operator==(const ::tokuly::notes::v1::TrendingHashtag& a, const ::tokuly::notes::v1::TrendingHashtag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::TrendingHashtag& a, const ::tokuly::notes::v1::TrendingHashtag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UndoRenoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UndoRenoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::UndoRenoteRequest& a, const ::tokuly::notes::v1::UndoRenoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UndoRenoteRequest& a, const ::tokuly::notes::v1::UndoRenoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UndoRenoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counters) obj["counters"] = toJsonValue(*value.counters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UndoRenoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counters")) fromJsonValue(json["counters"], out.counters);
}
inline bool operator==(const ::tokuly::notes::v1::UndoRenoteResponse& a, const ::tokuly::notes::v1::UndoRenoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UndoRenoteResponse& a, const ::tokuly::notes::v1::UndoRenoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::notes::v1::UnfollowChannelRequest& a, const ::tokuly::notes::v1::UnfollowChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnfollowChannelRequest& a, const ::tokuly::notes::v1::UnfollowChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowChannelResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::UnfollowChannelResponse& a, const ::tokuly::notes::v1::UnfollowChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnfollowChannelResponse& a, const ::tokuly::notes::v1::UnfollowChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
}
inline bool operator==(const ::tokuly::notes::v1::UnfollowListRequest& a, const ::tokuly::notes::v1::UnfollowListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnfollowListRequest& a, const ::tokuly::notes::v1::UnfollowListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnfollowListResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnfollowListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::UnfollowListResponse& a, const ::tokuly::notes::v1::UnfollowListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnfollowListResponse& a, const ::tokuly::notes::v1::UnfollowListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnlikeNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnlikeNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::UnlikeNoteRequest& a, const ::tokuly::notes::v1::UnlikeNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnlikeNoteRequest& a, const ::tokuly::notes::v1::UnlikeNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnlikeNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counters) obj["counters"] = toJsonValue(*value.counters);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnlikeNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counters")) fromJsonValue(json["counters"], out.counters);
}
inline bool operator==(const ::tokuly::notes::v1::UnlikeNoteResponse& a, const ::tokuly::notes::v1::UnlikeNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnlikeNoteResponse& a, const ::tokuly::notes::v1::UnlikeNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnmuteThreadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnmuteThreadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::UnmuteThreadRequest& a, const ::tokuly::notes::v1::UnmuteThreadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnmuteThreadRequest& a, const ::tokuly::notes::v1::UnmuteThreadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnmuteThreadResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnmuteThreadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::UnmuteThreadResponse& a, const ::tokuly::notes::v1::UnmuteThreadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnmuteThreadResponse& a, const ::tokuly::notes::v1::UnmuteThreadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinChannelNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinChannelNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::UnpinChannelNoteRequest& a, const ::tokuly::notes::v1::UnpinChannelNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnpinChannelNoteRequest& a, const ::tokuly::notes::v1::UnpinChannelNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinChannelNoteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinChannelNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::UnpinChannelNoteResponse& a, const ::tokuly::notes::v1::UnpinChannelNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnpinChannelNoteResponse& a, const ::tokuly::notes::v1::UnpinChannelNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
}
inline bool operator==(const ::tokuly::notes::v1::UnpinNoteRequest& a, const ::tokuly::notes::v1::UnpinNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnpinNoteRequest& a, const ::tokuly::notes::v1::UnpinNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UnpinNoteResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UnpinNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notes::v1::UnpinNoteResponse& a, const ::tokuly::notes::v1::UnpinNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UnpinNoteResponse& a, const ::tokuly::notes::v1::UnpinNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateAntennaRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.antenna_id.empty()) obj["antennaId"] = toJsonValue(value.antenna_id);
  if (value.antenna) obj["antenna"] = toJsonValue(*value.antenna);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateAntennaRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antennaId")) fromJsonValue(json["antennaId"], out.antenna_id);
  if (json.contains("antenna")) fromJsonValue(json["antenna"], out.antenna);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateAntennaRequest& a, const ::tokuly::notes::v1::UpdateAntennaRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateAntennaRequest& a, const ::tokuly::notes::v1::UpdateAntennaRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateAntennaResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.antenna) obj["antenna"] = toJsonValue(*value.antenna);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateAntennaResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("antenna")) fromJsonValue(json["antenna"], out.antenna);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateAntennaResponse& a, const ::tokuly::notes::v1::UpdateAntennaResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateAntennaResponse& a, const ::tokuly::notes::v1::UpdateAntennaResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateChannelRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.banner_asset_id.empty()) obj["bannerAssetId"] = toJsonValue(value.banner_asset_id);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateChannelRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateChannelRequest& a, const ::tokuly::notes::v1::UpdateChannelRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateChannelRequest& a, const ::tokuly::notes::v1::UpdateChannelRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateChannelResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.channel) obj["channel"] = toJsonValue(*value.channel);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateChannelResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateChannelResponse& a, const ::tokuly::notes::v1::UpdateChannelResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateChannelResponse& a, const ::tokuly::notes::v1::UpdateChannelResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateClipRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.clip_id.empty()) obj["clipId"] = toJsonValue(value.clip_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.public_ != 0) obj["public"] = toJsonValue(value.public_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateClipRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clipId")) fromJsonValue(json["clipId"], out.clip_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("public")) fromJsonValue(json["public"], out.public_);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateClipRequest& a, const ::tokuly::notes::v1::UpdateClipRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateClipRequest& a, const ::tokuly::notes::v1::UpdateClipRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateClipResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.clip) obj["clip"] = toJsonValue(*value.clip);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateClipResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clip")) fromJsonValue(json["clip"], out.clip);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateClipResponse& a, const ::tokuly::notes::v1::UpdateClipResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateClipResponse& a, const ::tokuly::notes::v1::UpdateClipResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateHighlightRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.highlight_id.empty()) obj["highlightId"] = toJsonValue(value.highlight_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.story_ids.empty()) obj["storyIds"] = toJsonValue(value.story_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateHighlightRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlightId")) fromJsonValue(json["highlightId"], out.highlight_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("storyIds")) fromJsonValue(json["storyIds"], out.story_ids);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateHighlightRequest& a, const ::tokuly::notes::v1::UpdateHighlightRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateHighlightRequest& a, const ::tokuly::notes::v1::UpdateHighlightRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateHighlightResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.highlight) obj["highlight"] = toJsonValue(*value.highlight);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateHighlightResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("highlight")) fromJsonValue(json["highlight"], out.highlight);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateHighlightResponse& a, const ::tokuly::notes::v1::UpdateHighlightResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateHighlightResponse& a, const ::tokuly::notes::v1::UpdateHighlightResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateListRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.list_id.empty()) obj["listId"] = toJsonValue(value.list_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.public_ != 0) obj["public"] = toJsonValue(value.public_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateListRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("listId")) fromJsonValue(json["listId"], out.list_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("public")) fromJsonValue(json["public"], out.public_);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateListRequest& a, const ::tokuly::notes::v1::UpdateListRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateListRequest& a, const ::tokuly::notes::v1::UpdateListRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateListResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.list) obj["list"] = toJsonValue(*value.list);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateListResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("list")) fromJsonValue(json["list"], out.list);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateListResponse& a, const ::tokuly::notes::v1::UpdateListResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateListResponse& a, const ::tokuly::notes::v1::UpdateListResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateMutedWordsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateMutedWordsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateMutedWordsRequest& a, const ::tokuly::notes::v1::UpdateMutedWordsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateMutedWordsRequest& a, const ::tokuly::notes::v1::UpdateMutedWordsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::UpdateMutedWordsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::UpdateMutedWordsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::notes::v1::UpdateMutedWordsResponse& a, const ::tokuly::notes::v1::UpdateMutedWordsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::UpdateMutedWordsResponse& a, const ::tokuly::notes::v1::UpdateMutedWordsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::VotePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.note_id.empty()) obj["noteId"] = toJsonValue(value.note_id);
  if (!value.choices.empty()) obj["choices"] = toJsonValue(value.choices);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::VotePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("noteId")) fromJsonValue(json["noteId"], out.note_id);
  if (json.contains("choices")) fromJsonValue(json["choices"], out.choices);
}
inline bool operator==(const ::tokuly::notes::v1::VotePollRequest& a, const ::tokuly::notes::v1::VotePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::VotePollRequest& a, const ::tokuly::notes::v1::VotePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notes::v1::VotePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notes::v1::VotePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::notes::v1::VotePollResponse& a, const ::tokuly::notes::v1::VotePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notes::v1::VotePollResponse& a, const ::tokuly::notes::v1::VotePollResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

