<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Chat\V1\AddMembersRequest;
use Tokuly\Sdk\Generated\Chat\V1\AddMembersResponse;
use Tokuly\Sdk\Generated\Chat\V1\CreateGroupRequest;
use Tokuly\Sdk\Generated\Chat\V1\CreateGroupResponse;
use Tokuly\Sdk\Generated\Chat\V1\GetCapabilitiesRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetCapabilitiesResponse;
use Tokuly\Sdk\Generated\Chat\V1\GetConversationRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetConversationResponse;
use Tokuly\Sdk\Generated\Chat\V1\GetUnreadCountsRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetUnreadCountsResponse;
use Tokuly\Sdk\Generated\Chat\V1\HideConversationRequest;
use Tokuly\Sdk\Generated\Chat\V1\HideConversationResponse;
use Tokuly\Sdk\Generated\Chat\V1\LeaveConversationRequest;
use Tokuly\Sdk\Generated\Chat\V1\LeaveConversationResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListConversationsRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListConversationsResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListMembersRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListMembersResponse;
use Tokuly\Sdk\Generated\Chat\V1\MarkReadRequest;
use Tokuly\Sdk\Generated\Chat\V1\MarkReadResponse;
use Tokuly\Sdk\Generated\Chat\V1\OpenDirectRequest;
use Tokuly\Sdk\Generated\Chat\V1\OpenDirectResponse;
use Tokuly\Sdk\Generated\Chat\V1\RemoveMemberRequest;
use Tokuly\Sdk\Generated\Chat\V1\RemoveMemberResponse;
use Tokuly\Sdk\Generated\Chat\V1\RespondToRequestRequest;
use Tokuly\Sdk\Generated\Chat\V1\RespondToRequestResponse;
use Tokuly\Sdk\Generated\Chat\V1\SetMemberRoleRequest;
use Tokuly\Sdk\Generated\Chat\V1\SetMemberRoleResponse;
use Tokuly\Sdk\Generated\Chat\V1\UpdateGroupRequest;
use Tokuly\Sdk\Generated\Chat\V1\UpdateGroupResponse;
use Tokuly\Sdk\Generated\Chat\V1\UpdatePreferencesRequest;
use Tokuly\Sdk\Generated\Chat\V1\UpdatePreferencesResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.chat.v1.ConversationService`.
 */
final class ConversationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.chat.v1.ConversationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetCapabilities' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/GetCapabilities', 'request' => GetCapabilitiesRequest::class, 'response' => GetCapabilitiesResponse::class],
        'OpenDirect' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/OpenDirect', 'request' => OpenDirectRequest::class, 'response' => OpenDirectResponse::class],
        'CreateGroup' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/CreateGroup', 'request' => CreateGroupRequest::class, 'response' => CreateGroupResponse::class],
        'GetConversation' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/GetConversation', 'request' => GetConversationRequest::class, 'response' => GetConversationResponse::class],
        'ListConversations' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/ListConversations', 'request' => ListConversationsRequest::class, 'response' => ListConversationsResponse::class],
        'UpdateGroup' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/UpdateGroup', 'request' => UpdateGroupRequest::class, 'response' => UpdateGroupResponse::class],
        'ListMembers' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/ListMembers', 'request' => ListMembersRequest::class, 'response' => ListMembersResponse::class],
        'AddMembers' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/AddMembers', 'request' => AddMembersRequest::class, 'response' => AddMembersResponse::class],
        'RemoveMember' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/RemoveMember', 'request' => RemoveMemberRequest::class, 'response' => RemoveMemberResponse::class],
        'SetMemberRole' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/SetMemberRole', 'request' => SetMemberRoleRequest::class, 'response' => SetMemberRoleResponse::class],
        'LeaveConversation' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/LeaveConversation', 'request' => LeaveConversationRequest::class, 'response' => LeaveConversationResponse::class],
        'UpdatePreferences' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/UpdatePreferences', 'request' => UpdatePreferencesRequest::class, 'response' => UpdatePreferencesResponse::class],
        'HideConversation' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/HideConversation', 'request' => HideConversationRequest::class, 'response' => HideConversationResponse::class],
        'RespondToRequest' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/RespondToRequest', 'request' => RespondToRequestRequest::class, 'response' => RespondToRequestResponse::class],
        'MarkRead' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/MarkRead', 'request' => MarkReadRequest::class, 'response' => MarkReadResponse::class],
        'GetUnreadCounts' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.ConversationService/GetUnreadCounts', 'request' => GetUnreadCountsRequest::class, 'response' => GetUnreadCountsResponse::class],
    ];

    /**
     * @param GetCapabilitiesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCapabilities(GetCapabilitiesRequest|array $request, array $headers = []): GetCapabilitiesResponse
    {
        return $this->callUnary('GetCapabilities', $request, GetCapabilitiesRequest::class, GetCapabilitiesResponse::class, $headers);
    }

    /**
     * @param OpenDirectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function openDirect(OpenDirectRequest|array $request, array $headers = []): OpenDirectResponse
    {
        return $this->callUnary('OpenDirect', $request, OpenDirectRequest::class, OpenDirectResponse::class, $headers);
    }

    /**
     * @param CreateGroupRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createGroup(CreateGroupRequest|array $request, array $headers = []): CreateGroupResponse
    {
        return $this->callUnary('CreateGroup', $request, CreateGroupRequest::class, CreateGroupResponse::class, $headers);
    }

    /**
     * @param GetConversationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getConversation(GetConversationRequest|array $request, array $headers = []): GetConversationResponse
    {
        return $this->callUnary('GetConversation', $request, GetConversationRequest::class, GetConversationResponse::class, $headers);
    }

    /**
     * @param ListConversationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listConversations(ListConversationsRequest|array $request, array $headers = []): ListConversationsResponse
    {
        return $this->callUnary('ListConversations', $request, ListConversationsRequest::class, ListConversationsResponse::class, $headers);
    }

    /**
     * @param UpdateGroupRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateGroup(UpdateGroupRequest|array $request, array $headers = []): UpdateGroupResponse
    {
        return $this->callUnary('UpdateGroup', $request, UpdateGroupRequest::class, UpdateGroupResponse::class, $headers);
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
     * @param AddMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addMembers(AddMembersRequest|array $request, array $headers = []): AddMembersResponse
    {
        return $this->callUnary('AddMembers', $request, AddMembersRequest::class, AddMembersResponse::class, $headers);
    }

    /**
     * @param RemoveMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeMember(RemoveMemberRequest|array $request, array $headers = []): RemoveMemberResponse
    {
        return $this->callUnary('RemoveMember', $request, RemoveMemberRequest::class, RemoveMemberResponse::class, $headers);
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
     * @param LeaveConversationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveConversation(LeaveConversationRequest|array $request, array $headers = []): LeaveConversationResponse
    {
        return $this->callUnary('LeaveConversation', $request, LeaveConversationRequest::class, LeaveConversationResponse::class, $headers);
    }

    /**
     * @param UpdatePreferencesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePreferences(UpdatePreferencesRequest|array $request, array $headers = []): UpdatePreferencesResponse
    {
        return $this->callUnary('UpdatePreferences', $request, UpdatePreferencesRequest::class, UpdatePreferencesResponse::class, $headers);
    }

    /**
     * @param HideConversationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function hideConversation(HideConversationRequest|array $request, array $headers = []): HideConversationResponse
    {
        return $this->callUnary('HideConversation', $request, HideConversationRequest::class, HideConversationResponse::class, $headers);
    }

    /**
     * @param RespondToRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondToRequest(RespondToRequestRequest|array $request, array $headers = []): RespondToRequestResponse
    {
        return $this->callUnary('RespondToRequest', $request, RespondToRequestRequest::class, RespondToRequestResponse::class, $headers);
    }

    /**
     * @param MarkReadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markRead(MarkReadRequest|array $request, array $headers = []): MarkReadResponse
    {
        return $this->callUnary('MarkRead', $request, MarkReadRequest::class, MarkReadResponse::class, $headers);
    }

    /**
     * @param GetUnreadCountsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUnreadCounts(GetUnreadCountsRequest|array $request, array $headers = []): GetUnreadCountsResponse
    {
        return $this->callUnary('GetUnreadCounts', $request, GetUnreadCountsRequest::class, GetUnreadCountsResponse::class, $headers);
    }
}
