// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/engagement/v1/engagement.proto), generator cpp-generate/1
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

namespace tokuly {
namespace engagement {
namespace v1 {
struct AddBookmarkRequest;
struct AddBookmarkResponse;
struct ApproveCommentRequest;
struct ApproveCommentResponse;
struct BatchGetEngagementRequest;
struct BatchGetEngagementResponse;
struct BlockCommenterRequest;
struct BlockCommenterResponse;
struct BlockedCommenter;
struct Bookmark;
struct Collection;
struct Comment;
struct CommentAdded;
struct CommentInContext;
struct CommentPinned;
struct CommentRemoved;
struct CommentUpdated;
struct CommentViewerState;
struct CountersChanged;
struct CreateCollectionRequest;
struct CreateCollectionResponse;
struct CreateCommentRequest;
struct CreateCommentResponse;
struct CreateReportRequest;
struct CreateReportResponse;
struct DeleteCollectionRequest;
struct DeleteCollectionResponse;
struct DeleteCommentRequest;
struct DeleteCommentResponse;
struct EmojiCount;
struct EngagementEvent;
struct GetCommentRequest;
struct GetCommentResponse;
struct GetEngagementRequest;
struct GetEngagementResponse;
struct GetModerationSettingsRequest;
struct GetModerationSettingsResponse;
struct GetReactionSettingsRequest;
struct GetReactionSettingsResponse;
struct GetShareStatsRequest;
struct GetShareStatsResponse;
struct HideCommentRequest;
struct HideCommentResponse;
struct ListBlockedCommentersRequest;
struct ListBlockedCommentersResponse;
struct ListBookmarksRequest;
struct ListBookmarksResponse;
struct ListCollectionsRequest;
struct ListCollectionsResponse;
struct ListCommentsRequest;
struct ListCommentsResponse;
struct ListMyCommentsRequest;
struct ListMyCommentsResponse;
struct ListMyReactionsRequest;
struct ListMyReactionsResponse;
struct ListMyReportsRequest;
struct ListMyReportsResponse;
struct ListReactionsRequest;
struct ListReactionsResponse;
struct ListReceivedCommentsRequest;
struct ListReceivedCommentsResponse;
struct ListRepliesRequest;
struct ListRepliesResponse;
struct ModerationSettings;
struct PinCommentRequest;
struct PinCommentResponse;
struct ReactedSubject;
struct Reaction;
struct ReactionAdded;
struct ReactionEmoji;
struct ReactionRules;
struct ReactionSettings;
struct ReactionSummary;
struct Reactor;
struct RecordShareRequest;
struct RecordShareResponse;
struct RemoveBookmarkRequest;
struct RemoveBookmarkResponse;
struct RemoveReactionRequest;
struct RemoveReactionResponse;
struct Report;
struct ReviewQueueChanged;
struct SetCommentHeartRequest;
struct SetCommentHeartResponse;
struct SetReactionRequest;
struct SetReactionResponse;
struct ShareTargetCount;
struct SubjectEngagement;
struct SubjectPreview;
struct UnblockCommenterRequest;
struct UnblockCommenterResponse;
struct UnpinCommentRequest;
struct UnpinCommentResponse;
struct UpdateCollectionRequest;
struct UpdateCollectionResponse;
struct UpdateCommentRequest;
struct UpdateCommentResponse;
struct UpdateModerationSettingsRequest;
struct UpdateModerationSettingsResponse;
struct UpdateReactionSettingsRequest;
struct UpdateReactionSettingsResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AuthorKind : int32_t {
  AUTHOR_KIND_UNSPECIFIED = 0,
  AUTHOR_KIND_USER = 1,
  AUTHOR_KIND_CHANNEL = 2,
};

enum class CommentSort : int32_t {
  COMMENT_SORT_UNSPECIFIED = 0,
  COMMENT_SORT_TOP = 1,
  COMMENT_SORT_NEWEST = 2,
};

enum class CommentStatus : int32_t {
  COMMENT_STATUS_UNSPECIFIED = 0,
  COMMENT_STATUS_PUBLISHED = 1,
  COMMENT_STATUS_HELD = 2,
  COMMENT_STATUS_HIDDEN = 3,
};

enum class HoldReason : int32_t {
  HOLD_REASON_UNSPECIFIED = 0,
  HOLD_REASON_REVIEW_ALL = 1,
  HOLD_REASON_BLOCKED_WORD = 2,
  HOLD_REASON_LINK = 3,
  HOLD_REASON_HIDDEN_BY_OWNER = 4,
  HOLD_REASON_BLOCKED_COMMENTER = 5,
};

enum class ReactionKind : int32_t {
  REACTION_KIND_UNSPECIFIED = 0,
  REACTION_KIND_LIKE = 1,
  REACTION_KIND_DISLIKE = 2,
  REACTION_KIND_EMOJI = 3,
};

enum class ReportCategory : int32_t {
  REPORT_CATEGORY_UNSPECIFIED = 0,
  REPORT_CATEGORY_SPAM = 1,
  REPORT_CATEGORY_HARASSMENT = 2,
  REPORT_CATEGORY_HATE = 3,
  REPORT_CATEGORY_SEXUAL = 4,
  REPORT_CATEGORY_VIOLENCE = 5,
  REPORT_CATEGORY_SELF_HARM = 6,
  REPORT_CATEGORY_ILLEGAL = 7,
  REPORT_CATEGORY_IMPERSONATION = 8,
  REPORT_CATEGORY_COPYRIGHT = 9,
  REPORT_CATEGORY_OTHER = 10,
};

enum class ReportStatus : int32_t {
  REPORT_STATUS_UNSPECIFIED = 0,
  REPORT_STATUS_SUBMITTED = 1,
  REPORT_STATUS_ACTION_TAKEN = 2,
  REPORT_STATUS_NO_ACTION = 3,
  REPORT_STATUS_SUPERSEDED = 4,
};

enum class ShareTarget : int32_t {
  SHARE_TARGET_UNSPECIFIED = 0,
  SHARE_TARGET_LINK_COPY = 1,
  SHARE_TARGET_CHAT = 2,
  SHARE_TARGET_EXTERNAL = 3,
};

struct AddBookmarkRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string collection_id{};
};

struct AddBookmarkResponse {
  int64_t bookmark_count{};
};

struct ApproveCommentRequest {
  std::string comment_id{};
};

struct ApproveCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct BatchGetEngagementRequest {
  std::vector<std::unique_ptr<::tokuly::common::v1::SubjectRef>> subjects;
};

struct BatchGetEngagementResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::SubjectEngagement>> engagements;
};

struct BlockCommenterRequest {
  struct Oneof_target_user_id { std::string value; };
  struct Oneof_target_comment_id { std::string value; };
  enum class TargetCase { kNone = 0, kUserId, kCommentId };
  std::variant<std::monostate, Oneof_target_user_id, Oneof_target_comment_id> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_user_id>(target)) return TargetCase::kUserId;
    if (std::holds_alternative<Oneof_target_comment_id>(target)) return TargetCase::kCommentId;
    return TargetCase::kNone;
  }
};

struct BlockCommenterResponse {
  std::unique_ptr<::tokuly::engagement::v1::BlockedCommenter> blocked;
};

struct BlockedCommenter {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::Author> commenter;
  ::tokuly::Timestamp created_at{};
};

struct Bookmark {
  std::unique_ptr<::tokuly::engagement::v1::SubjectPreview> subject;
  ::tokuly::Timestamp saved_at{};
};

struct Collection {
  std::string id{};
  std::string name{};
  bool is_default{};
  int32_t item_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  bool contains_subject{};
};

struct Comment {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string parent_id{};
  std::unique_ptr<::tokuly::common::v1::Author> author;
  std::string text{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> mentions;
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::optional<int32_t> timestamp_seconds;
  ::tokuly::engagement::v1::CommentStatus status{};
  int64_t like_count{};
  int64_t dislike_count{};
  int32_t reply_count{};
  bool pinned{};
  bool hearted{};
  bool edited{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp edited_at{};
  std::unique_ptr<::tokuly::common::v1::Author> reply_to;
  std::unique_ptr<::tokuly::engagement::v1::CommentViewerState> viewer;
  ::tokuly::engagement::v1::HoldReason hold_reason{};
};

struct CommentAdded {
  std::string comment_id{};
  std::string parent_id{};
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct CommentInContext {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
  std::unique_ptr<::tokuly::engagement::v1::SubjectPreview> subject;
};

struct CommentPinned {
  std::string comment_id{};
  bool pinned{};
};

struct CommentRemoved {
  std::string comment_id{};
  std::string parent_id{};
  int32_t removed_count{};
};

struct CommentUpdated {
  std::string comment_id{};
  std::string parent_id{};
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct CommentViewerState {
  std::unique_ptr<::tokuly::engagement::v1::Reaction> reaction;
  bool is_author{};
  bool can_edit{};
  bool can_delete{};
  bool can_moderate{};
};

struct CountersChanged {
  std::unique_ptr<::tokuly::engagement::v1::ReactionSummary> reactions;
  int64_t comment_count{};
  int64_t bookmark_count{};
  int64_t share_count{};
};

struct CreateCollectionRequest {
  std::string name{};
};

struct CreateCollectionResponse {
  std::unique_ptr<::tokuly::engagement::v1::Collection> collection;
};

struct CreateCommentRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string parent_id{};
  std::string text{};
  std::string stamp_id{};
  std::string image_asset_id{};
  std::optional<int32_t> timestamp_seconds;
  std::string channel_id{};
};

struct CreateCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct CreateReportRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  ::tokuly::engagement::v1::ReportCategory category{};
  std::string text{};
  bool forward_to_remote{};
};

struct CreateReportResponse {
  std::unique_ptr<::tokuly::engagement::v1::Report> report;
};

struct DeleteCollectionRequest {
  std::string collection_id{};
};

struct DeleteCollectionResponse {
};

struct DeleteCommentRequest {
  std::string comment_id{};
};

struct DeleteCommentResponse {
  int32_t removed_count{};
};

struct EmojiCount {
  std::string emoji{};
  int64_t count{};
  std::unique_ptr<::tokuly::engagement::v1::ReactionEmoji> custom;
};

struct EngagementEvent {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  struct Oneof_event_comment_added { std::unique_ptr<::tokuly::engagement::v1::CommentAdded> value; };
  struct Oneof_event_comment_updated { std::unique_ptr<::tokuly::engagement::v1::CommentUpdated> value; };
  struct Oneof_event_comment_removed { std::unique_ptr<::tokuly::engagement::v1::CommentRemoved> value; };
  struct Oneof_event_comment_pinned { std::unique_ptr<::tokuly::engagement::v1::CommentPinned> value; };
  struct Oneof_event_counters_changed { std::unique_ptr<::tokuly::engagement::v1::CountersChanged> value; };
  struct Oneof_event_review_queue_changed { std::unique_ptr<::tokuly::engagement::v1::ReviewQueueChanged> value; };
  struct Oneof_event_reaction_added { std::unique_ptr<::tokuly::engagement::v1::ReactionAdded> value; };
  enum class EventCase { kNone = 0, kCommentAdded, kCommentUpdated, kCommentRemoved, kCommentPinned, kCountersChanged, kReviewQueueChanged, kReactionAdded };
  std::variant<std::monostate, Oneof_event_comment_added, Oneof_event_comment_updated, Oneof_event_comment_removed, Oneof_event_comment_pinned, Oneof_event_counters_changed, Oneof_event_review_queue_changed, Oneof_event_reaction_added> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_comment_added>(event)) return EventCase::kCommentAdded;
    if (std::holds_alternative<Oneof_event_comment_updated>(event)) return EventCase::kCommentUpdated;
    if (std::holds_alternative<Oneof_event_comment_removed>(event)) return EventCase::kCommentRemoved;
    if (std::holds_alternative<Oneof_event_comment_pinned>(event)) return EventCase::kCommentPinned;
    if (std::holds_alternative<Oneof_event_counters_changed>(event)) return EventCase::kCountersChanged;
    if (std::holds_alternative<Oneof_event_review_queue_changed>(event)) return EventCase::kReviewQueueChanged;
    if (std::holds_alternative<Oneof_event_reaction_added>(event)) return EventCase::kReactionAdded;
    return EventCase::kNone;
  }
};

struct GetCommentRequest {
  std::string comment_id{};
};

struct GetCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
  std::unique_ptr<::tokuly::engagement::v1::Comment> parent;
  std::unique_ptr<::tokuly::engagement::v1::SubjectPreview> subject;
};

struct GetEngagementRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
};

struct GetEngagementResponse {
  std::unique_ptr<::tokuly::engagement::v1::SubjectEngagement> engagement;
};

struct GetModerationSettingsRequest {
};

struct GetModerationSettingsResponse {
  std::unique_ptr<::tokuly::engagement::v1::ModerationSettings> settings;
};

struct GetReactionSettingsRequest {
};

struct GetReactionSettingsResponse {
  std::unique_ptr<::tokuly::engagement::v1::ReactionSettings> settings;
};

struct GetShareStatsRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
};

struct GetShareStatsResponse {
  int64_t share_count{};
  std::vector<std::unique_ptr<::tokuly::engagement::v1::ShareTargetCount>> targets;
};

struct HideCommentRequest {
  std::string comment_id{};
};

struct HideCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct ListBlockedCommentersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBlockedCommentersResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::BlockedCommenter>> commenters;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListBookmarksRequest {
  std::string collection_id{};
  ::tokuly::common::v1::SubjectType subject_type{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBookmarksResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Bookmark>> bookmarks;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListCollectionsRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
};

struct ListCollectionsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Collection>> collections;
};

struct ListCommentsRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  ::tokuly::engagement::v1::CommentSort sort{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListCommentsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Comment>> comments;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int64_t total_count{};
  bool comments_enabled{};
  bool viewer_can_moderate{};
};

struct ListMyCommentsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyCommentsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::CommentInContext>> comments;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMyReactionsRequest {
  ::tokuly::common::v1::SubjectType subject_type{};
  ::tokuly::engagement::v1::ReactionKind kind{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyReactionsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::ReactedSubject>> subjects;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMyReportsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMyReportsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Report>> reports;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListReactionsRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  ::tokuly::engagement::v1::ReactionKind kind{};
  std::string emoji{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReactionsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Reactor>> reactors;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListReceivedCommentsRequest {
  ::tokuly::engagement::v1::CommentStatus status{};
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string query{};
  std::string author_of_comment_id{};
  ::tokuly::engagement::v1::AuthorKind author_kind{};
  ::tokuly::Timestamp created_after{};
  ::tokuly::Timestamp created_before{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListReceivedCommentsResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::CommentInContext>> comments;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int64_t held_count{};
};

struct ListRepliesRequest {
  std::string comment_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListRepliesResponse {
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Comment>> replies;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ModerationSettings {
  bool hold_all{};
  bool hold_links{};
  std::vector<std::string> blocked_words;
};

struct PinCommentRequest {
  std::string comment_id{};
};

struct PinCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct ReactedSubject {
  std::unique_ptr<::tokuly::engagement::v1::SubjectPreview> subject;
  std::unique_ptr<::tokuly::engagement::v1::Reaction> reaction;
  ::tokuly::Timestamp reacted_at{};
};

struct Reaction {
  ::tokuly::engagement::v1::ReactionKind kind{};
  std::string emoji{};
  std::unique_ptr<::tokuly::engagement::v1::ReactionEmoji> custom;
};

struct ReactionAdded {
  std::unique_ptr<::tokuly::engagement::v1::Reaction> reaction;
};

struct ReactionEmoji {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::string static_url{};
  bool animated{};
  bool sensitive{};
  bool available{};
};

struct ReactionRules {
  bool emoji{};
  bool multiple{};
  int32_t max_per_person{};
  int32_t max_distinct_emoji{};
  bool custom_emoji{};
  bool sensitive_emoji{};
};

struct ReactionSettings {
  bool custom_emoji{};
  bool sensitive_emoji{};
};

struct ReactionSummary {
  int64_t like_count{};
  int64_t dislike_count{};
  std::vector<std::unique_ptr<::tokuly::engagement::v1::EmojiCount>> emoji_counts;
  int64_t emoji_total{};
  int32_t distinct_emoji{};
  std::unique_ptr<::tokuly::engagement::v1::Reaction> viewer_reaction;
  std::vector<std::unique_ptr<::tokuly::engagement::v1::Reaction>> viewer_reactions;
  std::unique_ptr<::tokuly::engagement::v1::ReactionRules> rules;
};

struct Reactor {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::engagement::v1::Reaction> reaction;
  ::tokuly::Timestamp reacted_at{};
};

struct RecordShareRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  ::tokuly::engagement::v1::ShareTarget target{};
};

struct RecordShareResponse {
  int64_t share_count{};
  std::string url{};
};

struct RemoveBookmarkRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string collection_id{};
};

struct RemoveBookmarkResponse {
  bool bookmarked{};
  int64_t bookmark_count{};
};

struct RemoveReactionRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::unique_ptr<::tokuly::engagement::v1::Reaction> reaction;
};

struct RemoveReactionResponse {
  std::unique_ptr<::tokuly::engagement::v1::ReactionSummary> reactions;
};

struct Report {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string subject_title{};
  std::string subject_path{};
  ::tokuly::engagement::v1::ReportCategory category{};
  std::string text{};
  ::tokuly::engagement::v1::ReportStatus status{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp resolved_at{};
};

struct ReviewQueueChanged {
  int64_t held_count{};
};

struct SetCommentHeartRequest {
  std::string comment_id{};
  bool hearted{};
};

struct SetCommentHeartResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct SetReactionRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::unique_ptr<::tokuly::engagement::v1::Reaction> reaction;
};

struct SetReactionResponse {
  std::unique_ptr<::tokuly::engagement::v1::ReactionSummary> reactions;
};

struct ShareTargetCount {
  ::tokuly::engagement::v1::ShareTarget target{};
  int64_t count{};
};

struct SubjectEngagement {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string requested_id{};
  std::unique_ptr<::tokuly::engagement::v1::ReactionSummary> reactions;
  int64_t comment_count{};
  int64_t bookmark_count{};
  int64_t share_count{};
  bool bookmarked{};
  bool interactions_enabled{};
};

struct SubjectPreview {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string title{};
  std::string path{};
  std::string image_url{};
  bool available{};
};

struct UnblockCommenterRequest {
  std::string block_id{};
};

struct UnblockCommenterResponse {
};

struct UnpinCommentRequest {
  std::string comment_id{};
};

struct UnpinCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct UpdateCollectionRequest {
  std::string collection_id{};
  std::string name{};
};

struct UpdateCollectionResponse {
  std::unique_ptr<::tokuly::engagement::v1::Collection> collection;
};

struct UpdateCommentRequest {
  std::string comment_id{};
  std::string text{};
};

struct UpdateCommentResponse {
  std::unique_ptr<::tokuly::engagement::v1::Comment> comment;
};

struct UpdateModerationSettingsRequest {
  std::unique_ptr<::tokuly::engagement::v1::ModerationSettings> settings;
};

struct UpdateModerationSettingsResponse {
  std::unique_ptr<::tokuly::engagement::v1::ModerationSettings> settings;
};

struct UpdateReactionSettingsRequest {
  std::unique_ptr<::tokuly::engagement::v1::ReactionSettings> settings;
};

struct UpdateReactionSettingsResponse {
  std::unique_ptr<::tokuly::engagement::v1::ReactionSettings> settings;
};

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::AuthorKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::AuthorKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::CommentSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentSort& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::CommentStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::HoldReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::HoldReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ReactionKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ReportCategory value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReportCategory& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ReportStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReportStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ShareTarget value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ShareTarget& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::AddBookmarkRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::AddBookmarkRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::AddBookmarkRequest& a, const ::tokuly::engagement::v1::AddBookmarkRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::AddBookmarkRequest& a, const ::tokuly::engagement::v1::AddBookmarkRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::AddBookmarkResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::AddBookmarkResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::AddBookmarkResponse& a, const ::tokuly::engagement::v1::AddBookmarkResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::AddBookmarkResponse& a, const ::tokuly::engagement::v1::AddBookmarkResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ApproveCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ApproveCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ApproveCommentRequest& a, const ::tokuly::engagement::v1::ApproveCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ApproveCommentRequest& a, const ::tokuly::engagement::v1::ApproveCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ApproveCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ApproveCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ApproveCommentResponse& a, const ::tokuly::engagement::v1::ApproveCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ApproveCommentResponse& a, const ::tokuly::engagement::v1::ApproveCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BatchGetEngagementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BatchGetEngagementRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::BatchGetEngagementRequest& a, const ::tokuly::engagement::v1::BatchGetEngagementRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::BatchGetEngagementRequest& a, const ::tokuly::engagement::v1::BatchGetEngagementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BatchGetEngagementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BatchGetEngagementResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::BatchGetEngagementResponse& a, const ::tokuly::engagement::v1::BatchGetEngagementResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::BatchGetEngagementResponse& a, const ::tokuly::engagement::v1::BatchGetEngagementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BlockCommenterRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BlockCommenterRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::BlockCommenterRequest& a, const ::tokuly::engagement::v1::BlockCommenterRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::BlockCommenterRequest& a, const ::tokuly::engagement::v1::BlockCommenterRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BlockCommenterResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BlockCommenterResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::BlockCommenterResponse& a, const ::tokuly::engagement::v1::BlockCommenterResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::BlockCommenterResponse& a, const ::tokuly::engagement::v1::BlockCommenterResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BlockedCommenter& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BlockedCommenter& out);
inline bool operator==(const ::tokuly::engagement::v1::BlockedCommenter& a, const ::tokuly::engagement::v1::BlockedCommenter& b);
inline bool operator!=(const ::tokuly::engagement::v1::BlockedCommenter& a, const ::tokuly::engagement::v1::BlockedCommenter& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Bookmark& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Bookmark& out);
inline bool operator==(const ::tokuly::engagement::v1::Bookmark& a, const ::tokuly::engagement::v1::Bookmark& b);
inline bool operator!=(const ::tokuly::engagement::v1::Bookmark& a, const ::tokuly::engagement::v1::Bookmark& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Collection& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Collection& out);
inline bool operator==(const ::tokuly::engagement::v1::Collection& a, const ::tokuly::engagement::v1::Collection& b);
inline bool operator!=(const ::tokuly::engagement::v1::Collection& a, const ::tokuly::engagement::v1::Collection& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Comment& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Comment& out);
inline bool operator==(const ::tokuly::engagement::v1::Comment& a, const ::tokuly::engagement::v1::Comment& b);
inline bool operator!=(const ::tokuly::engagement::v1::Comment& a, const ::tokuly::engagement::v1::Comment& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentAdded& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentAdded& out);
inline bool operator==(const ::tokuly::engagement::v1::CommentAdded& a, const ::tokuly::engagement::v1::CommentAdded& b);
inline bool operator!=(const ::tokuly::engagement::v1::CommentAdded& a, const ::tokuly::engagement::v1::CommentAdded& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentInContext& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentInContext& out);
inline bool operator==(const ::tokuly::engagement::v1::CommentInContext& a, const ::tokuly::engagement::v1::CommentInContext& b);
inline bool operator!=(const ::tokuly::engagement::v1::CommentInContext& a, const ::tokuly::engagement::v1::CommentInContext& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentPinned& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentPinned& out);
inline bool operator==(const ::tokuly::engagement::v1::CommentPinned& a, const ::tokuly::engagement::v1::CommentPinned& b);
inline bool operator!=(const ::tokuly::engagement::v1::CommentPinned& a, const ::tokuly::engagement::v1::CommentPinned& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentRemoved& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentRemoved& out);
inline bool operator==(const ::tokuly::engagement::v1::CommentRemoved& a, const ::tokuly::engagement::v1::CommentRemoved& b);
inline bool operator!=(const ::tokuly::engagement::v1::CommentRemoved& a, const ::tokuly::engagement::v1::CommentRemoved& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentUpdated& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentUpdated& out);
inline bool operator==(const ::tokuly::engagement::v1::CommentUpdated& a, const ::tokuly::engagement::v1::CommentUpdated& b);
inline bool operator!=(const ::tokuly::engagement::v1::CommentUpdated& a, const ::tokuly::engagement::v1::CommentUpdated& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentViewerState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentViewerState& out);
inline bool operator==(const ::tokuly::engagement::v1::CommentViewerState& a, const ::tokuly::engagement::v1::CommentViewerState& b);
inline bool operator!=(const ::tokuly::engagement::v1::CommentViewerState& a, const ::tokuly::engagement::v1::CommentViewerState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CountersChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CountersChanged& out);
inline bool operator==(const ::tokuly::engagement::v1::CountersChanged& a, const ::tokuly::engagement::v1::CountersChanged& b);
inline bool operator!=(const ::tokuly::engagement::v1::CountersChanged& a, const ::tokuly::engagement::v1::CountersChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCollectionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCollectionRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::CreateCollectionRequest& a, const ::tokuly::engagement::v1::CreateCollectionRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::CreateCollectionRequest& a, const ::tokuly::engagement::v1::CreateCollectionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCollectionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCollectionResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::CreateCollectionResponse& a, const ::tokuly::engagement::v1::CreateCollectionResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::CreateCollectionResponse& a, const ::tokuly::engagement::v1::CreateCollectionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::CreateCommentRequest& a, const ::tokuly::engagement::v1::CreateCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::CreateCommentRequest& a, const ::tokuly::engagement::v1::CreateCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::CreateCommentResponse& a, const ::tokuly::engagement::v1::CreateCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::CreateCommentResponse& a, const ::tokuly::engagement::v1::CreateCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateReportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateReportRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::CreateReportRequest& a, const ::tokuly::engagement::v1::CreateReportRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::CreateReportRequest& a, const ::tokuly::engagement::v1::CreateReportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateReportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateReportResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::CreateReportResponse& a, const ::tokuly::engagement::v1::CreateReportResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::CreateReportResponse& a, const ::tokuly::engagement::v1::CreateReportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCollectionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCollectionRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::DeleteCollectionRequest& a, const ::tokuly::engagement::v1::DeleteCollectionRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCollectionRequest& a, const ::tokuly::engagement::v1::DeleteCollectionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCollectionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCollectionResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::DeleteCollectionResponse& a, const ::tokuly::engagement::v1::DeleteCollectionResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCollectionResponse& a, const ::tokuly::engagement::v1::DeleteCollectionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::DeleteCommentRequest& a, const ::tokuly::engagement::v1::DeleteCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCommentRequest& a, const ::tokuly::engagement::v1::DeleteCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::DeleteCommentResponse& a, const ::tokuly::engagement::v1::DeleteCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCommentResponse& a, const ::tokuly::engagement::v1::DeleteCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::EmojiCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::EmojiCount& out);
inline bool operator==(const ::tokuly::engagement::v1::EmojiCount& a, const ::tokuly::engagement::v1::EmojiCount& b);
inline bool operator!=(const ::tokuly::engagement::v1::EmojiCount& a, const ::tokuly::engagement::v1::EmojiCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::EngagementEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::EngagementEvent& out);
inline bool operator==(const ::tokuly::engagement::v1::EngagementEvent& a, const ::tokuly::engagement::v1::EngagementEvent& b);
inline bool operator!=(const ::tokuly::engagement::v1::EngagementEvent& a, const ::tokuly::engagement::v1::EngagementEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::GetCommentRequest& a, const ::tokuly::engagement::v1::GetCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetCommentRequest& a, const ::tokuly::engagement::v1::GetCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::GetCommentResponse& a, const ::tokuly::engagement::v1::GetCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetCommentResponse& a, const ::tokuly::engagement::v1::GetCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetEngagementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetEngagementRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::GetEngagementRequest& a, const ::tokuly::engagement::v1::GetEngagementRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetEngagementRequest& a, const ::tokuly::engagement::v1::GetEngagementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetEngagementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetEngagementResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::GetEngagementResponse& a, const ::tokuly::engagement::v1::GetEngagementResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetEngagementResponse& a, const ::tokuly::engagement::v1::GetEngagementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetModerationSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetModerationSettingsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::GetModerationSettingsRequest& a, const ::tokuly::engagement::v1::GetModerationSettingsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetModerationSettingsRequest& a, const ::tokuly::engagement::v1::GetModerationSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetModerationSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetModerationSettingsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::GetModerationSettingsResponse& a, const ::tokuly::engagement::v1::GetModerationSettingsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetModerationSettingsResponse& a, const ::tokuly::engagement::v1::GetModerationSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetReactionSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetReactionSettingsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::GetReactionSettingsRequest& a, const ::tokuly::engagement::v1::GetReactionSettingsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetReactionSettingsRequest& a, const ::tokuly::engagement::v1::GetReactionSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetReactionSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetReactionSettingsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::GetReactionSettingsResponse& a, const ::tokuly::engagement::v1::GetReactionSettingsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetReactionSettingsResponse& a, const ::tokuly::engagement::v1::GetReactionSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetShareStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetShareStatsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::GetShareStatsRequest& a, const ::tokuly::engagement::v1::GetShareStatsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetShareStatsRequest& a, const ::tokuly::engagement::v1::GetShareStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetShareStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetShareStatsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::GetShareStatsResponse& a, const ::tokuly::engagement::v1::GetShareStatsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::GetShareStatsResponse& a, const ::tokuly::engagement::v1::GetShareStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::HideCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::HideCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::HideCommentRequest& a, const ::tokuly::engagement::v1::HideCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::HideCommentRequest& a, const ::tokuly::engagement::v1::HideCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::HideCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::HideCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::HideCommentResponse& a, const ::tokuly::engagement::v1::HideCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::HideCommentResponse& a, const ::tokuly::engagement::v1::HideCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBlockedCommentersRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& a, const ::tokuly::engagement::v1::ListBlockedCommentersRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& a, const ::tokuly::engagement::v1::ListBlockedCommentersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBlockedCommentersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBlockedCommentersResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListBlockedCommentersResponse& a, const ::tokuly::engagement::v1::ListBlockedCommentersResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListBlockedCommentersResponse& a, const ::tokuly::engagement::v1::ListBlockedCommentersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBookmarksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBookmarksRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListBookmarksRequest& a, const ::tokuly::engagement::v1::ListBookmarksRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListBookmarksRequest& a, const ::tokuly::engagement::v1::ListBookmarksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBookmarksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBookmarksResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListBookmarksResponse& a, const ::tokuly::engagement::v1::ListBookmarksResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListBookmarksResponse& a, const ::tokuly::engagement::v1::ListBookmarksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCollectionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCollectionsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListCollectionsRequest& a, const ::tokuly::engagement::v1::ListCollectionsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListCollectionsRequest& a, const ::tokuly::engagement::v1::ListCollectionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCollectionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCollectionsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListCollectionsResponse& a, const ::tokuly::engagement::v1::ListCollectionsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListCollectionsResponse& a, const ::tokuly::engagement::v1::ListCollectionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCommentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCommentsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListCommentsRequest& a, const ::tokuly::engagement::v1::ListCommentsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListCommentsRequest& a, const ::tokuly::engagement::v1::ListCommentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCommentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCommentsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListCommentsResponse& a, const ::tokuly::engagement::v1::ListCommentsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListCommentsResponse& a, const ::tokuly::engagement::v1::ListCommentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyCommentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyCommentsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListMyCommentsRequest& a, const ::tokuly::engagement::v1::ListMyCommentsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListMyCommentsRequest& a, const ::tokuly::engagement::v1::ListMyCommentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyCommentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyCommentsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListMyCommentsResponse& a, const ::tokuly::engagement::v1::ListMyCommentsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListMyCommentsResponse& a, const ::tokuly::engagement::v1::ListMyCommentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReactionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReactionsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListMyReactionsRequest& a, const ::tokuly::engagement::v1::ListMyReactionsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReactionsRequest& a, const ::tokuly::engagement::v1::ListMyReactionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReactionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReactionsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListMyReactionsResponse& a, const ::tokuly::engagement::v1::ListMyReactionsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReactionsResponse& a, const ::tokuly::engagement::v1::ListMyReactionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReportsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReportsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListMyReportsRequest& a, const ::tokuly::engagement::v1::ListMyReportsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReportsRequest& a, const ::tokuly::engagement::v1::ListMyReportsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReportsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReportsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListMyReportsResponse& a, const ::tokuly::engagement::v1::ListMyReportsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReportsResponse& a, const ::tokuly::engagement::v1::ListMyReportsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReactionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReactionsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListReactionsRequest& a, const ::tokuly::engagement::v1::ListReactionsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListReactionsRequest& a, const ::tokuly::engagement::v1::ListReactionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReactionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReactionsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListReactionsResponse& a, const ::tokuly::engagement::v1::ListReactionsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListReactionsResponse& a, const ::tokuly::engagement::v1::ListReactionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReceivedCommentsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& a, const ::tokuly::engagement::v1::ListReceivedCommentsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& a, const ::tokuly::engagement::v1::ListReceivedCommentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReceivedCommentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReceivedCommentsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListReceivedCommentsResponse& a, const ::tokuly::engagement::v1::ListReceivedCommentsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListReceivedCommentsResponse& a, const ::tokuly::engagement::v1::ListReceivedCommentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListRepliesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListRepliesRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::ListRepliesRequest& a, const ::tokuly::engagement::v1::ListRepliesRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListRepliesRequest& a, const ::tokuly::engagement::v1::ListRepliesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListRepliesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListRepliesResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::ListRepliesResponse& a, const ::tokuly::engagement::v1::ListRepliesResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::ListRepliesResponse& a, const ::tokuly::engagement::v1::ListRepliesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ModerationSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ModerationSettings& out);
inline bool operator==(const ::tokuly::engagement::v1::ModerationSettings& a, const ::tokuly::engagement::v1::ModerationSettings& b);
inline bool operator!=(const ::tokuly::engagement::v1::ModerationSettings& a, const ::tokuly::engagement::v1::ModerationSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::PinCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::PinCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::PinCommentRequest& a, const ::tokuly::engagement::v1::PinCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::PinCommentRequest& a, const ::tokuly::engagement::v1::PinCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::PinCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::PinCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::PinCommentResponse& a, const ::tokuly::engagement::v1::PinCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::PinCommentResponse& a, const ::tokuly::engagement::v1::PinCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactedSubject& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactedSubject& out);
inline bool operator==(const ::tokuly::engagement::v1::ReactedSubject& a, const ::tokuly::engagement::v1::ReactedSubject& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReactedSubject& a, const ::tokuly::engagement::v1::ReactedSubject& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Reaction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Reaction& out);
inline bool operator==(const ::tokuly::engagement::v1::Reaction& a, const ::tokuly::engagement::v1::Reaction& b);
inline bool operator!=(const ::tokuly::engagement::v1::Reaction& a, const ::tokuly::engagement::v1::Reaction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionAdded& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionAdded& out);
inline bool operator==(const ::tokuly::engagement::v1::ReactionAdded& a, const ::tokuly::engagement::v1::ReactionAdded& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReactionAdded& a, const ::tokuly::engagement::v1::ReactionAdded& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionEmoji& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionEmoji& out);
inline bool operator==(const ::tokuly::engagement::v1::ReactionEmoji& a, const ::tokuly::engagement::v1::ReactionEmoji& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReactionEmoji& a, const ::tokuly::engagement::v1::ReactionEmoji& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionRules& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionRules& out);
inline bool operator==(const ::tokuly::engagement::v1::ReactionRules& a, const ::tokuly::engagement::v1::ReactionRules& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReactionRules& a, const ::tokuly::engagement::v1::ReactionRules& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionSettings& out);
inline bool operator==(const ::tokuly::engagement::v1::ReactionSettings& a, const ::tokuly::engagement::v1::ReactionSettings& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReactionSettings& a, const ::tokuly::engagement::v1::ReactionSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionSummary& out);
inline bool operator==(const ::tokuly::engagement::v1::ReactionSummary& a, const ::tokuly::engagement::v1::ReactionSummary& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReactionSummary& a, const ::tokuly::engagement::v1::ReactionSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Reactor& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Reactor& out);
inline bool operator==(const ::tokuly::engagement::v1::Reactor& a, const ::tokuly::engagement::v1::Reactor& b);
inline bool operator!=(const ::tokuly::engagement::v1::Reactor& a, const ::tokuly::engagement::v1::Reactor& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RecordShareRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RecordShareRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::RecordShareRequest& a, const ::tokuly::engagement::v1::RecordShareRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::RecordShareRequest& a, const ::tokuly::engagement::v1::RecordShareRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RecordShareResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RecordShareResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::RecordShareResponse& a, const ::tokuly::engagement::v1::RecordShareResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::RecordShareResponse& a, const ::tokuly::engagement::v1::RecordShareResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveBookmarkRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveBookmarkRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::RemoveBookmarkRequest& a, const ::tokuly::engagement::v1::RemoveBookmarkRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::RemoveBookmarkRequest& a, const ::tokuly::engagement::v1::RemoveBookmarkRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveBookmarkResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveBookmarkResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::RemoveBookmarkResponse& a, const ::tokuly::engagement::v1::RemoveBookmarkResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::RemoveBookmarkResponse& a, const ::tokuly::engagement::v1::RemoveBookmarkResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveReactionRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::RemoveReactionRequest& a, const ::tokuly::engagement::v1::RemoveReactionRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::RemoveReactionRequest& a, const ::tokuly::engagement::v1::RemoveReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveReactionResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::RemoveReactionResponse& a, const ::tokuly::engagement::v1::RemoveReactionResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::RemoveReactionResponse& a, const ::tokuly::engagement::v1::RemoveReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Report& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Report& out);
inline bool operator==(const ::tokuly::engagement::v1::Report& a, const ::tokuly::engagement::v1::Report& b);
inline bool operator!=(const ::tokuly::engagement::v1::Report& a, const ::tokuly::engagement::v1::Report& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReviewQueueChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReviewQueueChanged& out);
inline bool operator==(const ::tokuly::engagement::v1::ReviewQueueChanged& a, const ::tokuly::engagement::v1::ReviewQueueChanged& b);
inline bool operator!=(const ::tokuly::engagement::v1::ReviewQueueChanged& a, const ::tokuly::engagement::v1::ReviewQueueChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetCommentHeartRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetCommentHeartRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::SetCommentHeartRequest& a, const ::tokuly::engagement::v1::SetCommentHeartRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::SetCommentHeartRequest& a, const ::tokuly::engagement::v1::SetCommentHeartRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetCommentHeartResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetCommentHeartResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::SetCommentHeartResponse& a, const ::tokuly::engagement::v1::SetCommentHeartResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::SetCommentHeartResponse& a, const ::tokuly::engagement::v1::SetCommentHeartResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetReactionRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::SetReactionRequest& a, const ::tokuly::engagement::v1::SetReactionRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::SetReactionRequest& a, const ::tokuly::engagement::v1::SetReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetReactionResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::SetReactionResponse& a, const ::tokuly::engagement::v1::SetReactionResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::SetReactionResponse& a, const ::tokuly::engagement::v1::SetReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ShareTargetCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ShareTargetCount& out);
inline bool operator==(const ::tokuly::engagement::v1::ShareTargetCount& a, const ::tokuly::engagement::v1::ShareTargetCount& b);
inline bool operator!=(const ::tokuly::engagement::v1::ShareTargetCount& a, const ::tokuly::engagement::v1::ShareTargetCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SubjectEngagement& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SubjectEngagement& out);
inline bool operator==(const ::tokuly::engagement::v1::SubjectEngagement& a, const ::tokuly::engagement::v1::SubjectEngagement& b);
inline bool operator!=(const ::tokuly::engagement::v1::SubjectEngagement& a, const ::tokuly::engagement::v1::SubjectEngagement& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SubjectPreview& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SubjectPreview& out);
inline bool operator==(const ::tokuly::engagement::v1::SubjectPreview& a, const ::tokuly::engagement::v1::SubjectPreview& b);
inline bool operator!=(const ::tokuly::engagement::v1::SubjectPreview& a, const ::tokuly::engagement::v1::SubjectPreview& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnblockCommenterRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnblockCommenterRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::UnblockCommenterRequest& a, const ::tokuly::engagement::v1::UnblockCommenterRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::UnblockCommenterRequest& a, const ::tokuly::engagement::v1::UnblockCommenterRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnblockCommenterResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnblockCommenterResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::UnblockCommenterResponse& a, const ::tokuly::engagement::v1::UnblockCommenterResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::UnblockCommenterResponse& a, const ::tokuly::engagement::v1::UnblockCommenterResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnpinCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnpinCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::UnpinCommentRequest& a, const ::tokuly::engagement::v1::UnpinCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::UnpinCommentRequest& a, const ::tokuly::engagement::v1::UnpinCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnpinCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnpinCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::UnpinCommentResponse& a, const ::tokuly::engagement::v1::UnpinCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::UnpinCommentResponse& a, const ::tokuly::engagement::v1::UnpinCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCollectionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCollectionRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateCollectionRequest& a, const ::tokuly::engagement::v1::UpdateCollectionRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCollectionRequest& a, const ::tokuly::engagement::v1::UpdateCollectionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCollectionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCollectionResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateCollectionResponse& a, const ::tokuly::engagement::v1::UpdateCollectionResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCollectionResponse& a, const ::tokuly::engagement::v1::UpdateCollectionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCommentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCommentRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateCommentRequest& a, const ::tokuly::engagement::v1::UpdateCommentRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCommentRequest& a, const ::tokuly::engagement::v1::UpdateCommentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCommentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCommentResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateCommentResponse& a, const ::tokuly::engagement::v1::UpdateCommentResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCommentResponse& a, const ::tokuly::engagement::v1::UpdateCommentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateModerationSettingsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& a, const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& a, const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateModerationSettingsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& a, const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& a, const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateReactionSettingsRequest& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& a, const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& a, const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateReactionSettingsResponse& out);
inline bool operator==(const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& a, const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& b);
inline bool operator!=(const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& a, const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::AuthorKind value) {
  switch (value) {
    case ::tokuly::engagement::v1::AuthorKind::AUTHOR_KIND_UNSPECIFIED: return ::tokuly::Json("AUTHOR_KIND_UNSPECIFIED");
    case ::tokuly::engagement::v1::AuthorKind::AUTHOR_KIND_USER: return ::tokuly::Json("AUTHOR_KIND_USER");
    case ::tokuly::engagement::v1::AuthorKind::AUTHOR_KIND_CHANNEL: return ::tokuly::Json("AUTHOR_KIND_CHANNEL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::AuthorKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "AUTHOR_KIND_UNSPECIFIED") { out = ::tokuly::engagement::v1::AuthorKind::AUTHOR_KIND_UNSPECIFIED; return; }
    if (name == "AUTHOR_KIND_USER") { out = ::tokuly::engagement::v1::AuthorKind::AUTHOR_KIND_USER; return; }
    if (name == "AUTHOR_KIND_CHANNEL") { out = ::tokuly::engagement::v1::AuthorKind::AUTHOR_KIND_CHANNEL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::AuthorKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::CommentSort value) {
  switch (value) {
    case ::tokuly::engagement::v1::CommentSort::COMMENT_SORT_UNSPECIFIED: return ::tokuly::Json("COMMENT_SORT_UNSPECIFIED");
    case ::tokuly::engagement::v1::CommentSort::COMMENT_SORT_TOP: return ::tokuly::Json("COMMENT_SORT_TOP");
    case ::tokuly::engagement::v1::CommentSort::COMMENT_SORT_NEWEST: return ::tokuly::Json("COMMENT_SORT_NEWEST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COMMENT_SORT_UNSPECIFIED") { out = ::tokuly::engagement::v1::CommentSort::COMMENT_SORT_UNSPECIFIED; return; }
    if (name == "COMMENT_SORT_TOP") { out = ::tokuly::engagement::v1::CommentSort::COMMENT_SORT_TOP; return; }
    if (name == "COMMENT_SORT_NEWEST") { out = ::tokuly::engagement::v1::CommentSort::COMMENT_SORT_NEWEST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::CommentSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::CommentStatus value) {
  switch (value) {
    case ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_UNSPECIFIED: return ::tokuly::Json("COMMENT_STATUS_UNSPECIFIED");
    case ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_PUBLISHED: return ::tokuly::Json("COMMENT_STATUS_PUBLISHED");
    case ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_HELD: return ::tokuly::Json("COMMENT_STATUS_HELD");
    case ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_HIDDEN: return ::tokuly::Json("COMMENT_STATUS_HIDDEN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COMMENT_STATUS_UNSPECIFIED") { out = ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_UNSPECIFIED; return; }
    if (name == "COMMENT_STATUS_PUBLISHED") { out = ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_PUBLISHED; return; }
    if (name == "COMMENT_STATUS_HELD") { out = ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_HELD; return; }
    if (name == "COMMENT_STATUS_HIDDEN") { out = ::tokuly::engagement::v1::CommentStatus::COMMENT_STATUS_HIDDEN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::CommentStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::HoldReason value) {
  switch (value) {
    case ::tokuly::engagement::v1::HoldReason::HOLD_REASON_UNSPECIFIED: return ::tokuly::Json("HOLD_REASON_UNSPECIFIED");
    case ::tokuly::engagement::v1::HoldReason::HOLD_REASON_REVIEW_ALL: return ::tokuly::Json("HOLD_REASON_REVIEW_ALL");
    case ::tokuly::engagement::v1::HoldReason::HOLD_REASON_BLOCKED_WORD: return ::tokuly::Json("HOLD_REASON_BLOCKED_WORD");
    case ::tokuly::engagement::v1::HoldReason::HOLD_REASON_LINK: return ::tokuly::Json("HOLD_REASON_LINK");
    case ::tokuly::engagement::v1::HoldReason::HOLD_REASON_HIDDEN_BY_OWNER: return ::tokuly::Json("HOLD_REASON_HIDDEN_BY_OWNER");
    case ::tokuly::engagement::v1::HoldReason::HOLD_REASON_BLOCKED_COMMENTER: return ::tokuly::Json("HOLD_REASON_BLOCKED_COMMENTER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::HoldReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "HOLD_REASON_UNSPECIFIED") { out = ::tokuly::engagement::v1::HoldReason::HOLD_REASON_UNSPECIFIED; return; }
    if (name == "HOLD_REASON_REVIEW_ALL") { out = ::tokuly::engagement::v1::HoldReason::HOLD_REASON_REVIEW_ALL; return; }
    if (name == "HOLD_REASON_BLOCKED_WORD") { out = ::tokuly::engagement::v1::HoldReason::HOLD_REASON_BLOCKED_WORD; return; }
    if (name == "HOLD_REASON_LINK") { out = ::tokuly::engagement::v1::HoldReason::HOLD_REASON_LINK; return; }
    if (name == "HOLD_REASON_HIDDEN_BY_OWNER") { out = ::tokuly::engagement::v1::HoldReason::HOLD_REASON_HIDDEN_BY_OWNER; return; }
    if (name == "HOLD_REASON_BLOCKED_COMMENTER") { out = ::tokuly::engagement::v1::HoldReason::HOLD_REASON_BLOCKED_COMMENTER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::HoldReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ReactionKind value) {
  switch (value) {
    case ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_UNSPECIFIED: return ::tokuly::Json("REACTION_KIND_UNSPECIFIED");
    case ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_LIKE: return ::tokuly::Json("REACTION_KIND_LIKE");
    case ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_DISLIKE: return ::tokuly::Json("REACTION_KIND_DISLIKE");
    case ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_EMOJI: return ::tokuly::Json("REACTION_KIND_EMOJI");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REACTION_KIND_UNSPECIFIED") { out = ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_UNSPECIFIED; return; }
    if (name == "REACTION_KIND_LIKE") { out = ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_LIKE; return; }
    if (name == "REACTION_KIND_DISLIKE") { out = ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_DISLIKE; return; }
    if (name == "REACTION_KIND_EMOJI") { out = ::tokuly::engagement::v1::ReactionKind::REACTION_KIND_EMOJI; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::ReactionKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ReportCategory value) {
  switch (value) {
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_UNSPECIFIED: return ::tokuly::Json("REPORT_CATEGORY_UNSPECIFIED");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_SPAM: return ::tokuly::Json("REPORT_CATEGORY_SPAM");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_HARASSMENT: return ::tokuly::Json("REPORT_CATEGORY_HARASSMENT");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_HATE: return ::tokuly::Json("REPORT_CATEGORY_HATE");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_SEXUAL: return ::tokuly::Json("REPORT_CATEGORY_SEXUAL");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_VIOLENCE: return ::tokuly::Json("REPORT_CATEGORY_VIOLENCE");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_SELF_HARM: return ::tokuly::Json("REPORT_CATEGORY_SELF_HARM");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_ILLEGAL: return ::tokuly::Json("REPORT_CATEGORY_ILLEGAL");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_IMPERSONATION: return ::tokuly::Json("REPORT_CATEGORY_IMPERSONATION");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_COPYRIGHT: return ::tokuly::Json("REPORT_CATEGORY_COPYRIGHT");
    case ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_OTHER: return ::tokuly::Json("REPORT_CATEGORY_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReportCategory& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REPORT_CATEGORY_UNSPECIFIED") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_UNSPECIFIED; return; }
    if (name == "REPORT_CATEGORY_SPAM") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_SPAM; return; }
    if (name == "REPORT_CATEGORY_HARASSMENT") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_HARASSMENT; return; }
    if (name == "REPORT_CATEGORY_HATE") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_HATE; return; }
    if (name == "REPORT_CATEGORY_SEXUAL") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_SEXUAL; return; }
    if (name == "REPORT_CATEGORY_VIOLENCE") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_VIOLENCE; return; }
    if (name == "REPORT_CATEGORY_SELF_HARM") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_SELF_HARM; return; }
    if (name == "REPORT_CATEGORY_ILLEGAL") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_ILLEGAL; return; }
    if (name == "REPORT_CATEGORY_IMPERSONATION") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_IMPERSONATION; return; }
    if (name == "REPORT_CATEGORY_COPYRIGHT") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_COPYRIGHT; return; }
    if (name == "REPORT_CATEGORY_OTHER") { out = ::tokuly::engagement::v1::ReportCategory::REPORT_CATEGORY_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::ReportCategory>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ReportStatus value) {
  switch (value) {
    case ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_UNSPECIFIED: return ::tokuly::Json("REPORT_STATUS_UNSPECIFIED");
    case ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_SUBMITTED: return ::tokuly::Json("REPORT_STATUS_SUBMITTED");
    case ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_ACTION_TAKEN: return ::tokuly::Json("REPORT_STATUS_ACTION_TAKEN");
    case ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_NO_ACTION: return ::tokuly::Json("REPORT_STATUS_NO_ACTION");
    case ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_SUPERSEDED: return ::tokuly::Json("REPORT_STATUS_SUPERSEDED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReportStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REPORT_STATUS_UNSPECIFIED") { out = ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_UNSPECIFIED; return; }
    if (name == "REPORT_STATUS_SUBMITTED") { out = ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_SUBMITTED; return; }
    if (name == "REPORT_STATUS_ACTION_TAKEN") { out = ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_ACTION_TAKEN; return; }
    if (name == "REPORT_STATUS_NO_ACTION") { out = ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_NO_ACTION; return; }
    if (name == "REPORT_STATUS_SUPERSEDED") { out = ::tokuly::engagement::v1::ReportStatus::REPORT_STATUS_SUPERSEDED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::ReportStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::engagement::v1::ShareTarget value) {
  switch (value) {
    case ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_UNSPECIFIED: return ::tokuly::Json("SHARE_TARGET_UNSPECIFIED");
    case ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_LINK_COPY: return ::tokuly::Json("SHARE_TARGET_LINK_COPY");
    case ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_CHAT: return ::tokuly::Json("SHARE_TARGET_CHAT");
    case ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_EXTERNAL: return ::tokuly::Json("SHARE_TARGET_EXTERNAL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ShareTarget& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SHARE_TARGET_UNSPECIFIED") { out = ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_UNSPECIFIED; return; }
    if (name == "SHARE_TARGET_LINK_COPY") { out = ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_LINK_COPY; return; }
    if (name == "SHARE_TARGET_CHAT") { out = ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_CHAT; return; }
    if (name == "SHARE_TARGET_EXTERNAL") { out = ::tokuly::engagement::v1::ShareTarget::SHARE_TARGET_EXTERNAL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::engagement::v1::ShareTarget>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::AddBookmarkRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.collection_id.empty()) obj["collectionId"] = toJsonValue(value.collection_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::AddBookmarkRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("collectionId")) fromJsonValue(json["collectionId"], out.collection_id);
}
inline bool operator==(const ::tokuly::engagement::v1::AddBookmarkRequest& a, const ::tokuly::engagement::v1::AddBookmarkRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::AddBookmarkRequest& a, const ::tokuly::engagement::v1::AddBookmarkRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::AddBookmarkResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bookmark_count != 0) obj["bookmarkCount"] = toJsonValue(value.bookmark_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::AddBookmarkResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bookmarkCount")) fromJsonValue(json["bookmarkCount"], out.bookmark_count);
}
inline bool operator==(const ::tokuly::engagement::v1::AddBookmarkResponse& a, const ::tokuly::engagement::v1::AddBookmarkResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::AddBookmarkResponse& a, const ::tokuly::engagement::v1::AddBookmarkResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ApproveCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ApproveCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
}
inline bool operator==(const ::tokuly::engagement::v1::ApproveCommentRequest& a, const ::tokuly::engagement::v1::ApproveCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ApproveCommentRequest& a, const ::tokuly::engagement::v1::ApproveCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ApproveCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ApproveCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::ApproveCommentResponse& a, const ::tokuly::engagement::v1::ApproveCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ApproveCommentResponse& a, const ::tokuly::engagement::v1::ApproveCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BatchGetEngagementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subjects.empty()) obj["subjects"] = toJsonValue(value.subjects);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BatchGetEngagementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjects")) fromJsonValue(json["subjects"], out.subjects);
}
inline bool operator==(const ::tokuly::engagement::v1::BatchGetEngagementRequest& a, const ::tokuly::engagement::v1::BatchGetEngagementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::BatchGetEngagementRequest& a, const ::tokuly::engagement::v1::BatchGetEngagementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BatchGetEngagementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.engagements.empty()) obj["engagements"] = toJsonValue(value.engagements);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BatchGetEngagementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("engagements")) fromJsonValue(json["engagements"], out.engagements);
}
inline bool operator==(const ::tokuly::engagement::v1::BatchGetEngagementResponse& a, const ::tokuly::engagement::v1::BatchGetEngagementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::BatchGetEngagementResponse& a, const ::tokuly::engagement::v1::BatchGetEngagementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BlockCommenterRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::engagement::v1::BlockCommenterRequest::Oneof_target_user_id>(&value.target)) {
    obj["userId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::BlockCommenterRequest::Oneof_target_comment_id>(&value.target)) {
    obj["commentId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BlockCommenterRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) {
    ::tokuly::engagement::v1::BlockCommenterRequest::Oneof_target_user_id alt;
    fromJsonValue(json["userId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("commentId")) {
    ::tokuly::engagement::v1::BlockCommenterRequest::Oneof_target_comment_id alt;
    fromJsonValue(json["commentId"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::engagement::v1::BlockCommenterRequest& a, const ::tokuly::engagement::v1::BlockCommenterRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::BlockCommenterRequest& a, const ::tokuly::engagement::v1::BlockCommenterRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BlockCommenterResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.blocked) obj["blocked"] = toJsonValue(*value.blocked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BlockCommenterResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("blocked")) fromJsonValue(json["blocked"], out.blocked);
}
inline bool operator==(const ::tokuly::engagement::v1::BlockCommenterResponse& a, const ::tokuly::engagement::v1::BlockCommenterResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::BlockCommenterResponse& a, const ::tokuly::engagement::v1::BlockCommenterResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::BlockedCommenter& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.commenter) obj["commenter"] = toJsonValue(*value.commenter);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::BlockedCommenter& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("commenter")) fromJsonValue(json["commenter"], out.commenter);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::engagement::v1::BlockedCommenter& a, const ::tokuly::engagement::v1::BlockedCommenter& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::BlockedCommenter& a, const ::tokuly::engagement::v1::BlockedCommenter& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Bookmark& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.saved_at.seconds != 0 || value.saved_at.nanos != 0) obj["savedAt"] = toJsonValue(value.saved_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Bookmark& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("savedAt")) fromJsonValue(json["savedAt"], out.saved_at);
}
inline bool operator==(const ::tokuly::engagement::v1::Bookmark& a, const ::tokuly::engagement::v1::Bookmark& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::Bookmark& a, const ::tokuly::engagement::v1::Bookmark& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Collection& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.is_default != 0) obj["isDefault"] = toJsonValue(value.is_default);
  if (value.item_count != 0) obj["itemCount"] = toJsonValue(value.item_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.contains_subject != 0) obj["containsSubject"] = toJsonValue(value.contains_subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Collection& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("isDefault")) fromJsonValue(json["isDefault"], out.is_default);
  if (json.contains("itemCount")) fromJsonValue(json["itemCount"], out.item_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("containsSubject")) fromJsonValue(json["containsSubject"], out.contains_subject);
}
inline bool operator==(const ::tokuly::engagement::v1::Collection& a, const ::tokuly::engagement::v1::Collection& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::Collection& a, const ::tokuly::engagement::v1::Collection& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Comment& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.parent_id.empty()) obj["parentId"] = toJsonValue(value.parent_id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.mentions.empty()) obj["mentions"] = toJsonValue(value.mentions);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.timestamp_seconds) obj["timestampSeconds"] = toJsonValue(*value.timestamp_seconds);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.dislike_count != 0) obj["dislikeCount"] = toJsonValue(value.dislike_count);
  if (value.reply_count != 0) obj["replyCount"] = toJsonValue(value.reply_count);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.hearted != 0) obj["hearted"] = toJsonValue(value.hearted);
  if (value.edited != 0) obj["edited"] = toJsonValue(value.edited);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  if (value.reply_to) obj["replyTo"] = toJsonValue(*value.reply_to);
  if (value.viewer) obj["viewer"] = toJsonValue(*value.viewer);
  if (static_cast<int32_t>(value.hold_reason) != 0) obj["holdReason"] = toJsonValue(value.hold_reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Comment& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("parentId")) fromJsonValue(json["parentId"], out.parent_id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("mentions")) fromJsonValue(json["mentions"], out.mentions);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("timestampSeconds")) fromJsonValue(json["timestampSeconds"], out.timestamp_seconds);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("dislikeCount")) fromJsonValue(json["dislikeCount"], out.dislike_count);
  if (json.contains("replyCount")) fromJsonValue(json["replyCount"], out.reply_count);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("hearted")) fromJsonValue(json["hearted"], out.hearted);
  if (json.contains("edited")) fromJsonValue(json["edited"], out.edited);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
  if (json.contains("replyTo")) fromJsonValue(json["replyTo"], out.reply_to);
  if (json.contains("viewer")) fromJsonValue(json["viewer"], out.viewer);
  if (json.contains("holdReason")) fromJsonValue(json["holdReason"], out.hold_reason);
}
inline bool operator==(const ::tokuly::engagement::v1::Comment& a, const ::tokuly::engagement::v1::Comment& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::Comment& a, const ::tokuly::engagement::v1::Comment& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentAdded& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (!value.parent_id.empty()) obj["parentId"] = toJsonValue(value.parent_id);
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentAdded& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("parentId")) fromJsonValue(json["parentId"], out.parent_id);
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::CommentAdded& a, const ::tokuly::engagement::v1::CommentAdded& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CommentAdded& a, const ::tokuly::engagement::v1::CommentAdded& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentInContext& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentInContext& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::engagement::v1::CommentInContext& a, const ::tokuly::engagement::v1::CommentInContext& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CommentInContext& a, const ::tokuly::engagement::v1::CommentInContext& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentPinned& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentPinned& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
}
inline bool operator==(const ::tokuly::engagement::v1::CommentPinned& a, const ::tokuly::engagement::v1::CommentPinned& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CommentPinned& a, const ::tokuly::engagement::v1::CommentPinned& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentRemoved& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (!value.parent_id.empty()) obj["parentId"] = toJsonValue(value.parent_id);
  if (value.removed_count != 0) obj["removedCount"] = toJsonValue(value.removed_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentRemoved& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("parentId")) fromJsonValue(json["parentId"], out.parent_id);
  if (json.contains("removedCount")) fromJsonValue(json["removedCount"], out.removed_count);
}
inline bool operator==(const ::tokuly::engagement::v1::CommentRemoved& a, const ::tokuly::engagement::v1::CommentRemoved& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CommentRemoved& a, const ::tokuly::engagement::v1::CommentRemoved& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentUpdated& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (!value.parent_id.empty()) obj["parentId"] = toJsonValue(value.parent_id);
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentUpdated& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("parentId")) fromJsonValue(json["parentId"], out.parent_id);
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::CommentUpdated& a, const ::tokuly::engagement::v1::CommentUpdated& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CommentUpdated& a, const ::tokuly::engagement::v1::CommentUpdated& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CommentViewerState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  if (value.is_author != 0) obj["isAuthor"] = toJsonValue(value.is_author);
  if (value.can_edit != 0) obj["canEdit"] = toJsonValue(value.can_edit);
  if (value.can_delete != 0) obj["canDelete"] = toJsonValue(value.can_delete);
  if (value.can_moderate != 0) obj["canModerate"] = toJsonValue(value.can_moderate);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CommentViewerState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
  if (json.contains("isAuthor")) fromJsonValue(json["isAuthor"], out.is_author);
  if (json.contains("canEdit")) fromJsonValue(json["canEdit"], out.can_edit);
  if (json.contains("canDelete")) fromJsonValue(json["canDelete"], out.can_delete);
  if (json.contains("canModerate")) fromJsonValue(json["canModerate"], out.can_moderate);
}
inline bool operator==(const ::tokuly::engagement::v1::CommentViewerState& a, const ::tokuly::engagement::v1::CommentViewerState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CommentViewerState& a, const ::tokuly::engagement::v1::CommentViewerState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CountersChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reactions) obj["reactions"] = toJsonValue(*value.reactions);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.bookmark_count != 0) obj["bookmarkCount"] = toJsonValue(value.bookmark_count);
  if (value.share_count != 0) obj["shareCount"] = toJsonValue(value.share_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CountersChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("bookmarkCount")) fromJsonValue(json["bookmarkCount"], out.bookmark_count);
  if (json.contains("shareCount")) fromJsonValue(json["shareCount"], out.share_count);
}
inline bool operator==(const ::tokuly::engagement::v1::CountersChanged& a, const ::tokuly::engagement::v1::CountersChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CountersChanged& a, const ::tokuly::engagement::v1::CountersChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCollectionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCollectionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
}
inline bool operator==(const ::tokuly::engagement::v1::CreateCollectionRequest& a, const ::tokuly::engagement::v1::CreateCollectionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CreateCollectionRequest& a, const ::tokuly::engagement::v1::CreateCollectionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCollectionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.collection) obj["collection"] = toJsonValue(*value.collection);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCollectionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("collection")) fromJsonValue(json["collection"], out.collection);
}
inline bool operator==(const ::tokuly::engagement::v1::CreateCollectionResponse& a, const ::tokuly::engagement::v1::CreateCollectionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CreateCollectionResponse& a, const ::tokuly::engagement::v1::CreateCollectionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.parent_id.empty()) obj["parentId"] = toJsonValue(value.parent_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (!value.image_asset_id.empty()) obj["imageAssetId"] = toJsonValue(value.image_asset_id);
  if (value.timestamp_seconds) obj["timestampSeconds"] = toJsonValue(*value.timestamp_seconds);
  if (!value.channel_id.empty()) obj["channelId"] = toJsonValue(value.channel_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("parentId")) fromJsonValue(json["parentId"], out.parent_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("imageAssetId")) fromJsonValue(json["imageAssetId"], out.image_asset_id);
  if (json.contains("timestampSeconds")) fromJsonValue(json["timestampSeconds"], out.timestamp_seconds);
  if (json.contains("channelId")) fromJsonValue(json["channelId"], out.channel_id);
}
inline bool operator==(const ::tokuly::engagement::v1::CreateCommentRequest& a, const ::tokuly::engagement::v1::CreateCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CreateCommentRequest& a, const ::tokuly::engagement::v1::CreateCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::CreateCommentResponse& a, const ::tokuly::engagement::v1::CreateCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CreateCommentResponse& a, const ::tokuly::engagement::v1::CreateCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateReportRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.forward_to_remote != 0) obj["forwardToRemote"] = toJsonValue(value.forward_to_remote);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateReportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("forwardToRemote")) fromJsonValue(json["forwardToRemote"], out.forward_to_remote);
}
inline bool operator==(const ::tokuly::engagement::v1::CreateReportRequest& a, const ::tokuly::engagement::v1::CreateReportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CreateReportRequest& a, const ::tokuly::engagement::v1::CreateReportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::CreateReportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.report) obj["report"] = toJsonValue(*value.report);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::CreateReportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("report")) fromJsonValue(json["report"], out.report);
}
inline bool operator==(const ::tokuly::engagement::v1::CreateReportResponse& a, const ::tokuly::engagement::v1::CreateReportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::CreateReportResponse& a, const ::tokuly::engagement::v1::CreateReportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCollectionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.collection_id.empty()) obj["collectionId"] = toJsonValue(value.collection_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCollectionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("collectionId")) fromJsonValue(json["collectionId"], out.collection_id);
}
inline bool operator==(const ::tokuly::engagement::v1::DeleteCollectionRequest& a, const ::tokuly::engagement::v1::DeleteCollectionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCollectionRequest& a, const ::tokuly::engagement::v1::DeleteCollectionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCollectionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCollectionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::engagement::v1::DeleteCollectionResponse& a, const ::tokuly::engagement::v1::DeleteCollectionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCollectionResponse& a, const ::tokuly::engagement::v1::DeleteCollectionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
}
inline bool operator==(const ::tokuly::engagement::v1::DeleteCommentRequest& a, const ::tokuly::engagement::v1::DeleteCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCommentRequest& a, const ::tokuly::engagement::v1::DeleteCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::DeleteCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.removed_count != 0) obj["removedCount"] = toJsonValue(value.removed_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::DeleteCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("removedCount")) fromJsonValue(json["removedCount"], out.removed_count);
}
inline bool operator==(const ::tokuly::engagement::v1::DeleteCommentResponse& a, const ::tokuly::engagement::v1::DeleteCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::DeleteCommentResponse& a, const ::tokuly::engagement::v1::DeleteCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::EmojiCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  if (value.custom) obj["custom"] = toJsonValue(*value.custom);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::EmojiCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
  if (json.contains("custom")) fromJsonValue(json["custom"], out.custom);
}
inline bool operator==(const ::tokuly::engagement::v1::EmojiCount& a, const ::tokuly::engagement::v1::EmojiCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::EmojiCount& a, const ::tokuly::engagement::v1::EmojiCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::EngagementEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_added>(&value.event)) {
    if (alt->value) obj["commentAdded"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_updated>(&value.event)) {
    if (alt->value) obj["commentUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_removed>(&value.event)) {
    if (alt->value) obj["commentRemoved"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_pinned>(&value.event)) {
    if (alt->value) obj["commentPinned"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_counters_changed>(&value.event)) {
    if (alt->value) obj["countersChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_review_queue_changed>(&value.event)) {
    if (alt->value) obj["reviewQueueChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::engagement::v1::EngagementEvent::Oneof_event_reaction_added>(&value.event)) {
    if (alt->value) obj["reactionAdded"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::EngagementEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("commentAdded")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::CommentAdded>();
    fromJsonValue(json["commentAdded"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_added{std::move(tmp)};
  }
  if (json.contains("commentUpdated")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::CommentUpdated>();
    fromJsonValue(json["commentUpdated"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_updated{std::move(tmp)};
  }
  if (json.contains("commentRemoved")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::CommentRemoved>();
    fromJsonValue(json["commentRemoved"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_removed{std::move(tmp)};
  }
  if (json.contains("commentPinned")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::CommentPinned>();
    fromJsonValue(json["commentPinned"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_comment_pinned{std::move(tmp)};
  }
  if (json.contains("countersChanged")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::CountersChanged>();
    fromJsonValue(json["countersChanged"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_counters_changed{std::move(tmp)};
  }
  if (json.contains("reviewQueueChanged")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::ReviewQueueChanged>();
    fromJsonValue(json["reviewQueueChanged"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_review_queue_changed{std::move(tmp)};
  }
  if (json.contains("reactionAdded")) {
    auto tmp = std::make_unique<::tokuly::engagement::v1::ReactionAdded>();
    fromJsonValue(json["reactionAdded"], *tmp);
    out.event = ::tokuly::engagement::v1::EngagementEvent::Oneof_event_reaction_added{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::engagement::v1::EngagementEvent& a, const ::tokuly::engagement::v1::EngagementEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::EngagementEvent& a, const ::tokuly::engagement::v1::EngagementEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
}
inline bool operator==(const ::tokuly::engagement::v1::GetCommentRequest& a, const ::tokuly::engagement::v1::GetCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetCommentRequest& a, const ::tokuly::engagement::v1::GetCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  if (value.parent) obj["parent"] = toJsonValue(*value.parent);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
  if (json.contains("parent")) fromJsonValue(json["parent"], out.parent);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::engagement::v1::GetCommentResponse& a, const ::tokuly::engagement::v1::GetCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetCommentResponse& a, const ::tokuly::engagement::v1::GetCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetEngagementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetEngagementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::engagement::v1::GetEngagementRequest& a, const ::tokuly::engagement::v1::GetEngagementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetEngagementRequest& a, const ::tokuly::engagement::v1::GetEngagementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetEngagementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.engagement) obj["engagement"] = toJsonValue(*value.engagement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetEngagementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("engagement")) fromJsonValue(json["engagement"], out.engagement);
}
inline bool operator==(const ::tokuly::engagement::v1::GetEngagementResponse& a, const ::tokuly::engagement::v1::GetEngagementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetEngagementResponse& a, const ::tokuly::engagement::v1::GetEngagementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetModerationSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetModerationSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::engagement::v1::GetModerationSettingsRequest& a, const ::tokuly::engagement::v1::GetModerationSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetModerationSettingsRequest& a, const ::tokuly::engagement::v1::GetModerationSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetModerationSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetModerationSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::engagement::v1::GetModerationSettingsResponse& a, const ::tokuly::engagement::v1::GetModerationSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetModerationSettingsResponse& a, const ::tokuly::engagement::v1::GetModerationSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetReactionSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetReactionSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::engagement::v1::GetReactionSettingsRequest& a, const ::tokuly::engagement::v1::GetReactionSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetReactionSettingsRequest& a, const ::tokuly::engagement::v1::GetReactionSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetReactionSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetReactionSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::engagement::v1::GetReactionSettingsResponse& a, const ::tokuly::engagement::v1::GetReactionSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetReactionSettingsResponse& a, const ::tokuly::engagement::v1::GetReactionSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetShareStatsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetShareStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::engagement::v1::GetShareStatsRequest& a, const ::tokuly::engagement::v1::GetShareStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetShareStatsRequest& a, const ::tokuly::engagement::v1::GetShareStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::GetShareStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share_count != 0) obj["shareCount"] = toJsonValue(value.share_count);
  if (!value.targets.empty()) obj["targets"] = toJsonValue(value.targets);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::GetShareStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareCount")) fromJsonValue(json["shareCount"], out.share_count);
  if (json.contains("targets")) fromJsonValue(json["targets"], out.targets);
}
inline bool operator==(const ::tokuly::engagement::v1::GetShareStatsResponse& a, const ::tokuly::engagement::v1::GetShareStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::GetShareStatsResponse& a, const ::tokuly::engagement::v1::GetShareStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::HideCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::HideCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
}
inline bool operator==(const ::tokuly::engagement::v1::HideCommentRequest& a, const ::tokuly::engagement::v1::HideCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::HideCommentRequest& a, const ::tokuly::engagement::v1::HideCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::HideCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::HideCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::HideCommentResponse& a, const ::tokuly::engagement::v1::HideCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::HideCommentResponse& a, const ::tokuly::engagement::v1::HideCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBlockedCommentersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& a, const ::tokuly::engagement::v1::ListBlockedCommentersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& a, const ::tokuly::engagement::v1::ListBlockedCommentersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBlockedCommentersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.commenters.empty()) obj["commenters"] = toJsonValue(value.commenters);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBlockedCommentersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commenters")) fromJsonValue(json["commenters"], out.commenters);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListBlockedCommentersResponse& a, const ::tokuly::engagement::v1::ListBlockedCommentersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListBlockedCommentersResponse& a, const ::tokuly::engagement::v1::ListBlockedCommentersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBookmarksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.collection_id.empty()) obj["collectionId"] = toJsonValue(value.collection_id);
  if (static_cast<int32_t>(value.subject_type) != 0) obj["subjectType"] = toJsonValue(value.subject_type);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBookmarksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("collectionId")) fromJsonValue(json["collectionId"], out.collection_id);
  if (json.contains("subjectType")) fromJsonValue(json["subjectType"], out.subject_type);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListBookmarksRequest& a, const ::tokuly::engagement::v1::ListBookmarksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListBookmarksRequest& a, const ::tokuly::engagement::v1::ListBookmarksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListBookmarksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bookmarks.empty()) obj["bookmarks"] = toJsonValue(value.bookmarks);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListBookmarksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bookmarks")) fromJsonValue(json["bookmarks"], out.bookmarks);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListBookmarksResponse& a, const ::tokuly::engagement::v1::ListBookmarksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListBookmarksResponse& a, const ::tokuly::engagement::v1::ListBookmarksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCollectionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCollectionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::engagement::v1::ListCollectionsRequest& a, const ::tokuly::engagement::v1::ListCollectionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListCollectionsRequest& a, const ::tokuly::engagement::v1::ListCollectionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCollectionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.collections.empty()) obj["collections"] = toJsonValue(value.collections);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCollectionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("collections")) fromJsonValue(json["collections"], out.collections);
}
inline bool operator==(const ::tokuly::engagement::v1::ListCollectionsResponse& a, const ::tokuly::engagement::v1::ListCollectionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListCollectionsResponse& a, const ::tokuly::engagement::v1::ListCollectionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCommentsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCommentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListCommentsRequest& a, const ::tokuly::engagement::v1::ListCommentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListCommentsRequest& a, const ::tokuly::engagement::v1::ListCommentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListCommentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comments.empty()) obj["comments"] = toJsonValue(value.comments);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.total_count != 0) obj["totalCount"] = toJsonValue(value.total_count);
  if (value.comments_enabled != 0) obj["commentsEnabled"] = toJsonValue(value.comments_enabled);
  if (value.viewer_can_moderate != 0) obj["viewerCanModerate"] = toJsonValue(value.viewer_can_moderate);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListCommentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comments")) fromJsonValue(json["comments"], out.comments);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("totalCount")) fromJsonValue(json["totalCount"], out.total_count);
  if (json.contains("commentsEnabled")) fromJsonValue(json["commentsEnabled"], out.comments_enabled);
  if (json.contains("viewerCanModerate")) fromJsonValue(json["viewerCanModerate"], out.viewer_can_moderate);
}
inline bool operator==(const ::tokuly::engagement::v1::ListCommentsResponse& a, const ::tokuly::engagement::v1::ListCommentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListCommentsResponse& a, const ::tokuly::engagement::v1::ListCommentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyCommentsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyCommentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListMyCommentsRequest& a, const ::tokuly::engagement::v1::ListMyCommentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListMyCommentsRequest& a, const ::tokuly::engagement::v1::ListMyCommentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyCommentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comments.empty()) obj["comments"] = toJsonValue(value.comments);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyCommentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comments")) fromJsonValue(json["comments"], out.comments);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListMyCommentsResponse& a, const ::tokuly::engagement::v1::ListMyCommentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListMyCommentsResponse& a, const ::tokuly::engagement::v1::ListMyCommentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReactionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.subject_type) != 0) obj["subjectType"] = toJsonValue(value.subject_type);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReactionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjectType")) fromJsonValue(json["subjectType"], out.subject_type);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListMyReactionsRequest& a, const ::tokuly::engagement::v1::ListMyReactionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReactionsRequest& a, const ::tokuly::engagement::v1::ListMyReactionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReactionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subjects.empty()) obj["subjects"] = toJsonValue(value.subjects);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReactionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjects")) fromJsonValue(json["subjects"], out.subjects);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListMyReactionsResponse& a, const ::tokuly::engagement::v1::ListMyReactionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReactionsResponse& a, const ::tokuly::engagement::v1::ListMyReactionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReportsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReportsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListMyReportsRequest& a, const ::tokuly::engagement::v1::ListMyReportsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReportsRequest& a, const ::tokuly::engagement::v1::ListMyReportsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListMyReportsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reports.empty()) obj["reports"] = toJsonValue(value.reports);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListMyReportsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reports")) fromJsonValue(json["reports"], out.reports);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListMyReportsResponse& a, const ::tokuly::engagement::v1::ListMyReportsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListMyReportsResponse& a, const ::tokuly::engagement::v1::ListMyReportsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReactionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReactionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListReactionsRequest& a, const ::tokuly::engagement::v1::ListReactionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListReactionsRequest& a, const ::tokuly::engagement::v1::ListReactionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReactionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reactors.empty()) obj["reactors"] = toJsonValue(value.reactors);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReactionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactors")) fromJsonValue(json["reactors"], out.reactors);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListReactionsResponse& a, const ::tokuly::engagement::v1::ListReactionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListReactionsResponse& a, const ::tokuly::engagement::v1::ListReactionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (!value.author_of_comment_id.empty()) obj["authorOfCommentId"] = toJsonValue(value.author_of_comment_id);
  if (static_cast<int32_t>(value.author_kind) != 0) obj["authorKind"] = toJsonValue(value.author_kind);
  if (value.created_after.seconds != 0 || value.created_after.nanos != 0) obj["createdAfter"] = toJsonValue(value.created_after);
  if (value.created_before.seconds != 0 || value.created_before.nanos != 0) obj["createdBefore"] = toJsonValue(value.created_before);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReceivedCommentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("authorOfCommentId")) fromJsonValue(json["authorOfCommentId"], out.author_of_comment_id);
  if (json.contains("authorKind")) fromJsonValue(json["authorKind"], out.author_kind);
  if (json.contains("createdAfter")) fromJsonValue(json["createdAfter"], out.created_after);
  if (json.contains("createdBefore")) fromJsonValue(json["createdBefore"], out.created_before);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& a, const ::tokuly::engagement::v1::ListReceivedCommentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& a, const ::tokuly::engagement::v1::ListReceivedCommentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListReceivedCommentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comments.empty()) obj["comments"] = toJsonValue(value.comments);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.held_count != 0) obj["heldCount"] = toJsonValue(value.held_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListReceivedCommentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comments")) fromJsonValue(json["comments"], out.comments);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("heldCount")) fromJsonValue(json["heldCount"], out.held_count);
}
inline bool operator==(const ::tokuly::engagement::v1::ListReceivedCommentsResponse& a, const ::tokuly::engagement::v1::ListReceivedCommentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListReceivedCommentsResponse& a, const ::tokuly::engagement::v1::ListReceivedCommentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListRepliesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListRepliesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListRepliesRequest& a, const ::tokuly::engagement::v1::ListRepliesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListRepliesRequest& a, const ::tokuly::engagement::v1::ListRepliesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ListRepliesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.replies.empty()) obj["replies"] = toJsonValue(value.replies);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ListRepliesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replies")) fromJsonValue(json["replies"], out.replies);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::engagement::v1::ListRepliesResponse& a, const ::tokuly::engagement::v1::ListRepliesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ListRepliesResponse& a, const ::tokuly::engagement::v1::ListRepliesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ModerationSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.hold_all != 0) obj["holdAll"] = toJsonValue(value.hold_all);
  if (value.hold_links != 0) obj["holdLinks"] = toJsonValue(value.hold_links);
  if (!value.blocked_words.empty()) obj["blockedWords"] = toJsonValue(value.blocked_words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ModerationSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("holdAll")) fromJsonValue(json["holdAll"], out.hold_all);
  if (json.contains("holdLinks")) fromJsonValue(json["holdLinks"], out.hold_links);
  if (json.contains("blockedWords")) fromJsonValue(json["blockedWords"], out.blocked_words);
}
inline bool operator==(const ::tokuly::engagement::v1::ModerationSettings& a, const ::tokuly::engagement::v1::ModerationSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ModerationSettings& a, const ::tokuly::engagement::v1::ModerationSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::PinCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::PinCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
}
inline bool operator==(const ::tokuly::engagement::v1::PinCommentRequest& a, const ::tokuly::engagement::v1::PinCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::PinCommentRequest& a, const ::tokuly::engagement::v1::PinCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::PinCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::PinCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::PinCommentResponse& a, const ::tokuly::engagement::v1::PinCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::PinCommentResponse& a, const ::tokuly::engagement::v1::PinCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactedSubject& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  if (value.reacted_at.seconds != 0 || value.reacted_at.nanos != 0) obj["reactedAt"] = toJsonValue(value.reacted_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactedSubject& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
  if (json.contains("reactedAt")) fromJsonValue(json["reactedAt"], out.reacted_at);
}
inline bool operator==(const ::tokuly::engagement::v1::ReactedSubject& a, const ::tokuly::engagement::v1::ReactedSubject& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReactedSubject& a, const ::tokuly::engagement::v1::ReactedSubject& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Reaction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.custom) obj["custom"] = toJsonValue(*value.custom);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Reaction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("custom")) fromJsonValue(json["custom"], out.custom);
}
inline bool operator==(const ::tokuly::engagement::v1::Reaction& a, const ::tokuly::engagement::v1::Reaction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::Reaction& a, const ::tokuly::engagement::v1::Reaction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionAdded& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionAdded& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
}
inline bool operator==(const ::tokuly::engagement::v1::ReactionAdded& a, const ::tokuly::engagement::v1::ReactionAdded& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReactionAdded& a, const ::tokuly::engagement::v1::ReactionAdded& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionEmoji& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (!value.static_url.empty()) obj["staticUrl"] = toJsonValue(value.static_url);
  if (value.animated != 0) obj["animated"] = toJsonValue(value.animated);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionEmoji& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("staticUrl")) fromJsonValue(json["staticUrl"], out.static_url);
  if (json.contains("animated")) fromJsonValue(json["animated"], out.animated);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
}
inline bool operator==(const ::tokuly::engagement::v1::ReactionEmoji& a, const ::tokuly::engagement::v1::ReactionEmoji& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReactionEmoji& a, const ::tokuly::engagement::v1::ReactionEmoji& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionRules& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.emoji != 0) obj["emoji"] = toJsonValue(value.emoji);
  if (value.multiple != 0) obj["multiple"] = toJsonValue(value.multiple);
  if (value.max_per_person != 0) obj["maxPerPerson"] = toJsonValue(value.max_per_person);
  if (value.max_distinct_emoji != 0) obj["maxDistinctEmoji"] = toJsonValue(value.max_distinct_emoji);
  if (value.custom_emoji != 0) obj["customEmoji"] = toJsonValue(value.custom_emoji);
  if (value.sensitive_emoji != 0) obj["sensitiveEmoji"] = toJsonValue(value.sensitive_emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionRules& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("multiple")) fromJsonValue(json["multiple"], out.multiple);
  if (json.contains("maxPerPerson")) fromJsonValue(json["maxPerPerson"], out.max_per_person);
  if (json.contains("maxDistinctEmoji")) fromJsonValue(json["maxDistinctEmoji"], out.max_distinct_emoji);
  if (json.contains("customEmoji")) fromJsonValue(json["customEmoji"], out.custom_emoji);
  if (json.contains("sensitiveEmoji")) fromJsonValue(json["sensitiveEmoji"], out.sensitive_emoji);
}
inline bool operator==(const ::tokuly::engagement::v1::ReactionRules& a, const ::tokuly::engagement::v1::ReactionRules& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReactionRules& a, const ::tokuly::engagement::v1::ReactionRules& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.custom_emoji != 0) obj["customEmoji"] = toJsonValue(value.custom_emoji);
  if (value.sensitive_emoji != 0) obj["sensitiveEmoji"] = toJsonValue(value.sensitive_emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("customEmoji")) fromJsonValue(json["customEmoji"], out.custom_emoji);
  if (json.contains("sensitiveEmoji")) fromJsonValue(json["sensitiveEmoji"], out.sensitive_emoji);
}
inline bool operator==(const ::tokuly::engagement::v1::ReactionSettings& a, const ::tokuly::engagement::v1::ReactionSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReactionSettings& a, const ::tokuly::engagement::v1::ReactionSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReactionSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.dislike_count != 0) obj["dislikeCount"] = toJsonValue(value.dislike_count);
  if (!value.emoji_counts.empty()) obj["emojiCounts"] = toJsonValue(value.emoji_counts);
  if (value.emoji_total != 0) obj["emojiTotal"] = toJsonValue(value.emoji_total);
  if (value.distinct_emoji != 0) obj["distinctEmoji"] = toJsonValue(value.distinct_emoji);
  if (value.viewer_reaction) obj["viewerReaction"] = toJsonValue(*value.viewer_reaction);
  if (!value.viewer_reactions.empty()) obj["viewerReactions"] = toJsonValue(value.viewer_reactions);
  if (value.rules) obj["rules"] = toJsonValue(*value.rules);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReactionSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("dislikeCount")) fromJsonValue(json["dislikeCount"], out.dislike_count);
  if (json.contains("emojiCounts")) fromJsonValue(json["emojiCounts"], out.emoji_counts);
  if (json.contains("emojiTotal")) fromJsonValue(json["emojiTotal"], out.emoji_total);
  if (json.contains("distinctEmoji")) fromJsonValue(json["distinctEmoji"], out.distinct_emoji);
  if (json.contains("viewerReaction")) fromJsonValue(json["viewerReaction"], out.viewer_reaction);
  if (json.contains("viewerReactions")) fromJsonValue(json["viewerReactions"], out.viewer_reactions);
  if (json.contains("rules")) fromJsonValue(json["rules"], out.rules);
}
inline bool operator==(const ::tokuly::engagement::v1::ReactionSummary& a, const ::tokuly::engagement::v1::ReactionSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReactionSummary& a, const ::tokuly::engagement::v1::ReactionSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Reactor& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  if (value.reacted_at.seconds != 0 || value.reacted_at.nanos != 0) obj["reactedAt"] = toJsonValue(value.reacted_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Reactor& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
  if (json.contains("reactedAt")) fromJsonValue(json["reactedAt"], out.reacted_at);
}
inline bool operator==(const ::tokuly::engagement::v1::Reactor& a, const ::tokuly::engagement::v1::Reactor& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::Reactor& a, const ::tokuly::engagement::v1::Reactor& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RecordShareRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (static_cast<int32_t>(value.target) != 0) obj["target"] = toJsonValue(value.target);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RecordShareRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
}
inline bool operator==(const ::tokuly::engagement::v1::RecordShareRequest& a, const ::tokuly::engagement::v1::RecordShareRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::RecordShareRequest& a, const ::tokuly::engagement::v1::RecordShareRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RecordShareResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share_count != 0) obj["shareCount"] = toJsonValue(value.share_count);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RecordShareResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareCount")) fromJsonValue(json["shareCount"], out.share_count);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::engagement::v1::RecordShareResponse& a, const ::tokuly::engagement::v1::RecordShareResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::RecordShareResponse& a, const ::tokuly::engagement::v1::RecordShareResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveBookmarkRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.collection_id.empty()) obj["collectionId"] = toJsonValue(value.collection_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveBookmarkRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("collectionId")) fromJsonValue(json["collectionId"], out.collection_id);
}
inline bool operator==(const ::tokuly::engagement::v1::RemoveBookmarkRequest& a, const ::tokuly::engagement::v1::RemoveBookmarkRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::RemoveBookmarkRequest& a, const ::tokuly::engagement::v1::RemoveBookmarkRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveBookmarkResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bookmarked != 0) obj["bookmarked"] = toJsonValue(value.bookmarked);
  if (value.bookmark_count != 0) obj["bookmarkCount"] = toJsonValue(value.bookmark_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveBookmarkResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bookmarked")) fromJsonValue(json["bookmarked"], out.bookmarked);
  if (json.contains("bookmarkCount")) fromJsonValue(json["bookmarkCount"], out.bookmark_count);
}
inline bool operator==(const ::tokuly::engagement::v1::RemoveBookmarkResponse& a, const ::tokuly::engagement::v1::RemoveBookmarkResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::RemoveBookmarkResponse& a, const ::tokuly::engagement::v1::RemoveBookmarkResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
}
inline bool operator==(const ::tokuly::engagement::v1::RemoveReactionRequest& a, const ::tokuly::engagement::v1::RemoveReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::RemoveReactionRequest& a, const ::tokuly::engagement::v1::RemoveReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::RemoveReactionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reactions) obj["reactions"] = toJsonValue(*value.reactions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::RemoveReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
}
inline bool operator==(const ::tokuly::engagement::v1::RemoveReactionResponse& a, const ::tokuly::engagement::v1::RemoveReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::RemoveReactionResponse& a, const ::tokuly::engagement::v1::RemoveReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::Report& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.subject_title.empty()) obj["subjectTitle"] = toJsonValue(value.subject_title);
  if (!value.subject_path.empty()) obj["subjectPath"] = toJsonValue(value.subject_path);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.resolved_at.seconds != 0 || value.resolved_at.nanos != 0) obj["resolvedAt"] = toJsonValue(value.resolved_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::Report& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("subjectTitle")) fromJsonValue(json["subjectTitle"], out.subject_title);
  if (json.contains("subjectPath")) fromJsonValue(json["subjectPath"], out.subject_path);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("resolvedAt")) fromJsonValue(json["resolvedAt"], out.resolved_at);
}
inline bool operator==(const ::tokuly::engagement::v1::Report& a, const ::tokuly::engagement::v1::Report& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::Report& a, const ::tokuly::engagement::v1::Report& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ReviewQueueChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.held_count != 0) obj["heldCount"] = toJsonValue(value.held_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ReviewQueueChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("heldCount")) fromJsonValue(json["heldCount"], out.held_count);
}
inline bool operator==(const ::tokuly::engagement::v1::ReviewQueueChanged& a, const ::tokuly::engagement::v1::ReviewQueueChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ReviewQueueChanged& a, const ::tokuly::engagement::v1::ReviewQueueChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetCommentHeartRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (value.hearted != 0) obj["hearted"] = toJsonValue(value.hearted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetCommentHeartRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("hearted")) fromJsonValue(json["hearted"], out.hearted);
}
inline bool operator==(const ::tokuly::engagement::v1::SetCommentHeartRequest& a, const ::tokuly::engagement::v1::SetCommentHeartRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::SetCommentHeartRequest& a, const ::tokuly::engagement::v1::SetCommentHeartRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetCommentHeartResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetCommentHeartResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::SetCommentHeartResponse& a, const ::tokuly::engagement::v1::SetCommentHeartResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::SetCommentHeartResponse& a, const ::tokuly::engagement::v1::SetCommentHeartResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.reaction) obj["reaction"] = toJsonValue(*value.reaction);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
}
inline bool operator==(const ::tokuly::engagement::v1::SetReactionRequest& a, const ::tokuly::engagement::v1::SetReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::SetReactionRequest& a, const ::tokuly::engagement::v1::SetReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SetReactionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reactions) obj["reactions"] = toJsonValue(*value.reactions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SetReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
}
inline bool operator==(const ::tokuly::engagement::v1::SetReactionResponse& a, const ::tokuly::engagement::v1::SetReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::SetReactionResponse& a, const ::tokuly::engagement::v1::SetReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::ShareTargetCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.target) != 0) obj["target"] = toJsonValue(value.target);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::ShareTargetCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("target")) fromJsonValue(json["target"], out.target);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::engagement::v1::ShareTargetCount& a, const ::tokuly::engagement::v1::ShareTargetCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::ShareTargetCount& a, const ::tokuly::engagement::v1::ShareTargetCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SubjectEngagement& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.requested_id.empty()) obj["requestedId"] = toJsonValue(value.requested_id);
  if (value.reactions) obj["reactions"] = toJsonValue(*value.reactions);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (value.bookmark_count != 0) obj["bookmarkCount"] = toJsonValue(value.bookmark_count);
  if (value.share_count != 0) obj["shareCount"] = toJsonValue(value.share_count);
  if (value.bookmarked != 0) obj["bookmarked"] = toJsonValue(value.bookmarked);
  if (value.interactions_enabled != 0) obj["interactionsEnabled"] = toJsonValue(value.interactions_enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SubjectEngagement& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("requestedId")) fromJsonValue(json["requestedId"], out.requested_id);
  if (json.contains("reactions")) fromJsonValue(json["reactions"], out.reactions);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("bookmarkCount")) fromJsonValue(json["bookmarkCount"], out.bookmark_count);
  if (json.contains("shareCount")) fromJsonValue(json["shareCount"], out.share_count);
  if (json.contains("bookmarked")) fromJsonValue(json["bookmarked"], out.bookmarked);
  if (json.contains("interactionsEnabled")) fromJsonValue(json["interactionsEnabled"], out.interactions_enabled);
}
inline bool operator==(const ::tokuly::engagement::v1::SubjectEngagement& a, const ::tokuly::engagement::v1::SubjectEngagement& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::SubjectEngagement& a, const ::tokuly::engagement::v1::SubjectEngagement& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::SubjectPreview& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::SubjectPreview& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
}
inline bool operator==(const ::tokuly::engagement::v1::SubjectPreview& a, const ::tokuly::engagement::v1::SubjectPreview& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::SubjectPreview& a, const ::tokuly::engagement::v1::SubjectPreview& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnblockCommenterRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.block_id.empty()) obj["blockId"] = toJsonValue(value.block_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnblockCommenterRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("blockId")) fromJsonValue(json["blockId"], out.block_id);
}
inline bool operator==(const ::tokuly::engagement::v1::UnblockCommenterRequest& a, const ::tokuly::engagement::v1::UnblockCommenterRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UnblockCommenterRequest& a, const ::tokuly::engagement::v1::UnblockCommenterRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnblockCommenterResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnblockCommenterResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::engagement::v1::UnblockCommenterResponse& a, const ::tokuly::engagement::v1::UnblockCommenterResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UnblockCommenterResponse& a, const ::tokuly::engagement::v1::UnblockCommenterResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnpinCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnpinCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
}
inline bool operator==(const ::tokuly::engagement::v1::UnpinCommentRequest& a, const ::tokuly::engagement::v1::UnpinCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UnpinCommentRequest& a, const ::tokuly::engagement::v1::UnpinCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UnpinCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UnpinCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::UnpinCommentResponse& a, const ::tokuly::engagement::v1::UnpinCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UnpinCommentResponse& a, const ::tokuly::engagement::v1::UnpinCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCollectionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.collection_id.empty()) obj["collectionId"] = toJsonValue(value.collection_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCollectionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("collectionId")) fromJsonValue(json["collectionId"], out.collection_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateCollectionRequest& a, const ::tokuly::engagement::v1::UpdateCollectionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCollectionRequest& a, const ::tokuly::engagement::v1::UpdateCollectionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCollectionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.collection) obj["collection"] = toJsonValue(*value.collection);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCollectionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("collection")) fromJsonValue(json["collection"], out.collection);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateCollectionResponse& a, const ::tokuly::engagement::v1::UpdateCollectionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCollectionResponse& a, const ::tokuly::engagement::v1::UpdateCollectionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCommentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.comment_id.empty()) obj["commentId"] = toJsonValue(value.comment_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCommentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("commentId")) fromJsonValue(json["commentId"], out.comment_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateCommentRequest& a, const ::tokuly::engagement::v1::UpdateCommentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCommentRequest& a, const ::tokuly::engagement::v1::UpdateCommentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateCommentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.comment) obj["comment"] = toJsonValue(*value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateCommentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateCommentResponse& a, const ::tokuly::engagement::v1::UpdateCommentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateCommentResponse& a, const ::tokuly::engagement::v1::UpdateCommentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateModerationSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& a, const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& a, const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateModerationSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& a, const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& a, const ::tokuly::engagement::v1::UpdateModerationSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateReactionSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& a, const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& a, const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::engagement::v1::UpdateReactionSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& a, const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& a, const ::tokuly::engagement::v1::UpdateReactionSettingsResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

