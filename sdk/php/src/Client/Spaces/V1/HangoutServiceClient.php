<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Spaces\V1\CreateHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\CreateHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\DeleteHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\DeleteHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\GetHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\GetHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\InviteToHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\InviteToHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\JoinHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\JoinHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\LeaveHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\LeaveHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListHangoutsRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListHangoutsResponse;
use Tokuly\Sdk\Generated\Spaces\V1\QuitHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\QuitHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\RemoveHangoutMemberRequest;
use Tokuly\Sdk\Generated\Spaces\V1\RemoveHangoutMemberResponse;
use Tokuly\Sdk\Generated\Spaces\V1\RespondToHangoutInviteRequest;
use Tokuly\Sdk\Generated\Spaces\V1\RespondToHangoutInviteResponse;
use Tokuly\Sdk\Generated\Spaces\V1\SetHangoutMutedRequest;
use Tokuly\Sdk\Generated\Spaces\V1\SetHangoutMutedResponse;
use Tokuly\Sdk\Generated\Spaces\V1\TransferHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\TransferHangoutResponse;
use Tokuly\Sdk\Generated\Spaces\V1\UpdateHangoutRequest;
use Tokuly\Sdk\Generated\Spaces\V1\UpdateHangoutResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.spaces.v1.HangoutService`.
 */
final class HangoutServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.spaces.v1.HangoutService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/CreateHangout', 'request' => CreateHangoutRequest::class, 'response' => CreateHangoutResponse::class],
        'UpdateHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/UpdateHangout', 'request' => UpdateHangoutRequest::class, 'response' => UpdateHangoutResponse::class],
        'DeleteHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/DeleteHangout', 'request' => DeleteHangoutRequest::class, 'response' => DeleteHangoutResponse::class],
        'GetHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/GetHangout', 'request' => GetHangoutRequest::class, 'response' => GetHangoutResponse::class],
        'ListHangouts' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/ListHangouts', 'request' => ListHangoutsRequest::class, 'response' => ListHangoutsResponse::class],
        'InviteToHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/InviteToHangout', 'request' => InviteToHangoutRequest::class, 'response' => InviteToHangoutResponse::class],
        'RespondToHangoutInvite' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/RespondToHangoutInvite', 'request' => RespondToHangoutInviteRequest::class, 'response' => RespondToHangoutInviteResponse::class],
        'RemoveHangoutMember' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/RemoveHangoutMember', 'request' => RemoveHangoutMemberRequest::class, 'response' => RemoveHangoutMemberResponse::class],
        'QuitHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/QuitHangout', 'request' => QuitHangoutRequest::class, 'response' => QuitHangoutResponse::class],
        'TransferHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/TransferHangout', 'request' => TransferHangoutRequest::class, 'response' => TransferHangoutResponse::class],
        'SetHangoutMuted' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/SetHangoutMuted', 'request' => SetHangoutMutedRequest::class, 'response' => SetHangoutMutedResponse::class],
        'JoinHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/JoinHangout', 'request' => JoinHangoutRequest::class, 'response' => JoinHangoutResponse::class],
        'LeaveHangout' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.HangoutService/LeaveHangout', 'request' => LeaveHangoutRequest::class, 'response' => LeaveHangoutResponse::class],
    ];

    /**
     * @param CreateHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createHangout(CreateHangoutRequest|array $request, array $headers = []): CreateHangoutResponse
    {
        return $this->callUnary('CreateHangout', $request, CreateHangoutRequest::class, CreateHangoutResponse::class, $headers);
    }

    /**
     * @param UpdateHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateHangout(UpdateHangoutRequest|array $request, array $headers = []): UpdateHangoutResponse
    {
        return $this->callUnary('UpdateHangout', $request, UpdateHangoutRequest::class, UpdateHangoutResponse::class, $headers);
    }

    /**
     * @param DeleteHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteHangout(DeleteHangoutRequest|array $request, array $headers = []): DeleteHangoutResponse
    {
        return $this->callUnary('DeleteHangout', $request, DeleteHangoutRequest::class, DeleteHangoutResponse::class, $headers);
    }

    /**
     * @param GetHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getHangout(GetHangoutRequest|array $request, array $headers = []): GetHangoutResponse
    {
        return $this->callUnary('GetHangout', $request, GetHangoutRequest::class, GetHangoutResponse::class, $headers);
    }

    /**
     * @param ListHangoutsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listHangouts(ListHangoutsRequest|array $request, array $headers = []): ListHangoutsResponse
    {
        return $this->callUnary('ListHangouts', $request, ListHangoutsRequest::class, ListHangoutsResponse::class, $headers);
    }

    /**
     * @param InviteToHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToHangout(InviteToHangoutRequest|array $request, array $headers = []): InviteToHangoutResponse
    {
        return $this->callUnary('InviteToHangout', $request, InviteToHangoutRequest::class, InviteToHangoutResponse::class, $headers);
    }

    /**
     * @param RespondToHangoutInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondToHangoutInvite(RespondToHangoutInviteRequest|array $request, array $headers = []): RespondToHangoutInviteResponse
    {
        return $this->callUnary('RespondToHangoutInvite', $request, RespondToHangoutInviteRequest::class, RespondToHangoutInviteResponse::class, $headers);
    }

    /**
     * @param RemoveHangoutMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeHangoutMember(RemoveHangoutMemberRequest|array $request, array $headers = []): RemoveHangoutMemberResponse
    {
        return $this->callUnary('RemoveHangoutMember', $request, RemoveHangoutMemberRequest::class, RemoveHangoutMemberResponse::class, $headers);
    }

    /**
     * @param QuitHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function quitHangout(QuitHangoutRequest|array $request, array $headers = []): QuitHangoutResponse
    {
        return $this->callUnary('QuitHangout', $request, QuitHangoutRequest::class, QuitHangoutResponse::class, $headers);
    }

    /**
     * @param TransferHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function transferHangout(TransferHangoutRequest|array $request, array $headers = []): TransferHangoutResponse
    {
        return $this->callUnary('TransferHangout', $request, TransferHangoutRequest::class, TransferHangoutResponse::class, $headers);
    }

    /**
     * @param SetHangoutMutedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setHangoutMuted(SetHangoutMutedRequest|array $request, array $headers = []): SetHangoutMutedResponse
    {
        return $this->callUnary('SetHangoutMuted', $request, SetHangoutMutedRequest::class, SetHangoutMutedResponse::class, $headers);
    }

    /**
     * @param JoinHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function joinHangout(JoinHangoutRequest|array $request, array $headers = []): JoinHangoutResponse
    {
        return $this->callUnary('JoinHangout', $request, JoinHangoutRequest::class, JoinHangoutResponse::class, $headers);
    }

    /**
     * @param LeaveHangoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveHangout(LeaveHangoutRequest|array $request, array $headers = []): LeaveHangoutResponse
    {
        return $this->callUnary('LeaveHangout', $request, LeaveHangoutRequest::class, LeaveHangoutResponse::class, $headers);
    }
}
