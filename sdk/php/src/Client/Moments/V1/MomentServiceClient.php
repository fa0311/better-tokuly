<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Moments\V1\DeleteMomentRequest;
use Tokuly\Sdk\Generated\Moments\V1\DeleteMomentResponse;
use Tokuly\Sdk\Generated\Moments\V1\GetCalendarRequest;
use Tokuly\Sdk\Generated\Moments\V1\GetCalendarResponse;
use Tokuly\Sdk\Generated\Moments\V1\GetMomentRequest;
use Tokuly\Sdk\Generated\Moments\V1\GetMomentResponse;
use Tokuly\Sdk\Generated\Moments\V1\GetMomentSettingsRequest;
use Tokuly\Sdk\Generated\Moments\V1\GetMomentSettingsResponse;
use Tokuly\Sdk\Generated\Moments\V1\GetTodayRequest;
use Tokuly\Sdk\Generated\Moments\V1\GetTodayResponse;
use Tokuly\Sdk\Generated\Moments\V1\ListFriendMomentsRequest;
use Tokuly\Sdk\Generated\Moments\V1\ListFriendMomentsResponse;
use Tokuly\Sdk\Generated\Moments\V1\ListMapMomentsRequest;
use Tokuly\Sdk\Generated\Moments\V1\ListMapMomentsResponse;
use Tokuly\Sdk\Generated\Moments\V1\PostMomentRequest;
use Tokuly\Sdk\Generated\Moments\V1\PostMomentResponse;
use Tokuly\Sdk\Generated\Moments\V1\UpdateMomentSettingsRequest;
use Tokuly\Sdk\Generated\Moments\V1\UpdateMomentSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.moments.v1.MomentService`.
 */
final class MomentServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.moments.v1.MomentService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetToday' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/GetToday', 'request' => GetTodayRequest::class, 'response' => GetTodayResponse::class],
        'PostMoment' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/PostMoment', 'request' => PostMomentRequest::class, 'response' => PostMomentResponse::class],
        'DeleteMoment' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/DeleteMoment', 'request' => DeleteMomentRequest::class, 'response' => DeleteMomentResponse::class],
        'GetMoment' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/GetMoment', 'request' => GetMomentRequest::class, 'response' => GetMomentResponse::class],
        'ListFriendMoments' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/ListFriendMoments', 'request' => ListFriendMomentsRequest::class, 'response' => ListFriendMomentsResponse::class],
        'ListMapMoments' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/ListMapMoments', 'request' => ListMapMomentsRequest::class, 'response' => ListMapMomentsResponse::class],
        'GetCalendar' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/GetCalendar', 'request' => GetCalendarRequest::class, 'response' => GetCalendarResponse::class],
        'GetMomentSettings' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/GetMomentSettings', 'request' => GetMomentSettingsRequest::class, 'response' => GetMomentSettingsResponse::class],
        'UpdateMomentSettings' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentService/UpdateMomentSettings', 'request' => UpdateMomentSettingsRequest::class, 'response' => UpdateMomentSettingsResponse::class],
    ];

    /**
     * @param GetTodayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getToday(GetTodayRequest|array $request, array $headers = []): GetTodayResponse
    {
        return $this->callUnary('GetToday', $request, GetTodayRequest::class, GetTodayResponse::class, $headers);
    }

    /**
     * @param PostMomentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function postMoment(PostMomentRequest|array $request, array $headers = []): PostMomentResponse
    {
        return $this->callUnary('PostMoment', $request, PostMomentRequest::class, PostMomentResponse::class, $headers);
    }

    /**
     * @param DeleteMomentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteMoment(DeleteMomentRequest|array $request, array $headers = []): DeleteMomentResponse
    {
        return $this->callUnary('DeleteMoment', $request, DeleteMomentRequest::class, DeleteMomentResponse::class, $headers);
    }

    /**
     * @param GetMomentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMoment(GetMomentRequest|array $request, array $headers = []): GetMomentResponse
    {
        return $this->callUnary('GetMoment', $request, GetMomentRequest::class, GetMomentResponse::class, $headers);
    }

    /**
     * @param ListFriendMomentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendMoments(ListFriendMomentsRequest|array $request, array $headers = []): ListFriendMomentsResponse
    {
        return $this->callUnary('ListFriendMoments', $request, ListFriendMomentsRequest::class, ListFriendMomentsResponse::class, $headers);
    }

    /**
     * @param ListMapMomentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMapMoments(ListMapMomentsRequest|array $request, array $headers = []): ListMapMomentsResponse
    {
        return $this->callUnary('ListMapMoments', $request, ListMapMomentsRequest::class, ListMapMomentsResponse::class, $headers);
    }

    /**
     * @param GetCalendarRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCalendar(GetCalendarRequest|array $request, array $headers = []): GetCalendarResponse
    {
        return $this->callUnary('GetCalendar', $request, GetCalendarRequest::class, GetCalendarResponse::class, $headers);
    }

    /**
     * @param GetMomentSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMomentSettings(GetMomentSettingsRequest|array $request, array $headers = []): GetMomentSettingsResponse
    {
        return $this->callUnary('GetMomentSettings', $request, GetMomentSettingsRequest::class, GetMomentSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateMomentSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateMomentSettings(UpdateMomentSettingsRequest|array $request, array $headers = []): UpdateMomentSettingsResponse
    {
        return $this->callUnary('UpdateMomentSettings', $request, UpdateMomentSettingsRequest::class, UpdateMomentSettingsResponse::class, $headers);
    }
}
