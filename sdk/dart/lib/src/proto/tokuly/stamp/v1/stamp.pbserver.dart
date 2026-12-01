// This is a generated file - do not edit.
//
// Generated from tokuly/stamp/v1/stamp.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'stamp.pb.dart' as $2;
import 'stamp.pbjson.dart';

export 'stamp.pb.dart';

abstract class StampStoreServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetStoreHomeResponse> getStoreHome(
      $pb.ServerContext ctx, $2.GetStoreHomeRequest request);
  $async.Future<$2.ListStorePacksResponse> listStorePacks(
      $pb.ServerContext ctx, $2.ListStorePacksRequest request);
  $async.Future<$2.SearchPacksResponse> searchPacks(
      $pb.ServerContext ctx, $2.SearchPacksRequest request);
  $async.Future<$2.ListPopularTagsResponse> listPopularTags(
      $pb.ServerContext ctx, $2.ListPopularTagsRequest request);
  $async.Future<$2.ListCreatorPacksResponse> listCreatorPacks(
      $pb.ServerContext ctx, $2.ListCreatorPacksRequest request);
  $async.Future<$2.GetPackResponse> getPack(
      $pb.ServerContext ctx, $2.GetPackRequest request);
  $async.Future<$2.GetStampResponse> getStamp(
      $pb.ServerContext ctx, $2.GetStampRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetStoreHome':
        return $2.GetStoreHomeRequest();
      case 'ListStorePacks':
        return $2.ListStorePacksRequest();
      case 'SearchPacks':
        return $2.SearchPacksRequest();
      case 'ListPopularTags':
        return $2.ListPopularTagsRequest();
      case 'ListCreatorPacks':
        return $2.ListCreatorPacksRequest();
      case 'GetPack':
        return $2.GetPackRequest();
      case 'GetStamp':
        return $2.GetStampRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetStoreHome':
        return getStoreHome(ctx, request as $2.GetStoreHomeRequest);
      case 'ListStorePacks':
        return listStorePacks(ctx, request as $2.ListStorePacksRequest);
      case 'SearchPacks':
        return searchPacks(ctx, request as $2.SearchPacksRequest);
      case 'ListPopularTags':
        return listPopularTags(ctx, request as $2.ListPopularTagsRequest);
      case 'ListCreatorPacks':
        return listCreatorPacks(ctx, request as $2.ListCreatorPacksRequest);
      case 'GetPack':
        return getPack(ctx, request as $2.GetPackRequest);
      case 'GetStamp':
        return getStamp(ctx, request as $2.GetStampRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      StampStoreServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StampStoreServiceBase$messageJson;
}

abstract class StampLibraryServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetLibraryResponse> getLibrary(
      $pb.ServerContext ctx, $2.GetLibraryRequest request);
  $async.Future<$2.ListInstalledPacksResponse> listInstalledPacks(
      $pb.ServerContext ctx, $2.ListInstalledPacksRequest request);
  $async.Future<$2.InstallPackResponse> installPack(
      $pb.ServerContext ctx, $2.InstallPackRequest request);
  $async.Future<$2.UninstallPackResponse> uninstallPack(
      $pb.ServerContext ctx, $2.UninstallPackRequest request);
  $async.Future<$2.ReorderInstalledPacksResponse> reorderInstalledPacks(
      $pb.ServerContext ctx, $2.ReorderInstalledPacksRequest request);
  $async.Future<$2.PurchasePackResponse> purchasePack(
      $pb.ServerContext ctx, $2.PurchasePackRequest request);
  $async.Future<$2.ListPurchasedPacksResponse> listPurchasedPacks(
      $pb.ServerContext ctx, $2.ListPurchasedPacksRequest request);
  $async.Future<$2.ListFavoriteStampsResponse> listFavoriteStamps(
      $pb.ServerContext ctx, $2.ListFavoriteStampsRequest request);
  $async.Future<$2.FavoriteStampResponse> favoriteStamp(
      $pb.ServerContext ctx, $2.FavoriteStampRequest request);
  $async.Future<$2.UnfavoriteStampResponse> unfavoriteStamp(
      $pb.ServerContext ctx, $2.UnfavoriteStampRequest request);
  $async.Future<$2.ListRecentStampsResponse> listRecentStamps(
      $pb.ServerContext ctx, $2.ListRecentStampsRequest request);
  $async.Future<$2.ClearRecentStampsResponse> clearRecentStamps(
      $pb.ServerContext ctx, $2.ClearRecentStampsRequest request);
  $async.Future<$2.SaveStampResponse> saveStamp(
      $pb.ServerContext ctx, $2.SaveStampRequest request);
  $async.Future<$2.CutOutSubjectResponse> cutOutSubject(
      $pb.ServerContext ctx, $2.CutOutSubjectRequest request);
  $async.Future<$2.CreatePersonalStampResponse> createPersonalStamp(
      $pb.ServerContext ctx, $2.CreatePersonalStampRequest request);
  $async.Future<$2.ListPersonalStampsResponse> listPersonalStamps(
      $pb.ServerContext ctx, $2.ListPersonalStampsRequest request);
  $async.Future<$2.UpdatePersonalStampResponse> updatePersonalStamp(
      $pb.ServerContext ctx, $2.UpdatePersonalStampRequest request);
  $async.Future<$2.DeletePersonalStampResponse> deletePersonalStamp(
      $pb.ServerContext ctx, $2.DeletePersonalStampRequest request);
  $async.Future<$2.ReorderPersonalStampsResponse> reorderPersonalStamps(
      $pb.ServerContext ctx, $2.ReorderPersonalStampsRequest request);
  $async.Future<$2.SearchLibraryStampsResponse> searchLibraryStamps(
      $pb.ServerContext ctx, $2.SearchLibraryStampsRequest request);
  $async.Future<$2.ListUsageLogResponse> listUsageLog(
      $pb.ServerContext ctx, $2.ListUsageLogRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetLibrary':
        return $2.GetLibraryRequest();
      case 'ListInstalledPacks':
        return $2.ListInstalledPacksRequest();
      case 'InstallPack':
        return $2.InstallPackRequest();
      case 'UninstallPack':
        return $2.UninstallPackRequest();
      case 'ReorderInstalledPacks':
        return $2.ReorderInstalledPacksRequest();
      case 'PurchasePack':
        return $2.PurchasePackRequest();
      case 'ListPurchasedPacks':
        return $2.ListPurchasedPacksRequest();
      case 'ListFavoriteStamps':
        return $2.ListFavoriteStampsRequest();
      case 'FavoriteStamp':
        return $2.FavoriteStampRequest();
      case 'UnfavoriteStamp':
        return $2.UnfavoriteStampRequest();
      case 'ListRecentStamps':
        return $2.ListRecentStampsRequest();
      case 'ClearRecentStamps':
        return $2.ClearRecentStampsRequest();
      case 'SaveStamp':
        return $2.SaveStampRequest();
      case 'CutOutSubject':
        return $2.CutOutSubjectRequest();
      case 'CreatePersonalStamp':
        return $2.CreatePersonalStampRequest();
      case 'ListPersonalStamps':
        return $2.ListPersonalStampsRequest();
      case 'UpdatePersonalStamp':
        return $2.UpdatePersonalStampRequest();
      case 'DeletePersonalStamp':
        return $2.DeletePersonalStampRequest();
      case 'ReorderPersonalStamps':
        return $2.ReorderPersonalStampsRequest();
      case 'SearchLibraryStamps':
        return $2.SearchLibraryStampsRequest();
      case 'ListUsageLog':
        return $2.ListUsageLogRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetLibrary':
        return getLibrary(ctx, request as $2.GetLibraryRequest);
      case 'ListInstalledPacks':
        return listInstalledPacks(ctx, request as $2.ListInstalledPacksRequest);
      case 'InstallPack':
        return installPack(ctx, request as $2.InstallPackRequest);
      case 'UninstallPack':
        return uninstallPack(ctx, request as $2.UninstallPackRequest);
      case 'ReorderInstalledPacks':
        return reorderInstalledPacks(
            ctx, request as $2.ReorderInstalledPacksRequest);
      case 'PurchasePack':
        return purchasePack(ctx, request as $2.PurchasePackRequest);
      case 'ListPurchasedPacks':
        return listPurchasedPacks(ctx, request as $2.ListPurchasedPacksRequest);
      case 'ListFavoriteStamps':
        return listFavoriteStamps(ctx, request as $2.ListFavoriteStampsRequest);
      case 'FavoriteStamp':
        return favoriteStamp(ctx, request as $2.FavoriteStampRequest);
      case 'UnfavoriteStamp':
        return unfavoriteStamp(ctx, request as $2.UnfavoriteStampRequest);
      case 'ListRecentStamps':
        return listRecentStamps(ctx, request as $2.ListRecentStampsRequest);
      case 'ClearRecentStamps':
        return clearRecentStamps(ctx, request as $2.ClearRecentStampsRequest);
      case 'SaveStamp':
        return saveStamp(ctx, request as $2.SaveStampRequest);
      case 'CutOutSubject':
        return cutOutSubject(ctx, request as $2.CutOutSubjectRequest);
      case 'CreatePersonalStamp':
        return createPersonalStamp(
            ctx, request as $2.CreatePersonalStampRequest);
      case 'ListPersonalStamps':
        return listPersonalStamps(ctx, request as $2.ListPersonalStampsRequest);
      case 'UpdatePersonalStamp':
        return updatePersonalStamp(
            ctx, request as $2.UpdatePersonalStampRequest);
      case 'DeletePersonalStamp':
        return deletePersonalStamp(
            ctx, request as $2.DeletePersonalStampRequest);
      case 'ReorderPersonalStamps':
        return reorderPersonalStamps(
            ctx, request as $2.ReorderPersonalStampsRequest);
      case 'SearchLibraryStamps':
        return searchLibraryStamps(
            ctx, request as $2.SearchLibraryStampsRequest);
      case 'ListUsageLog':
        return listUsageLog(ctx, request as $2.ListUsageLogRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      StampLibraryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StampLibraryServiceBase$messageJson;
}

abstract class StampStudioServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetCreatorProfileResponse> getCreatorProfile(
      $pb.ServerContext ctx, $2.GetCreatorProfileRequest request);
  $async.Future<$2.ListMyPacksResponse> listMyPacks(
      $pb.ServerContext ctx, $2.ListMyPacksRequest request);
  $async.Future<$2.CreatePackResponse> createPack(
      $pb.ServerContext ctx, $2.CreatePackRequest request);
  $async.Future<$2.UpdatePackResponse> updatePack(
      $pb.ServerContext ctx, $2.UpdatePackRequest request);
  $async.Future<$2.DeletePackResponse> deletePack(
      $pb.ServerContext ctx, $2.DeletePackRequest request);
  $async.Future<$2.AddStampsResponse> addStamps(
      $pb.ServerContext ctx, $2.AddStampsRequest request);
  $async.Future<$2.UpdateStampResponse> updateStamp(
      $pb.ServerContext ctx, $2.UpdateStampRequest request);
  $async.Future<$2.RemoveStampResponse> removeStamp(
      $pb.ServerContext ctx, $2.RemoveStampRequest request);
  $async.Future<$2.ReorderStampsResponse> reorderStamps(
      $pb.ServerContext ctx, $2.ReorderStampsRequest request);
  $async.Future<$2.SubmitPackResponse> submitPack(
      $pb.ServerContext ctx, $2.SubmitPackRequest request);
  $async.Future<$2.UnpublishPackResponse> unpublishPack(
      $pb.ServerContext ctx, $2.UnpublishPackRequest request);
  $async.Future<$2.GetPackStatsResponse> getPackStats(
      $pb.ServerContext ctx, $2.GetPackStatsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetCreatorProfile':
        return $2.GetCreatorProfileRequest();
      case 'ListMyPacks':
        return $2.ListMyPacksRequest();
      case 'CreatePack':
        return $2.CreatePackRequest();
      case 'UpdatePack':
        return $2.UpdatePackRequest();
      case 'DeletePack':
        return $2.DeletePackRequest();
      case 'AddStamps':
        return $2.AddStampsRequest();
      case 'UpdateStamp':
        return $2.UpdateStampRequest();
      case 'RemoveStamp':
        return $2.RemoveStampRequest();
      case 'ReorderStamps':
        return $2.ReorderStampsRequest();
      case 'SubmitPack':
        return $2.SubmitPackRequest();
      case 'UnpublishPack':
        return $2.UnpublishPackRequest();
      case 'GetPackStats':
        return $2.GetPackStatsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetCreatorProfile':
        return getCreatorProfile(ctx, request as $2.GetCreatorProfileRequest);
      case 'ListMyPacks':
        return listMyPacks(ctx, request as $2.ListMyPacksRequest);
      case 'CreatePack':
        return createPack(ctx, request as $2.CreatePackRequest);
      case 'UpdatePack':
        return updatePack(ctx, request as $2.UpdatePackRequest);
      case 'DeletePack':
        return deletePack(ctx, request as $2.DeletePackRequest);
      case 'AddStamps':
        return addStamps(ctx, request as $2.AddStampsRequest);
      case 'UpdateStamp':
        return updateStamp(ctx, request as $2.UpdateStampRequest);
      case 'RemoveStamp':
        return removeStamp(ctx, request as $2.RemoveStampRequest);
      case 'ReorderStamps':
        return reorderStamps(ctx, request as $2.ReorderStampsRequest);
      case 'SubmitPack':
        return submitPack(ctx, request as $2.SubmitPackRequest);
      case 'UnpublishPack':
        return unpublishPack(ctx, request as $2.UnpublishPackRequest);
      case 'GetPackStats':
        return getPackStats(ctx, request as $2.GetPackStatsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      StampStudioServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StampStudioServiceBase$messageJson;
}

abstract class StampReviewServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListReviewQueueResponse> listReviewQueue(
      $pb.ServerContext ctx, $2.ListReviewQueueRequest request);
  $async.Future<$2.ApprovePackResponse> approvePack(
      $pb.ServerContext ctx, $2.ApprovePackRequest request);
  $async.Future<$2.RejectPackResponse> rejectPack(
      $pb.ServerContext ctx, $2.RejectPackRequest request);
  $async.Future<$2.SetCreatorTrustedResponse> setCreatorTrusted(
      $pb.ServerContext ctx, $2.SetCreatorTrustedRequest request);
  $async.Future<$2.SetPackFeaturedResponse> setPackFeatured(
      $pb.ServerContext ctx, $2.SetPackFeaturedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListReviewQueue':
        return $2.ListReviewQueueRequest();
      case 'ApprovePack':
        return $2.ApprovePackRequest();
      case 'RejectPack':
        return $2.RejectPackRequest();
      case 'SetCreatorTrusted':
        return $2.SetCreatorTrustedRequest();
      case 'SetPackFeatured':
        return $2.SetPackFeaturedRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListReviewQueue':
        return listReviewQueue(ctx, request as $2.ListReviewQueueRequest);
      case 'ApprovePack':
        return approvePack(ctx, request as $2.ApprovePackRequest);
      case 'RejectPack':
        return rejectPack(ctx, request as $2.RejectPackRequest);
      case 'SetCreatorTrusted':
        return setCreatorTrusted(ctx, request as $2.SetCreatorTrustedRequest);
      case 'SetPackFeatured':
        return setPackFeatured(ctx, request as $2.SetPackFeaturedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      StampReviewServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StampReviewServiceBase$messageJson;
}
