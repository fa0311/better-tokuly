// This is a generated file - do not edit.
//
// Generated from tokuly/notes/v1/notes.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'notes.pb.dart' as $3;
import 'notes.pbjson.dart';

export 'notes.pb.dart';

abstract class NoteServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetNoteRulesResponse> getNoteRules(
      $pb.ServerContext ctx, $3.GetNoteRulesRequest request);
  $async.Future<$3.AgreeToNoteRulesResponse> agreeToNoteRules(
      $pb.ServerContext ctx, $3.AgreeToNoteRulesRequest request);
  $async.Future<$3.CreateNoteResponse> createNote(
      $pb.ServerContext ctx, $3.CreateNoteRequest request);
  $async.Future<$3.DeleteNoteResponse> deleteNote(
      $pb.ServerContext ctx, $3.DeleteNoteRequest request);
  $async.Future<$3.SetNoteVisibilityResponse> setNoteVisibility(
      $pb.ServerContext ctx, $3.SetNoteVisibilityRequest request);
  $async.Future<$3.PinNoteResponse> pinNote(
      $pb.ServerContext ctx, $3.PinNoteRequest request);
  $async.Future<$3.UnpinNoteResponse> unpinNote(
      $pb.ServerContext ctx, $3.UnpinNoteRequest request);
  $async.Future<$3.EditNoteResponse> editNote(
      $pb.ServerContext ctx, $3.EditNoteRequest request);
  $async.Future<$3.ListNoteEditsResponse> listNoteEdits(
      $pb.ServerContext ctx, $3.ListNoteEditsRequest request);
  $async.Future<$3.RedraftNoteResponse> redraftNote(
      $pb.ServerContext ctx, $3.RedraftNoteRequest request);
  $async.Future<$3.VotePollResponse> votePoll(
      $pb.ServerContext ctx, $3.VotePollRequest request);
  $async.Future<$3.GetNoteAnalyticsResponse> getNoteAnalytics(
      $pb.ServerContext ctx, $3.GetNoteAnalyticsRequest request);
  $async.Future<$3.GetNoteResponse> getNote(
      $pb.ServerContext ctx, $3.GetNoteRequest request);
  $async.Future<$3.BatchGetNotesResponse> batchGetNotes(
      $pb.ServerContext ctx, $3.BatchGetNotesRequest request);
  $async.Future<$3.GetNoteThreadResponse> getNoteThread(
      $pb.ServerContext ctx, $3.GetNoteThreadRequest request);
  $async.Future<$3.ListNoteQuotesResponse> listNoteQuotes(
      $pb.ServerContext ctx, $3.ListNoteQuotesRequest request);
  $async.Future<$3.RecordNoteViewsResponse> recordNoteViews(
      $pb.ServerContext ctx, $3.RecordNoteViewsRequest request);
  $async.Future<$3.LikeNoteResponse> likeNote(
      $pb.ServerContext ctx, $3.LikeNoteRequest request);
  $async.Future<$3.UnlikeNoteResponse> unlikeNote(
      $pb.ServerContext ctx, $3.UnlikeNoteRequest request);
  $async.Future<$3.RenoteNoteResponse> renoteNote(
      $pb.ServerContext ctx, $3.RenoteNoteRequest request);
  $async.Future<$3.UndoRenoteResponse> undoRenote(
      $pb.ServerContext ctx, $3.UndoRenoteRequest request);
  $async.Future<$3.ListNoteLikersResponse> listNoteLikers(
      $pb.ServerContext ctx, $3.ListNoteLikersRequest request);
  $async.Future<$3.ListNoteRenotersResponse> listNoteRenoters(
      $pb.ServerContext ctx, $3.ListNoteRenotersRequest request);
  $async.Future<$3.GetHomeTimelineResponse> getHomeTimeline(
      $pb.ServerContext ctx, $3.GetHomeTimelineRequest request);
  $async.Future<$3.GetFollowingTimelineResponse> getFollowingTimeline(
      $pb.ServerContext ctx, $3.GetFollowingTimelineRequest request);
  $async.Future<$3.GetGlobalTimelineResponse> getGlobalTimeline(
      $pb.ServerContext ctx, $3.GetGlobalTimelineRequest request);
  $async.Future<$3.GetUserTimelineResponse> getUserTimeline(
      $pb.ServerContext ctx, $3.GetUserTimelineRequest request);
  $async.Future<$3.GetHashtagTimelineResponse> getHashtagTimeline(
      $pb.ServerContext ctx, $3.GetHashtagTimelineRequest request);
  $async.Future<$3.GetMentionsTimelineResponse> getMentionsTimeline(
      $pb.ServerContext ctx, $3.GetMentionsTimelineRequest request);
  $async.Future<$3.ListTrendingHashtagsResponse> listTrendingHashtags(
      $pb.ServerContext ctx, $3.ListTrendingHashtagsRequest request);
  $async.Future<$3.ListTrendingNotesResponse> listTrendingNotes(
      $pb.ServerContext ctx, $3.ListTrendingNotesRequest request);
  $async.Future<$3.SearchHashtagsResponse> searchHashtags(
      $pb.ServerContext ctx, $3.SearchHashtagsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetNoteRules':
        return $3.GetNoteRulesRequest();
      case 'AgreeToNoteRules':
        return $3.AgreeToNoteRulesRequest();
      case 'CreateNote':
        return $3.CreateNoteRequest();
      case 'DeleteNote':
        return $3.DeleteNoteRequest();
      case 'SetNoteVisibility':
        return $3.SetNoteVisibilityRequest();
      case 'PinNote':
        return $3.PinNoteRequest();
      case 'UnpinNote':
        return $3.UnpinNoteRequest();
      case 'EditNote':
        return $3.EditNoteRequest();
      case 'ListNoteEdits':
        return $3.ListNoteEditsRequest();
      case 'RedraftNote':
        return $3.RedraftNoteRequest();
      case 'VotePoll':
        return $3.VotePollRequest();
      case 'GetNoteAnalytics':
        return $3.GetNoteAnalyticsRequest();
      case 'GetNote':
        return $3.GetNoteRequest();
      case 'BatchGetNotes':
        return $3.BatchGetNotesRequest();
      case 'GetNoteThread':
        return $3.GetNoteThreadRequest();
      case 'ListNoteQuotes':
        return $3.ListNoteQuotesRequest();
      case 'RecordNoteViews':
        return $3.RecordNoteViewsRequest();
      case 'LikeNote':
        return $3.LikeNoteRequest();
      case 'UnlikeNote':
        return $3.UnlikeNoteRequest();
      case 'RenoteNote':
        return $3.RenoteNoteRequest();
      case 'UndoRenote':
        return $3.UndoRenoteRequest();
      case 'ListNoteLikers':
        return $3.ListNoteLikersRequest();
      case 'ListNoteRenoters':
        return $3.ListNoteRenotersRequest();
      case 'GetHomeTimeline':
        return $3.GetHomeTimelineRequest();
      case 'GetFollowingTimeline':
        return $3.GetFollowingTimelineRequest();
      case 'GetGlobalTimeline':
        return $3.GetGlobalTimelineRequest();
      case 'GetUserTimeline':
        return $3.GetUserTimelineRequest();
      case 'GetHashtagTimeline':
        return $3.GetHashtagTimelineRequest();
      case 'GetMentionsTimeline':
        return $3.GetMentionsTimelineRequest();
      case 'ListTrendingHashtags':
        return $3.ListTrendingHashtagsRequest();
      case 'ListTrendingNotes':
        return $3.ListTrendingNotesRequest();
      case 'SearchHashtags':
        return $3.SearchHashtagsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetNoteRules':
        return getNoteRules(ctx, request as $3.GetNoteRulesRequest);
      case 'AgreeToNoteRules':
        return agreeToNoteRules(ctx, request as $3.AgreeToNoteRulesRequest);
      case 'CreateNote':
        return createNote(ctx, request as $3.CreateNoteRequest);
      case 'DeleteNote':
        return deleteNote(ctx, request as $3.DeleteNoteRequest);
      case 'SetNoteVisibility':
        return setNoteVisibility(ctx, request as $3.SetNoteVisibilityRequest);
      case 'PinNote':
        return pinNote(ctx, request as $3.PinNoteRequest);
      case 'UnpinNote':
        return unpinNote(ctx, request as $3.UnpinNoteRequest);
      case 'EditNote':
        return editNote(ctx, request as $3.EditNoteRequest);
      case 'ListNoteEdits':
        return listNoteEdits(ctx, request as $3.ListNoteEditsRequest);
      case 'RedraftNote':
        return redraftNote(ctx, request as $3.RedraftNoteRequest);
      case 'VotePoll':
        return votePoll(ctx, request as $3.VotePollRequest);
      case 'GetNoteAnalytics':
        return getNoteAnalytics(ctx, request as $3.GetNoteAnalyticsRequest);
      case 'GetNote':
        return getNote(ctx, request as $3.GetNoteRequest);
      case 'BatchGetNotes':
        return batchGetNotes(ctx, request as $3.BatchGetNotesRequest);
      case 'GetNoteThread':
        return getNoteThread(ctx, request as $3.GetNoteThreadRequest);
      case 'ListNoteQuotes':
        return listNoteQuotes(ctx, request as $3.ListNoteQuotesRequest);
      case 'RecordNoteViews':
        return recordNoteViews(ctx, request as $3.RecordNoteViewsRequest);
      case 'LikeNote':
        return likeNote(ctx, request as $3.LikeNoteRequest);
      case 'UnlikeNote':
        return unlikeNote(ctx, request as $3.UnlikeNoteRequest);
      case 'RenoteNote':
        return renoteNote(ctx, request as $3.RenoteNoteRequest);
      case 'UndoRenote':
        return undoRenote(ctx, request as $3.UndoRenoteRequest);
      case 'ListNoteLikers':
        return listNoteLikers(ctx, request as $3.ListNoteLikersRequest);
      case 'ListNoteRenoters':
        return listNoteRenoters(ctx, request as $3.ListNoteRenotersRequest);
      case 'GetHomeTimeline':
        return getHomeTimeline(ctx, request as $3.GetHomeTimelineRequest);
      case 'GetFollowingTimeline':
        return getFollowingTimeline(
            ctx, request as $3.GetFollowingTimelineRequest);
      case 'GetGlobalTimeline':
        return getGlobalTimeline(ctx, request as $3.GetGlobalTimelineRequest);
      case 'GetUserTimeline':
        return getUserTimeline(ctx, request as $3.GetUserTimelineRequest);
      case 'GetHashtagTimeline':
        return getHashtagTimeline(ctx, request as $3.GetHashtagTimelineRequest);
      case 'GetMentionsTimeline':
        return getMentionsTimeline(
            ctx, request as $3.GetMentionsTimelineRequest);
      case 'ListTrendingHashtags':
        return listTrendingHashtags(
            ctx, request as $3.ListTrendingHashtagsRequest);
      case 'ListTrendingNotes':
        return listTrendingNotes(ctx, request as $3.ListTrendingNotesRequest);
      case 'SearchHashtags':
        return searchHashtags(ctx, request as $3.SearchHashtagsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => NoteServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NoteServiceBase$messageJson;
}

abstract class NoteDraftServiceBase extends $pb.GeneratedService {
  $async.Future<$3.SaveDraftResponse> saveDraft(
      $pb.ServerContext ctx, $3.SaveDraftRequest request);
  $async.Future<$3.GetDraftResponse> getDraft(
      $pb.ServerContext ctx, $3.GetDraftRequest request);
  $async.Future<$3.ListDraftsResponse> listDrafts(
      $pb.ServerContext ctx, $3.ListDraftsRequest request);
  $async.Future<$3.DeleteDraftResponse> deleteDraft(
      $pb.ServerContext ctx, $3.DeleteDraftRequest request);
  $async.Future<$3.PublishDraftResponse> publishDraft(
      $pb.ServerContext ctx, $3.PublishDraftRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'SaveDraft':
        return $3.SaveDraftRequest();
      case 'GetDraft':
        return $3.GetDraftRequest();
      case 'ListDrafts':
        return $3.ListDraftsRequest();
      case 'DeleteDraft':
        return $3.DeleteDraftRequest();
      case 'PublishDraft':
        return $3.PublishDraftRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'SaveDraft':
        return saveDraft(ctx, request as $3.SaveDraftRequest);
      case 'GetDraft':
        return getDraft(ctx, request as $3.GetDraftRequest);
      case 'ListDrafts':
        return listDrafts(ctx, request as $3.ListDraftsRequest);
      case 'DeleteDraft':
        return deleteDraft(ctx, request as $3.DeleteDraftRequest);
      case 'PublishDraft':
        return publishDraft(ctx, request as $3.PublishDraftRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => NoteDraftServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NoteDraftServiceBase$messageJson;
}

abstract class NoteListServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateListResponse> createList(
      $pb.ServerContext ctx, $3.CreateListRequest request);
  $async.Future<$3.UpdateListResponse> updateList(
      $pb.ServerContext ctx, $3.UpdateListRequest request);
  $async.Future<$3.DeleteListResponse> deleteList(
      $pb.ServerContext ctx, $3.DeleteListRequest request);
  $async.Future<$3.GetListResponse> getList(
      $pb.ServerContext ctx, $3.GetListRequest request);
  $async.Future<$3.ListListsResponse> listLists(
      $pb.ServerContext ctx, $3.ListListsRequest request);
  $async.Future<$3.ListFollowedListsResponse> listFollowedLists(
      $pb.ServerContext ctx, $3.ListFollowedListsRequest request);
  $async.Future<$3.ListListsContainingMeResponse> listListsContainingMe(
      $pb.ServerContext ctx, $3.ListListsContainingMeRequest request);
  $async.Future<$3.AddListMembersResponse> addListMembers(
      $pb.ServerContext ctx, $3.AddListMembersRequest request);
  $async.Future<$3.RemoveListMembersResponse> removeListMembers(
      $pb.ServerContext ctx, $3.RemoveListMembersRequest request);
  $async.Future<$3.ListListMembersResponse> listListMembers(
      $pb.ServerContext ctx, $3.ListListMembersRequest request);
  $async.Future<$3.LeaveListResponse> leaveList(
      $pb.ServerContext ctx, $3.LeaveListRequest request);
  $async.Future<$3.FollowListResponse> followList(
      $pb.ServerContext ctx, $3.FollowListRequest request);
  $async.Future<$3.UnfollowListResponse> unfollowList(
      $pb.ServerContext ctx, $3.UnfollowListRequest request);
  $async.Future<$3.GetListTimelineResponse> getListTimeline(
      $pb.ServerContext ctx, $3.GetListTimelineRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateList':
        return $3.CreateListRequest();
      case 'UpdateList':
        return $3.UpdateListRequest();
      case 'DeleteList':
        return $3.DeleteListRequest();
      case 'GetList':
        return $3.GetListRequest();
      case 'ListLists':
        return $3.ListListsRequest();
      case 'ListFollowedLists':
        return $3.ListFollowedListsRequest();
      case 'ListListsContainingMe':
        return $3.ListListsContainingMeRequest();
      case 'AddListMembers':
        return $3.AddListMembersRequest();
      case 'RemoveListMembers':
        return $3.RemoveListMembersRequest();
      case 'ListListMembers':
        return $3.ListListMembersRequest();
      case 'LeaveList':
        return $3.LeaveListRequest();
      case 'FollowList':
        return $3.FollowListRequest();
      case 'UnfollowList':
        return $3.UnfollowListRequest();
      case 'GetListTimeline':
        return $3.GetListTimelineRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateList':
        return createList(ctx, request as $3.CreateListRequest);
      case 'UpdateList':
        return updateList(ctx, request as $3.UpdateListRequest);
      case 'DeleteList':
        return deleteList(ctx, request as $3.DeleteListRequest);
      case 'GetList':
        return getList(ctx, request as $3.GetListRequest);
      case 'ListLists':
        return listLists(ctx, request as $3.ListListsRequest);
      case 'ListFollowedLists':
        return listFollowedLists(ctx, request as $3.ListFollowedListsRequest);
      case 'ListListsContainingMe':
        return listListsContainingMe(
            ctx, request as $3.ListListsContainingMeRequest);
      case 'AddListMembers':
        return addListMembers(ctx, request as $3.AddListMembersRequest);
      case 'RemoveListMembers':
        return removeListMembers(ctx, request as $3.RemoveListMembersRequest);
      case 'ListListMembers':
        return listListMembers(ctx, request as $3.ListListMembersRequest);
      case 'LeaveList':
        return leaveList(ctx, request as $3.LeaveListRequest);
      case 'FollowList':
        return followList(ctx, request as $3.FollowListRequest);
      case 'UnfollowList':
        return unfollowList(ctx, request as $3.UnfollowListRequest);
      case 'GetListTimeline':
        return getListTimeline(ctx, request as $3.GetListTimelineRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => NoteListServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NoteListServiceBase$messageJson;
}

abstract class AntennaServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateAntennaResponse> createAntenna(
      $pb.ServerContext ctx, $3.CreateAntennaRequest request);
  $async.Future<$3.UpdateAntennaResponse> updateAntenna(
      $pb.ServerContext ctx, $3.UpdateAntennaRequest request);
  $async.Future<$3.DeleteAntennaResponse> deleteAntenna(
      $pb.ServerContext ctx, $3.DeleteAntennaRequest request);
  $async.Future<$3.GetAntennaResponse> getAntenna(
      $pb.ServerContext ctx, $3.GetAntennaRequest request);
  $async.Future<$3.ListAntennasResponse> listAntennas(
      $pb.ServerContext ctx, $3.ListAntennasRequest request);
  $async.Future<$3.GetAntennaTimelineResponse> getAntennaTimeline(
      $pb.ServerContext ctx, $3.GetAntennaTimelineRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateAntenna':
        return $3.CreateAntennaRequest();
      case 'UpdateAntenna':
        return $3.UpdateAntennaRequest();
      case 'DeleteAntenna':
        return $3.DeleteAntennaRequest();
      case 'GetAntenna':
        return $3.GetAntennaRequest();
      case 'ListAntennas':
        return $3.ListAntennasRequest();
      case 'GetAntennaTimeline':
        return $3.GetAntennaTimelineRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateAntenna':
        return createAntenna(ctx, request as $3.CreateAntennaRequest);
      case 'UpdateAntenna':
        return updateAntenna(ctx, request as $3.UpdateAntennaRequest);
      case 'DeleteAntenna':
        return deleteAntenna(ctx, request as $3.DeleteAntennaRequest);
      case 'GetAntenna':
        return getAntenna(ctx, request as $3.GetAntennaRequest);
      case 'ListAntennas':
        return listAntennas(ctx, request as $3.ListAntennasRequest);
      case 'GetAntennaTimeline':
        return getAntennaTimeline(ctx, request as $3.GetAntennaTimelineRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => AntennaServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AntennaServiceBase$messageJson;
}

abstract class NoteChannelServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateChannelResponse> createChannel(
      $pb.ServerContext ctx, $3.CreateChannelRequest request);
  $async.Future<$3.UpdateChannelResponse> updateChannel(
      $pb.ServerContext ctx, $3.UpdateChannelRequest request);
  $async.Future<$3.ArchiveChannelResponse> archiveChannel(
      $pb.ServerContext ctx, $3.ArchiveChannelRequest request);
  $async.Future<$3.GetChannelResponse> getChannel(
      $pb.ServerContext ctx, $3.GetChannelRequest request);
  $async.Future<$3.ListChannelsResponse> listChannels(
      $pb.ServerContext ctx, $3.ListChannelsRequest request);
  $async.Future<$3.FollowChannelResponse> followChannel(
      $pb.ServerContext ctx, $3.FollowChannelRequest request);
  $async.Future<$3.UnfollowChannelResponse> unfollowChannel(
      $pb.ServerContext ctx, $3.UnfollowChannelRequest request);
  $async.Future<$3.AddChannelModeratorResponse> addChannelModerator(
      $pb.ServerContext ctx, $3.AddChannelModeratorRequest request);
  $async.Future<$3.RemoveChannelModeratorResponse> removeChannelModerator(
      $pb.ServerContext ctx, $3.RemoveChannelModeratorRequest request);
  $async.Future<$3.ListChannelModeratorsResponse> listChannelModerators(
      $pb.ServerContext ctx, $3.ListChannelModeratorsRequest request);
  $async.Future<$3.PinChannelNoteResponse> pinChannelNote(
      $pb.ServerContext ctx, $3.PinChannelNoteRequest request);
  $async.Future<$3.UnpinChannelNoteResponse> unpinChannelNote(
      $pb.ServerContext ctx, $3.UnpinChannelNoteRequest request);
  $async.Future<$3.RemoveChannelNoteResponse> removeChannelNote(
      $pb.ServerContext ctx, $3.RemoveChannelNoteRequest request);
  $async.Future<$3.GetChannelTimelineResponse> getChannelTimeline(
      $pb.ServerContext ctx, $3.GetChannelTimelineRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateChannel':
        return $3.CreateChannelRequest();
      case 'UpdateChannel':
        return $3.UpdateChannelRequest();
      case 'ArchiveChannel':
        return $3.ArchiveChannelRequest();
      case 'GetChannel':
        return $3.GetChannelRequest();
      case 'ListChannels':
        return $3.ListChannelsRequest();
      case 'FollowChannel':
        return $3.FollowChannelRequest();
      case 'UnfollowChannel':
        return $3.UnfollowChannelRequest();
      case 'AddChannelModerator':
        return $3.AddChannelModeratorRequest();
      case 'RemoveChannelModerator':
        return $3.RemoveChannelModeratorRequest();
      case 'ListChannelModerators':
        return $3.ListChannelModeratorsRequest();
      case 'PinChannelNote':
        return $3.PinChannelNoteRequest();
      case 'UnpinChannelNote':
        return $3.UnpinChannelNoteRequest();
      case 'RemoveChannelNote':
        return $3.RemoveChannelNoteRequest();
      case 'GetChannelTimeline':
        return $3.GetChannelTimelineRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateChannel':
        return createChannel(ctx, request as $3.CreateChannelRequest);
      case 'UpdateChannel':
        return updateChannel(ctx, request as $3.UpdateChannelRequest);
      case 'ArchiveChannel':
        return archiveChannel(ctx, request as $3.ArchiveChannelRequest);
      case 'GetChannel':
        return getChannel(ctx, request as $3.GetChannelRequest);
      case 'ListChannels':
        return listChannels(ctx, request as $3.ListChannelsRequest);
      case 'FollowChannel':
        return followChannel(ctx, request as $3.FollowChannelRequest);
      case 'UnfollowChannel':
        return unfollowChannel(ctx, request as $3.UnfollowChannelRequest);
      case 'AddChannelModerator':
        return addChannelModerator(
            ctx, request as $3.AddChannelModeratorRequest);
      case 'RemoveChannelModerator':
        return removeChannelModerator(
            ctx, request as $3.RemoveChannelModeratorRequest);
      case 'ListChannelModerators':
        return listChannelModerators(
            ctx, request as $3.ListChannelModeratorsRequest);
      case 'PinChannelNote':
        return pinChannelNote(ctx, request as $3.PinChannelNoteRequest);
      case 'UnpinChannelNote':
        return unpinChannelNote(ctx, request as $3.UnpinChannelNoteRequest);
      case 'RemoveChannelNote':
        return removeChannelNote(ctx, request as $3.RemoveChannelNoteRequest);
      case 'GetChannelTimeline':
        return getChannelTimeline(ctx, request as $3.GetChannelTimelineRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      NoteChannelServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NoteChannelServiceBase$messageJson;
}

abstract class ClipServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateClipResponse> createClip(
      $pb.ServerContext ctx, $3.CreateClipRequest request);
  $async.Future<$3.UpdateClipResponse> updateClip(
      $pb.ServerContext ctx, $3.UpdateClipRequest request);
  $async.Future<$3.DeleteClipResponse> deleteClip(
      $pb.ServerContext ctx, $3.DeleteClipRequest request);
  $async.Future<$3.GetClipResponse> getClip(
      $pb.ServerContext ctx, $3.GetClipRequest request);
  $async.Future<$3.ListClipsResponse> listClips(
      $pb.ServerContext ctx, $3.ListClipsRequest request);
  $async.Future<$3.AddNoteToClipResponse> addNoteToClip(
      $pb.ServerContext ctx, $3.AddNoteToClipRequest request);
  $async.Future<$3.RemoveNoteFromClipResponse> removeNoteFromClip(
      $pb.ServerContext ctx, $3.RemoveNoteFromClipRequest request);
  $async.Future<$3.GetClipNotesResponse> getClipNotes(
      $pb.ServerContext ctx, $3.GetClipNotesRequest request);
  $async.Future<$3.ListNoteClipsResponse> listNoteClips(
      $pb.ServerContext ctx, $3.ListNoteClipsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateClip':
        return $3.CreateClipRequest();
      case 'UpdateClip':
        return $3.UpdateClipRequest();
      case 'DeleteClip':
        return $3.DeleteClipRequest();
      case 'GetClip':
        return $3.GetClipRequest();
      case 'ListClips':
        return $3.ListClipsRequest();
      case 'AddNoteToClip':
        return $3.AddNoteToClipRequest();
      case 'RemoveNoteFromClip':
        return $3.RemoveNoteFromClipRequest();
      case 'GetClipNotes':
        return $3.GetClipNotesRequest();
      case 'ListNoteClips':
        return $3.ListNoteClipsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateClip':
        return createClip(ctx, request as $3.CreateClipRequest);
      case 'UpdateClip':
        return updateClip(ctx, request as $3.UpdateClipRequest);
      case 'DeleteClip':
        return deleteClip(ctx, request as $3.DeleteClipRequest);
      case 'GetClip':
        return getClip(ctx, request as $3.GetClipRequest);
      case 'ListClips':
        return listClips(ctx, request as $3.ListClipsRequest);
      case 'AddNoteToClip':
        return addNoteToClip(ctx, request as $3.AddNoteToClipRequest);
      case 'RemoveNoteFromClip':
        return removeNoteFromClip(ctx, request as $3.RemoveNoteFromClipRequest);
      case 'GetClipNotes':
        return getClipNotes(ctx, request as $3.GetClipNotesRequest);
      case 'ListNoteClips':
        return listNoteClips(ctx, request as $3.ListNoteClipsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ClipServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ClipServiceBase$messageJson;
}

abstract class NoteMuteServiceBase extends $pb.GeneratedService {
  $async.Future<$3.GetMuteSettingsResponse> getMuteSettings(
      $pb.ServerContext ctx, $3.GetMuteSettingsRequest request);
  $async.Future<$3.UpdateMutedWordsResponse> updateMutedWords(
      $pb.ServerContext ctx, $3.UpdateMutedWordsRequest request);
  $async.Future<$3.MuteThreadResponse> muteThread(
      $pb.ServerContext ctx, $3.MuteThreadRequest request);
  $async.Future<$3.UnmuteThreadResponse> unmuteThread(
      $pb.ServerContext ctx, $3.UnmuteThreadRequest request);
  $async.Future<$3.HideRenotesFromResponse> hideRenotesFrom(
      $pb.ServerContext ctx, $3.HideRenotesFromRequest request);
  $async.Future<$3.ShowRenotesFromResponse> showRenotesFrom(
      $pb.ServerContext ctx, $3.ShowRenotesFromRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetMuteSettings':
        return $3.GetMuteSettingsRequest();
      case 'UpdateMutedWords':
        return $3.UpdateMutedWordsRequest();
      case 'MuteThread':
        return $3.MuteThreadRequest();
      case 'UnmuteThread':
        return $3.UnmuteThreadRequest();
      case 'HideRenotesFrom':
        return $3.HideRenotesFromRequest();
      case 'ShowRenotesFrom':
        return $3.ShowRenotesFromRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetMuteSettings':
        return getMuteSettings(ctx, request as $3.GetMuteSettingsRequest);
      case 'UpdateMutedWords':
        return updateMutedWords(ctx, request as $3.UpdateMutedWordsRequest);
      case 'MuteThread':
        return muteThread(ctx, request as $3.MuteThreadRequest);
      case 'UnmuteThread':
        return unmuteThread(ctx, request as $3.UnmuteThreadRequest);
      case 'HideRenotesFrom':
        return hideRenotesFrom(ctx, request as $3.HideRenotesFromRequest);
      case 'ShowRenotesFrom':
        return showRenotesFrom(ctx, request as $3.ShowRenotesFromRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => NoteMuteServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => NoteMuteServiceBase$messageJson;
}

abstract class StoryServiceBase extends $pb.GeneratedService {
  $async.Future<$3.CreateStoryResponse> createStory(
      $pb.ServerContext ctx, $3.CreateStoryRequest request);
  $async.Future<$3.DeleteStoryResponse> deleteStory(
      $pb.ServerContext ctx, $3.DeleteStoryRequest request);
  $async.Future<$3.GetStoryResponse> getStory(
      $pb.ServerContext ctx, $3.GetStoryRequest request);
  $async.Future<$3.GetStoryTrayResponse> getStoryTray(
      $pb.ServerContext ctx, $3.GetStoryTrayRequest request);
  $async.Future<$3.ListUserStoriesResponse> listUserStories(
      $pb.ServerContext ctx, $3.ListUserStoriesRequest request);
  $async.Future<$3.MarkStoryViewedResponse> markStoryViewed(
      $pb.ServerContext ctx, $3.MarkStoryViewedRequest request);
  $async.Future<$3.ListStoryViewersResponse> listStoryViewers(
      $pb.ServerContext ctx, $3.ListStoryViewersRequest request);
  $async.Future<$3.ReactToStoryResponse> reactToStory(
      $pb.ServerContext ctx, $3.ReactToStoryRequest request);
  $async.Future<$3.RemoveStoryReactionResponse> removeStoryReaction(
      $pb.ServerContext ctx, $3.RemoveStoryReactionRequest request);
  $async.Future<$3.GetStoryCalendarResponse> getStoryCalendar(
      $pb.ServerContext ctx, $3.GetStoryCalendarRequest request);
  $async.Future<$3.ListArchivedStoriesResponse> listArchivedStories(
      $pb.ServerContext ctx, $3.ListArchivedStoriesRequest request);
  $async.Future<$3.CreateHighlightResponse> createHighlight(
      $pb.ServerContext ctx, $3.CreateHighlightRequest request);
  $async.Future<$3.UpdateHighlightResponse> updateHighlight(
      $pb.ServerContext ctx, $3.UpdateHighlightRequest request);
  $async.Future<$3.DeleteHighlightResponse> deleteHighlight(
      $pb.ServerContext ctx, $3.DeleteHighlightRequest request);
  $async.Future<$3.ReorderHighlightsResponse> reorderHighlights(
      $pb.ServerContext ctx, $3.ReorderHighlightsRequest request);
  $async.Future<$3.ListHighlightsResponse> listHighlights(
      $pb.ServerContext ctx, $3.ListHighlightsRequest request);
  $async.Future<$3.GetHighlightResponse> getHighlight(
      $pb.ServerContext ctx, $3.GetHighlightRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateStory':
        return $3.CreateStoryRequest();
      case 'DeleteStory':
        return $3.DeleteStoryRequest();
      case 'GetStory':
        return $3.GetStoryRequest();
      case 'GetStoryTray':
        return $3.GetStoryTrayRequest();
      case 'ListUserStories':
        return $3.ListUserStoriesRequest();
      case 'MarkStoryViewed':
        return $3.MarkStoryViewedRequest();
      case 'ListStoryViewers':
        return $3.ListStoryViewersRequest();
      case 'ReactToStory':
        return $3.ReactToStoryRequest();
      case 'RemoveStoryReaction':
        return $3.RemoveStoryReactionRequest();
      case 'GetStoryCalendar':
        return $3.GetStoryCalendarRequest();
      case 'ListArchivedStories':
        return $3.ListArchivedStoriesRequest();
      case 'CreateHighlight':
        return $3.CreateHighlightRequest();
      case 'UpdateHighlight':
        return $3.UpdateHighlightRequest();
      case 'DeleteHighlight':
        return $3.DeleteHighlightRequest();
      case 'ReorderHighlights':
        return $3.ReorderHighlightsRequest();
      case 'ListHighlights':
        return $3.ListHighlightsRequest();
      case 'GetHighlight':
        return $3.GetHighlightRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateStory':
        return createStory(ctx, request as $3.CreateStoryRequest);
      case 'DeleteStory':
        return deleteStory(ctx, request as $3.DeleteStoryRequest);
      case 'GetStory':
        return getStory(ctx, request as $3.GetStoryRequest);
      case 'GetStoryTray':
        return getStoryTray(ctx, request as $3.GetStoryTrayRequest);
      case 'ListUserStories':
        return listUserStories(ctx, request as $3.ListUserStoriesRequest);
      case 'MarkStoryViewed':
        return markStoryViewed(ctx, request as $3.MarkStoryViewedRequest);
      case 'ListStoryViewers':
        return listStoryViewers(ctx, request as $3.ListStoryViewersRequest);
      case 'ReactToStory':
        return reactToStory(ctx, request as $3.ReactToStoryRequest);
      case 'RemoveStoryReaction':
        return removeStoryReaction(
            ctx, request as $3.RemoveStoryReactionRequest);
      case 'GetStoryCalendar':
        return getStoryCalendar(ctx, request as $3.GetStoryCalendarRequest);
      case 'ListArchivedStories':
        return listArchivedStories(
            ctx, request as $3.ListArchivedStoriesRequest);
      case 'CreateHighlight':
        return createHighlight(ctx, request as $3.CreateHighlightRequest);
      case 'UpdateHighlight':
        return updateHighlight(ctx, request as $3.UpdateHighlightRequest);
      case 'DeleteHighlight':
        return deleteHighlight(ctx, request as $3.DeleteHighlightRequest);
      case 'ReorderHighlights':
        return reorderHighlights(ctx, request as $3.ReorderHighlightsRequest);
      case 'ListHighlights':
        return listHighlights(ctx, request as $3.ListHighlightsRequest);
      case 'GetHighlight':
        return getHighlight(ctx, request as $3.GetHighlightRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => StoryServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StoryServiceBase$messageJson;
}
