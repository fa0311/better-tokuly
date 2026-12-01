<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Search\V1\ClearRecentSearchesRequest;
use Tokuly\Sdk\Generated\Search\V1\ClearRecentSearchesResponse;
use Tokuly\Sdk\Generated\Search\V1\DeleteRecentSearchRequest;
use Tokuly\Sdk\Generated\Search\V1\DeleteRecentSearchResponse;
use Tokuly\Sdk\Generated\Search\V1\GetTrendingRequest;
use Tokuly\Sdk\Generated\Search\V1\GetTrendingResponse;
use Tokuly\Sdk\Generated\Search\V1\ListRecentSearchesRequest;
use Tokuly\Sdk\Generated\Search\V1\ListRecentSearchesResponse;
use Tokuly\Sdk\Generated\Search\V1\SearchRequest;
use Tokuly\Sdk\Generated\Search\V1\SearchResponse;
use Tokuly\Sdk\Generated\Search\V1\SetHistoryPausedRequest;
use Tokuly\Sdk\Generated\Search\V1\SetHistoryPausedResponse;
use Tokuly\Sdk\Generated\Search\V1\SuggestRequest;
use Tokuly\Sdk\Generated\Search\V1\SuggestResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.search.v1.SearchService`.
 */
final class SearchServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.search.v1.SearchService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'Search' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/Search', 'request' => SearchRequest::class, 'response' => SearchResponse::class],
        'Suggest' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/Suggest', 'request' => SuggestRequest::class, 'response' => SuggestResponse::class],
        'GetTrending' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/GetTrending', 'request' => GetTrendingRequest::class, 'response' => GetTrendingResponse::class],
        'ListRecentSearches' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/ListRecentSearches', 'request' => ListRecentSearchesRequest::class, 'response' => ListRecentSearchesResponse::class],
        'DeleteRecentSearch' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/DeleteRecentSearch', 'request' => DeleteRecentSearchRequest::class, 'response' => DeleteRecentSearchResponse::class],
        'ClearRecentSearches' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/ClearRecentSearches', 'request' => ClearRecentSearchesRequest::class, 'response' => ClearRecentSearchesResponse::class],
        'SetHistoryPaused' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchService/SetHistoryPaused', 'request' => SetHistoryPausedRequest::class, 'response' => SetHistoryPausedResponse::class],
    ];

    /**
     * @param SearchRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function search(SearchRequest|array $request, array $headers = []): SearchResponse
    {
        return $this->callUnary('Search', $request, SearchRequest::class, SearchResponse::class, $headers);
    }

    /**
     * @param SuggestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suggest(SuggestRequest|array $request, array $headers = []): SuggestResponse
    {
        return $this->callUnary('Suggest', $request, SuggestRequest::class, SuggestResponse::class, $headers);
    }

    /**
     * @param GetTrendingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getTrending(GetTrendingRequest|array $request, array $headers = []): GetTrendingResponse
    {
        return $this->callUnary('GetTrending', $request, GetTrendingRequest::class, GetTrendingResponse::class, $headers);
    }

    /**
     * @param ListRecentSearchesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRecentSearches(ListRecentSearchesRequest|array $request, array $headers = []): ListRecentSearchesResponse
    {
        return $this->callUnary('ListRecentSearches', $request, ListRecentSearchesRequest::class, ListRecentSearchesResponse::class, $headers);
    }

    /**
     * @param DeleteRecentSearchRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteRecentSearch(DeleteRecentSearchRequest|array $request, array $headers = []): DeleteRecentSearchResponse
    {
        return $this->callUnary('DeleteRecentSearch', $request, DeleteRecentSearchRequest::class, DeleteRecentSearchResponse::class, $headers);
    }

    /**
     * @param ClearRecentSearchesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearRecentSearches(ClearRecentSearchesRequest|array $request, array $headers = []): ClearRecentSearchesResponse
    {
        return $this->callUnary('ClearRecentSearches', $request, ClearRecentSearchesRequest::class, ClearRecentSearchesResponse::class, $headers);
    }

    /**
     * @param SetHistoryPausedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setHistoryPaused(SetHistoryPausedRequest|array $request, array $headers = []): SetHistoryPausedResponse
    {
        return $this->callUnary('SetHistoryPaused', $request, SetHistoryPausedRequest::class, SetHistoryPausedResponse::class, $headers);
    }
}
