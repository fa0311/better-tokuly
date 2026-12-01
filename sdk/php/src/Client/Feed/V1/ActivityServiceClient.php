<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Feed\V1\ClearActivityRequest;
use Tokuly\Sdk\Generated\Feed\V1\ClearActivityResponse;
use Tokuly\Sdk\Generated\Feed\V1\DeleteActivityRequest;
use Tokuly\Sdk\Generated\Feed\V1\DeleteActivityResponse;
use Tokuly\Sdk\Generated\Feed\V1\GetActivityPreferencesRequest;
use Tokuly\Sdk\Generated\Feed\V1\GetActivityPreferencesResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListFriendsActivityRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListFriendsActivityResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListMyActivityRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListMyActivityResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListUserActivityRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListUserActivityResponse;
use Tokuly\Sdk\Generated\Feed\V1\SetActivityKindVisibilityRequest;
use Tokuly\Sdk\Generated\Feed\V1\SetActivityKindVisibilityResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.feed.v1.ActivityService`.
 */
final class ActivityServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.feed.v1.ActivityService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListMyActivity' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/ListMyActivity', 'request' => ListMyActivityRequest::class, 'response' => ListMyActivityResponse::class],
        'DeleteActivity' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/DeleteActivity', 'request' => DeleteActivityRequest::class, 'response' => DeleteActivityResponse::class],
        'ClearActivity' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/ClearActivity', 'request' => ClearActivityRequest::class, 'response' => ClearActivityResponse::class],
        'ListUserActivity' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/ListUserActivity', 'request' => ListUserActivityRequest::class, 'response' => ListUserActivityResponse::class],
        'ListFriendsActivity' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/ListFriendsActivity', 'request' => ListFriendsActivityRequest::class, 'response' => ListFriendsActivityResponse::class],
        'GetActivityPreferences' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/GetActivityPreferences', 'request' => GetActivityPreferencesRequest::class, 'response' => GetActivityPreferencesResponse::class],
        'SetActivityKindVisibility' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.ActivityService/SetActivityKindVisibility', 'request' => SetActivityKindVisibilityRequest::class, 'response' => SetActivityKindVisibilityResponse::class],
    ];

    /**
     * @param ListMyActivityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyActivity(ListMyActivityRequest|array $request, array $headers = []): ListMyActivityResponse
    {
        return $this->callUnary('ListMyActivity', $request, ListMyActivityRequest::class, ListMyActivityResponse::class, $headers);
    }

    /**
     * @param DeleteActivityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteActivity(DeleteActivityRequest|array $request, array $headers = []): DeleteActivityResponse
    {
        return $this->callUnary('DeleteActivity', $request, DeleteActivityRequest::class, DeleteActivityResponse::class, $headers);
    }

    /**
     * @param ClearActivityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearActivity(ClearActivityRequest|array $request, array $headers = []): ClearActivityResponse
    {
        return $this->callUnary('ClearActivity', $request, ClearActivityRequest::class, ClearActivityResponse::class, $headers);
    }

    /**
     * @param ListUserActivityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUserActivity(ListUserActivityRequest|array $request, array $headers = []): ListUserActivityResponse
    {
        return $this->callUnary('ListUserActivity', $request, ListUserActivityRequest::class, ListUserActivityResponse::class, $headers);
    }

    /**
     * @param ListFriendsActivityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendsActivity(ListFriendsActivityRequest|array $request, array $headers = []): ListFriendsActivityResponse
    {
        return $this->callUnary('ListFriendsActivity', $request, ListFriendsActivityRequest::class, ListFriendsActivityResponse::class, $headers);
    }

    /**
     * @param GetActivityPreferencesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getActivityPreferences(GetActivityPreferencesRequest|array $request, array $headers = []): GetActivityPreferencesResponse
    {
        return $this->callUnary('GetActivityPreferences', $request, GetActivityPreferencesRequest::class, GetActivityPreferencesResponse::class, $headers);
    }

    /**
     * @param SetActivityKindVisibilityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setActivityKindVisibility(SetActivityKindVisibilityRequest|array $request, array $headers = []): SetActivityKindVisibilityResponse
    {
        return $this->callUnary('SetActivityKindVisibility', $request, SetActivityKindVisibilityRequest::class, SetActivityKindVisibilityResponse::class, $headers);
    }
}
