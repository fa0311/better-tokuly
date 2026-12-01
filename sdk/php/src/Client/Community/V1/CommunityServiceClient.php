<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Community\V1\CancelJoinRequestRequest;
use Tokuly\Sdk\Generated\Community\V1\CancelJoinRequestResponse;
use Tokuly\Sdk\Generated\Community\V1\CheckHandleRequest;
use Tokuly\Sdk\Generated\Community\V1\CheckHandleResponse;
use Tokuly\Sdk\Generated\Community\V1\CreateCommunityRequest;
use Tokuly\Sdk\Generated\Community\V1\CreateCommunityResponse;
use Tokuly\Sdk\Generated\Community\V1\CreateInviteRequest;
use Tokuly\Sdk\Generated\Community\V1\CreateInviteResponse;
use Tokuly\Sdk\Generated\Community\V1\DeleteCommunityRequest;
use Tokuly\Sdk\Generated\Community\V1\DeleteCommunityResponse;
use Tokuly\Sdk\Generated\Community\V1\GetCommunityRequest;
use Tokuly\Sdk\Generated\Community\V1\GetCommunityResponse;
use Tokuly\Sdk\Generated\Community\V1\GetMemberRequest;
use Tokuly\Sdk\Generated\Community\V1\GetMemberResponse;
use Tokuly\Sdk\Generated\Community\V1\JoinCommunityRequest;
use Tokuly\Sdk\Generated\Community\V1\JoinCommunityResponse;
use Tokuly\Sdk\Generated\Community\V1\LeaveCommunityRequest;
use Tokuly\Sdk\Generated\Community\V1\LeaveCommunityResponse;
use Tokuly\Sdk\Generated\Community\V1\ListInvitesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListInvitesResponse;
use Tokuly\Sdk\Generated\Community\V1\ListJoinRequestsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListJoinRequestsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListMembersRequest;
use Tokuly\Sdk\Generated\Community\V1\ListMembersResponse;
use Tokuly\Sdk\Generated\Community\V1\ListMyCommunitiesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListMyCommunitiesResponse;
use Tokuly\Sdk\Generated\Community\V1\ListUserCommunitiesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListUserCommunitiesResponse;
use Tokuly\Sdk\Generated\Community\V1\PreviewInviteRequest;
use Tokuly\Sdk\Generated\Community\V1\PreviewInviteResponse;
use Tokuly\Sdk\Generated\Community\V1\RespondJoinRequestRequest;
use Tokuly\Sdk\Generated\Community\V1\RespondJoinRequestResponse;
use Tokuly\Sdk\Generated\Community\V1\RevokeInviteRequest;
use Tokuly\Sdk\Generated\Community\V1\RevokeInviteResponse;
use Tokuly\Sdk\Generated\Community\V1\SetMemberRoleRequest;
use Tokuly\Sdk\Generated\Community\V1\SetMemberRoleResponse;
use Tokuly\Sdk\Generated\Community\V1\TransferOwnershipRequest;
use Tokuly\Sdk\Generated\Community\V1\TransferOwnershipResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateCommunityRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateCommunityResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateMembershipRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateMembershipResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.community.v1.CommunityService`.
 */
final class CommunityServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.community.v1.CommunityService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateCommunity' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/CreateCommunity', 'request' => CreateCommunityRequest::class, 'response' => CreateCommunityResponse::class],
        'GetCommunity' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/GetCommunity', 'request' => GetCommunityRequest::class, 'response' => GetCommunityResponse::class],
        'UpdateCommunity' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/UpdateCommunity', 'request' => UpdateCommunityRequest::class, 'response' => UpdateCommunityResponse::class],
        'DeleteCommunity' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/DeleteCommunity', 'request' => DeleteCommunityRequest::class, 'response' => DeleteCommunityResponse::class],
        'CheckHandle' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/CheckHandle', 'request' => CheckHandleRequest::class, 'response' => CheckHandleResponse::class],
        'TransferOwnership' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/TransferOwnership', 'request' => TransferOwnershipRequest::class, 'response' => TransferOwnershipResponse::class],
        'ListMyCommunities' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/ListMyCommunities', 'request' => ListMyCommunitiesRequest::class, 'response' => ListMyCommunitiesResponse::class],
        'ListUserCommunities' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/ListUserCommunities', 'request' => ListUserCommunitiesRequest::class, 'response' => ListUserCommunitiesResponse::class],
        'JoinCommunity' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/JoinCommunity', 'request' => JoinCommunityRequest::class, 'response' => JoinCommunityResponse::class],
        'PreviewInvite' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/PreviewInvite', 'request' => PreviewInviteRequest::class, 'response' => PreviewInviteResponse::class],
        'LeaveCommunity' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/LeaveCommunity', 'request' => LeaveCommunityRequest::class, 'response' => LeaveCommunityResponse::class],
        'CancelJoinRequest' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/CancelJoinRequest', 'request' => CancelJoinRequestRequest::class, 'response' => CancelJoinRequestResponse::class],
        'ListJoinRequests' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/ListJoinRequests', 'request' => ListJoinRequestsRequest::class, 'response' => ListJoinRequestsResponse::class],
        'RespondJoinRequest' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/RespondJoinRequest', 'request' => RespondJoinRequestRequest::class, 'response' => RespondJoinRequestResponse::class],
        'ListMembers' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/ListMembers', 'request' => ListMembersRequest::class, 'response' => ListMembersResponse::class],
        'GetMember' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/GetMember', 'request' => GetMemberRequest::class, 'response' => GetMemberResponse::class],
        'SetMemberRole' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/SetMemberRole', 'request' => SetMemberRoleRequest::class, 'response' => SetMemberRoleResponse::class],
        'UpdateMembership' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/UpdateMembership', 'request' => UpdateMembershipRequest::class, 'response' => UpdateMembershipResponse::class],
        'CreateInvite' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/CreateInvite', 'request' => CreateInviteRequest::class, 'response' => CreateInviteResponse::class],
        'ListInvites' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/ListInvites', 'request' => ListInvitesRequest::class, 'response' => ListInvitesResponse::class],
        'RevokeInvite' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityService/RevokeInvite', 'request' => RevokeInviteRequest::class, 'response' => RevokeInviteResponse::class],
    ];

    /**
     * @param CreateCommunityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createCommunity(CreateCommunityRequest|array $request, array $headers = []): CreateCommunityResponse
    {
        return $this->callUnary('CreateCommunity', $request, CreateCommunityRequest::class, CreateCommunityResponse::class, $headers);
    }

    /**
     * @param GetCommunityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCommunity(GetCommunityRequest|array $request, array $headers = []): GetCommunityResponse
    {
        return $this->callUnary('GetCommunity', $request, GetCommunityRequest::class, GetCommunityResponse::class, $headers);
    }

    /**
     * @param UpdateCommunityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateCommunity(UpdateCommunityRequest|array $request, array $headers = []): UpdateCommunityResponse
    {
        return $this->callUnary('UpdateCommunity', $request, UpdateCommunityRequest::class, UpdateCommunityResponse::class, $headers);
    }

    /**
     * @param DeleteCommunityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteCommunity(DeleteCommunityRequest|array $request, array $headers = []): DeleteCommunityResponse
    {
        return $this->callUnary('DeleteCommunity', $request, DeleteCommunityRequest::class, DeleteCommunityResponse::class, $headers);
    }

    /**
     * @param CheckHandleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkHandle(CheckHandleRequest|array $request, array $headers = []): CheckHandleResponse
    {
        return $this->callUnary('CheckHandle', $request, CheckHandleRequest::class, CheckHandleResponse::class, $headers);
    }

    /**
     * @param TransferOwnershipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function transferOwnership(TransferOwnershipRequest|array $request, array $headers = []): TransferOwnershipResponse
    {
        return $this->callUnary('TransferOwnership', $request, TransferOwnershipRequest::class, TransferOwnershipResponse::class, $headers);
    }

    /**
     * @param ListMyCommunitiesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyCommunities(ListMyCommunitiesRequest|array $request, array $headers = []): ListMyCommunitiesResponse
    {
        return $this->callUnary('ListMyCommunities', $request, ListMyCommunitiesRequest::class, ListMyCommunitiesResponse::class, $headers);
    }

    /**
     * @param ListUserCommunitiesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUserCommunities(ListUserCommunitiesRequest|array $request, array $headers = []): ListUserCommunitiesResponse
    {
        return $this->callUnary('ListUserCommunities', $request, ListUserCommunitiesRequest::class, ListUserCommunitiesResponse::class, $headers);
    }

    /**
     * @param JoinCommunityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function joinCommunity(JoinCommunityRequest|array $request, array $headers = []): JoinCommunityResponse
    {
        return $this->callUnary('JoinCommunity', $request, JoinCommunityRequest::class, JoinCommunityResponse::class, $headers);
    }

    /**
     * @param PreviewInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function previewInvite(PreviewInviteRequest|array $request, array $headers = []): PreviewInviteResponse
    {
        return $this->callUnary('PreviewInvite', $request, PreviewInviteRequest::class, PreviewInviteResponse::class, $headers);
    }

    /**
     * @param LeaveCommunityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveCommunity(LeaveCommunityRequest|array $request, array $headers = []): LeaveCommunityResponse
    {
        return $this->callUnary('LeaveCommunity', $request, LeaveCommunityRequest::class, LeaveCommunityResponse::class, $headers);
    }

    /**
     * @param CancelJoinRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelJoinRequest(CancelJoinRequestRequest|array $request, array $headers = []): CancelJoinRequestResponse
    {
        return $this->callUnary('CancelJoinRequest', $request, CancelJoinRequestRequest::class, CancelJoinRequestResponse::class, $headers);
    }

    /**
     * @param ListJoinRequestsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listJoinRequests(ListJoinRequestsRequest|array $request, array $headers = []): ListJoinRequestsResponse
    {
        return $this->callUnary('ListJoinRequests', $request, ListJoinRequestsRequest::class, ListJoinRequestsResponse::class, $headers);
    }

    /**
     * @param RespondJoinRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondJoinRequest(RespondJoinRequestRequest|array $request, array $headers = []): RespondJoinRequestResponse
    {
        return $this->callUnary('RespondJoinRequest', $request, RespondJoinRequestRequest::class, RespondJoinRequestResponse::class, $headers);
    }

    /**
     * @param ListMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMembers(ListMembersRequest|array $request, array $headers = []): ListMembersResponse
    {
        return $this->callUnary('ListMembers', $request, ListMembersRequest::class, ListMembersResponse::class, $headers);
    }

    /**
     * @param GetMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMember(GetMemberRequest|array $request, array $headers = []): GetMemberResponse
    {
        return $this->callUnary('GetMember', $request, GetMemberRequest::class, GetMemberResponse::class, $headers);
    }

    /**
     * @param SetMemberRoleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setMemberRole(SetMemberRoleRequest|array $request, array $headers = []): SetMemberRoleResponse
    {
        return $this->callUnary('SetMemberRole', $request, SetMemberRoleRequest::class, SetMemberRoleResponse::class, $headers);
    }

    /**
     * @param UpdateMembershipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateMembership(UpdateMembershipRequest|array $request, array $headers = []): UpdateMembershipResponse
    {
        return $this->callUnary('UpdateMembership', $request, UpdateMembershipRequest::class, UpdateMembershipResponse::class, $headers);
    }

    /**
     * @param CreateInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createInvite(CreateInviteRequest|array $request, array $headers = []): CreateInviteResponse
    {
        return $this->callUnary('CreateInvite', $request, CreateInviteRequest::class, CreateInviteResponse::class, $headers);
    }

    /**
     * @param ListInvitesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listInvites(ListInvitesRequest|array $request, array $headers = []): ListInvitesResponse
    {
        return $this->callUnary('ListInvites', $request, ListInvitesRequest::class, ListInvitesResponse::class, $headers);
    }

    /**
     * @param RevokeInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeInvite(RevokeInviteRequest|array $request, array $headers = []): RevokeInviteResponse
    {
        return $this->callUnary('RevokeInvite', $request, RevokeInviteRequest::class, RevokeInviteResponse::class, $headers);
    }
}
