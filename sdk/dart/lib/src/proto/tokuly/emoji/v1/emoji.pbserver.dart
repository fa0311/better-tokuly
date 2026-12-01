// This is a generated file - do not edit.
//
// Generated from tokuly/emoji/v1/emoji.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'emoji.pb.dart' as $2;
import 'emoji.pbjson.dart';

export 'emoji.pb.dart';

abstract class EmojiServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetCatalogResponse> getCatalog(
      $pb.ServerContext ctx, $2.GetCatalogRequest request);
  $async.Future<$2.GetCatalogChangesResponse> getCatalogChanges(
      $pb.ServerContext ctx, $2.GetCatalogChangesRequest request);
  $async.Future<$2.SearchEmojiResponse> searchEmoji(
      $pb.ServerContext ctx, $2.SearchEmojiRequest request);
  $async.Future<$2.ListPopularEmojiResponse> listPopularEmoji(
      $pb.ServerContext ctx, $2.ListPopularEmojiRequest request);
  $async.Future<$2.ListNewestEmojiResponse> listNewestEmoji(
      $pb.ServerContext ctx, $2.ListNewestEmojiRequest request);
  $async.Future<$2.GetEmojiResponse> getEmoji(
      $pb.ServerContext ctx, $2.GetEmojiRequest request);
  $async.Future<$2.ListCategoriesResponse> listCategories(
      $pb.ServerContext ctx, $2.ListCategoriesRequest request);
  $async.Future<$2.ListAuthorEmojiResponse> listAuthorEmoji(
      $pb.ServerContext ctx, $2.ListAuthorEmojiRequest request);
  $async.Future<$2.GetDeckResponse> getDeck(
      $pb.ServerContext ctx, $2.GetDeckRequest request);
  $async.Future<$2.SetDeckResponse> setDeck(
      $pb.ServerContext ctx, $2.SetDeckRequest request);
  $async.Future<$2.ResetDeckResponse> resetDeck(
      $pb.ServerContext ctx, $2.ResetDeckRequest request);
  $async.Future<$2.RecordUseResponse> recordUse(
      $pb.ServerContext ctx, $2.RecordUseRequest request);
  $async.Future<$2.ListRecentEmojiResponse> listRecentEmoji(
      $pb.ServerContext ctx, $2.ListRecentEmojiRequest request);
  $async.Future<$2.ClearRecentEmojiResponse> clearRecentEmoji(
      $pb.ServerContext ctx, $2.ClearRecentEmojiRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetCatalog':
        return $2.GetCatalogRequest();
      case 'GetCatalogChanges':
        return $2.GetCatalogChangesRequest();
      case 'SearchEmoji':
        return $2.SearchEmojiRequest();
      case 'ListPopularEmoji':
        return $2.ListPopularEmojiRequest();
      case 'ListNewestEmoji':
        return $2.ListNewestEmojiRequest();
      case 'GetEmoji':
        return $2.GetEmojiRequest();
      case 'ListCategories':
        return $2.ListCategoriesRequest();
      case 'ListAuthorEmoji':
        return $2.ListAuthorEmojiRequest();
      case 'GetDeck':
        return $2.GetDeckRequest();
      case 'SetDeck':
        return $2.SetDeckRequest();
      case 'ResetDeck':
        return $2.ResetDeckRequest();
      case 'RecordUse':
        return $2.RecordUseRequest();
      case 'ListRecentEmoji':
        return $2.ListRecentEmojiRequest();
      case 'ClearRecentEmoji':
        return $2.ClearRecentEmojiRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetCatalog':
        return getCatalog(ctx, request as $2.GetCatalogRequest);
      case 'GetCatalogChanges':
        return getCatalogChanges(ctx, request as $2.GetCatalogChangesRequest);
      case 'SearchEmoji':
        return searchEmoji(ctx, request as $2.SearchEmojiRequest);
      case 'ListPopularEmoji':
        return listPopularEmoji(ctx, request as $2.ListPopularEmojiRequest);
      case 'ListNewestEmoji':
        return listNewestEmoji(ctx, request as $2.ListNewestEmojiRequest);
      case 'GetEmoji':
        return getEmoji(ctx, request as $2.GetEmojiRequest);
      case 'ListCategories':
        return listCategories(ctx, request as $2.ListCategoriesRequest);
      case 'ListAuthorEmoji':
        return listAuthorEmoji(ctx, request as $2.ListAuthorEmojiRequest);
      case 'GetDeck':
        return getDeck(ctx, request as $2.GetDeckRequest);
      case 'SetDeck':
        return setDeck(ctx, request as $2.SetDeckRequest);
      case 'ResetDeck':
        return resetDeck(ctx, request as $2.ResetDeckRequest);
      case 'RecordUse':
        return recordUse(ctx, request as $2.RecordUseRequest);
      case 'ListRecentEmoji':
        return listRecentEmoji(ctx, request as $2.ListRecentEmojiRequest);
      case 'ClearRecentEmoji':
        return clearRecentEmoji(ctx, request as $2.ClearRecentEmojiRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => EmojiServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => EmojiServiceBase$messageJson;
}

abstract class EmojiSubmissionServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetSubmitterProfileResponse> getSubmitterProfile(
      $pb.ServerContext ctx, $2.GetSubmitterProfileRequest request);
  $async.Future<$2.CheckNameResponse> checkName(
      $pb.ServerContext ctx, $2.CheckNameRequest request);
  $async.Future<$2.SubmitEmojiResponse> submitEmoji(
      $pb.ServerContext ctx, $2.SubmitEmojiRequest request);
  $async.Future<$2.UpdateSubmissionResponse> updateSubmission(
      $pb.ServerContext ctx, $2.UpdateSubmissionRequest request);
  $async.Future<$2.WithdrawSubmissionResponse> withdrawSubmission(
      $pb.ServerContext ctx, $2.WithdrawSubmissionRequest request);
  $async.Future<$2.ListMySubmissionsResponse> listMySubmissions(
      $pb.ServerContext ctx, $2.ListMySubmissionsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetSubmitterProfile':
        return $2.GetSubmitterProfileRequest();
      case 'CheckName':
        return $2.CheckNameRequest();
      case 'SubmitEmoji':
        return $2.SubmitEmojiRequest();
      case 'UpdateSubmission':
        return $2.UpdateSubmissionRequest();
      case 'WithdrawSubmission':
        return $2.WithdrawSubmissionRequest();
      case 'ListMySubmissions':
        return $2.ListMySubmissionsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetSubmitterProfile':
        return getSubmitterProfile(
            ctx, request as $2.GetSubmitterProfileRequest);
      case 'CheckName':
        return checkName(ctx, request as $2.CheckNameRequest);
      case 'SubmitEmoji':
        return submitEmoji(ctx, request as $2.SubmitEmojiRequest);
      case 'UpdateSubmission':
        return updateSubmission(ctx, request as $2.UpdateSubmissionRequest);
      case 'WithdrawSubmission':
        return withdrawSubmission(ctx, request as $2.WithdrawSubmissionRequest);
      case 'ListMySubmissions':
        return listMySubmissions(ctx, request as $2.ListMySubmissionsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      EmojiSubmissionServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => EmojiSubmissionServiceBase$messageJson;
}

abstract class EmojiAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListReviewQueueResponse> listReviewQueue(
      $pb.ServerContext ctx, $2.ListReviewQueueRequest request);
  $async.Future<$2.ApproveEmojiResponse> approveEmoji(
      $pb.ServerContext ctx, $2.ApproveEmojiRequest request);
  $async.Future<$2.RejectEmojiResponse> rejectEmoji(
      $pb.ServerContext ctx, $2.RejectEmojiRequest request);
  $async.Future<$2.ListEmojiResponse> listEmoji(
      $pb.ServerContext ctx, $2.ListEmojiRequest request);
  $async.Future<$2.AddEmojiResponse> addEmoji(
      $pb.ServerContext ctx, $2.AddEmojiRequest request);
  $async.Future<$2.UpdateEmojiResponse> updateEmoji(
      $pb.ServerContext ctx, $2.UpdateEmojiRequest request);
  $async.Future<$2.DisableEmojiResponse> disableEmoji(
      $pb.ServerContext ctx, $2.DisableEmojiRequest request);
  $async.Future<$2.EnableEmojiResponse> enableEmoji(
      $pb.ServerContext ctx, $2.EnableEmojiRequest request);
  $async.Future<$2.DeleteEmojiResponse> deleteEmoji(
      $pb.ServerContext ctx, $2.DeleteEmojiRequest request);
  $async.Future<$2.BulkUpdateEmojiResponse> bulkUpdateEmoji(
      $pb.ServerContext ctx, $2.BulkUpdateEmojiRequest request);
  $async.Future<$2.BulkDeleteEmojiResponse> bulkDeleteEmoji(
      $pb.ServerContext ctx, $2.BulkDeleteEmojiRequest request);
  $async.Future<$2.SetSubmitterTrustedResponse> setSubmitterTrusted(
      $pb.ServerContext ctx, $2.SetSubmitterTrustedRequest request);
  $async.Future<$2.ListTrustedSubmittersResponse> listTrustedSubmitters(
      $pb.ServerContext ctx, $2.ListTrustedSubmittersRequest request);
  $async.Future<$2.CreateCategoryResponse> createCategory(
      $pb.ServerContext ctx, $2.CreateCategoryRequest request);
  $async.Future<$2.RenameCategoryResponse> renameCategory(
      $pb.ServerContext ctx, $2.RenameCategoryRequest request);
  $async.Future<$2.ReorderCategoriesResponse> reorderCategories(
      $pb.ServerContext ctx, $2.ReorderCategoriesRequest request);
  $async.Future<$2.DeleteCategoryResponse> deleteCategory(
      $pb.ServerContext ctx, $2.DeleteCategoryRequest request);
  $async.Future<$2.StartImportResponse> startImport(
      $pb.ServerContext ctx, $2.StartImportRequest request);
  $async.Future<$2.GetImportResponse> getImport(
      $pb.ServerContext ctx, $2.GetImportRequest request);
  $async.Future<$2.ListImportsResponse> listImports(
      $pb.ServerContext ctx, $2.ListImportsRequest request);
  $async.Future<$2.StartExportResponse> startExport(
      $pb.ServerContext ctx, $2.StartExportRequest request);
  $async.Future<$2.GetExportResponse> getExport(
      $pb.ServerContext ctx, $2.GetExportRequest request);
  $async.Future<$2.ListExportsResponse> listExports(
      $pb.ServerContext ctx, $2.ListExportsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListReviewQueue':
        return $2.ListReviewQueueRequest();
      case 'ApproveEmoji':
        return $2.ApproveEmojiRequest();
      case 'RejectEmoji':
        return $2.RejectEmojiRequest();
      case 'ListEmoji':
        return $2.ListEmojiRequest();
      case 'AddEmoji':
        return $2.AddEmojiRequest();
      case 'UpdateEmoji':
        return $2.UpdateEmojiRequest();
      case 'DisableEmoji':
        return $2.DisableEmojiRequest();
      case 'EnableEmoji':
        return $2.EnableEmojiRequest();
      case 'DeleteEmoji':
        return $2.DeleteEmojiRequest();
      case 'BulkUpdateEmoji':
        return $2.BulkUpdateEmojiRequest();
      case 'BulkDeleteEmoji':
        return $2.BulkDeleteEmojiRequest();
      case 'SetSubmitterTrusted':
        return $2.SetSubmitterTrustedRequest();
      case 'ListTrustedSubmitters':
        return $2.ListTrustedSubmittersRequest();
      case 'CreateCategory':
        return $2.CreateCategoryRequest();
      case 'RenameCategory':
        return $2.RenameCategoryRequest();
      case 'ReorderCategories':
        return $2.ReorderCategoriesRequest();
      case 'DeleteCategory':
        return $2.DeleteCategoryRequest();
      case 'StartImport':
        return $2.StartImportRequest();
      case 'GetImport':
        return $2.GetImportRequest();
      case 'ListImports':
        return $2.ListImportsRequest();
      case 'StartExport':
        return $2.StartExportRequest();
      case 'GetExport':
        return $2.GetExportRequest();
      case 'ListExports':
        return $2.ListExportsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListReviewQueue':
        return listReviewQueue(ctx, request as $2.ListReviewQueueRequest);
      case 'ApproveEmoji':
        return approveEmoji(ctx, request as $2.ApproveEmojiRequest);
      case 'RejectEmoji':
        return rejectEmoji(ctx, request as $2.RejectEmojiRequest);
      case 'ListEmoji':
        return listEmoji(ctx, request as $2.ListEmojiRequest);
      case 'AddEmoji':
        return addEmoji(ctx, request as $2.AddEmojiRequest);
      case 'UpdateEmoji':
        return updateEmoji(ctx, request as $2.UpdateEmojiRequest);
      case 'DisableEmoji':
        return disableEmoji(ctx, request as $2.DisableEmojiRequest);
      case 'EnableEmoji':
        return enableEmoji(ctx, request as $2.EnableEmojiRequest);
      case 'DeleteEmoji':
        return deleteEmoji(ctx, request as $2.DeleteEmojiRequest);
      case 'BulkUpdateEmoji':
        return bulkUpdateEmoji(ctx, request as $2.BulkUpdateEmojiRequest);
      case 'BulkDeleteEmoji':
        return bulkDeleteEmoji(ctx, request as $2.BulkDeleteEmojiRequest);
      case 'SetSubmitterTrusted':
        return setSubmitterTrusted(
            ctx, request as $2.SetSubmitterTrustedRequest);
      case 'ListTrustedSubmitters':
        return listTrustedSubmitters(
            ctx, request as $2.ListTrustedSubmittersRequest);
      case 'CreateCategory':
        return createCategory(ctx, request as $2.CreateCategoryRequest);
      case 'RenameCategory':
        return renameCategory(ctx, request as $2.RenameCategoryRequest);
      case 'ReorderCategories':
        return reorderCategories(ctx, request as $2.ReorderCategoriesRequest);
      case 'DeleteCategory':
        return deleteCategory(ctx, request as $2.DeleteCategoryRequest);
      case 'StartImport':
        return startImport(ctx, request as $2.StartImportRequest);
      case 'GetImport':
        return getImport(ctx, request as $2.GetImportRequest);
      case 'ListImports':
        return listImports(ctx, request as $2.ListImportsRequest);
      case 'StartExport':
        return startExport(ctx, request as $2.StartExportRequest);
      case 'GetExport':
        return getExport(ctx, request as $2.GetExportRequest);
      case 'ListExports':
        return listExports(ctx, request as $2.ListExportsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      EmojiAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => EmojiAdminServiceBase$messageJson;
}
