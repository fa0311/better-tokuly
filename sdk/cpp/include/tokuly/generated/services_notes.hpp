// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/notes/v1/notes.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_notes.hpp"

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.AntennaService — 6 RPCs.
class AntennaServiceClient {
 public:
  explicit AntennaServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.AntennaService"; }

  ::tokuly::notes::v1::CreateAntennaResponse createAntenna(const ::tokuly::notes::v1::CreateAntennaRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateAntennaRequest, ::tokuly::notes::v1::CreateAntennaResponse>("/tokuly.notes.v1.AntennaService/CreateAntenna", request);
  }
  ::tokuly::notes::v1::UpdateAntennaResponse updateAntenna(const ::tokuly::notes::v1::UpdateAntennaRequest& request) {
    return client_.call<::tokuly::notes::v1::UpdateAntennaRequest, ::tokuly::notes::v1::UpdateAntennaResponse>("/tokuly.notes.v1.AntennaService/UpdateAntenna", request);
  }
  ::tokuly::notes::v1::DeleteAntennaResponse deleteAntenna(const ::tokuly::notes::v1::DeleteAntennaRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteAntennaRequest, ::tokuly::notes::v1::DeleteAntennaResponse>("/tokuly.notes.v1.AntennaService/DeleteAntenna", request);
  }
  ::tokuly::notes::v1::GetAntennaResponse getAntenna(const ::tokuly::notes::v1::GetAntennaRequest& request) {
    return client_.call<::tokuly::notes::v1::GetAntennaRequest, ::tokuly::notes::v1::GetAntennaResponse>("/tokuly.notes.v1.AntennaService/GetAntenna", request);
  }
  ::tokuly::notes::v1::ListAntennasResponse listAntennas(const ::tokuly::notes::v1::ListAntennasRequest& request) {
    return client_.call<::tokuly::notes::v1::ListAntennasRequest, ::tokuly::notes::v1::ListAntennasResponse>("/tokuly.notes.v1.AntennaService/ListAntennas", request);
  }
  ::tokuly::notes::v1::GetAntennaTimelineResponse getAntennaTimeline(const ::tokuly::notes::v1::GetAntennaTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetAntennaTimelineRequest, ::tokuly::notes::v1::GetAntennaTimelineResponse>("/tokuly.notes.v1.AntennaService/GetAntennaTimeline", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.ClipService — 9 RPCs.
class ClipServiceClient {
 public:
  explicit ClipServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.ClipService"; }

  ::tokuly::notes::v1::CreateClipResponse createClip(const ::tokuly::notes::v1::CreateClipRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateClipRequest, ::tokuly::notes::v1::CreateClipResponse>("/tokuly.notes.v1.ClipService/CreateClip", request);
  }
  ::tokuly::notes::v1::UpdateClipResponse updateClip(const ::tokuly::notes::v1::UpdateClipRequest& request) {
    return client_.call<::tokuly::notes::v1::UpdateClipRequest, ::tokuly::notes::v1::UpdateClipResponse>("/tokuly.notes.v1.ClipService/UpdateClip", request);
  }
  ::tokuly::notes::v1::DeleteClipResponse deleteClip(const ::tokuly::notes::v1::DeleteClipRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteClipRequest, ::tokuly::notes::v1::DeleteClipResponse>("/tokuly.notes.v1.ClipService/DeleteClip", request);
  }
  ::tokuly::notes::v1::GetClipResponse getClip(const ::tokuly::notes::v1::GetClipRequest& request) {
    return client_.call<::tokuly::notes::v1::GetClipRequest, ::tokuly::notes::v1::GetClipResponse>("/tokuly.notes.v1.ClipService/GetClip", request);
  }
  ::tokuly::notes::v1::ListClipsResponse listClips(const ::tokuly::notes::v1::ListClipsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListClipsRequest, ::tokuly::notes::v1::ListClipsResponse>("/tokuly.notes.v1.ClipService/ListClips", request);
  }
  ::tokuly::notes::v1::AddNoteToClipResponse addNoteToClip(const ::tokuly::notes::v1::AddNoteToClipRequest& request) {
    return client_.call<::tokuly::notes::v1::AddNoteToClipRequest, ::tokuly::notes::v1::AddNoteToClipResponse>("/tokuly.notes.v1.ClipService/AddNoteToClip", request);
  }
  ::tokuly::notes::v1::RemoveNoteFromClipResponse removeNoteFromClip(const ::tokuly::notes::v1::RemoveNoteFromClipRequest& request) {
    return client_.call<::tokuly::notes::v1::RemoveNoteFromClipRequest, ::tokuly::notes::v1::RemoveNoteFromClipResponse>("/tokuly.notes.v1.ClipService/RemoveNoteFromClip", request);
  }
  ::tokuly::notes::v1::GetClipNotesResponse getClipNotes(const ::tokuly::notes::v1::GetClipNotesRequest& request) {
    return client_.call<::tokuly::notes::v1::GetClipNotesRequest, ::tokuly::notes::v1::GetClipNotesResponse>("/tokuly.notes.v1.ClipService/GetClipNotes", request);
  }
  ::tokuly::notes::v1::ListNoteClipsResponse listNoteClips(const ::tokuly::notes::v1::ListNoteClipsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListNoteClipsRequest, ::tokuly::notes::v1::ListNoteClipsResponse>("/tokuly.notes.v1.ClipService/ListNoteClips", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.NoteChannelService — 14 RPCs.
class NoteChannelServiceClient {
 public:
  explicit NoteChannelServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.NoteChannelService"; }

  ::tokuly::notes::v1::CreateChannelResponse createChannel(const ::tokuly::notes::v1::CreateChannelRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateChannelRequest, ::tokuly::notes::v1::CreateChannelResponse>("/tokuly.notes.v1.NoteChannelService/CreateChannel", request);
  }
  ::tokuly::notes::v1::UpdateChannelResponse updateChannel(const ::tokuly::notes::v1::UpdateChannelRequest& request) {
    return client_.call<::tokuly::notes::v1::UpdateChannelRequest, ::tokuly::notes::v1::UpdateChannelResponse>("/tokuly.notes.v1.NoteChannelService/UpdateChannel", request);
  }
  ::tokuly::notes::v1::ArchiveChannelResponse archiveChannel(const ::tokuly::notes::v1::ArchiveChannelRequest& request) {
    return client_.call<::tokuly::notes::v1::ArchiveChannelRequest, ::tokuly::notes::v1::ArchiveChannelResponse>("/tokuly.notes.v1.NoteChannelService/ArchiveChannel", request);
  }
  ::tokuly::notes::v1::GetChannelResponse getChannel(const ::tokuly::notes::v1::GetChannelRequest& request) {
    return client_.call<::tokuly::notes::v1::GetChannelRequest, ::tokuly::notes::v1::GetChannelResponse>("/tokuly.notes.v1.NoteChannelService/GetChannel", request);
  }
  ::tokuly::notes::v1::ListChannelsResponse listChannels(const ::tokuly::notes::v1::ListChannelsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListChannelsRequest, ::tokuly::notes::v1::ListChannelsResponse>("/tokuly.notes.v1.NoteChannelService/ListChannels", request);
  }
  ::tokuly::notes::v1::FollowChannelResponse followChannel(const ::tokuly::notes::v1::FollowChannelRequest& request) {
    return client_.call<::tokuly::notes::v1::FollowChannelRequest, ::tokuly::notes::v1::FollowChannelResponse>("/tokuly.notes.v1.NoteChannelService/FollowChannel", request);
  }
  ::tokuly::notes::v1::UnfollowChannelResponse unfollowChannel(const ::tokuly::notes::v1::UnfollowChannelRequest& request) {
    return client_.call<::tokuly::notes::v1::UnfollowChannelRequest, ::tokuly::notes::v1::UnfollowChannelResponse>("/tokuly.notes.v1.NoteChannelService/UnfollowChannel", request);
  }
  ::tokuly::notes::v1::AddChannelModeratorResponse addChannelModerator(const ::tokuly::notes::v1::AddChannelModeratorRequest& request) {
    return client_.call<::tokuly::notes::v1::AddChannelModeratorRequest, ::tokuly::notes::v1::AddChannelModeratorResponse>("/tokuly.notes.v1.NoteChannelService/AddChannelModerator", request);
  }
  ::tokuly::notes::v1::RemoveChannelModeratorResponse removeChannelModerator(const ::tokuly::notes::v1::RemoveChannelModeratorRequest& request) {
    return client_.call<::tokuly::notes::v1::RemoveChannelModeratorRequest, ::tokuly::notes::v1::RemoveChannelModeratorResponse>("/tokuly.notes.v1.NoteChannelService/RemoveChannelModerator", request);
  }
  ::tokuly::notes::v1::ListChannelModeratorsResponse listChannelModerators(const ::tokuly::notes::v1::ListChannelModeratorsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListChannelModeratorsRequest, ::tokuly::notes::v1::ListChannelModeratorsResponse>("/tokuly.notes.v1.NoteChannelService/ListChannelModerators", request);
  }
  ::tokuly::notes::v1::PinChannelNoteResponse pinChannelNote(const ::tokuly::notes::v1::PinChannelNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::PinChannelNoteRequest, ::tokuly::notes::v1::PinChannelNoteResponse>("/tokuly.notes.v1.NoteChannelService/PinChannelNote", request);
  }
  ::tokuly::notes::v1::UnpinChannelNoteResponse unpinChannelNote(const ::tokuly::notes::v1::UnpinChannelNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::UnpinChannelNoteRequest, ::tokuly::notes::v1::UnpinChannelNoteResponse>("/tokuly.notes.v1.NoteChannelService/UnpinChannelNote", request);
  }
  ::tokuly::notes::v1::RemoveChannelNoteResponse removeChannelNote(const ::tokuly::notes::v1::RemoveChannelNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::RemoveChannelNoteRequest, ::tokuly::notes::v1::RemoveChannelNoteResponse>("/tokuly.notes.v1.NoteChannelService/RemoveChannelNote", request);
  }
  ::tokuly::notes::v1::GetChannelTimelineResponse getChannelTimeline(const ::tokuly::notes::v1::GetChannelTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetChannelTimelineRequest, ::tokuly::notes::v1::GetChannelTimelineResponse>("/tokuly.notes.v1.NoteChannelService/GetChannelTimeline", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.NoteDraftService — 5 RPCs.
class NoteDraftServiceClient {
 public:
  explicit NoteDraftServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.NoteDraftService"; }

  ::tokuly::notes::v1::SaveDraftResponse saveDraft(const ::tokuly::notes::v1::SaveDraftRequest& request) {
    return client_.call<::tokuly::notes::v1::SaveDraftRequest, ::tokuly::notes::v1::SaveDraftResponse>("/tokuly.notes.v1.NoteDraftService/SaveDraft", request);
  }
  ::tokuly::notes::v1::GetDraftResponse getDraft(const ::tokuly::notes::v1::GetDraftRequest& request) {
    return client_.call<::tokuly::notes::v1::GetDraftRequest, ::tokuly::notes::v1::GetDraftResponse>("/tokuly.notes.v1.NoteDraftService/GetDraft", request);
  }
  ::tokuly::notes::v1::ListDraftsResponse listDrafts(const ::tokuly::notes::v1::ListDraftsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListDraftsRequest, ::tokuly::notes::v1::ListDraftsResponse>("/tokuly.notes.v1.NoteDraftService/ListDrafts", request);
  }
  ::tokuly::notes::v1::DeleteDraftResponse deleteDraft(const ::tokuly::notes::v1::DeleteDraftRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteDraftRequest, ::tokuly::notes::v1::DeleteDraftResponse>("/tokuly.notes.v1.NoteDraftService/DeleteDraft", request);
  }
  ::tokuly::notes::v1::PublishDraftResponse publishDraft(const ::tokuly::notes::v1::PublishDraftRequest& request) {
    return client_.call<::tokuly::notes::v1::PublishDraftRequest, ::tokuly::notes::v1::PublishDraftResponse>("/tokuly.notes.v1.NoteDraftService/PublishDraft", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.NoteListService — 14 RPCs.
class NoteListServiceClient {
 public:
  explicit NoteListServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.NoteListService"; }

  ::tokuly::notes::v1::CreateListResponse createList(const ::tokuly::notes::v1::CreateListRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateListRequest, ::tokuly::notes::v1::CreateListResponse>("/tokuly.notes.v1.NoteListService/CreateList", request);
  }
  ::tokuly::notes::v1::UpdateListResponse updateList(const ::tokuly::notes::v1::UpdateListRequest& request) {
    return client_.call<::tokuly::notes::v1::UpdateListRequest, ::tokuly::notes::v1::UpdateListResponse>("/tokuly.notes.v1.NoteListService/UpdateList", request);
  }
  ::tokuly::notes::v1::DeleteListResponse deleteList(const ::tokuly::notes::v1::DeleteListRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteListRequest, ::tokuly::notes::v1::DeleteListResponse>("/tokuly.notes.v1.NoteListService/DeleteList", request);
  }
  ::tokuly::notes::v1::GetListResponse getList(const ::tokuly::notes::v1::GetListRequest& request) {
    return client_.call<::tokuly::notes::v1::GetListRequest, ::tokuly::notes::v1::GetListResponse>("/tokuly.notes.v1.NoteListService/GetList", request);
  }
  ::tokuly::notes::v1::ListListsResponse listLists(const ::tokuly::notes::v1::ListListsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListListsRequest, ::tokuly::notes::v1::ListListsResponse>("/tokuly.notes.v1.NoteListService/ListLists", request);
  }
  ::tokuly::notes::v1::ListFollowedListsResponse listFollowedLists(const ::tokuly::notes::v1::ListFollowedListsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListFollowedListsRequest, ::tokuly::notes::v1::ListFollowedListsResponse>("/tokuly.notes.v1.NoteListService/ListFollowedLists", request);
  }
  ::tokuly::notes::v1::ListListsContainingMeResponse listListsContainingMe(const ::tokuly::notes::v1::ListListsContainingMeRequest& request) {
    return client_.call<::tokuly::notes::v1::ListListsContainingMeRequest, ::tokuly::notes::v1::ListListsContainingMeResponse>("/tokuly.notes.v1.NoteListService/ListListsContainingMe", request);
  }
  ::tokuly::notes::v1::AddListMembersResponse addListMembers(const ::tokuly::notes::v1::AddListMembersRequest& request) {
    return client_.call<::tokuly::notes::v1::AddListMembersRequest, ::tokuly::notes::v1::AddListMembersResponse>("/tokuly.notes.v1.NoteListService/AddListMembers", request);
  }
  ::tokuly::notes::v1::RemoveListMembersResponse removeListMembers(const ::tokuly::notes::v1::RemoveListMembersRequest& request) {
    return client_.call<::tokuly::notes::v1::RemoveListMembersRequest, ::tokuly::notes::v1::RemoveListMembersResponse>("/tokuly.notes.v1.NoteListService/RemoveListMembers", request);
  }
  ::tokuly::notes::v1::ListListMembersResponse listListMembers(const ::tokuly::notes::v1::ListListMembersRequest& request) {
    return client_.call<::tokuly::notes::v1::ListListMembersRequest, ::tokuly::notes::v1::ListListMembersResponse>("/tokuly.notes.v1.NoteListService/ListListMembers", request);
  }
  ::tokuly::notes::v1::LeaveListResponse leaveList(const ::tokuly::notes::v1::LeaveListRequest& request) {
    return client_.call<::tokuly::notes::v1::LeaveListRequest, ::tokuly::notes::v1::LeaveListResponse>("/tokuly.notes.v1.NoteListService/LeaveList", request);
  }
  ::tokuly::notes::v1::FollowListResponse followList(const ::tokuly::notes::v1::FollowListRequest& request) {
    return client_.call<::tokuly::notes::v1::FollowListRequest, ::tokuly::notes::v1::FollowListResponse>("/tokuly.notes.v1.NoteListService/FollowList", request);
  }
  ::tokuly::notes::v1::UnfollowListResponse unfollowList(const ::tokuly::notes::v1::UnfollowListRequest& request) {
    return client_.call<::tokuly::notes::v1::UnfollowListRequest, ::tokuly::notes::v1::UnfollowListResponse>("/tokuly.notes.v1.NoteListService/UnfollowList", request);
  }
  ::tokuly::notes::v1::GetListTimelineResponse getListTimeline(const ::tokuly::notes::v1::GetListTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetListTimelineRequest, ::tokuly::notes::v1::GetListTimelineResponse>("/tokuly.notes.v1.NoteListService/GetListTimeline", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.NoteMuteService — 6 RPCs.
class NoteMuteServiceClient {
 public:
  explicit NoteMuteServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.NoteMuteService"; }

  ::tokuly::notes::v1::GetMuteSettingsResponse getMuteSettings(const ::tokuly::notes::v1::GetMuteSettingsRequest& request) {
    return client_.call<::tokuly::notes::v1::GetMuteSettingsRequest, ::tokuly::notes::v1::GetMuteSettingsResponse>("/tokuly.notes.v1.NoteMuteService/GetMuteSettings", request);
  }
  ::tokuly::notes::v1::UpdateMutedWordsResponse updateMutedWords(const ::tokuly::notes::v1::UpdateMutedWordsRequest& request) {
    return client_.call<::tokuly::notes::v1::UpdateMutedWordsRequest, ::tokuly::notes::v1::UpdateMutedWordsResponse>("/tokuly.notes.v1.NoteMuteService/UpdateMutedWords", request);
  }
  ::tokuly::notes::v1::MuteThreadResponse muteThread(const ::tokuly::notes::v1::MuteThreadRequest& request) {
    return client_.call<::tokuly::notes::v1::MuteThreadRequest, ::tokuly::notes::v1::MuteThreadResponse>("/tokuly.notes.v1.NoteMuteService/MuteThread", request);
  }
  ::tokuly::notes::v1::UnmuteThreadResponse unmuteThread(const ::tokuly::notes::v1::UnmuteThreadRequest& request) {
    return client_.call<::tokuly::notes::v1::UnmuteThreadRequest, ::tokuly::notes::v1::UnmuteThreadResponse>("/tokuly.notes.v1.NoteMuteService/UnmuteThread", request);
  }
  ::tokuly::notes::v1::HideRenotesFromResponse hideRenotesFrom(const ::tokuly::notes::v1::HideRenotesFromRequest& request) {
    return client_.call<::tokuly::notes::v1::HideRenotesFromRequest, ::tokuly::notes::v1::HideRenotesFromResponse>("/tokuly.notes.v1.NoteMuteService/HideRenotesFrom", request);
  }
  ::tokuly::notes::v1::ShowRenotesFromResponse showRenotesFrom(const ::tokuly::notes::v1::ShowRenotesFromRequest& request) {
    return client_.call<::tokuly::notes::v1::ShowRenotesFromRequest, ::tokuly::notes::v1::ShowRenotesFromResponse>("/tokuly.notes.v1.NoteMuteService/ShowRenotesFrom", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.NoteService — 32 RPCs.
class NoteServiceClient {
 public:
  explicit NoteServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.NoteService"; }

  ::tokuly::notes::v1::GetNoteRulesResponse getNoteRules(const ::tokuly::notes::v1::GetNoteRulesRequest& request) {
    return client_.call<::tokuly::notes::v1::GetNoteRulesRequest, ::tokuly::notes::v1::GetNoteRulesResponse>("/tokuly.notes.v1.NoteService/GetNoteRules", request);
  }
  ::tokuly::notes::v1::AgreeToNoteRulesResponse agreeToNoteRules(const ::tokuly::notes::v1::AgreeToNoteRulesRequest& request) {
    return client_.call<::tokuly::notes::v1::AgreeToNoteRulesRequest, ::tokuly::notes::v1::AgreeToNoteRulesResponse>("/tokuly.notes.v1.NoteService/AgreeToNoteRules", request);
  }
  ::tokuly::notes::v1::CreateNoteResponse createNote(const ::tokuly::notes::v1::CreateNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateNoteRequest, ::tokuly::notes::v1::CreateNoteResponse>("/tokuly.notes.v1.NoteService/CreateNote", request);
  }
  ::tokuly::notes::v1::DeleteNoteResponse deleteNote(const ::tokuly::notes::v1::DeleteNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteNoteRequest, ::tokuly::notes::v1::DeleteNoteResponse>("/tokuly.notes.v1.NoteService/DeleteNote", request);
  }
  ::tokuly::notes::v1::SetNoteVisibilityResponse setNoteVisibility(const ::tokuly::notes::v1::SetNoteVisibilityRequest& request) {
    return client_.call<::tokuly::notes::v1::SetNoteVisibilityRequest, ::tokuly::notes::v1::SetNoteVisibilityResponse>("/tokuly.notes.v1.NoteService/SetNoteVisibility", request);
  }
  ::tokuly::notes::v1::PinNoteResponse pinNote(const ::tokuly::notes::v1::PinNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::PinNoteRequest, ::tokuly::notes::v1::PinNoteResponse>("/tokuly.notes.v1.NoteService/PinNote", request);
  }
  ::tokuly::notes::v1::UnpinNoteResponse unpinNote(const ::tokuly::notes::v1::UnpinNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::UnpinNoteRequest, ::tokuly::notes::v1::UnpinNoteResponse>("/tokuly.notes.v1.NoteService/UnpinNote", request);
  }
  ::tokuly::notes::v1::EditNoteResponse editNote(const ::tokuly::notes::v1::EditNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::EditNoteRequest, ::tokuly::notes::v1::EditNoteResponse>("/tokuly.notes.v1.NoteService/EditNote", request);
  }
  ::tokuly::notes::v1::ListNoteEditsResponse listNoteEdits(const ::tokuly::notes::v1::ListNoteEditsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListNoteEditsRequest, ::tokuly::notes::v1::ListNoteEditsResponse>("/tokuly.notes.v1.NoteService/ListNoteEdits", request);
  }
  ::tokuly::notes::v1::RedraftNoteResponse redraftNote(const ::tokuly::notes::v1::RedraftNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::RedraftNoteRequest, ::tokuly::notes::v1::RedraftNoteResponse>("/tokuly.notes.v1.NoteService/RedraftNote", request);
  }
  ::tokuly::notes::v1::VotePollResponse votePoll(const ::tokuly::notes::v1::VotePollRequest& request) {
    return client_.call<::tokuly::notes::v1::VotePollRequest, ::tokuly::notes::v1::VotePollResponse>("/tokuly.notes.v1.NoteService/VotePoll", request);
  }
  ::tokuly::notes::v1::GetNoteAnalyticsResponse getNoteAnalytics(const ::tokuly::notes::v1::GetNoteAnalyticsRequest& request) {
    return client_.call<::tokuly::notes::v1::GetNoteAnalyticsRequest, ::tokuly::notes::v1::GetNoteAnalyticsResponse>("/tokuly.notes.v1.NoteService/GetNoteAnalytics", request);
  }
  ::tokuly::notes::v1::GetNoteResponse getNote(const ::tokuly::notes::v1::GetNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::GetNoteRequest, ::tokuly::notes::v1::GetNoteResponse>("/tokuly.notes.v1.NoteService/GetNote", request);
  }
  ::tokuly::notes::v1::BatchGetNotesResponse batchGetNotes(const ::tokuly::notes::v1::BatchGetNotesRequest& request) {
    return client_.call<::tokuly::notes::v1::BatchGetNotesRequest, ::tokuly::notes::v1::BatchGetNotesResponse>("/tokuly.notes.v1.NoteService/BatchGetNotes", request);
  }
  ::tokuly::notes::v1::GetNoteThreadResponse getNoteThread(const ::tokuly::notes::v1::GetNoteThreadRequest& request) {
    return client_.call<::tokuly::notes::v1::GetNoteThreadRequest, ::tokuly::notes::v1::GetNoteThreadResponse>("/tokuly.notes.v1.NoteService/GetNoteThread", request);
  }
  ::tokuly::notes::v1::ListNoteQuotesResponse listNoteQuotes(const ::tokuly::notes::v1::ListNoteQuotesRequest& request) {
    return client_.call<::tokuly::notes::v1::ListNoteQuotesRequest, ::tokuly::notes::v1::ListNoteQuotesResponse>("/tokuly.notes.v1.NoteService/ListNoteQuotes", request);
  }
  ::tokuly::notes::v1::RecordNoteViewsResponse recordNoteViews(const ::tokuly::notes::v1::RecordNoteViewsRequest& request) {
    return client_.call<::tokuly::notes::v1::RecordNoteViewsRequest, ::tokuly::notes::v1::RecordNoteViewsResponse>("/tokuly.notes.v1.NoteService/RecordNoteViews", request);
  }
  ::tokuly::notes::v1::LikeNoteResponse likeNote(const ::tokuly::notes::v1::LikeNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::LikeNoteRequest, ::tokuly::notes::v1::LikeNoteResponse>("/tokuly.notes.v1.NoteService/LikeNote", request);
  }
  ::tokuly::notes::v1::UnlikeNoteResponse unlikeNote(const ::tokuly::notes::v1::UnlikeNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::UnlikeNoteRequest, ::tokuly::notes::v1::UnlikeNoteResponse>("/tokuly.notes.v1.NoteService/UnlikeNote", request);
  }
  ::tokuly::notes::v1::RenoteNoteResponse renoteNote(const ::tokuly::notes::v1::RenoteNoteRequest& request) {
    return client_.call<::tokuly::notes::v1::RenoteNoteRequest, ::tokuly::notes::v1::RenoteNoteResponse>("/tokuly.notes.v1.NoteService/RenoteNote", request);
  }
  ::tokuly::notes::v1::UndoRenoteResponse undoRenote(const ::tokuly::notes::v1::UndoRenoteRequest& request) {
    return client_.call<::tokuly::notes::v1::UndoRenoteRequest, ::tokuly::notes::v1::UndoRenoteResponse>("/tokuly.notes.v1.NoteService/UndoRenote", request);
  }
  ::tokuly::notes::v1::ListNoteLikersResponse listNoteLikers(const ::tokuly::notes::v1::ListNoteLikersRequest& request) {
    return client_.call<::tokuly::notes::v1::ListNoteLikersRequest, ::tokuly::notes::v1::ListNoteLikersResponse>("/tokuly.notes.v1.NoteService/ListNoteLikers", request);
  }
  ::tokuly::notes::v1::ListNoteRenotersResponse listNoteRenoters(const ::tokuly::notes::v1::ListNoteRenotersRequest& request) {
    return client_.call<::tokuly::notes::v1::ListNoteRenotersRequest, ::tokuly::notes::v1::ListNoteRenotersResponse>("/tokuly.notes.v1.NoteService/ListNoteRenoters", request);
  }
  ::tokuly::notes::v1::GetHomeTimelineResponse getHomeTimeline(const ::tokuly::notes::v1::GetHomeTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetHomeTimelineRequest, ::tokuly::notes::v1::GetHomeTimelineResponse>("/tokuly.notes.v1.NoteService/GetHomeTimeline", request);
  }
  ::tokuly::notes::v1::GetFollowingTimelineResponse getFollowingTimeline(const ::tokuly::notes::v1::GetFollowingTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetFollowingTimelineRequest, ::tokuly::notes::v1::GetFollowingTimelineResponse>("/tokuly.notes.v1.NoteService/GetFollowingTimeline", request);
  }
  ::tokuly::notes::v1::GetGlobalTimelineResponse getGlobalTimeline(const ::tokuly::notes::v1::GetGlobalTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetGlobalTimelineRequest, ::tokuly::notes::v1::GetGlobalTimelineResponse>("/tokuly.notes.v1.NoteService/GetGlobalTimeline", request);
  }
  ::tokuly::notes::v1::GetUserTimelineResponse getUserTimeline(const ::tokuly::notes::v1::GetUserTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetUserTimelineRequest, ::tokuly::notes::v1::GetUserTimelineResponse>("/tokuly.notes.v1.NoteService/GetUserTimeline", request);
  }
  ::tokuly::notes::v1::GetHashtagTimelineResponse getHashtagTimeline(const ::tokuly::notes::v1::GetHashtagTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetHashtagTimelineRequest, ::tokuly::notes::v1::GetHashtagTimelineResponse>("/tokuly.notes.v1.NoteService/GetHashtagTimeline", request);
  }
  ::tokuly::notes::v1::GetMentionsTimelineResponse getMentionsTimeline(const ::tokuly::notes::v1::GetMentionsTimelineRequest& request) {
    return client_.call<::tokuly::notes::v1::GetMentionsTimelineRequest, ::tokuly::notes::v1::GetMentionsTimelineResponse>("/tokuly.notes.v1.NoteService/GetMentionsTimeline", request);
  }
  ::tokuly::notes::v1::ListTrendingHashtagsResponse listTrendingHashtags(const ::tokuly::notes::v1::ListTrendingHashtagsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListTrendingHashtagsRequest, ::tokuly::notes::v1::ListTrendingHashtagsResponse>("/tokuly.notes.v1.NoteService/ListTrendingHashtags", request);
  }
  ::tokuly::notes::v1::ListTrendingNotesResponse listTrendingNotes(const ::tokuly::notes::v1::ListTrendingNotesRequest& request) {
    return client_.call<::tokuly::notes::v1::ListTrendingNotesRequest, ::tokuly::notes::v1::ListTrendingNotesResponse>("/tokuly.notes.v1.NoteService/ListTrendingNotes", request);
  }
  ::tokuly::notes::v1::SearchHashtagsResponse searchHashtags(const ::tokuly::notes::v1::SearchHashtagsRequest& request) {
    return client_.call<::tokuly::notes::v1::SearchHashtagsRequest, ::tokuly::notes::v1::SearchHashtagsResponse>("/tokuly.notes.v1.NoteService/SearchHashtags", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

namespace tokuly {
namespace notes {
namespace v1 {
// tokuly.notes.v1.StoryService — 17 RPCs.
class StoryServiceClient {
 public:
  explicit StoryServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notes.v1.StoryService"; }

  ::tokuly::notes::v1::CreateStoryResponse createStory(const ::tokuly::notes::v1::CreateStoryRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateStoryRequest, ::tokuly::notes::v1::CreateStoryResponse>("/tokuly.notes.v1.StoryService/CreateStory", request);
  }
  ::tokuly::notes::v1::DeleteStoryResponse deleteStory(const ::tokuly::notes::v1::DeleteStoryRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteStoryRequest, ::tokuly::notes::v1::DeleteStoryResponse>("/tokuly.notes.v1.StoryService/DeleteStory", request);
  }
  ::tokuly::notes::v1::GetStoryResponse getStory(const ::tokuly::notes::v1::GetStoryRequest& request) {
    return client_.call<::tokuly::notes::v1::GetStoryRequest, ::tokuly::notes::v1::GetStoryResponse>("/tokuly.notes.v1.StoryService/GetStory", request);
  }
  ::tokuly::notes::v1::GetStoryTrayResponse getStoryTray(const ::tokuly::notes::v1::GetStoryTrayRequest& request) {
    return client_.call<::tokuly::notes::v1::GetStoryTrayRequest, ::tokuly::notes::v1::GetStoryTrayResponse>("/tokuly.notes.v1.StoryService/GetStoryTray", request);
  }
  ::tokuly::notes::v1::ListUserStoriesResponse listUserStories(const ::tokuly::notes::v1::ListUserStoriesRequest& request) {
    return client_.call<::tokuly::notes::v1::ListUserStoriesRequest, ::tokuly::notes::v1::ListUserStoriesResponse>("/tokuly.notes.v1.StoryService/ListUserStories", request);
  }
  ::tokuly::notes::v1::MarkStoryViewedResponse markStoryViewed(const ::tokuly::notes::v1::MarkStoryViewedRequest& request) {
    return client_.call<::tokuly::notes::v1::MarkStoryViewedRequest, ::tokuly::notes::v1::MarkStoryViewedResponse>("/tokuly.notes.v1.StoryService/MarkStoryViewed", request);
  }
  ::tokuly::notes::v1::ListStoryViewersResponse listStoryViewers(const ::tokuly::notes::v1::ListStoryViewersRequest& request) {
    return client_.call<::tokuly::notes::v1::ListStoryViewersRequest, ::tokuly::notes::v1::ListStoryViewersResponse>("/tokuly.notes.v1.StoryService/ListStoryViewers", request);
  }
  ::tokuly::notes::v1::ReactToStoryResponse reactToStory(const ::tokuly::notes::v1::ReactToStoryRequest& request) {
    return client_.call<::tokuly::notes::v1::ReactToStoryRequest, ::tokuly::notes::v1::ReactToStoryResponse>("/tokuly.notes.v1.StoryService/ReactToStory", request);
  }
  ::tokuly::notes::v1::RemoveStoryReactionResponse removeStoryReaction(const ::tokuly::notes::v1::RemoveStoryReactionRequest& request) {
    return client_.call<::tokuly::notes::v1::RemoveStoryReactionRequest, ::tokuly::notes::v1::RemoveStoryReactionResponse>("/tokuly.notes.v1.StoryService/RemoveStoryReaction", request);
  }
  ::tokuly::notes::v1::GetStoryCalendarResponse getStoryCalendar(const ::tokuly::notes::v1::GetStoryCalendarRequest& request) {
    return client_.call<::tokuly::notes::v1::GetStoryCalendarRequest, ::tokuly::notes::v1::GetStoryCalendarResponse>("/tokuly.notes.v1.StoryService/GetStoryCalendar", request);
  }
  ::tokuly::notes::v1::ListArchivedStoriesResponse listArchivedStories(const ::tokuly::notes::v1::ListArchivedStoriesRequest& request) {
    return client_.call<::tokuly::notes::v1::ListArchivedStoriesRequest, ::tokuly::notes::v1::ListArchivedStoriesResponse>("/tokuly.notes.v1.StoryService/ListArchivedStories", request);
  }
  ::tokuly::notes::v1::CreateHighlightResponse createHighlight(const ::tokuly::notes::v1::CreateHighlightRequest& request) {
    return client_.call<::tokuly::notes::v1::CreateHighlightRequest, ::tokuly::notes::v1::CreateHighlightResponse>("/tokuly.notes.v1.StoryService/CreateHighlight", request);
  }
  ::tokuly::notes::v1::UpdateHighlightResponse updateHighlight(const ::tokuly::notes::v1::UpdateHighlightRequest& request) {
    return client_.call<::tokuly::notes::v1::UpdateHighlightRequest, ::tokuly::notes::v1::UpdateHighlightResponse>("/tokuly.notes.v1.StoryService/UpdateHighlight", request);
  }
  ::tokuly::notes::v1::DeleteHighlightResponse deleteHighlight(const ::tokuly::notes::v1::DeleteHighlightRequest& request) {
    return client_.call<::tokuly::notes::v1::DeleteHighlightRequest, ::tokuly::notes::v1::DeleteHighlightResponse>("/tokuly.notes.v1.StoryService/DeleteHighlight", request);
  }
  ::tokuly::notes::v1::ReorderHighlightsResponse reorderHighlights(const ::tokuly::notes::v1::ReorderHighlightsRequest& request) {
    return client_.call<::tokuly::notes::v1::ReorderHighlightsRequest, ::tokuly::notes::v1::ReorderHighlightsResponse>("/tokuly.notes.v1.StoryService/ReorderHighlights", request);
  }
  ::tokuly::notes::v1::ListHighlightsResponse listHighlights(const ::tokuly::notes::v1::ListHighlightsRequest& request) {
    return client_.call<::tokuly::notes::v1::ListHighlightsRequest, ::tokuly::notes::v1::ListHighlightsResponse>("/tokuly.notes.v1.StoryService/ListHighlights", request);
  }
  ::tokuly::notes::v1::GetHighlightResponse getHighlight(const ::tokuly::notes::v1::GetHighlightRequest& request) {
    return client_.call<::tokuly::notes::v1::GetHighlightRequest, ::tokuly::notes::v1::GetHighlightResponse>("/tokuly.notes.v1.StoryService/GetHighlight", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notes
}  // namespace tokuly

