// This is a generated file - do not edit.
//
// Generated from tokuly/engagement/v1/engagement.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'engagement.pb.dart' as $2;
import 'engagement.pbjson.dart';

export 'engagement.pb.dart';

abstract class CommentServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListCommentsResponse> listComments(
      $pb.ServerContext ctx, $2.ListCommentsRequest request);
  $async.Future<$2.ListRepliesResponse> listReplies(
      $pb.ServerContext ctx, $2.ListRepliesRequest request);
  $async.Future<$2.GetCommentResponse> getComment(
      $pb.ServerContext ctx, $2.GetCommentRequest request);
  $async.Future<$2.CreateCommentResponse> createComment(
      $pb.ServerContext ctx, $2.CreateCommentRequest request);
  $async.Future<$2.UpdateCommentResponse> updateComment(
      $pb.ServerContext ctx, $2.UpdateCommentRequest request);
  $async.Future<$2.DeleteCommentResponse> deleteComment(
      $pb.ServerContext ctx, $2.DeleteCommentRequest request);
  $async.Future<$2.PinCommentResponse> pinComment(
      $pb.ServerContext ctx, $2.PinCommentRequest request);
  $async.Future<$2.UnpinCommentResponse> unpinComment(
      $pb.ServerContext ctx, $2.UnpinCommentRequest request);
  $async.Future<$2.SetCommentHeartResponse> setCommentHeart(
      $pb.ServerContext ctx, $2.SetCommentHeartRequest request);
  $async.Future<$2.ListMyCommentsResponse> listMyComments(
      $pb.ServerContext ctx, $2.ListMyCommentsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListComments':
        return $2.ListCommentsRequest();
      case 'ListReplies':
        return $2.ListRepliesRequest();
      case 'GetComment':
        return $2.GetCommentRequest();
      case 'CreateComment':
        return $2.CreateCommentRequest();
      case 'UpdateComment':
        return $2.UpdateCommentRequest();
      case 'DeleteComment':
        return $2.DeleteCommentRequest();
      case 'PinComment':
        return $2.PinCommentRequest();
      case 'UnpinComment':
        return $2.UnpinCommentRequest();
      case 'SetCommentHeart':
        return $2.SetCommentHeartRequest();
      case 'ListMyComments':
        return $2.ListMyCommentsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListComments':
        return listComments(ctx, request as $2.ListCommentsRequest);
      case 'ListReplies':
        return listReplies(ctx, request as $2.ListRepliesRequest);
      case 'GetComment':
        return getComment(ctx, request as $2.GetCommentRequest);
      case 'CreateComment':
        return createComment(ctx, request as $2.CreateCommentRequest);
      case 'UpdateComment':
        return updateComment(ctx, request as $2.UpdateCommentRequest);
      case 'DeleteComment':
        return deleteComment(ctx, request as $2.DeleteCommentRequest);
      case 'PinComment':
        return pinComment(ctx, request as $2.PinCommentRequest);
      case 'UnpinComment':
        return unpinComment(ctx, request as $2.UnpinCommentRequest);
      case 'SetCommentHeart':
        return setCommentHeart(ctx, request as $2.SetCommentHeartRequest);
      case 'ListMyComments':
        return listMyComments(ctx, request as $2.ListMyCommentsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => CommentServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommentServiceBase$messageJson;
}

abstract class CommentModerationServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListReceivedCommentsResponse> listReceivedComments(
      $pb.ServerContext ctx, $2.ListReceivedCommentsRequest request);
  $async.Future<$2.ApproveCommentResponse> approveComment(
      $pb.ServerContext ctx, $2.ApproveCommentRequest request);
  $async.Future<$2.HideCommentResponse> hideComment(
      $pb.ServerContext ctx, $2.HideCommentRequest request);
  $async.Future<$2.GetModerationSettingsResponse> getModerationSettings(
      $pb.ServerContext ctx, $2.GetModerationSettingsRequest request);
  $async.Future<$2.UpdateModerationSettingsResponse> updateModerationSettings(
      $pb.ServerContext ctx, $2.UpdateModerationSettingsRequest request);
  $async.Future<$2.BlockCommenterResponse> blockCommenter(
      $pb.ServerContext ctx, $2.BlockCommenterRequest request);
  $async.Future<$2.UnblockCommenterResponse> unblockCommenter(
      $pb.ServerContext ctx, $2.UnblockCommenterRequest request);
  $async.Future<$2.ListBlockedCommentersResponse> listBlockedCommenters(
      $pb.ServerContext ctx, $2.ListBlockedCommentersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListReceivedComments':
        return $2.ListReceivedCommentsRequest();
      case 'ApproveComment':
        return $2.ApproveCommentRequest();
      case 'HideComment':
        return $2.HideCommentRequest();
      case 'GetModerationSettings':
        return $2.GetModerationSettingsRequest();
      case 'UpdateModerationSettings':
        return $2.UpdateModerationSettingsRequest();
      case 'BlockCommenter':
        return $2.BlockCommenterRequest();
      case 'UnblockCommenter':
        return $2.UnblockCommenterRequest();
      case 'ListBlockedCommenters':
        return $2.ListBlockedCommentersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListReceivedComments':
        return listReceivedComments(
            ctx, request as $2.ListReceivedCommentsRequest);
      case 'ApproveComment':
        return approveComment(ctx, request as $2.ApproveCommentRequest);
      case 'HideComment':
        return hideComment(ctx, request as $2.HideCommentRequest);
      case 'GetModerationSettings':
        return getModerationSettings(
            ctx, request as $2.GetModerationSettingsRequest);
      case 'UpdateModerationSettings':
        return updateModerationSettings(
            ctx, request as $2.UpdateModerationSettingsRequest);
      case 'BlockCommenter':
        return blockCommenter(ctx, request as $2.BlockCommenterRequest);
      case 'UnblockCommenter':
        return unblockCommenter(ctx, request as $2.UnblockCommenterRequest);
      case 'ListBlockedCommenters':
        return listBlockedCommenters(
            ctx, request as $2.ListBlockedCommentersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      CommentModerationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => CommentModerationServiceBase$messageJson;
}

abstract class ReactionServiceBase extends $pb.GeneratedService {
  $async.Future<$2.SetReactionResponse> setReaction(
      $pb.ServerContext ctx, $2.SetReactionRequest request);
  $async.Future<$2.RemoveReactionResponse> removeReaction(
      $pb.ServerContext ctx, $2.RemoveReactionRequest request);
  $async.Future<$2.ListReactionsResponse> listReactions(
      $pb.ServerContext ctx, $2.ListReactionsRequest request);
  $async.Future<$2.ListMyReactionsResponse> listMyReactions(
      $pb.ServerContext ctx, $2.ListMyReactionsRequest request);
  $async.Future<$2.GetReactionSettingsResponse> getReactionSettings(
      $pb.ServerContext ctx, $2.GetReactionSettingsRequest request);
  $async.Future<$2.UpdateReactionSettingsResponse> updateReactionSettings(
      $pb.ServerContext ctx, $2.UpdateReactionSettingsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SetReaction':
        return $2.SetReactionRequest();
      case 'RemoveReaction':
        return $2.RemoveReactionRequest();
      case 'ListReactions':
        return $2.ListReactionsRequest();
      case 'ListMyReactions':
        return $2.ListMyReactionsRequest();
      case 'GetReactionSettings':
        return $2.GetReactionSettingsRequest();
      case 'UpdateReactionSettings':
        return $2.UpdateReactionSettingsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SetReaction':
        return setReaction(ctx, request as $2.SetReactionRequest);
      case 'RemoveReaction':
        return removeReaction(ctx, request as $2.RemoveReactionRequest);
      case 'ListReactions':
        return listReactions(ctx, request as $2.ListReactionsRequest);
      case 'ListMyReactions':
        return listMyReactions(ctx, request as $2.ListMyReactionsRequest);
      case 'GetReactionSettings':
        return getReactionSettings(
            ctx, request as $2.GetReactionSettingsRequest);
      case 'UpdateReactionSettings':
        return updateReactionSettings(
            ctx, request as $2.UpdateReactionSettingsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ReactionServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ReactionServiceBase$messageJson;
}

abstract class BookmarkServiceBase extends $pb.GeneratedService {
  $async.Future<$2.AddBookmarkResponse> addBookmark(
      $pb.ServerContext ctx, $2.AddBookmarkRequest request);
  $async.Future<$2.RemoveBookmarkResponse> removeBookmark(
      $pb.ServerContext ctx, $2.RemoveBookmarkRequest request);
  $async.Future<$2.ListBookmarksResponse> listBookmarks(
      $pb.ServerContext ctx, $2.ListBookmarksRequest request);
  $async.Future<$2.ListCollectionsResponse> listCollections(
      $pb.ServerContext ctx, $2.ListCollectionsRequest request);
  $async.Future<$2.CreateCollectionResponse> createCollection(
      $pb.ServerContext ctx, $2.CreateCollectionRequest request);
  $async.Future<$2.UpdateCollectionResponse> updateCollection(
      $pb.ServerContext ctx, $2.UpdateCollectionRequest request);
  $async.Future<$2.DeleteCollectionResponse> deleteCollection(
      $pb.ServerContext ctx, $2.DeleteCollectionRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'AddBookmark':
        return $2.AddBookmarkRequest();
      case 'RemoveBookmark':
        return $2.RemoveBookmarkRequest();
      case 'ListBookmarks':
        return $2.ListBookmarksRequest();
      case 'ListCollections':
        return $2.ListCollectionsRequest();
      case 'CreateCollection':
        return $2.CreateCollectionRequest();
      case 'UpdateCollection':
        return $2.UpdateCollectionRequest();
      case 'DeleteCollection':
        return $2.DeleteCollectionRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'AddBookmark':
        return addBookmark(ctx, request as $2.AddBookmarkRequest);
      case 'RemoveBookmark':
        return removeBookmark(ctx, request as $2.RemoveBookmarkRequest);
      case 'ListBookmarks':
        return listBookmarks(ctx, request as $2.ListBookmarksRequest);
      case 'ListCollections':
        return listCollections(ctx, request as $2.ListCollectionsRequest);
      case 'CreateCollection':
        return createCollection(ctx, request as $2.CreateCollectionRequest);
      case 'UpdateCollection':
        return updateCollection(ctx, request as $2.UpdateCollectionRequest);
      case 'DeleteCollection':
        return deleteCollection(ctx, request as $2.DeleteCollectionRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => BookmarkServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => BookmarkServiceBase$messageJson;
}

abstract class EngagementServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetEngagementResponse> getEngagement(
      $pb.ServerContext ctx, $2.GetEngagementRequest request);
  $async.Future<$2.BatchGetEngagementResponse> batchGetEngagement(
      $pb.ServerContext ctx, $2.BatchGetEngagementRequest request);
  $async.Future<$2.RecordShareResponse> recordShare(
      $pb.ServerContext ctx, $2.RecordShareRequest request);
  $async.Future<$2.GetShareStatsResponse> getShareStats(
      $pb.ServerContext ctx, $2.GetShareStatsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetEngagement':
        return $2.GetEngagementRequest();
      case 'BatchGetEngagement':
        return $2.BatchGetEngagementRequest();
      case 'RecordShare':
        return $2.RecordShareRequest();
      case 'GetShareStats':
        return $2.GetShareStatsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetEngagement':
        return getEngagement(ctx, request as $2.GetEngagementRequest);
      case 'BatchGetEngagement':
        return batchGetEngagement(ctx, request as $2.BatchGetEngagementRequest);
      case 'RecordShare':
        return recordShare(ctx, request as $2.RecordShareRequest);
      case 'GetShareStats':
        return getShareStats(ctx, request as $2.GetShareStatsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      EngagementServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => EngagementServiceBase$messageJson;
}

abstract class ReportServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateReportResponse> createReport(
      $pb.ServerContext ctx, $2.CreateReportRequest request);
  $async.Future<$2.ListMyReportsResponse> listMyReports(
      $pb.ServerContext ctx, $2.ListMyReportsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateReport':
        return $2.CreateReportRequest();
      case 'ListMyReports':
        return $2.ListMyReportsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateReport':
        return createReport(ctx, request as $2.CreateReportRequest);
      case 'ListMyReports':
        return listMyReports(ctx, request as $2.ListMyReportsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ReportServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ReportServiceBase$messageJson;
}
