<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Social\V1\CancelFollowRequestRequest;
use Tokuly\Sdk\Generated\Social\V1\CancelFollowRequestResponse;
use Tokuly\Sdk\Generated\Social\V1\DismissFollowSuggestionRequest;
use Tokuly\Sdk\Generated\Social\V1\DismissFollowSuggestionResponse;
use Tokuly\Sdk\Generated\Social\V1\FollowRequest;
use Tokuly\Sdk\Generated\Social\V1\FollowResponse;
use Tokuly\Sdk\Generated\Social\V1\GetFollowSettingsRequest;
use Tokuly\Sdk\Generated\Social\V1\GetFollowSettingsResponse;
use Tokuly\Sdk\Generated\Social\V1\GetFollowSummaryRequest;
use Tokuly\Sdk\Generated\Social\V1\GetFollowSummaryResponse;
use Tokuly\Sdk\Generated\Social\V1\ListFollowRequestsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListFollowRequestsResponse;
use Tokuly\Sdk\Generated\Social\V1\ListFollowSuggestionsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListFollowSuggestionsResponse;
use Tokuly\Sdk\Generated\Social\V1\ListFollowsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListFollowsResponse;
use Tokuly\Sdk\Generated\Social\V1\RemoveFollowerRequest;
use Tokuly\Sdk\Generated\Social\V1\RemoveFollowerResponse;
use Tokuly\Sdk\Generated\Social\V1\RespondFollowRequestRequest;
use Tokuly\Sdk\Generated\Social\V1\RespondFollowRequestResponse;
use Tokuly\Sdk\Generated\Social\V1\UnfollowRequest;
use Tokuly\Sdk\Generated\Social\V1\UnfollowResponse;
use Tokuly\Sdk\Generated\Social\V1\UpdateFollowPrefsRequest;
use Tokuly\Sdk\Generated\Social\V1\UpdateFollowPrefsResponse;
use Tokuly\Sdk\Generated\Social\V1\UpdateFollowSettingsRequest;
use Tokuly\Sdk\Generated\Social\V1\UpdateFollowSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.social.v1.FollowService`.
 */
final class FollowServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.social.v1.FollowService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'Follow' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/Follow', 'request' => FollowRequest::class, 'response' => FollowResponse::class],
        'Unfollow' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/Unfollow', 'request' => UnfollowRequest::class, 'response' => UnfollowResponse::class],
        'RemoveFollower' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/RemoveFollower', 'request' => RemoveFollowerRequest::class, 'response' => RemoveFollowerResponse::class],
        'ListFollowRequests' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/ListFollowRequests', 'request' => ListFollowRequestsRequest::class, 'response' => ListFollowRequestsResponse::class],
        'RespondFollowRequest' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/RespondFollowRequest', 'request' => RespondFollowRequestRequest::class, 'response' => RespondFollowRequestResponse::class],
        'CancelFollowRequest' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/CancelFollowRequest', 'request' => CancelFollowRequestRequest::class, 'response' => CancelFollowRequestResponse::class],
        'ListFollows' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/ListFollows', 'request' => ListFollowsRequest::class, 'response' => ListFollowsResponse::class],
        'GetFollowSummary' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/GetFollowSummary', 'request' => GetFollowSummaryRequest::class, 'response' => GetFollowSummaryResponse::class],
        'UpdateFollowPrefs' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/UpdateFollowPrefs', 'request' => UpdateFollowPrefsRequest::class, 'response' => UpdateFollowPrefsResponse::class],
        'GetFollowSettings' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/GetFollowSettings', 'request' => GetFollowSettingsRequest::class, 'response' => GetFollowSettingsResponse::class],
        'UpdateFollowSettings' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/UpdateFollowSettings', 'request' => UpdateFollowSettingsRequest::class, 'response' => UpdateFollowSettingsResponse::class],
        'ListFollowSuggestions' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/ListFollowSuggestions', 'request' => ListFollowSuggestionsRequest::class, 'response' => ListFollowSuggestionsResponse::class],
        'DismissFollowSuggestion' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FollowService/DismissFollowSuggestion', 'request' => DismissFollowSuggestionRequest::class, 'response' => DismissFollowSuggestionResponse::class],
    ];

    /**
     * @param FollowRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function follow(FollowRequest|array $request, array $headers = []): FollowResponse
    {
        return $this->callUnary('Follow', $request, FollowRequest::class, FollowResponse::class, $headers);
    }

    /**
     * @param UnfollowRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unfollow(UnfollowRequest|array $request, array $headers = []): UnfollowResponse
    {
        return $this->callUnary('Unfollow', $request, UnfollowRequest::class, UnfollowResponse::class, $headers);
    }

    /**
     * @param RemoveFollowerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeFollower(RemoveFollowerRequest|array $request, array $headers = []): RemoveFollowerResponse
    {
        return $this->callUnary('RemoveFollower', $request, RemoveFollowerRequest::class, RemoveFollowerResponse::class, $headers);
    }

    /**
     * @param ListFollowRequestsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFollowRequests(ListFollowRequestsRequest|array $request, array $headers = []): ListFollowRequestsResponse
    {
        return $this->callUnary('ListFollowRequests', $request, ListFollowRequestsRequest::class, ListFollowRequestsResponse::class, $headers);
    }

    /**
     * @param RespondFollowRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondFollowRequest(RespondFollowRequestRequest|array $request, array $headers = []): RespondFollowRequestResponse
    {
        return $this->callUnary('RespondFollowRequest', $request, RespondFollowRequestRequest::class, RespondFollowRequestResponse::class, $headers);
    }

    /**
     * @param CancelFollowRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelFollowRequest(CancelFollowRequestRequest|array $request, array $headers = []): CancelFollowRequestResponse
    {
        return $this->callUnary('CancelFollowRequest', $request, CancelFollowRequestRequest::class, CancelFollowRequestResponse::class, $headers);
    }

    /**
     * @param ListFollowsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFollows(ListFollowsRequest|array $request, array $headers = []): ListFollowsResponse
    {
        return $this->callUnary('ListFollows', $request, ListFollowsRequest::class, ListFollowsResponse::class, $headers);
    }

    /**
     * @param GetFollowSummaryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFollowSummary(GetFollowSummaryRequest|array $request, array $headers = []): GetFollowSummaryResponse
    {
        return $this->callUnary('GetFollowSummary', $request, GetFollowSummaryRequest::class, GetFollowSummaryResponse::class, $headers);
    }

    /**
     * @param UpdateFollowPrefsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateFollowPrefs(UpdateFollowPrefsRequest|array $request, array $headers = []): UpdateFollowPrefsResponse
    {
        return $this->callUnary('UpdateFollowPrefs', $request, UpdateFollowPrefsRequest::class, UpdateFollowPrefsResponse::class, $headers);
    }

    /**
     * @param GetFollowSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFollowSettings(GetFollowSettingsRequest|array $request, array $headers = []): GetFollowSettingsResponse
    {
        return $this->callUnary('GetFollowSettings', $request, GetFollowSettingsRequest::class, GetFollowSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateFollowSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateFollowSettings(UpdateFollowSettingsRequest|array $request, array $headers = []): UpdateFollowSettingsResponse
    {
        return $this->callUnary('UpdateFollowSettings', $request, UpdateFollowSettingsRequest::class, UpdateFollowSettingsResponse::class, $headers);
    }

    /**
     * @param ListFollowSuggestionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFollowSuggestions(ListFollowSuggestionsRequest|array $request, array $headers = []): ListFollowSuggestionsResponse
    {
        return $this->callUnary('ListFollowSuggestions', $request, ListFollowSuggestionsRequest::class, ListFollowSuggestionsResponse::class, $headers);
    }

    /**
     * @param DismissFollowSuggestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function dismissFollowSuggestion(DismissFollowSuggestionRequest|array $request, array $headers = []): DismissFollowSuggestionResponse
    {
        return $this->callUnary('DismissFollowSuggestion', $request, DismissFollowSuggestionRequest::class, DismissFollowSuggestionResponse::class, $headers);
    }
}
