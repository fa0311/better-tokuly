<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Identity\V1\BatchGetUsersRequest;
use Tokuly\Sdk\Generated\Identity\V1\BatchGetUsersResponse;
use Tokuly\Sdk\Generated\Identity\V1\GetProfileRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetProfileResponse;
use Tokuly\Sdk\Generated\Identity\V1\GetProfileViewsRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetProfileViewsResponse;
use Tokuly\Sdk\Generated\Identity\V1\ListProfilePromptsRequest;
use Tokuly\Sdk\Generated\Identity\V1\ListProfilePromptsResponse;
use Tokuly\Sdk\Generated\Identity\V1\RecordProfileViewRequest;
use Tokuly\Sdk\Generated\Identity\V1\RecordProfileViewResponse;
use Tokuly\Sdk\Generated\Identity\V1\SearchUsersRequest;
use Tokuly\Sdk\Generated\Identity\V1\SearchUsersResponse;
use Tokuly\Sdk\Generated\Identity\V1\SuggestProfileTagsRequest;
use Tokuly\Sdk\Generated\Identity\V1\SuggestProfileTagsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.identity.v1.ProfileService`.
 */
final class ProfileServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.identity.v1.ProfileService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetProfile' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/GetProfile', 'request' => GetProfileRequest::class, 'response' => GetProfileResponse::class],
        'BatchGetUsers' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/BatchGetUsers', 'request' => BatchGetUsersRequest::class, 'response' => BatchGetUsersResponse::class],
        'SearchUsers' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/SearchUsers', 'request' => SearchUsersRequest::class, 'response' => SearchUsersResponse::class],
        'RecordProfileView' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/RecordProfileView', 'request' => RecordProfileViewRequest::class, 'response' => RecordProfileViewResponse::class],
        'GetProfileViews' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/GetProfileViews', 'request' => GetProfileViewsRequest::class, 'response' => GetProfileViewsResponse::class],
        'ListProfilePrompts' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/ListProfilePrompts', 'request' => ListProfilePromptsRequest::class, 'response' => ListProfilePromptsResponse::class],
        'SuggestProfileTags' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.ProfileService/SuggestProfileTags', 'request' => SuggestProfileTagsRequest::class, 'response' => SuggestProfileTagsResponse::class],
    ];

    /**
     * @param GetProfileRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getProfile(GetProfileRequest|array $request, array $headers = []): GetProfileResponse
    {
        return $this->callUnary('GetProfile', $request, GetProfileRequest::class, GetProfileResponse::class, $headers);
    }

    /**
     * @param BatchGetUsersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function batchGetUsers(BatchGetUsersRequest|array $request, array $headers = []): BatchGetUsersResponse
    {
        return $this->callUnary('BatchGetUsers', $request, BatchGetUsersRequest::class, BatchGetUsersResponse::class, $headers);
    }

    /**
     * @param SearchUsersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchUsers(SearchUsersRequest|array $request, array $headers = []): SearchUsersResponse
    {
        return $this->callUnary('SearchUsers', $request, SearchUsersRequest::class, SearchUsersResponse::class, $headers);
    }

    /**
     * @param RecordProfileViewRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recordProfileView(RecordProfileViewRequest|array $request, array $headers = []): RecordProfileViewResponse
    {
        return $this->callUnary('RecordProfileView', $request, RecordProfileViewRequest::class, RecordProfileViewResponse::class, $headers);
    }

    /**
     * @param GetProfileViewsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getProfileViews(GetProfileViewsRequest|array $request, array $headers = []): GetProfileViewsResponse
    {
        return $this->callUnary('GetProfileViews', $request, GetProfileViewsRequest::class, GetProfileViewsResponse::class, $headers);
    }

    /**
     * @param ListProfilePromptsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listProfilePrompts(ListProfilePromptsRequest|array $request, array $headers = []): ListProfilePromptsResponse
    {
        return $this->callUnary('ListProfilePrompts', $request, ListProfilePromptsRequest::class, ListProfilePromptsResponse::class, $headers);
    }

    /**
     * @param SuggestProfileTagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suggestProfileTags(SuggestProfileTagsRequest|array $request, array $headers = []): SuggestProfileTagsResponse
    {
        return $this->callUnary('SuggestProfileTags', $request, SuggestProfileTagsRequest::class, SuggestProfileTagsResponse::class, $headers);
    }
}
