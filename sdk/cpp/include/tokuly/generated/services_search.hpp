// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/search/v1/search.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_search.hpp"

namespace tokuly {
namespace search {
namespace v1 {
// tokuly.search.v1.SearchAdminService — 9 RPCs.
class SearchAdminServiceClient {
 public:
  explicit SearchAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.search.v1.SearchAdminService"; }

  ::tokuly::search::v1::GetIndexStatsResponse getIndexStats(const ::tokuly::search::v1::GetIndexStatsRequest& request) {
    return client_.call<::tokuly::search::v1::GetIndexStatsRequest, ::tokuly::search::v1::GetIndexStatsResponse>("/tokuly.search.v1.SearchAdminService/GetIndexStats", request);
  }
  ::tokuly::search::v1::ReindexResponse reindex(const ::tokuly::search::v1::ReindexRequest& request) {
    return client_.call<::tokuly::search::v1::ReindexRequest, ::tokuly::search::v1::ReindexResponse>("/tokuly.search.v1.SearchAdminService/Reindex", request);
  }
  ::tokuly::search::v1::DeleteDocumentResponse deleteDocument(const ::tokuly::search::v1::DeleteDocumentRequest& request) {
    return client_.call<::tokuly::search::v1::DeleteDocumentRequest, ::tokuly::search::v1::DeleteDocumentResponse>("/tokuly.search.v1.SearchAdminService/DeleteDocument", request);
  }
  ::tokuly::search::v1::ListBlockedTermsResponse listBlockedTerms(const ::tokuly::search::v1::ListBlockedTermsRequest& request) {
    return client_.call<::tokuly::search::v1::ListBlockedTermsRequest, ::tokuly::search::v1::ListBlockedTermsResponse>("/tokuly.search.v1.SearchAdminService/ListBlockedTerms", request);
  }
  ::tokuly::search::v1::AddBlockedTermResponse addBlockedTerm(const ::tokuly::search::v1::AddBlockedTermRequest& request) {
    return client_.call<::tokuly::search::v1::AddBlockedTermRequest, ::tokuly::search::v1::AddBlockedTermResponse>("/tokuly.search.v1.SearchAdminService/AddBlockedTerm", request);
  }
  ::tokuly::search::v1::RemoveBlockedTermResponse removeBlockedTerm(const ::tokuly::search::v1::RemoveBlockedTermRequest& request) {
    return client_.call<::tokuly::search::v1::RemoveBlockedTermRequest, ::tokuly::search::v1::RemoveBlockedTermResponse>("/tokuly.search.v1.SearchAdminService/RemoveBlockedTerm", request);
  }
  ::tokuly::search::v1::ListSynonymGroupsResponse listSynonymGroups(const ::tokuly::search::v1::ListSynonymGroupsRequest& request) {
    return client_.call<::tokuly::search::v1::ListSynonymGroupsRequest, ::tokuly::search::v1::ListSynonymGroupsResponse>("/tokuly.search.v1.SearchAdminService/ListSynonymGroups", request);
  }
  ::tokuly::search::v1::SaveSynonymGroupResponse saveSynonymGroup(const ::tokuly::search::v1::SaveSynonymGroupRequest& request) {
    return client_.call<::tokuly::search::v1::SaveSynonymGroupRequest, ::tokuly::search::v1::SaveSynonymGroupResponse>("/tokuly.search.v1.SearchAdminService/SaveSynonymGroup", request);
  }
  ::tokuly::search::v1::DeleteSynonymGroupResponse deleteSynonymGroup(const ::tokuly::search::v1::DeleteSynonymGroupRequest& request) {
    return client_.call<::tokuly::search::v1::DeleteSynonymGroupRequest, ::tokuly::search::v1::DeleteSynonymGroupResponse>("/tokuly.search.v1.SearchAdminService/DeleteSynonymGroup", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace search
}  // namespace tokuly

namespace tokuly {
namespace search {
namespace v1 {
// tokuly.search.v1.SearchService — 7 RPCs.
class SearchServiceClient {
 public:
  explicit SearchServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.search.v1.SearchService"; }

  ::tokuly::search::v1::SearchResponse search(const ::tokuly::search::v1::SearchRequest& request) {
    return client_.call<::tokuly::search::v1::SearchRequest, ::tokuly::search::v1::SearchResponse>("/tokuly.search.v1.SearchService/Search", request);
  }
  ::tokuly::search::v1::SuggestResponse suggest(const ::tokuly::search::v1::SuggestRequest& request) {
    return client_.call<::tokuly::search::v1::SuggestRequest, ::tokuly::search::v1::SuggestResponse>("/tokuly.search.v1.SearchService/Suggest", request);
  }
  ::tokuly::search::v1::GetTrendingResponse getTrending(const ::tokuly::search::v1::GetTrendingRequest& request) {
    return client_.call<::tokuly::search::v1::GetTrendingRequest, ::tokuly::search::v1::GetTrendingResponse>("/tokuly.search.v1.SearchService/GetTrending", request);
  }
  ::tokuly::search::v1::ListRecentSearchesResponse listRecentSearches(const ::tokuly::search::v1::ListRecentSearchesRequest& request) {
    return client_.call<::tokuly::search::v1::ListRecentSearchesRequest, ::tokuly::search::v1::ListRecentSearchesResponse>("/tokuly.search.v1.SearchService/ListRecentSearches", request);
  }
  ::tokuly::search::v1::DeleteRecentSearchResponse deleteRecentSearch(const ::tokuly::search::v1::DeleteRecentSearchRequest& request) {
    return client_.call<::tokuly::search::v1::DeleteRecentSearchRequest, ::tokuly::search::v1::DeleteRecentSearchResponse>("/tokuly.search.v1.SearchService/DeleteRecentSearch", request);
  }
  ::tokuly::search::v1::ClearRecentSearchesResponse clearRecentSearches(const ::tokuly::search::v1::ClearRecentSearchesRequest& request) {
    return client_.call<::tokuly::search::v1::ClearRecentSearchesRequest, ::tokuly::search::v1::ClearRecentSearchesResponse>("/tokuly.search.v1.SearchService/ClearRecentSearches", request);
  }
  ::tokuly::search::v1::SetHistoryPausedResponse setHistoryPaused(const ::tokuly::search::v1::SetHistoryPausedRequest& request) {
    return client_.call<::tokuly::search::v1::SetHistoryPausedRequest, ::tokuly::search::v1::SetHistoryPausedResponse>("/tokuly.search.v1.SearchService/SetHistoryPaused", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace search
}  // namespace tokuly

