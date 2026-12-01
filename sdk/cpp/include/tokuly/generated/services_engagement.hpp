// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/engagement/v1/engagement.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_engagement.hpp"

namespace tokuly {
namespace engagement {
namespace v1 {
// tokuly.engagement.v1.BookmarkService — 7 RPCs.
class BookmarkServiceClient {
 public:
  explicit BookmarkServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.engagement.v1.BookmarkService"; }

  ::tokuly::engagement::v1::AddBookmarkResponse addBookmark(const ::tokuly::engagement::v1::AddBookmarkRequest& request) {
    return client_.call<::tokuly::engagement::v1::AddBookmarkRequest, ::tokuly::engagement::v1::AddBookmarkResponse>("/tokuly.engagement.v1.BookmarkService/AddBookmark", request);
  }
  ::tokuly::engagement::v1::RemoveBookmarkResponse removeBookmark(const ::tokuly::engagement::v1::RemoveBookmarkRequest& request) {
    return client_.call<::tokuly::engagement::v1::RemoveBookmarkRequest, ::tokuly::engagement::v1::RemoveBookmarkResponse>("/tokuly.engagement.v1.BookmarkService/RemoveBookmark", request);
  }
  ::tokuly::engagement::v1::ListBookmarksResponse listBookmarks(const ::tokuly::engagement::v1::ListBookmarksRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListBookmarksRequest, ::tokuly::engagement::v1::ListBookmarksResponse>("/tokuly.engagement.v1.BookmarkService/ListBookmarks", request);
  }
  ::tokuly::engagement::v1::ListCollectionsResponse listCollections(const ::tokuly::engagement::v1::ListCollectionsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListCollectionsRequest, ::tokuly::engagement::v1::ListCollectionsResponse>("/tokuly.engagement.v1.BookmarkService/ListCollections", request);
  }
  ::tokuly::engagement::v1::CreateCollectionResponse createCollection(const ::tokuly::engagement::v1::CreateCollectionRequest& request) {
    return client_.call<::tokuly::engagement::v1::CreateCollectionRequest, ::tokuly::engagement::v1::CreateCollectionResponse>("/tokuly.engagement.v1.BookmarkService/CreateCollection", request);
  }
  ::tokuly::engagement::v1::UpdateCollectionResponse updateCollection(const ::tokuly::engagement::v1::UpdateCollectionRequest& request) {
    return client_.call<::tokuly::engagement::v1::UpdateCollectionRequest, ::tokuly::engagement::v1::UpdateCollectionResponse>("/tokuly.engagement.v1.BookmarkService/UpdateCollection", request);
  }
  ::tokuly::engagement::v1::DeleteCollectionResponse deleteCollection(const ::tokuly::engagement::v1::DeleteCollectionRequest& request) {
    return client_.call<::tokuly::engagement::v1::DeleteCollectionRequest, ::tokuly::engagement::v1::DeleteCollectionResponse>("/tokuly.engagement.v1.BookmarkService/DeleteCollection", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

namespace tokuly {
namespace engagement {
namespace v1 {
// tokuly.engagement.v1.CommentModerationService — 8 RPCs.
class CommentModerationServiceClient {
 public:
  explicit CommentModerationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.engagement.v1.CommentModerationService"; }

  ::tokuly::engagement::v1::ListReceivedCommentsResponse listReceivedComments(const ::tokuly::engagement::v1::ListReceivedCommentsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListReceivedCommentsRequest, ::tokuly::engagement::v1::ListReceivedCommentsResponse>("/tokuly.engagement.v1.CommentModerationService/ListReceivedComments", request);
  }
  ::tokuly::engagement::v1::ApproveCommentResponse approveComment(const ::tokuly::engagement::v1::ApproveCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::ApproveCommentRequest, ::tokuly::engagement::v1::ApproveCommentResponse>("/tokuly.engagement.v1.CommentModerationService/ApproveComment", request);
  }
  ::tokuly::engagement::v1::HideCommentResponse hideComment(const ::tokuly::engagement::v1::HideCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::HideCommentRequest, ::tokuly::engagement::v1::HideCommentResponse>("/tokuly.engagement.v1.CommentModerationService/HideComment", request);
  }
  ::tokuly::engagement::v1::GetModerationSettingsResponse getModerationSettings(const ::tokuly::engagement::v1::GetModerationSettingsRequest& request) {
    return client_.call<::tokuly::engagement::v1::GetModerationSettingsRequest, ::tokuly::engagement::v1::GetModerationSettingsResponse>("/tokuly.engagement.v1.CommentModerationService/GetModerationSettings", request);
  }
  ::tokuly::engagement::v1::UpdateModerationSettingsResponse updateModerationSettings(const ::tokuly::engagement::v1::UpdateModerationSettingsRequest& request) {
    return client_.call<::tokuly::engagement::v1::UpdateModerationSettingsRequest, ::tokuly::engagement::v1::UpdateModerationSettingsResponse>("/tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings", request);
  }
  ::tokuly::engagement::v1::BlockCommenterResponse blockCommenter(const ::tokuly::engagement::v1::BlockCommenterRequest& request) {
    return client_.call<::tokuly::engagement::v1::BlockCommenterRequest, ::tokuly::engagement::v1::BlockCommenterResponse>("/tokuly.engagement.v1.CommentModerationService/BlockCommenter", request);
  }
  ::tokuly::engagement::v1::UnblockCommenterResponse unblockCommenter(const ::tokuly::engagement::v1::UnblockCommenterRequest& request) {
    return client_.call<::tokuly::engagement::v1::UnblockCommenterRequest, ::tokuly::engagement::v1::UnblockCommenterResponse>("/tokuly.engagement.v1.CommentModerationService/UnblockCommenter", request);
  }
  ::tokuly::engagement::v1::ListBlockedCommentersResponse listBlockedCommenters(const ::tokuly::engagement::v1::ListBlockedCommentersRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListBlockedCommentersRequest, ::tokuly::engagement::v1::ListBlockedCommentersResponse>("/tokuly.engagement.v1.CommentModerationService/ListBlockedCommenters", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

namespace tokuly {
namespace engagement {
namespace v1 {
// tokuly.engagement.v1.CommentService — 10 RPCs.
class CommentServiceClient {
 public:
  explicit CommentServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.engagement.v1.CommentService"; }

  ::tokuly::engagement::v1::ListCommentsResponse listComments(const ::tokuly::engagement::v1::ListCommentsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListCommentsRequest, ::tokuly::engagement::v1::ListCommentsResponse>("/tokuly.engagement.v1.CommentService/ListComments", request);
  }
  ::tokuly::engagement::v1::ListRepliesResponse listReplies(const ::tokuly::engagement::v1::ListRepliesRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListRepliesRequest, ::tokuly::engagement::v1::ListRepliesResponse>("/tokuly.engagement.v1.CommentService/ListReplies", request);
  }
  ::tokuly::engagement::v1::GetCommentResponse getComment(const ::tokuly::engagement::v1::GetCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::GetCommentRequest, ::tokuly::engagement::v1::GetCommentResponse>("/tokuly.engagement.v1.CommentService/GetComment", request);
  }
  ::tokuly::engagement::v1::CreateCommentResponse createComment(const ::tokuly::engagement::v1::CreateCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::CreateCommentRequest, ::tokuly::engagement::v1::CreateCommentResponse>("/tokuly.engagement.v1.CommentService/CreateComment", request);
  }
  ::tokuly::engagement::v1::UpdateCommentResponse updateComment(const ::tokuly::engagement::v1::UpdateCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::UpdateCommentRequest, ::tokuly::engagement::v1::UpdateCommentResponse>("/tokuly.engagement.v1.CommentService/UpdateComment", request);
  }
  ::tokuly::engagement::v1::DeleteCommentResponse deleteComment(const ::tokuly::engagement::v1::DeleteCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::DeleteCommentRequest, ::tokuly::engagement::v1::DeleteCommentResponse>("/tokuly.engagement.v1.CommentService/DeleteComment", request);
  }
  ::tokuly::engagement::v1::PinCommentResponse pinComment(const ::tokuly::engagement::v1::PinCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::PinCommentRequest, ::tokuly::engagement::v1::PinCommentResponse>("/tokuly.engagement.v1.CommentService/PinComment", request);
  }
  ::tokuly::engagement::v1::UnpinCommentResponse unpinComment(const ::tokuly::engagement::v1::UnpinCommentRequest& request) {
    return client_.call<::tokuly::engagement::v1::UnpinCommentRequest, ::tokuly::engagement::v1::UnpinCommentResponse>("/tokuly.engagement.v1.CommentService/UnpinComment", request);
  }
  ::tokuly::engagement::v1::SetCommentHeartResponse setCommentHeart(const ::tokuly::engagement::v1::SetCommentHeartRequest& request) {
    return client_.call<::tokuly::engagement::v1::SetCommentHeartRequest, ::tokuly::engagement::v1::SetCommentHeartResponse>("/tokuly.engagement.v1.CommentService/SetCommentHeart", request);
  }
  ::tokuly::engagement::v1::ListMyCommentsResponse listMyComments(const ::tokuly::engagement::v1::ListMyCommentsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListMyCommentsRequest, ::tokuly::engagement::v1::ListMyCommentsResponse>("/tokuly.engagement.v1.CommentService/ListMyComments", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

namespace tokuly {
namespace engagement {
namespace v1 {
// tokuly.engagement.v1.EngagementService — 4 RPCs.
class EngagementServiceClient {
 public:
  explicit EngagementServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.engagement.v1.EngagementService"; }

  ::tokuly::engagement::v1::GetEngagementResponse getEngagement(const ::tokuly::engagement::v1::GetEngagementRequest& request) {
    return client_.call<::tokuly::engagement::v1::GetEngagementRequest, ::tokuly::engagement::v1::GetEngagementResponse>("/tokuly.engagement.v1.EngagementService/GetEngagement", request);
  }
  ::tokuly::engagement::v1::BatchGetEngagementResponse batchGetEngagement(const ::tokuly::engagement::v1::BatchGetEngagementRequest& request) {
    return client_.call<::tokuly::engagement::v1::BatchGetEngagementRequest, ::tokuly::engagement::v1::BatchGetEngagementResponse>("/tokuly.engagement.v1.EngagementService/BatchGetEngagement", request);
  }
  ::tokuly::engagement::v1::RecordShareResponse recordShare(const ::tokuly::engagement::v1::RecordShareRequest& request) {
    return client_.call<::tokuly::engagement::v1::RecordShareRequest, ::tokuly::engagement::v1::RecordShareResponse>("/tokuly.engagement.v1.EngagementService/RecordShare", request);
  }
  ::tokuly::engagement::v1::GetShareStatsResponse getShareStats(const ::tokuly::engagement::v1::GetShareStatsRequest& request) {
    return client_.call<::tokuly::engagement::v1::GetShareStatsRequest, ::tokuly::engagement::v1::GetShareStatsResponse>("/tokuly.engagement.v1.EngagementService/GetShareStats", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

namespace tokuly {
namespace engagement {
namespace v1 {
// tokuly.engagement.v1.ReactionService — 6 RPCs.
class ReactionServiceClient {
 public:
  explicit ReactionServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.engagement.v1.ReactionService"; }

  ::tokuly::engagement::v1::SetReactionResponse setReaction(const ::tokuly::engagement::v1::SetReactionRequest& request) {
    return client_.call<::tokuly::engagement::v1::SetReactionRequest, ::tokuly::engagement::v1::SetReactionResponse>("/tokuly.engagement.v1.ReactionService/SetReaction", request);
  }
  ::tokuly::engagement::v1::RemoveReactionResponse removeReaction(const ::tokuly::engagement::v1::RemoveReactionRequest& request) {
    return client_.call<::tokuly::engagement::v1::RemoveReactionRequest, ::tokuly::engagement::v1::RemoveReactionResponse>("/tokuly.engagement.v1.ReactionService/RemoveReaction", request);
  }
  ::tokuly::engagement::v1::ListReactionsResponse listReactions(const ::tokuly::engagement::v1::ListReactionsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListReactionsRequest, ::tokuly::engagement::v1::ListReactionsResponse>("/tokuly.engagement.v1.ReactionService/ListReactions", request);
  }
  ::tokuly::engagement::v1::ListMyReactionsResponse listMyReactions(const ::tokuly::engagement::v1::ListMyReactionsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListMyReactionsRequest, ::tokuly::engagement::v1::ListMyReactionsResponse>("/tokuly.engagement.v1.ReactionService/ListMyReactions", request);
  }
  ::tokuly::engagement::v1::GetReactionSettingsResponse getReactionSettings(const ::tokuly::engagement::v1::GetReactionSettingsRequest& request) {
    return client_.call<::tokuly::engagement::v1::GetReactionSettingsRequest, ::tokuly::engagement::v1::GetReactionSettingsResponse>("/tokuly.engagement.v1.ReactionService/GetReactionSettings", request);
  }
  ::tokuly::engagement::v1::UpdateReactionSettingsResponse updateReactionSettings(const ::tokuly::engagement::v1::UpdateReactionSettingsRequest& request) {
    return client_.call<::tokuly::engagement::v1::UpdateReactionSettingsRequest, ::tokuly::engagement::v1::UpdateReactionSettingsResponse>("/tokuly.engagement.v1.ReactionService/UpdateReactionSettings", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

namespace tokuly {
namespace engagement {
namespace v1 {
// tokuly.engagement.v1.ReportService — 2 RPCs.
class ReportServiceClient {
 public:
  explicit ReportServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.engagement.v1.ReportService"; }

  ::tokuly::engagement::v1::CreateReportResponse createReport(const ::tokuly::engagement::v1::CreateReportRequest& request) {
    return client_.call<::tokuly::engagement::v1::CreateReportRequest, ::tokuly::engagement::v1::CreateReportResponse>("/tokuly.engagement.v1.ReportService/CreateReport", request);
  }
  ::tokuly::engagement::v1::ListMyReportsResponse listMyReports(const ::tokuly::engagement::v1::ListMyReportsRequest& request) {
    return client_.call<::tokuly::engagement::v1::ListMyReportsRequest, ::tokuly::engagement::v1::ListMyReportsResponse>("/tokuly.engagement.v1.ReportService/ListMyReports", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace engagement
}  // namespace tokuly

