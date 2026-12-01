<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Community\V1\BanMemberRequest;
use Tokuly\Sdk\Generated\Community\V1\BanMemberResponse;
use Tokuly\Sdk\Generated\Community\V1\ClearTimeoutRequest;
use Tokuly\Sdk\Generated\Community\V1\ClearTimeoutResponse;
use Tokuly\Sdk\Generated\Community\V1\GetContentHistoryRequest;
use Tokuly\Sdk\Generated\Community\V1\GetContentHistoryResponse;
use Tokuly\Sdk\Generated\Community\V1\GetSafetySettingsRequest;
use Tokuly\Sdk\Generated\Community\V1\GetSafetySettingsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListBansRequest;
use Tokuly\Sdk\Generated\Community\V1\ListBansResponse;
use Tokuly\Sdk\Generated\Community\V1\ListModerationLogRequest;
use Tokuly\Sdk\Generated\Community\V1\ListModerationLogResponse;
use Tokuly\Sdk\Generated\Community\V1\ListReviewQueueRequest;
use Tokuly\Sdk\Generated\Community\V1\ListReviewQueueResponse;
use Tokuly\Sdk\Generated\Community\V1\RemoveMemberRequest;
use Tokuly\Sdk\Generated\Community\V1\RemoveMemberResponse;
use Tokuly\Sdk\Generated\Community\V1\RevealAuthorRequest;
use Tokuly\Sdk\Generated\Community\V1\RevealAuthorResponse;
use Tokuly\Sdk\Generated\Community\V1\ReviewPostRequest;
use Tokuly\Sdk\Generated\Community\V1\ReviewPostResponse;
use Tokuly\Sdk\Generated\Community\V1\SetSlowModeRequest;
use Tokuly\Sdk\Generated\Community\V1\SetSlowModeResponse;
use Tokuly\Sdk\Generated\Community\V1\TimeoutMemberRequest;
use Tokuly\Sdk\Generated\Community\V1\TimeoutMemberResponse;
use Tokuly\Sdk\Generated\Community\V1\UnbanMemberRequest;
use Tokuly\Sdk\Generated\Community\V1\UnbanMemberResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateSafetySettingsRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateSafetySettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.community.v1.CommunityModerationService`.
 */
final class CommunityModerationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.community.v1.CommunityModerationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'RemoveMember' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/RemoveMember', 'request' => RemoveMemberRequest::class, 'response' => RemoveMemberResponse::class],
        'BanMember' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/BanMember', 'request' => BanMemberRequest::class, 'response' => BanMemberResponse::class],
        'UnbanMember' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/UnbanMember', 'request' => UnbanMemberRequest::class, 'response' => UnbanMemberResponse::class],
        'ListBans' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/ListBans', 'request' => ListBansRequest::class, 'response' => ListBansResponse::class],
        'TimeoutMember' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/TimeoutMember', 'request' => TimeoutMemberRequest::class, 'response' => TimeoutMemberResponse::class],
        'ClearTimeout' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/ClearTimeout', 'request' => ClearTimeoutRequest::class, 'response' => ClearTimeoutResponse::class],
        'GetSafetySettings' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/GetSafetySettings', 'request' => GetSafetySettingsRequest::class, 'response' => GetSafetySettingsResponse::class],
        'UpdateSafetySettings' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/UpdateSafetySettings', 'request' => UpdateSafetySettingsRequest::class, 'response' => UpdateSafetySettingsResponse::class],
        'SetSlowMode' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/SetSlowMode', 'request' => SetSlowModeRequest::class, 'response' => SetSlowModeResponse::class],
        'ListReviewQueue' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/ListReviewQueue', 'request' => ListReviewQueueRequest::class, 'response' => ListReviewQueueResponse::class],
        'ReviewPost' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/ReviewPost', 'request' => ReviewPostRequest::class, 'response' => ReviewPostResponse::class],
        'RevealAuthor' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/RevealAuthor', 'request' => RevealAuthorRequest::class, 'response' => RevealAuthorResponse::class],
        'GetContentHistory' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/GetContentHistory', 'request' => GetContentHistoryRequest::class, 'response' => GetContentHistoryResponse::class],
        'ListModerationLog' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityModerationService/ListModerationLog', 'request' => ListModerationLogRequest::class, 'response' => ListModerationLogResponse::class],
    ];

    /**
     * @param RemoveMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeMember(RemoveMemberRequest|array $request, array $headers = []): RemoveMemberResponse
    {
        return $this->callUnary('RemoveMember', $request, RemoveMemberRequest::class, RemoveMemberResponse::class, $headers);
    }

    /**
     * @param BanMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function banMember(BanMemberRequest|array $request, array $headers = []): BanMemberResponse
    {
        return $this->callUnary('BanMember', $request, BanMemberRequest::class, BanMemberResponse::class, $headers);
    }

    /**
     * @param UnbanMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unbanMember(UnbanMemberRequest|array $request, array $headers = []): UnbanMemberResponse
    {
        return $this->callUnary('UnbanMember', $request, UnbanMemberRequest::class, UnbanMemberResponse::class, $headers);
    }

    /**
     * @param ListBansRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBans(ListBansRequest|array $request, array $headers = []): ListBansResponse
    {
        return $this->callUnary('ListBans', $request, ListBansRequest::class, ListBansResponse::class, $headers);
    }

    /**
     * @param TimeoutMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function timeoutMember(TimeoutMemberRequest|array $request, array $headers = []): TimeoutMemberResponse
    {
        return $this->callUnary('TimeoutMember', $request, TimeoutMemberRequest::class, TimeoutMemberResponse::class, $headers);
    }

    /**
     * @param ClearTimeoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearTimeout(ClearTimeoutRequest|array $request, array $headers = []): ClearTimeoutResponse
    {
        return $this->callUnary('ClearTimeout', $request, ClearTimeoutRequest::class, ClearTimeoutResponse::class, $headers);
    }

    /**
     * @param GetSafetySettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSafetySettings(GetSafetySettingsRequest|array $request, array $headers = []): GetSafetySettingsResponse
    {
        return $this->callUnary('GetSafetySettings', $request, GetSafetySettingsRequest::class, GetSafetySettingsResponse::class, $headers);
    }

    /**
     * @param UpdateSafetySettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSafetySettings(UpdateSafetySettingsRequest|array $request, array $headers = []): UpdateSafetySettingsResponse
    {
        return $this->callUnary('UpdateSafetySettings', $request, UpdateSafetySettingsRequest::class, UpdateSafetySettingsResponse::class, $headers);
    }

    /**
     * @param SetSlowModeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setSlowMode(SetSlowModeRequest|array $request, array $headers = []): SetSlowModeResponse
    {
        return $this->callUnary('SetSlowMode', $request, SetSlowModeRequest::class, SetSlowModeResponse::class, $headers);
    }

    /**
     * @param ListReviewQueueRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReviewQueue(ListReviewQueueRequest|array $request, array $headers = []): ListReviewQueueResponse
    {
        return $this->callUnary('ListReviewQueue', $request, ListReviewQueueRequest::class, ListReviewQueueResponse::class, $headers);
    }

    /**
     * @param ReviewPostRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reviewPost(ReviewPostRequest|array $request, array $headers = []): ReviewPostResponse
    {
        return $this->callUnary('ReviewPost', $request, ReviewPostRequest::class, ReviewPostResponse::class, $headers);
    }

    /**
     * @param RevealAuthorRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revealAuthor(RevealAuthorRequest|array $request, array $headers = []): RevealAuthorResponse
    {
        return $this->callUnary('RevealAuthor', $request, RevealAuthorRequest::class, RevealAuthorResponse::class, $headers);
    }

    /**
     * @param GetContentHistoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getContentHistory(GetContentHistoryRequest|array $request, array $headers = []): GetContentHistoryResponse
    {
        return $this->callUnary('GetContentHistory', $request, GetContentHistoryRequest::class, GetContentHistoryResponse::class, $headers);
    }

    /**
     * @param ListModerationLogRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listModerationLog(ListModerationLogRequest|array $request, array $headers = []): ListModerationLogResponse
    {
        return $this->callUnary('ListModerationLog', $request, ListModerationLogRequest::class, ListModerationLogResponse::class, $headers);
    }
}
