// This is a generated file - do not edit.
//
// Generated from tokuly/media/v1/media.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'media.pb.dart' as $2;
import 'media.pbjson.dart';

export 'media.pb.dart';

abstract class MediaServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateUploadResponse> createUpload(
      $pb.ServerContext ctx, $2.CreateUploadRequest request);
  $async.Future<$2.GetUploadPartsResponse> getUploadParts(
      $pb.ServerContext ctx, $2.GetUploadPartsRequest request);
  $async.Future<$2.CompleteUploadResponse> completeUpload(
      $pb.ServerContext ctx, $2.CompleteUploadRequest request);
  $async.Future<$2.AbortUploadResponse> abortUpload(
      $pb.ServerContext ctx, $2.AbortUploadRequest request);
  $async.Future<$2.GetAssetResponse> getAsset(
      $pb.ServerContext ctx, $2.GetAssetRequest request);
  $async.Future<$2.BatchGetAssetsResponse> batchGetAssets(
      $pb.ServerContext ctx, $2.BatchGetAssetsRequest request);
  $async.Future<$2.WatchAssetResponse> watchAsset(
      $pb.ServerContext ctx, $2.WatchAssetRequest request);
  $async.Future<$2.DeleteAssetResponse> deleteAsset(
      $pb.ServerContext ctx, $2.DeleteAssetRequest request);
  $async.Future<$2.GetLinkPreviewResponse> getLinkPreview(
      $pb.ServerContext ctx, $2.GetLinkPreviewRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateUpload':
        return $2.CreateUploadRequest();
      case 'GetUploadParts':
        return $2.GetUploadPartsRequest();
      case 'CompleteUpload':
        return $2.CompleteUploadRequest();
      case 'AbortUpload':
        return $2.AbortUploadRequest();
      case 'GetAsset':
        return $2.GetAssetRequest();
      case 'BatchGetAssets':
        return $2.BatchGetAssetsRequest();
      case 'WatchAsset':
        return $2.WatchAssetRequest();
      case 'DeleteAsset':
        return $2.DeleteAssetRequest();
      case 'GetLinkPreview':
        return $2.GetLinkPreviewRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateUpload':
        return createUpload(ctx, request as $2.CreateUploadRequest);
      case 'GetUploadParts':
        return getUploadParts(ctx, request as $2.GetUploadPartsRequest);
      case 'CompleteUpload':
        return completeUpload(ctx, request as $2.CompleteUploadRequest);
      case 'AbortUpload':
        return abortUpload(ctx, request as $2.AbortUploadRequest);
      case 'GetAsset':
        return getAsset(ctx, request as $2.GetAssetRequest);
      case 'BatchGetAssets':
        return batchGetAssets(ctx, request as $2.BatchGetAssetsRequest);
      case 'WatchAsset':
        return watchAsset(ctx, request as $2.WatchAssetRequest);
      case 'DeleteAsset':
        return deleteAsset(ctx, request as $2.DeleteAssetRequest);
      case 'GetLinkPreview':
        return getLinkPreview(ctx, request as $2.GetLinkPreviewRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => MediaServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MediaServiceBase$messageJson;
}
