<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Community\V1\ListDirectoryRequest;
use Tokuly\Sdk\Generated\Community\V1\ListDirectoryResponse;
use Tokuly\Sdk\Generated\Community\V1\ListFriendsCommunitiesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListFriendsCommunitiesResponse;
use Tokuly\Sdk\Generated\Community\V1\ListPopularTagsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListPopularTagsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListSchoolCommunitiesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListSchoolCommunitiesResponse;
use Tokuly\Sdk\Generated\Community\V1\ListTrendingRequest;
use Tokuly\Sdk\Generated\Community\V1\ListTrendingResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.community.v1.CommunityDiscoveryService`.
 */
final class CommunityDiscoveryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.community.v1.CommunityDiscoveryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListDirectory' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityDiscoveryService/ListDirectory', 'request' => ListDirectoryRequest::class, 'response' => ListDirectoryResponse::class],
        'ListTrending' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityDiscoveryService/ListTrending', 'request' => ListTrendingRequest::class, 'response' => ListTrendingResponse::class],
        'ListFriendsCommunities' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityDiscoveryService/ListFriendsCommunities', 'request' => ListFriendsCommunitiesRequest::class, 'response' => ListFriendsCommunitiesResponse::class],
        'ListSchoolCommunities' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityDiscoveryService/ListSchoolCommunities', 'request' => ListSchoolCommunitiesRequest::class, 'response' => ListSchoolCommunitiesResponse::class],
        'ListPopularTags' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityDiscoveryService/ListPopularTags', 'request' => ListPopularTagsRequest::class, 'response' => ListPopularTagsResponse::class],
    ];

    /**
     * @param ListDirectoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDirectory(ListDirectoryRequest|array $request, array $headers = []): ListDirectoryResponse
    {
        return $this->callUnary('ListDirectory', $request, ListDirectoryRequest::class, ListDirectoryResponse::class, $headers);
    }

    /**
     * @param ListTrendingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTrending(ListTrendingRequest|array $request, array $headers = []): ListTrendingResponse
    {
        return $this->callUnary('ListTrending', $request, ListTrendingRequest::class, ListTrendingResponse::class, $headers);
    }

    /**
     * @param ListFriendsCommunitiesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendsCommunities(ListFriendsCommunitiesRequest|array $request, array $headers = []): ListFriendsCommunitiesResponse
    {
        return $this->callUnary('ListFriendsCommunities', $request, ListFriendsCommunitiesRequest::class, ListFriendsCommunitiesResponse::class, $headers);
    }

    /**
     * @param ListSchoolCommunitiesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSchoolCommunities(ListSchoolCommunitiesRequest|array $request, array $headers = []): ListSchoolCommunitiesResponse
    {
        return $this->callUnary('ListSchoolCommunities', $request, ListSchoolCommunitiesRequest::class, ListSchoolCommunitiesResponse::class, $headers);
    }

    /**
     * @param ListPopularTagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPopularTags(ListPopularTagsRequest|array $request, array $headers = []): ListPopularTagsResponse
    {
        return $this->callUnary('ListPopularTags', $request, ListPopularTagsRequest::class, ListPopularTagsResponse::class, $headers);
    }
}
