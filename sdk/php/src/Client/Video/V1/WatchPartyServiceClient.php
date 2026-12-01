<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\CreatePartyRequest;
use Tokuly\Sdk\Generated\Video\V1\CreatePartyResponse;
use Tokuly\Sdk\Generated\Video\V1\EndPartyRequest;
use Tokuly\Sdk\Generated\Video\V1\EndPartyResponse;
use Tokuly\Sdk\Generated\Video\V1\GetPartyRequest;
use Tokuly\Sdk\Generated\Video\V1\GetPartyResponse;
use Tokuly\Sdk\Generated\Video\V1\HeartbeatPartyRequest;
use Tokuly\Sdk\Generated\Video\V1\HeartbeatPartyResponse;
use Tokuly\Sdk\Generated\Video\V1\InviteToPartyRequest;
use Tokuly\Sdk\Generated\Video\V1\InviteToPartyResponse;
use Tokuly\Sdk\Generated\Video\V1\JoinPartyRequest;
use Tokuly\Sdk\Generated\Video\V1\JoinPartyResponse;
use Tokuly\Sdk\Generated\Video\V1\LeavePartyRequest;
use Tokuly\Sdk\Generated\Video\V1\LeavePartyResponse;
use Tokuly\Sdk\Generated\Video\V1\PreviewPartyRequest;
use Tokuly\Sdk\Generated\Video\V1\PreviewPartyResponse;
use Tokuly\Sdk\Generated\Video\V1\RemovePartyMemberRequest;
use Tokuly\Sdk\Generated\Video\V1\RemovePartyMemberResponse;
use Tokuly\Sdk\Generated\Video\V1\SendPartyMessageRequest;
use Tokuly\Sdk\Generated\Video\V1\SendPartyMessageResponse;
use Tokuly\Sdk\Generated\Video\V1\SetPartyMemberRoleRequest;
use Tokuly\Sdk\Generated\Video\V1\SetPartyMemberRoleResponse;
use Tokuly\Sdk\Generated\Video\V1\SetPartyPlaybackRequest;
use Tokuly\Sdk\Generated\Video\V1\SetPartyPlaybackResponse;
use Tokuly\Sdk\Generated\Video\V1\SetPartyVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\SetPartyVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\UpdatePartyRequest;
use Tokuly\Sdk\Generated\Video\V1\UpdatePartyResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.WatchPartyService`.
 */
final class WatchPartyServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.WatchPartyService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/CreateParty', 'request' => CreatePartyRequest::class, 'response' => CreatePartyResponse::class],
        'PreviewParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/PreviewParty', 'request' => PreviewPartyRequest::class, 'response' => PreviewPartyResponse::class],
        'JoinParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/JoinParty', 'request' => JoinPartyRequest::class, 'response' => JoinPartyResponse::class],
        'GetParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/GetParty', 'request' => GetPartyRequest::class, 'response' => GetPartyResponse::class],
        'HeartbeatParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/HeartbeatParty', 'request' => HeartbeatPartyRequest::class, 'response' => HeartbeatPartyResponse::class],
        'LeaveParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/LeaveParty', 'request' => LeavePartyRequest::class, 'response' => LeavePartyResponse::class],
        'SetPartyPlayback' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/SetPartyPlayback', 'request' => SetPartyPlaybackRequest::class, 'response' => SetPartyPlaybackResponse::class],
        'SetPartyVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/SetPartyVideo', 'request' => SetPartyVideoRequest::class, 'response' => SetPartyVideoResponse::class],
        'SetPartyMemberRole' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/SetPartyMemberRole', 'request' => SetPartyMemberRoleRequest::class, 'response' => SetPartyMemberRoleResponse::class],
        'RemovePartyMember' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/RemovePartyMember', 'request' => RemovePartyMemberRequest::class, 'response' => RemovePartyMemberResponse::class],
        'UpdateParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/UpdateParty', 'request' => UpdatePartyRequest::class, 'response' => UpdatePartyResponse::class],
        'SendPartyMessage' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/SendPartyMessage', 'request' => SendPartyMessageRequest::class, 'response' => SendPartyMessageResponse::class],
        'InviteToParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/InviteToParty', 'request' => InviteToPartyRequest::class, 'response' => InviteToPartyResponse::class],
        'EndParty' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.WatchPartyService/EndParty', 'request' => EndPartyRequest::class, 'response' => EndPartyResponse::class],
    ];

    /**
     * @param CreatePartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createParty(CreatePartyRequest|array $request, array $headers = []): CreatePartyResponse
    {
        return $this->callUnary('CreateParty', $request, CreatePartyRequest::class, CreatePartyResponse::class, $headers);
    }

    /**
     * @param PreviewPartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function previewParty(PreviewPartyRequest|array $request, array $headers = []): PreviewPartyResponse
    {
        return $this->callUnary('PreviewParty', $request, PreviewPartyRequest::class, PreviewPartyResponse::class, $headers);
    }

    /**
     * @param JoinPartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function joinParty(JoinPartyRequest|array $request, array $headers = []): JoinPartyResponse
    {
        return $this->callUnary('JoinParty', $request, JoinPartyRequest::class, JoinPartyResponse::class, $headers);
    }

    /**
     * @param GetPartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getParty(GetPartyRequest|array $request, array $headers = []): GetPartyResponse
    {
        return $this->callUnary('GetParty', $request, GetPartyRequest::class, GetPartyResponse::class, $headers);
    }

    /**
     * @param HeartbeatPartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function heartbeatParty(HeartbeatPartyRequest|array $request, array $headers = []): HeartbeatPartyResponse
    {
        return $this->callUnary('HeartbeatParty', $request, HeartbeatPartyRequest::class, HeartbeatPartyResponse::class, $headers);
    }

    /**
     * @param LeavePartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveParty(LeavePartyRequest|array $request, array $headers = []): LeavePartyResponse
    {
        return $this->callUnary('LeaveParty', $request, LeavePartyRequest::class, LeavePartyResponse::class, $headers);
    }

    /**
     * @param SetPartyPlaybackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPartyPlayback(SetPartyPlaybackRequest|array $request, array $headers = []): SetPartyPlaybackResponse
    {
        return $this->callUnary('SetPartyPlayback', $request, SetPartyPlaybackRequest::class, SetPartyPlaybackResponse::class, $headers);
    }

    /**
     * @param SetPartyVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPartyVideo(SetPartyVideoRequest|array $request, array $headers = []): SetPartyVideoResponse
    {
        return $this->callUnary('SetPartyVideo', $request, SetPartyVideoRequest::class, SetPartyVideoResponse::class, $headers);
    }

    /**
     * @param SetPartyMemberRoleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPartyMemberRole(SetPartyMemberRoleRequest|array $request, array $headers = []): SetPartyMemberRoleResponse
    {
        return $this->callUnary('SetPartyMemberRole', $request, SetPartyMemberRoleRequest::class, SetPartyMemberRoleResponse::class, $headers);
    }

    /**
     * @param RemovePartyMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removePartyMember(RemovePartyMemberRequest|array $request, array $headers = []): RemovePartyMemberResponse
    {
        return $this->callUnary('RemovePartyMember', $request, RemovePartyMemberRequest::class, RemovePartyMemberResponse::class, $headers);
    }

    /**
     * @param UpdatePartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateParty(UpdatePartyRequest|array $request, array $headers = []): UpdatePartyResponse
    {
        return $this->callUnary('UpdateParty', $request, UpdatePartyRequest::class, UpdatePartyResponse::class, $headers);
    }

    /**
     * @param SendPartyMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendPartyMessage(SendPartyMessageRequest|array $request, array $headers = []): SendPartyMessageResponse
    {
        return $this->callUnary('SendPartyMessage', $request, SendPartyMessageRequest::class, SendPartyMessageResponse::class, $headers);
    }

    /**
     * @param InviteToPartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToParty(InviteToPartyRequest|array $request, array $headers = []): InviteToPartyResponse
    {
        return $this->callUnary('InviteToParty', $request, InviteToPartyRequest::class, InviteToPartyResponse::class, $headers);
    }

    /**
     * @param EndPartyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function endParty(EndPartyRequest|array $request, array $headers = []): EndPartyResponse
    {
        return $this->callUnary('EndParty', $request, EndPartyRequest::class, EndPartyResponse::class, $headers);
    }
}
