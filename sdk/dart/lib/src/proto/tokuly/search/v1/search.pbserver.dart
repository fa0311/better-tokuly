// This is a generated file - do not edit.
//
// Generated from tokuly/search/v1/search.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'search.pb.dart' as $2;
import 'search.pbjson.dart';

export 'search.pb.dart';

abstract class SearchServiceBase extends $pb.GeneratedService {
  $async.Future<$2.SearchResponse> search(
      $pb.ServerContext ctx, $2.SearchRequest request);
  $async.Future<$2.SuggestResponse> suggest(
      $pb.ServerContext ctx, $2.SuggestRequest request);
  $async.Future<$2.GetTrendingResponse> getTrending(
      $pb.ServerContext ctx, $2.GetTrendingRequest request);
  $async.Future<$2.ListRecentSearchesResponse> listRecentSearches(
      $pb.ServerContext ctx, $2.ListRecentSearchesRequest request);
  $async.Future<$2.DeleteRecentSearchResponse> deleteRecentSearch(
      $pb.ServerContext ctx, $2.DeleteRecentSearchRequest request);
  $async.Future<$2.ClearRecentSearchesResponse> clearRecentSearches(
      $pb.ServerContext ctx, $2.ClearRecentSearchesRequest request);
  $async.Future<$2.SetHistoryPausedResponse> setHistoryPaused(
      $pb.ServerContext ctx, $2.SetHistoryPausedRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'Search':
        return $2.SearchRequest();
      case 'Suggest':
        return $2.SuggestRequest();
      case 'GetTrending':
        return $2.GetTrendingRequest();
      case 'ListRecentSearches':
        return $2.ListRecentSearchesRequest();
      case 'DeleteRecentSearch':
        return $2.DeleteRecentSearchRequest();
      case 'ClearRecentSearches':
        return $2.ClearRecentSearchesRequest();
      case 'SetHistoryPaused':
        return $2.SetHistoryPausedRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'Search':
        return search(ctx, request as $2.SearchRequest);
      case 'Suggest':
        return suggest(ctx, request as $2.SuggestRequest);
      case 'GetTrending':
        return getTrending(ctx, request as $2.GetTrendingRequest);
      case 'ListRecentSearches':
        return listRecentSearches(ctx, request as $2.ListRecentSearchesRequest);
      case 'DeleteRecentSearch':
        return deleteRecentSearch(ctx, request as $2.DeleteRecentSearchRequest);
      case 'ClearRecentSearches':
        return clearRecentSearches(
            ctx, request as $2.ClearRecentSearchesRequest);
      case 'SetHistoryPaused':
        return setHistoryPaused(ctx, request as $2.SetHistoryPausedRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => SearchServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => SearchServiceBase$messageJson;
}

abstract class SearchAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetIndexStatsResponse> getIndexStats(
      $pb.ServerContext ctx, $2.GetIndexStatsRequest request);
  $async.Future<$2.ReindexResponse> reindex(
      $pb.ServerContext ctx, $2.ReindexRequest request);
  $async.Future<$2.DeleteDocumentResponse> deleteDocument(
      $pb.ServerContext ctx, $2.DeleteDocumentRequest request);
  $async.Future<$2.ListBlockedTermsResponse> listBlockedTerms(
      $pb.ServerContext ctx, $2.ListBlockedTermsRequest request);
  $async.Future<$2.AddBlockedTermResponse> addBlockedTerm(
      $pb.ServerContext ctx, $2.AddBlockedTermRequest request);
  $async.Future<$2.RemoveBlockedTermResponse> removeBlockedTerm(
      $pb.ServerContext ctx, $2.RemoveBlockedTermRequest request);
  $async.Future<$2.ListSynonymGroupsResponse> listSynonymGroups(
      $pb.ServerContext ctx, $2.ListSynonymGroupsRequest request);
  $async.Future<$2.SaveSynonymGroupResponse> saveSynonymGroup(
      $pb.ServerContext ctx, $2.SaveSynonymGroupRequest request);
  $async.Future<$2.DeleteSynonymGroupResponse> deleteSynonymGroup(
      $pb.ServerContext ctx, $2.DeleteSynonymGroupRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetIndexStats':
        return $2.GetIndexStatsRequest();
      case 'Reindex':
        return $2.ReindexRequest();
      case 'DeleteDocument':
        return $2.DeleteDocumentRequest();
      case 'ListBlockedTerms':
        return $2.ListBlockedTermsRequest();
      case 'AddBlockedTerm':
        return $2.AddBlockedTermRequest();
      case 'RemoveBlockedTerm':
        return $2.RemoveBlockedTermRequest();
      case 'ListSynonymGroups':
        return $2.ListSynonymGroupsRequest();
      case 'SaveSynonymGroup':
        return $2.SaveSynonymGroupRequest();
      case 'DeleteSynonymGroup':
        return $2.DeleteSynonymGroupRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetIndexStats':
        return getIndexStats(ctx, request as $2.GetIndexStatsRequest);
      case 'Reindex':
        return reindex(ctx, request as $2.ReindexRequest);
      case 'DeleteDocument':
        return deleteDocument(ctx, request as $2.DeleteDocumentRequest);
      case 'ListBlockedTerms':
        return listBlockedTerms(ctx, request as $2.ListBlockedTermsRequest);
      case 'AddBlockedTerm':
        return addBlockedTerm(ctx, request as $2.AddBlockedTermRequest);
      case 'RemoveBlockedTerm':
        return removeBlockedTerm(ctx, request as $2.RemoveBlockedTermRequest);
      case 'ListSynonymGroups':
        return listSynonymGroups(ctx, request as $2.ListSynonymGroupsRequest);
      case 'SaveSynonymGroup':
        return saveSynonymGroup(ctx, request as $2.SaveSynonymGroupRequest);
      case 'DeleteSynonymGroup':
        return deleteSynonymGroup(ctx, request as $2.DeleteSynonymGroupRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      SearchAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => SearchAdminServiceBase$messageJson;
}
