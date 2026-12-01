// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/search/v1/search.proto), generator cpp-generate/1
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
namespace search {
namespace v1 {
struct AddBlockedTermRequest;
struct AddBlockedTermResponse;
struct BlockedTerm;
struct ClearRecentSearchesRequest;
struct ClearRecentSearchesResponse;
struct Completion;
struct DeleteDocumentRequest;
struct DeleteDocumentResponse;
struct DeleteRecentSearchRequest;
struct DeleteRecentSearchResponse;
struct DeleteSynonymGroupRequest;
struct DeleteSynonymGroupResponse;
struct GetIndexStatsRequest;
struct GetIndexStatsResponse;
struct GetTrendingRequest;
struct GetTrendingResponse;
struct IndexStats;
struct KindCount;
struct ListBlockedTermsRequest;
struct ListBlockedTermsResponse;
struct ListRecentSearchesRequest;
struct ListRecentSearchesResponse;
struct ListSynonymGroupsRequest;
struct ListSynonymGroupsResponse;
struct RecentSearch;
struct ReindexRequest;
struct ReindexResponse;
struct RemoveBlockedTermRequest;
struct RemoveBlockedTermResponse;
struct SaveSynonymGroupRequest;
struct SaveSynonymGroupResponse;
struct SearchHit;
struct SearchRequest;
struct SearchResponse;
struct SetHistoryPausedRequest;
struct SetHistoryPausedResponse;
struct SuggestRequest;
struct SuggestResponse;
struct SynonymGroup;
struct TextSegment;
struct TrendingQuery;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class CompletionSource : int32_t {
  COMPLETION_SOURCE_UNSPECIFIED = 0,
  COMPLETION_SOURCE_RECENT = 1,
  COMPLETION_SOURCE_POPULAR = 2,
};

enum class SearchKind : int32_t {
  SEARCH_KIND_UNSPECIFIED = 0,
  SEARCH_KIND_USER = 1,
  SEARCH_KIND_CHANNEL = 2,
  SEARCH_KIND_NOTE = 3,
  SEARCH_KIND_VIDEO = 4,
  SEARCH_KIND_SHORT = 5,
  SEARCH_KIND_LIVE = 6,
  SEARCH_KIND_CLIP = 7,
  SEARCH_KIND_PLAYLIST = 8,
  SEARCH_KIND_STAMP_PACK = 9,
  SEARCH_KIND_PLACE = 10,
  SEARCH_KIND_HASHTAG = 11,
  SEARCH_KIND_NEWS = 12,
  SEARCH_KIND_ANSWER = 13,
  SEARCH_KIND_EMOJI = 14,
  SEARCH_KIND_COMMUNITY = 15,
  SEARCH_KIND_THREAD = 16,
  SEARCH_KIND_SPACE = 17,
};

enum class SearchSort : int32_t {
  SEARCH_SORT_UNSPECIFIED = 0,
  SEARCH_SORT_RELEVANCE = 1,
  SEARCH_SORT_NEWEST = 2,
  SEARCH_SORT_POPULAR = 3,
};

struct AddBlockedTermRequest {
  std::string term{};
  std::string note{};
};

struct AddBlockedTermResponse {
  std::unique_ptr<::tokuly::search::v1::BlockedTerm> term;
};

struct BlockedTerm {
  std::string term{};
  std::string note{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> added_by;
  ::tokuly::Timestamp created_at{};
};

struct ClearRecentSearchesRequest {
};

struct ClearRecentSearchesResponse {
  int32_t deleted_count{};
};

struct Completion {
  std::string query{};
  ::tokuly::search::v1::CompletionSource source{};
  std::string recent_search_id{};
};

struct DeleteDocumentRequest {
  ::tokuly::search::v1::SearchKind kind{};
  std::string id{};
};

struct DeleteDocumentResponse {
  bool existed{};
};

struct DeleteRecentSearchRequest {
  std::string id{};
};

struct DeleteRecentSearchResponse {
};

struct DeleteSynonymGroupRequest {
  std::string id{};
};

struct DeleteSynonymGroupResponse {
};

struct GetIndexStatsRequest {
};

struct GetIndexStatsResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::IndexStats>> indexes;
  bool healthy{};
  std::string engine_version{};
  int64_t database_size_bytes{};
};

struct GetTrendingRequest {
  int32_t limit{};
};

struct GetTrendingResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::TrendingQuery>> queries;
  ::tokuly::Timestamp updated_at{};
};

struct IndexStats {
  ::tokuly::search::v1::SearchKind kind{};
  std::string index_uid{};
  bool exists{};
  int64_t indexed_documents{};
  bool indexing{};
  int64_t registered_documents{};
  int64_t pending_documents{};
  ::tokuly::Timestamp last_changed_at{};
};

struct KindCount {
  ::tokuly::search::v1::SearchKind kind{};
  int64_t count{};
};

struct ListBlockedTermsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListBlockedTermsResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::BlockedTerm>> terms;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRecentSearchesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListRecentSearchesResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::RecentSearch>> searches;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  bool history_paused{};
};

struct ListSynonymGroupsRequest {
};

struct ListSynonymGroupsResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::SynonymGroup>> groups;
};

struct RecentSearch {
  std::string id{};
  std::string query{};
  ::tokuly::search::v1::SearchKind kind{};
  ::tokuly::Timestamp searched_at{};
};

struct ReindexRequest {
  ::tokuly::search::v1::SearchKind kind{};
};

struct ReindexResponse {
  int64_t queued_documents{};
};

struct RemoveBlockedTermRequest {
  std::string term{};
};

struct RemoveBlockedTermResponse {
};

struct SaveSynonymGroupRequest {
  std::string id{};
  std::vector<std::string> words;
};

struct SaveSynonymGroupResponse {
  std::unique_ptr<::tokuly::search::v1::SynonymGroup> group;
};

struct SearchHit {
  ::tokuly::search::v1::SearchKind kind{};
  std::string id{};
  std::string title{};
  std::vector<std::unique_ptr<::tokuly::search::v1::TextSegment>> title_segments;
  std::vector<std::unique_ptr<::tokuly::search::v1::TextSegment>> snippet;
  std::string image_url{};
  std::string path{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  ::tokuly::Timestamp created_at{};
  std::vector<std::string> tags;
  std::string extra_json{};
};

struct SearchRequest {
  std::string query{};
  ::tokuly::search::v1::SearchKind kind{};
  ::tokuly::search::v1::SearchSort sort{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string owner_id{};
  bool skip_history{};
};

struct SearchResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::SearchHit>> hits;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::vector<std::unique_ptr<::tokuly::search::v1::KindCount>> counts;
  int64_t total{};
  std::string query{};
};

struct SetHistoryPausedRequest {
  bool paused{};
};

struct SetHistoryPausedResponse {
  bool paused{};
};

struct SuggestRequest {
  std::string query{};
  ::tokuly::search::v1::SearchKind kind{};
  int32_t hit_limit{};
  int32_t completion_limit{};
};

struct SuggestResponse {
  std::vector<std::unique_ptr<::tokuly::search::v1::Completion>> completions;
  std::vector<std::unique_ptr<::tokuly::search::v1::SearchHit>> hits;
};

struct SynonymGroup {
  std::string id{};
  std::vector<std::string> words;
  ::tokuly::Timestamp updated_at{};
};

struct TextSegment {
  std::string text{};
  bool highlighted{};
};

struct TrendingQuery {
  std::string query{};
  int32_t rank{};
};

inline ::tokuly::Json toJsonValue(::tokuly::search::v1::CompletionSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::CompletionSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::search::v1::SearchKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::search::v1::SearchSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchSort& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::AddBlockedTermRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::AddBlockedTermRequest& out);
inline bool operator==(const ::tokuly::search::v1::AddBlockedTermRequest& a, const ::tokuly::search::v1::AddBlockedTermRequest& b);
inline bool operator!=(const ::tokuly::search::v1::AddBlockedTermRequest& a, const ::tokuly::search::v1::AddBlockedTermRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::AddBlockedTermResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::AddBlockedTermResponse& out);
inline bool operator==(const ::tokuly::search::v1::AddBlockedTermResponse& a, const ::tokuly::search::v1::AddBlockedTermResponse& b);
inline bool operator!=(const ::tokuly::search::v1::AddBlockedTermResponse& a, const ::tokuly::search::v1::AddBlockedTermResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::BlockedTerm& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::BlockedTerm& out);
inline bool operator==(const ::tokuly::search::v1::BlockedTerm& a, const ::tokuly::search::v1::BlockedTerm& b);
inline bool operator!=(const ::tokuly::search::v1::BlockedTerm& a, const ::tokuly::search::v1::BlockedTerm& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ClearRecentSearchesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ClearRecentSearchesRequest& out);
inline bool operator==(const ::tokuly::search::v1::ClearRecentSearchesRequest& a, const ::tokuly::search::v1::ClearRecentSearchesRequest& b);
inline bool operator!=(const ::tokuly::search::v1::ClearRecentSearchesRequest& a, const ::tokuly::search::v1::ClearRecentSearchesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ClearRecentSearchesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ClearRecentSearchesResponse& out);
inline bool operator==(const ::tokuly::search::v1::ClearRecentSearchesResponse& a, const ::tokuly::search::v1::ClearRecentSearchesResponse& b);
inline bool operator!=(const ::tokuly::search::v1::ClearRecentSearchesResponse& a, const ::tokuly::search::v1::ClearRecentSearchesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::Completion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::Completion& out);
inline bool operator==(const ::tokuly::search::v1::Completion& a, const ::tokuly::search::v1::Completion& b);
inline bool operator!=(const ::tokuly::search::v1::Completion& a, const ::tokuly::search::v1::Completion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteDocumentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteDocumentRequest& out);
inline bool operator==(const ::tokuly::search::v1::DeleteDocumentRequest& a, const ::tokuly::search::v1::DeleteDocumentRequest& b);
inline bool operator!=(const ::tokuly::search::v1::DeleteDocumentRequest& a, const ::tokuly::search::v1::DeleteDocumentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteDocumentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteDocumentResponse& out);
inline bool operator==(const ::tokuly::search::v1::DeleteDocumentResponse& a, const ::tokuly::search::v1::DeleteDocumentResponse& b);
inline bool operator!=(const ::tokuly::search::v1::DeleteDocumentResponse& a, const ::tokuly::search::v1::DeleteDocumentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteRecentSearchRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteRecentSearchRequest& out);
inline bool operator==(const ::tokuly::search::v1::DeleteRecentSearchRequest& a, const ::tokuly::search::v1::DeleteRecentSearchRequest& b);
inline bool operator!=(const ::tokuly::search::v1::DeleteRecentSearchRequest& a, const ::tokuly::search::v1::DeleteRecentSearchRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteRecentSearchResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteRecentSearchResponse& out);
inline bool operator==(const ::tokuly::search::v1::DeleteRecentSearchResponse& a, const ::tokuly::search::v1::DeleteRecentSearchResponse& b);
inline bool operator!=(const ::tokuly::search::v1::DeleteRecentSearchResponse& a, const ::tokuly::search::v1::DeleteRecentSearchResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteSynonymGroupRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteSynonymGroupRequest& out);
inline bool operator==(const ::tokuly::search::v1::DeleteSynonymGroupRequest& a, const ::tokuly::search::v1::DeleteSynonymGroupRequest& b);
inline bool operator!=(const ::tokuly::search::v1::DeleteSynonymGroupRequest& a, const ::tokuly::search::v1::DeleteSynonymGroupRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteSynonymGroupResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteSynonymGroupResponse& out);
inline bool operator==(const ::tokuly::search::v1::DeleteSynonymGroupResponse& a, const ::tokuly::search::v1::DeleteSynonymGroupResponse& b);
inline bool operator!=(const ::tokuly::search::v1::DeleteSynonymGroupResponse& a, const ::tokuly::search::v1::DeleteSynonymGroupResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetIndexStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetIndexStatsRequest& out);
inline bool operator==(const ::tokuly::search::v1::GetIndexStatsRequest& a, const ::tokuly::search::v1::GetIndexStatsRequest& b);
inline bool operator!=(const ::tokuly::search::v1::GetIndexStatsRequest& a, const ::tokuly::search::v1::GetIndexStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetIndexStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetIndexStatsResponse& out);
inline bool operator==(const ::tokuly::search::v1::GetIndexStatsResponse& a, const ::tokuly::search::v1::GetIndexStatsResponse& b);
inline bool operator!=(const ::tokuly::search::v1::GetIndexStatsResponse& a, const ::tokuly::search::v1::GetIndexStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetTrendingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetTrendingRequest& out);
inline bool operator==(const ::tokuly::search::v1::GetTrendingRequest& a, const ::tokuly::search::v1::GetTrendingRequest& b);
inline bool operator!=(const ::tokuly::search::v1::GetTrendingRequest& a, const ::tokuly::search::v1::GetTrendingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetTrendingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetTrendingResponse& out);
inline bool operator==(const ::tokuly::search::v1::GetTrendingResponse& a, const ::tokuly::search::v1::GetTrendingResponse& b);
inline bool operator!=(const ::tokuly::search::v1::GetTrendingResponse& a, const ::tokuly::search::v1::GetTrendingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::IndexStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::IndexStats& out);
inline bool operator==(const ::tokuly::search::v1::IndexStats& a, const ::tokuly::search::v1::IndexStats& b);
inline bool operator!=(const ::tokuly::search::v1::IndexStats& a, const ::tokuly::search::v1::IndexStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::KindCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::KindCount& out);
inline bool operator==(const ::tokuly::search::v1::KindCount& a, const ::tokuly::search::v1::KindCount& b);
inline bool operator!=(const ::tokuly::search::v1::KindCount& a, const ::tokuly::search::v1::KindCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListBlockedTermsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListBlockedTermsRequest& out);
inline bool operator==(const ::tokuly::search::v1::ListBlockedTermsRequest& a, const ::tokuly::search::v1::ListBlockedTermsRequest& b);
inline bool operator!=(const ::tokuly::search::v1::ListBlockedTermsRequest& a, const ::tokuly::search::v1::ListBlockedTermsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListBlockedTermsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListBlockedTermsResponse& out);
inline bool operator==(const ::tokuly::search::v1::ListBlockedTermsResponse& a, const ::tokuly::search::v1::ListBlockedTermsResponse& b);
inline bool operator!=(const ::tokuly::search::v1::ListBlockedTermsResponse& a, const ::tokuly::search::v1::ListBlockedTermsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListRecentSearchesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListRecentSearchesRequest& out);
inline bool operator==(const ::tokuly::search::v1::ListRecentSearchesRequest& a, const ::tokuly::search::v1::ListRecentSearchesRequest& b);
inline bool operator!=(const ::tokuly::search::v1::ListRecentSearchesRequest& a, const ::tokuly::search::v1::ListRecentSearchesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListRecentSearchesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListRecentSearchesResponse& out);
inline bool operator==(const ::tokuly::search::v1::ListRecentSearchesResponse& a, const ::tokuly::search::v1::ListRecentSearchesResponse& b);
inline bool operator!=(const ::tokuly::search::v1::ListRecentSearchesResponse& a, const ::tokuly::search::v1::ListRecentSearchesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListSynonymGroupsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListSynonymGroupsRequest& out);
inline bool operator==(const ::tokuly::search::v1::ListSynonymGroupsRequest& a, const ::tokuly::search::v1::ListSynonymGroupsRequest& b);
inline bool operator!=(const ::tokuly::search::v1::ListSynonymGroupsRequest& a, const ::tokuly::search::v1::ListSynonymGroupsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListSynonymGroupsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListSynonymGroupsResponse& out);
inline bool operator==(const ::tokuly::search::v1::ListSynonymGroupsResponse& a, const ::tokuly::search::v1::ListSynonymGroupsResponse& b);
inline bool operator!=(const ::tokuly::search::v1::ListSynonymGroupsResponse& a, const ::tokuly::search::v1::ListSynonymGroupsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::RecentSearch& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::RecentSearch& out);
inline bool operator==(const ::tokuly::search::v1::RecentSearch& a, const ::tokuly::search::v1::RecentSearch& b);
inline bool operator!=(const ::tokuly::search::v1::RecentSearch& a, const ::tokuly::search::v1::RecentSearch& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ReindexRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ReindexRequest& out);
inline bool operator==(const ::tokuly::search::v1::ReindexRequest& a, const ::tokuly::search::v1::ReindexRequest& b);
inline bool operator!=(const ::tokuly::search::v1::ReindexRequest& a, const ::tokuly::search::v1::ReindexRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ReindexResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ReindexResponse& out);
inline bool operator==(const ::tokuly::search::v1::ReindexResponse& a, const ::tokuly::search::v1::ReindexResponse& b);
inline bool operator!=(const ::tokuly::search::v1::ReindexResponse& a, const ::tokuly::search::v1::ReindexResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::RemoveBlockedTermRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::RemoveBlockedTermRequest& out);
inline bool operator==(const ::tokuly::search::v1::RemoveBlockedTermRequest& a, const ::tokuly::search::v1::RemoveBlockedTermRequest& b);
inline bool operator!=(const ::tokuly::search::v1::RemoveBlockedTermRequest& a, const ::tokuly::search::v1::RemoveBlockedTermRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::RemoveBlockedTermResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::RemoveBlockedTermResponse& out);
inline bool operator==(const ::tokuly::search::v1::RemoveBlockedTermResponse& a, const ::tokuly::search::v1::RemoveBlockedTermResponse& b);
inline bool operator!=(const ::tokuly::search::v1::RemoveBlockedTermResponse& a, const ::tokuly::search::v1::RemoveBlockedTermResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SaveSynonymGroupRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SaveSynonymGroupRequest& out);
inline bool operator==(const ::tokuly::search::v1::SaveSynonymGroupRequest& a, const ::tokuly::search::v1::SaveSynonymGroupRequest& b);
inline bool operator!=(const ::tokuly::search::v1::SaveSynonymGroupRequest& a, const ::tokuly::search::v1::SaveSynonymGroupRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SaveSynonymGroupResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SaveSynonymGroupResponse& out);
inline bool operator==(const ::tokuly::search::v1::SaveSynonymGroupResponse& a, const ::tokuly::search::v1::SaveSynonymGroupResponse& b);
inline bool operator!=(const ::tokuly::search::v1::SaveSynonymGroupResponse& a, const ::tokuly::search::v1::SaveSynonymGroupResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SearchHit& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchHit& out);
inline bool operator==(const ::tokuly::search::v1::SearchHit& a, const ::tokuly::search::v1::SearchHit& b);
inline bool operator!=(const ::tokuly::search::v1::SearchHit& a, const ::tokuly::search::v1::SearchHit& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SearchRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchRequest& out);
inline bool operator==(const ::tokuly::search::v1::SearchRequest& a, const ::tokuly::search::v1::SearchRequest& b);
inline bool operator!=(const ::tokuly::search::v1::SearchRequest& a, const ::tokuly::search::v1::SearchRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SearchResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchResponse& out);
inline bool operator==(const ::tokuly::search::v1::SearchResponse& a, const ::tokuly::search::v1::SearchResponse& b);
inline bool operator!=(const ::tokuly::search::v1::SearchResponse& a, const ::tokuly::search::v1::SearchResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SetHistoryPausedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SetHistoryPausedRequest& out);
inline bool operator==(const ::tokuly::search::v1::SetHistoryPausedRequest& a, const ::tokuly::search::v1::SetHistoryPausedRequest& b);
inline bool operator!=(const ::tokuly::search::v1::SetHistoryPausedRequest& a, const ::tokuly::search::v1::SetHistoryPausedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SetHistoryPausedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SetHistoryPausedResponse& out);
inline bool operator==(const ::tokuly::search::v1::SetHistoryPausedResponse& a, const ::tokuly::search::v1::SetHistoryPausedResponse& b);
inline bool operator!=(const ::tokuly::search::v1::SetHistoryPausedResponse& a, const ::tokuly::search::v1::SetHistoryPausedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SuggestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SuggestRequest& out);
inline bool operator==(const ::tokuly::search::v1::SuggestRequest& a, const ::tokuly::search::v1::SuggestRequest& b);
inline bool operator!=(const ::tokuly::search::v1::SuggestRequest& a, const ::tokuly::search::v1::SuggestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SuggestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SuggestResponse& out);
inline bool operator==(const ::tokuly::search::v1::SuggestResponse& a, const ::tokuly::search::v1::SuggestResponse& b);
inline bool operator!=(const ::tokuly::search::v1::SuggestResponse& a, const ::tokuly::search::v1::SuggestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SynonymGroup& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SynonymGroup& out);
inline bool operator==(const ::tokuly::search::v1::SynonymGroup& a, const ::tokuly::search::v1::SynonymGroup& b);
inline bool operator!=(const ::tokuly::search::v1::SynonymGroup& a, const ::tokuly::search::v1::SynonymGroup& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::TextSegment& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::TextSegment& out);
inline bool operator==(const ::tokuly::search::v1::TextSegment& a, const ::tokuly::search::v1::TextSegment& b);
inline bool operator!=(const ::tokuly::search::v1::TextSegment& a, const ::tokuly::search::v1::TextSegment& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::TrendingQuery& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::TrendingQuery& out);
inline bool operator==(const ::tokuly::search::v1::TrendingQuery& a, const ::tokuly::search::v1::TrendingQuery& b);
inline bool operator!=(const ::tokuly::search::v1::TrendingQuery& a, const ::tokuly::search::v1::TrendingQuery& b);

inline ::tokuly::Json toJsonValue(::tokuly::search::v1::CompletionSource value) {
  switch (value) {
    case ::tokuly::search::v1::CompletionSource::COMPLETION_SOURCE_UNSPECIFIED: return ::tokuly::Json("COMPLETION_SOURCE_UNSPECIFIED");
    case ::tokuly::search::v1::CompletionSource::COMPLETION_SOURCE_RECENT: return ::tokuly::Json("COMPLETION_SOURCE_RECENT");
    case ::tokuly::search::v1::CompletionSource::COMPLETION_SOURCE_POPULAR: return ::tokuly::Json("COMPLETION_SOURCE_POPULAR");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::CompletionSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COMPLETION_SOURCE_UNSPECIFIED") { out = ::tokuly::search::v1::CompletionSource::COMPLETION_SOURCE_UNSPECIFIED; return; }
    if (name == "COMPLETION_SOURCE_RECENT") { out = ::tokuly::search::v1::CompletionSource::COMPLETION_SOURCE_RECENT; return; }
    if (name == "COMPLETION_SOURCE_POPULAR") { out = ::tokuly::search::v1::CompletionSource::COMPLETION_SOURCE_POPULAR; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::search::v1::CompletionSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::search::v1::SearchKind value) {
  switch (value) {
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_UNSPECIFIED: return ::tokuly::Json("SEARCH_KIND_UNSPECIFIED");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_USER: return ::tokuly::Json("SEARCH_KIND_USER");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_CHANNEL: return ::tokuly::Json("SEARCH_KIND_CHANNEL");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_NOTE: return ::tokuly::Json("SEARCH_KIND_NOTE");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_VIDEO: return ::tokuly::Json("SEARCH_KIND_VIDEO");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_SHORT: return ::tokuly::Json("SEARCH_KIND_SHORT");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_LIVE: return ::tokuly::Json("SEARCH_KIND_LIVE");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_CLIP: return ::tokuly::Json("SEARCH_KIND_CLIP");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_PLAYLIST: return ::tokuly::Json("SEARCH_KIND_PLAYLIST");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_STAMP_PACK: return ::tokuly::Json("SEARCH_KIND_STAMP_PACK");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_PLACE: return ::tokuly::Json("SEARCH_KIND_PLACE");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_HASHTAG: return ::tokuly::Json("SEARCH_KIND_HASHTAG");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_NEWS: return ::tokuly::Json("SEARCH_KIND_NEWS");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_ANSWER: return ::tokuly::Json("SEARCH_KIND_ANSWER");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_EMOJI: return ::tokuly::Json("SEARCH_KIND_EMOJI");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_COMMUNITY: return ::tokuly::Json("SEARCH_KIND_COMMUNITY");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_THREAD: return ::tokuly::Json("SEARCH_KIND_THREAD");
    case ::tokuly::search::v1::SearchKind::SEARCH_KIND_SPACE: return ::tokuly::Json("SEARCH_KIND_SPACE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SEARCH_KIND_UNSPECIFIED") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_UNSPECIFIED; return; }
    if (name == "SEARCH_KIND_USER") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_USER; return; }
    if (name == "SEARCH_KIND_CHANNEL") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_CHANNEL; return; }
    if (name == "SEARCH_KIND_NOTE") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_NOTE; return; }
    if (name == "SEARCH_KIND_VIDEO") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_VIDEO; return; }
    if (name == "SEARCH_KIND_SHORT") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_SHORT; return; }
    if (name == "SEARCH_KIND_LIVE") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_LIVE; return; }
    if (name == "SEARCH_KIND_CLIP") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_CLIP; return; }
    if (name == "SEARCH_KIND_PLAYLIST") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_PLAYLIST; return; }
    if (name == "SEARCH_KIND_STAMP_PACK") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_STAMP_PACK; return; }
    if (name == "SEARCH_KIND_PLACE") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_PLACE; return; }
    if (name == "SEARCH_KIND_HASHTAG") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_HASHTAG; return; }
    if (name == "SEARCH_KIND_NEWS") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_NEWS; return; }
    if (name == "SEARCH_KIND_ANSWER") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_ANSWER; return; }
    if (name == "SEARCH_KIND_EMOJI") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_EMOJI; return; }
    if (name == "SEARCH_KIND_COMMUNITY") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_COMMUNITY; return; }
    if (name == "SEARCH_KIND_THREAD") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_THREAD; return; }
    if (name == "SEARCH_KIND_SPACE") { out = ::tokuly::search::v1::SearchKind::SEARCH_KIND_SPACE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::search::v1::SearchKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::search::v1::SearchSort value) {
  switch (value) {
    case ::tokuly::search::v1::SearchSort::SEARCH_SORT_UNSPECIFIED: return ::tokuly::Json("SEARCH_SORT_UNSPECIFIED");
    case ::tokuly::search::v1::SearchSort::SEARCH_SORT_RELEVANCE: return ::tokuly::Json("SEARCH_SORT_RELEVANCE");
    case ::tokuly::search::v1::SearchSort::SEARCH_SORT_NEWEST: return ::tokuly::Json("SEARCH_SORT_NEWEST");
    case ::tokuly::search::v1::SearchSort::SEARCH_SORT_POPULAR: return ::tokuly::Json("SEARCH_SORT_POPULAR");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SEARCH_SORT_UNSPECIFIED") { out = ::tokuly::search::v1::SearchSort::SEARCH_SORT_UNSPECIFIED; return; }
    if (name == "SEARCH_SORT_RELEVANCE") { out = ::tokuly::search::v1::SearchSort::SEARCH_SORT_RELEVANCE; return; }
    if (name == "SEARCH_SORT_NEWEST") { out = ::tokuly::search::v1::SearchSort::SEARCH_SORT_NEWEST; return; }
    if (name == "SEARCH_SORT_POPULAR") { out = ::tokuly::search::v1::SearchSort::SEARCH_SORT_POPULAR; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::search::v1::SearchSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::AddBlockedTermRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term.empty()) obj["term"] = toJsonValue(value.term);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::AddBlockedTermRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::search::v1::AddBlockedTermRequest& a, const ::tokuly::search::v1::AddBlockedTermRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::AddBlockedTermRequest& a, const ::tokuly::search::v1::AddBlockedTermRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::AddBlockedTermResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.term) obj["term"] = toJsonValue(*value.term);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::AddBlockedTermResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
}
inline bool operator==(const ::tokuly::search::v1::AddBlockedTermResponse& a, const ::tokuly::search::v1::AddBlockedTermResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::AddBlockedTermResponse& a, const ::tokuly::search::v1::AddBlockedTermResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::BlockedTerm& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term.empty()) obj["term"] = toJsonValue(value.term);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.added_by) obj["addedBy"] = toJsonValue(*value.added_by);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::BlockedTerm& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("addedBy")) fromJsonValue(json["addedBy"], out.added_by);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::search::v1::BlockedTerm& a, const ::tokuly::search::v1::BlockedTerm& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::BlockedTerm& a, const ::tokuly::search::v1::BlockedTerm& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ClearRecentSearchesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ClearRecentSearchesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::search::v1::ClearRecentSearchesRequest& a, const ::tokuly::search::v1::ClearRecentSearchesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ClearRecentSearchesRequest& a, const ::tokuly::search::v1::ClearRecentSearchesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ClearRecentSearchesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deleted_count != 0) obj["deletedCount"] = toJsonValue(value.deleted_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ClearRecentSearchesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletedCount")) fromJsonValue(json["deletedCount"], out.deleted_count);
}
inline bool operator==(const ::tokuly::search::v1::ClearRecentSearchesResponse& a, const ::tokuly::search::v1::ClearRecentSearchesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ClearRecentSearchesResponse& a, const ::tokuly::search::v1::ClearRecentSearchesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::Completion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.recent_search_id.empty()) obj["recentSearchId"] = toJsonValue(value.recent_search_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::Completion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("recentSearchId")) fromJsonValue(json["recentSearchId"], out.recent_search_id);
}
inline bool operator==(const ::tokuly::search::v1::Completion& a, const ::tokuly::search::v1::Completion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::Completion& a, const ::tokuly::search::v1::Completion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteDocumentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteDocumentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::search::v1::DeleteDocumentRequest& a, const ::tokuly::search::v1::DeleteDocumentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::DeleteDocumentRequest& a, const ::tokuly::search::v1::DeleteDocumentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteDocumentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.existed != 0) obj["existed"] = toJsonValue(value.existed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteDocumentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("existed")) fromJsonValue(json["existed"], out.existed);
}
inline bool operator==(const ::tokuly::search::v1::DeleteDocumentResponse& a, const ::tokuly::search::v1::DeleteDocumentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::DeleteDocumentResponse& a, const ::tokuly::search::v1::DeleteDocumentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteRecentSearchRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteRecentSearchRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::search::v1::DeleteRecentSearchRequest& a, const ::tokuly::search::v1::DeleteRecentSearchRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::DeleteRecentSearchRequest& a, const ::tokuly::search::v1::DeleteRecentSearchRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteRecentSearchResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteRecentSearchResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::search::v1::DeleteRecentSearchResponse& a, const ::tokuly::search::v1::DeleteRecentSearchResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::DeleteRecentSearchResponse& a, const ::tokuly::search::v1::DeleteRecentSearchResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteSynonymGroupRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteSynonymGroupRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::search::v1::DeleteSynonymGroupRequest& a, const ::tokuly::search::v1::DeleteSynonymGroupRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::DeleteSynonymGroupRequest& a, const ::tokuly::search::v1::DeleteSynonymGroupRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::DeleteSynonymGroupResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::DeleteSynonymGroupResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::search::v1::DeleteSynonymGroupResponse& a, const ::tokuly::search::v1::DeleteSynonymGroupResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::DeleteSynonymGroupResponse& a, const ::tokuly::search::v1::DeleteSynonymGroupResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetIndexStatsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetIndexStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::search::v1::GetIndexStatsRequest& a, const ::tokuly::search::v1::GetIndexStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::GetIndexStatsRequest& a, const ::tokuly::search::v1::GetIndexStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetIndexStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.indexes.empty()) obj["indexes"] = toJsonValue(value.indexes);
  if (value.healthy != 0) obj["healthy"] = toJsonValue(value.healthy);
  if (!value.engine_version.empty()) obj["engineVersion"] = toJsonValue(value.engine_version);
  if (value.database_size_bytes != 0) obj["databaseSizeBytes"] = toJsonValue(value.database_size_bytes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetIndexStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("indexes")) fromJsonValue(json["indexes"], out.indexes);
  if (json.contains("healthy")) fromJsonValue(json["healthy"], out.healthy);
  if (json.contains("engineVersion")) fromJsonValue(json["engineVersion"], out.engine_version);
  if (json.contains("databaseSizeBytes")) fromJsonValue(json["databaseSizeBytes"], out.database_size_bytes);
}
inline bool operator==(const ::tokuly::search::v1::GetIndexStatsResponse& a, const ::tokuly::search::v1::GetIndexStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::GetIndexStatsResponse& a, const ::tokuly::search::v1::GetIndexStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetTrendingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetTrendingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::search::v1::GetTrendingRequest& a, const ::tokuly::search::v1::GetTrendingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::GetTrendingRequest& a, const ::tokuly::search::v1::GetTrendingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::GetTrendingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.queries.empty()) obj["queries"] = toJsonValue(value.queries);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::GetTrendingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("queries")) fromJsonValue(json["queries"], out.queries);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::search::v1::GetTrendingResponse& a, const ::tokuly::search::v1::GetTrendingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::GetTrendingResponse& a, const ::tokuly::search::v1::GetTrendingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::IndexStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.index_uid.empty()) obj["indexUid"] = toJsonValue(value.index_uid);
  if (value.exists != 0) obj["exists"] = toJsonValue(value.exists);
  if (value.indexed_documents != 0) obj["indexedDocuments"] = toJsonValue(value.indexed_documents);
  if (value.indexing != 0) obj["indexing"] = toJsonValue(value.indexing);
  if (value.registered_documents != 0) obj["registeredDocuments"] = toJsonValue(value.registered_documents);
  if (value.pending_documents != 0) obj["pendingDocuments"] = toJsonValue(value.pending_documents);
  if (value.last_changed_at.seconds != 0 || value.last_changed_at.nanos != 0) obj["lastChangedAt"] = toJsonValue(value.last_changed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::IndexStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("indexUid")) fromJsonValue(json["indexUid"], out.index_uid);
  if (json.contains("exists")) fromJsonValue(json["exists"], out.exists);
  if (json.contains("indexedDocuments")) fromJsonValue(json["indexedDocuments"], out.indexed_documents);
  if (json.contains("indexing")) fromJsonValue(json["indexing"], out.indexing);
  if (json.contains("registeredDocuments")) fromJsonValue(json["registeredDocuments"], out.registered_documents);
  if (json.contains("pendingDocuments")) fromJsonValue(json["pendingDocuments"], out.pending_documents);
  if (json.contains("lastChangedAt")) fromJsonValue(json["lastChangedAt"], out.last_changed_at);
}
inline bool operator==(const ::tokuly::search::v1::IndexStats& a, const ::tokuly::search::v1::IndexStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::IndexStats& a, const ::tokuly::search::v1::IndexStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::KindCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::KindCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::search::v1::KindCount& a, const ::tokuly::search::v1::KindCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::KindCount& a, const ::tokuly::search::v1::KindCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListBlockedTermsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListBlockedTermsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::search::v1::ListBlockedTermsRequest& a, const ::tokuly::search::v1::ListBlockedTermsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ListBlockedTermsRequest& a, const ::tokuly::search::v1::ListBlockedTermsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListBlockedTermsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.terms.empty()) obj["terms"] = toJsonValue(value.terms);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListBlockedTermsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("terms")) fromJsonValue(json["terms"], out.terms);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::search::v1::ListBlockedTermsResponse& a, const ::tokuly::search::v1::ListBlockedTermsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ListBlockedTermsResponse& a, const ::tokuly::search::v1::ListBlockedTermsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListRecentSearchesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListRecentSearchesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::search::v1::ListRecentSearchesRequest& a, const ::tokuly::search::v1::ListRecentSearchesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ListRecentSearchesRequest& a, const ::tokuly::search::v1::ListRecentSearchesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListRecentSearchesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.searches.empty()) obj["searches"] = toJsonValue(value.searches);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.history_paused != 0) obj["historyPaused"] = toJsonValue(value.history_paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListRecentSearchesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("searches")) fromJsonValue(json["searches"], out.searches);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("historyPaused")) fromJsonValue(json["historyPaused"], out.history_paused);
}
inline bool operator==(const ::tokuly::search::v1::ListRecentSearchesResponse& a, const ::tokuly::search::v1::ListRecentSearchesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ListRecentSearchesResponse& a, const ::tokuly::search::v1::ListRecentSearchesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListSynonymGroupsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListSynonymGroupsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::search::v1::ListSynonymGroupsRequest& a, const ::tokuly::search::v1::ListSynonymGroupsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ListSynonymGroupsRequest& a, const ::tokuly::search::v1::ListSynonymGroupsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ListSynonymGroupsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.groups.empty()) obj["groups"] = toJsonValue(value.groups);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ListSynonymGroupsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("groups")) fromJsonValue(json["groups"], out.groups);
}
inline bool operator==(const ::tokuly::search::v1::ListSynonymGroupsResponse& a, const ::tokuly::search::v1::ListSynonymGroupsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ListSynonymGroupsResponse& a, const ::tokuly::search::v1::ListSynonymGroupsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::RecentSearch& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.searched_at.seconds != 0 || value.searched_at.nanos != 0) obj["searchedAt"] = toJsonValue(value.searched_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::RecentSearch& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("searchedAt")) fromJsonValue(json["searchedAt"], out.searched_at);
}
inline bool operator==(const ::tokuly::search::v1::RecentSearch& a, const ::tokuly::search::v1::RecentSearch& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::RecentSearch& a, const ::tokuly::search::v1::RecentSearch& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ReindexRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ReindexRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
}
inline bool operator==(const ::tokuly::search::v1::ReindexRequest& a, const ::tokuly::search::v1::ReindexRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ReindexRequest& a, const ::tokuly::search::v1::ReindexRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::ReindexResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.queued_documents != 0) obj["queuedDocuments"] = toJsonValue(value.queued_documents);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::ReindexResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("queuedDocuments")) fromJsonValue(json["queuedDocuments"], out.queued_documents);
}
inline bool operator==(const ::tokuly::search::v1::ReindexResponse& a, const ::tokuly::search::v1::ReindexResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::ReindexResponse& a, const ::tokuly::search::v1::ReindexResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::RemoveBlockedTermRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term.empty()) obj["term"] = toJsonValue(value.term);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::RemoveBlockedTermRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
}
inline bool operator==(const ::tokuly::search::v1::RemoveBlockedTermRequest& a, const ::tokuly::search::v1::RemoveBlockedTermRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::RemoveBlockedTermRequest& a, const ::tokuly::search::v1::RemoveBlockedTermRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::RemoveBlockedTermResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::RemoveBlockedTermResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::search::v1::RemoveBlockedTermResponse& a, const ::tokuly::search::v1::RemoveBlockedTermResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::RemoveBlockedTermResponse& a, const ::tokuly::search::v1::RemoveBlockedTermResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SaveSynonymGroupRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SaveSynonymGroupRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::search::v1::SaveSynonymGroupRequest& a, const ::tokuly::search::v1::SaveSynonymGroupRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SaveSynonymGroupRequest& a, const ::tokuly::search::v1::SaveSynonymGroupRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SaveSynonymGroupResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.group) obj["group"] = toJsonValue(*value.group);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SaveSynonymGroupResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("group")) fromJsonValue(json["group"], out.group);
}
inline bool operator==(const ::tokuly::search::v1::SaveSynonymGroupResponse& a, const ::tokuly::search::v1::SaveSynonymGroupResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SaveSynonymGroupResponse& a, const ::tokuly::search::v1::SaveSynonymGroupResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SearchHit& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.title_segments.empty()) obj["titleSegments"] = toJsonValue(value.title_segments);
  if (!value.snippet.empty()) obj["snippet"] = toJsonValue(value.snippet);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (!value.extra_json.empty()) obj["extraJson"] = toJsonValue(value.extra_json);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchHit& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("titleSegments")) fromJsonValue(json["titleSegments"], out.title_segments);
  if (json.contains("snippet")) fromJsonValue(json["snippet"], out.snippet);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("extraJson")) fromJsonValue(json["extraJson"], out.extra_json);
}
inline bool operator==(const ::tokuly::search::v1::SearchHit& a, const ::tokuly::search::v1::SearchHit& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SearchHit& a, const ::tokuly::search::v1::SearchHit& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SearchRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  if (value.skip_history != 0) obj["skipHistory"] = toJsonValue(value.skip_history);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
  if (json.contains("skipHistory")) fromJsonValue(json["skipHistory"], out.skip_history);
}
inline bool operator==(const ::tokuly::search::v1::SearchRequest& a, const ::tokuly::search::v1::SearchRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SearchRequest& a, const ::tokuly::search::v1::SearchRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SearchResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hits.empty()) obj["hits"] = toJsonValue(value.hits);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.counts.empty()) obj["counts"] = toJsonValue(value.counts);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SearchResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hits")) fromJsonValue(json["hits"], out.hits);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("counts")) fromJsonValue(json["counts"], out.counts);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
}
inline bool operator==(const ::tokuly::search::v1::SearchResponse& a, const ::tokuly::search::v1::SearchResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SearchResponse& a, const ::tokuly::search::v1::SearchResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SetHistoryPausedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SetHistoryPausedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::search::v1::SetHistoryPausedRequest& a, const ::tokuly::search::v1::SetHistoryPausedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SetHistoryPausedRequest& a, const ::tokuly::search::v1::SetHistoryPausedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SetHistoryPausedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SetHistoryPausedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::search::v1::SetHistoryPausedResponse& a, const ::tokuly::search::v1::SetHistoryPausedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SetHistoryPausedResponse& a, const ::tokuly::search::v1::SetHistoryPausedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SuggestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.hit_limit != 0) obj["hitLimit"] = toJsonValue(value.hit_limit);
  if (value.completion_limit != 0) obj["completionLimit"] = toJsonValue(value.completion_limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SuggestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("hitLimit")) fromJsonValue(json["hitLimit"], out.hit_limit);
  if (json.contains("completionLimit")) fromJsonValue(json["completionLimit"], out.completion_limit);
}
inline bool operator==(const ::tokuly::search::v1::SuggestRequest& a, const ::tokuly::search::v1::SuggestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SuggestRequest& a, const ::tokuly::search::v1::SuggestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SuggestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.completions.empty()) obj["completions"] = toJsonValue(value.completions);
  if (!value.hits.empty()) obj["hits"] = toJsonValue(value.hits);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SuggestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("completions")) fromJsonValue(json["completions"], out.completions);
  if (json.contains("hits")) fromJsonValue(json["hits"], out.hits);
}
inline bool operator==(const ::tokuly::search::v1::SuggestResponse& a, const ::tokuly::search::v1::SuggestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SuggestResponse& a, const ::tokuly::search::v1::SuggestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::SynonymGroup& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::SynonymGroup& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::search::v1::SynonymGroup& a, const ::tokuly::search::v1::SynonymGroup& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::SynonymGroup& a, const ::tokuly::search::v1::SynonymGroup& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::TextSegment& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.highlighted != 0) obj["highlighted"] = toJsonValue(value.highlighted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::TextSegment& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("highlighted")) fromJsonValue(json["highlighted"], out.highlighted);
}
inline bool operator==(const ::tokuly::search::v1::TextSegment& a, const ::tokuly::search::v1::TextSegment& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::TextSegment& a, const ::tokuly::search::v1::TextSegment& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::search::v1::TrendingQuery& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::search::v1::TrendingQuery& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
}
inline bool operator==(const ::tokuly::search::v1::TrendingQuery& a, const ::tokuly::search::v1::TrendingQuery& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::search::v1::TrendingQuery& a, const ::tokuly::search::v1::TrendingQuery& b) { return !(a == b); }

}  // namespace v1
}  // namespace search
}  // namespace tokuly

