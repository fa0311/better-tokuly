<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Search\V1\AddBlockedTermRequest;
use Tokuly\Sdk\Generated\Search\V1\AddBlockedTermResponse;
use Tokuly\Sdk\Generated\Search\V1\DeleteDocumentRequest;
use Tokuly\Sdk\Generated\Search\V1\DeleteDocumentResponse;
use Tokuly\Sdk\Generated\Search\V1\DeleteSynonymGroupRequest;
use Tokuly\Sdk\Generated\Search\V1\DeleteSynonymGroupResponse;
use Tokuly\Sdk\Generated\Search\V1\GetIndexStatsRequest;
use Tokuly\Sdk\Generated\Search\V1\GetIndexStatsResponse;
use Tokuly\Sdk\Generated\Search\V1\ListBlockedTermsRequest;
use Tokuly\Sdk\Generated\Search\V1\ListBlockedTermsResponse;
use Tokuly\Sdk\Generated\Search\V1\ListSynonymGroupsRequest;
use Tokuly\Sdk\Generated\Search\V1\ListSynonymGroupsResponse;
use Tokuly\Sdk\Generated\Search\V1\ReindexRequest;
use Tokuly\Sdk\Generated\Search\V1\ReindexResponse;
use Tokuly\Sdk\Generated\Search\V1\RemoveBlockedTermRequest;
use Tokuly\Sdk\Generated\Search\V1\RemoveBlockedTermResponse;
use Tokuly\Sdk\Generated\Search\V1\SaveSynonymGroupRequest;
use Tokuly\Sdk\Generated\Search\V1\SaveSynonymGroupResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.search.v1.SearchAdminService`.
 */
final class SearchAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.search.v1.SearchAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetIndexStats' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/GetIndexStats', 'request' => GetIndexStatsRequest::class, 'response' => GetIndexStatsResponse::class],
        'Reindex' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/Reindex', 'request' => ReindexRequest::class, 'response' => ReindexResponse::class],
        'DeleteDocument' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/DeleteDocument', 'request' => DeleteDocumentRequest::class, 'response' => DeleteDocumentResponse::class],
        'ListBlockedTerms' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/ListBlockedTerms', 'request' => ListBlockedTermsRequest::class, 'response' => ListBlockedTermsResponse::class],
        'AddBlockedTerm' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/AddBlockedTerm', 'request' => AddBlockedTermRequest::class, 'response' => AddBlockedTermResponse::class],
        'RemoveBlockedTerm' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/RemoveBlockedTerm', 'request' => RemoveBlockedTermRequest::class, 'response' => RemoveBlockedTermResponse::class],
        'ListSynonymGroups' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/ListSynonymGroups', 'request' => ListSynonymGroupsRequest::class, 'response' => ListSynonymGroupsResponse::class],
        'SaveSynonymGroup' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/SaveSynonymGroup', 'request' => SaveSynonymGroupRequest::class, 'response' => SaveSynonymGroupResponse::class],
        'DeleteSynonymGroup' => ['kind' => 'unary', 'path' => '/tokuly.search.v1.SearchAdminService/DeleteSynonymGroup', 'request' => DeleteSynonymGroupRequest::class, 'response' => DeleteSynonymGroupResponse::class],
    ];

    /**
     * @param GetIndexStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getIndexStats(GetIndexStatsRequest|array $request, array $headers = []): GetIndexStatsResponse
    {
        return $this->callUnary('GetIndexStats', $request, GetIndexStatsRequest::class, GetIndexStatsResponse::class, $headers);
    }

    /**
     * @param ReindexRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reindex(ReindexRequest|array $request, array $headers = []): ReindexResponse
    {
        return $this->callUnary('Reindex', $request, ReindexRequest::class, ReindexResponse::class, $headers);
    }

    /**
     * @param DeleteDocumentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteDocument(DeleteDocumentRequest|array $request, array $headers = []): DeleteDocumentResponse
    {
        return $this->callUnary('DeleteDocument', $request, DeleteDocumentRequest::class, DeleteDocumentResponse::class, $headers);
    }

    /**
     * @param ListBlockedTermsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBlockedTerms(ListBlockedTermsRequest|array $request, array $headers = []): ListBlockedTermsResponse
    {
        return $this->callUnary('ListBlockedTerms', $request, ListBlockedTermsRequest::class, ListBlockedTermsResponse::class, $headers);
    }

    /**
     * @param AddBlockedTermRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addBlockedTerm(AddBlockedTermRequest|array $request, array $headers = []): AddBlockedTermResponse
    {
        return $this->callUnary('AddBlockedTerm', $request, AddBlockedTermRequest::class, AddBlockedTermResponse::class, $headers);
    }

    /**
     * @param RemoveBlockedTermRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeBlockedTerm(RemoveBlockedTermRequest|array $request, array $headers = []): RemoveBlockedTermResponse
    {
        return $this->callUnary('RemoveBlockedTerm', $request, RemoveBlockedTermRequest::class, RemoveBlockedTermResponse::class, $headers);
    }

    /**
     * @param ListSynonymGroupsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSynonymGroups(ListSynonymGroupsRequest|array $request, array $headers = []): ListSynonymGroupsResponse
    {
        return $this->callUnary('ListSynonymGroups', $request, ListSynonymGroupsRequest::class, ListSynonymGroupsResponse::class, $headers);
    }

    /**
     * @param SaveSynonymGroupRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function saveSynonymGroup(SaveSynonymGroupRequest|array $request, array $headers = []): SaveSynonymGroupResponse
    {
        return $this->callUnary('SaveSynonymGroup', $request, SaveSynonymGroupRequest::class, SaveSynonymGroupResponse::class, $headers);
    }

    /**
     * @param DeleteSynonymGroupRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteSynonymGroup(DeleteSynonymGroupRequest|array $request, array $headers = []): DeleteSynonymGroupResponse
    {
        return $this->callUnary('DeleteSynonymGroup', $request, DeleteSynonymGroupRequest::class, DeleteSynonymGroupResponse::class, $headers);
    }
}
