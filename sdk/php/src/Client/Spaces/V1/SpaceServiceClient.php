<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Spaces\V1\CancelSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\CancelSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\CreateSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\CreateSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\DeleteSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\DeleteSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\EndSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\EndSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\GetSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\GetSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\GetSpacesConfigRequest;
use Tokuly\Sdk\Generated\Spaces\V1\GetSpacesConfigResponse;
use Tokuly\Sdk\Generated\Spaces\V1\InviteToSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\InviteToSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\InviteToStageRequest;
use Tokuly\Sdk\Generated\Spaces\V1\InviteToStageResponse;
use Tokuly\Sdk\Generated\Spaces\V1\JoinSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\JoinSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\LeaveSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\LeaveSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListBansRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListBansResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListFriendsInRoomsRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListFriendsInRoomsResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListLiveSpacesRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListLiveSpacesResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListMySpacesRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListMySpacesResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListParticipantsRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListParticipantsResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListPopularTagsRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListPopularTagsResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListSpaceInvitesRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListSpaceInvitesResponse;
use Tokuly\Sdk\Generated\Spaces\V1\ListUpcomingSpacesRequest;
use Tokuly\Sdk\Generated\Spaces\V1\ListUpcomingSpacesResponse;
use Tokuly\Sdk\Generated\Spaces\V1\MoveToAudienceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\MoveToAudienceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\MuteSpeakerRequest;
use Tokuly\Sdk\Generated\Spaces\V1\MuteSpeakerResponse;
use Tokuly\Sdk\Generated\Spaces\V1\RemoveParticipantRequest;
use Tokuly\Sdk\Generated\Spaces\V1\RemoveParticipantResponse;
use Tokuly\Sdk\Generated\Spaces\V1\RespondToStageInviteRequest;
use Tokuly\Sdk\Generated\Spaces\V1\RespondToStageInviteResponse;
use Tokuly\Sdk\Generated\Spaces\V1\RevokeSpaceInviteRequest;
use Tokuly\Sdk\Generated\Spaces\V1\RevokeSpaceInviteResponse;
use Tokuly\Sdk\Generated\Spaces\V1\SendReactionRequest;
use Tokuly\Sdk\Generated\Spaces\V1\SendReactionResponse;
use Tokuly\Sdk\Generated\Spaces\V1\SetCohostRequest;
use Tokuly\Sdk\Generated\Spaces\V1\SetCohostResponse;
use Tokuly\Sdk\Generated\Spaces\V1\SetHandRaisedRequest;
use Tokuly\Sdk\Generated\Spaces\V1\SetHandRaisedResponse;
use Tokuly\Sdk\Generated\Spaces\V1\SetPinRequest;
use Tokuly\Sdk\Generated\Spaces\V1\SetPinResponse;
use Tokuly\Sdk\Generated\Spaces\V1\SetReminderRequest;
use Tokuly\Sdk\Generated\Spaces\V1\SetReminderResponse;
use Tokuly\Sdk\Generated\Spaces\V1\StartSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\StartSpaceResponse;
use Tokuly\Sdk\Generated\Spaces\V1\TransferHostRequest;
use Tokuly\Sdk\Generated\Spaces\V1\TransferHostResponse;
use Tokuly\Sdk\Generated\Spaces\V1\UnbanUserRequest;
use Tokuly\Sdk\Generated\Spaces\V1\UnbanUserResponse;
use Tokuly\Sdk\Generated\Spaces\V1\UpdateSpaceRequest;
use Tokuly\Sdk\Generated\Spaces\V1\UpdateSpaceResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.spaces.v1.SpaceService`.
 */
final class SpaceServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.spaces.v1.SpaceService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetSpacesConfig' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/GetSpacesConfig', 'request' => GetSpacesConfigRequest::class, 'response' => GetSpacesConfigResponse::class],
        'CreateSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/CreateSpace', 'request' => CreateSpaceRequest::class, 'response' => CreateSpaceResponse::class],
        'UpdateSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/UpdateSpace', 'request' => UpdateSpaceRequest::class, 'response' => UpdateSpaceResponse::class],
        'StartSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/StartSpace', 'request' => StartSpaceRequest::class, 'response' => StartSpaceResponse::class],
        'CancelSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/CancelSpace', 'request' => CancelSpaceRequest::class, 'response' => CancelSpaceResponse::class],
        'EndSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/EndSpace', 'request' => EndSpaceRequest::class, 'response' => EndSpaceResponse::class],
        'DeleteSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/DeleteSpace', 'request' => DeleteSpaceRequest::class, 'response' => DeleteSpaceResponse::class],
        'GetSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/GetSpace', 'request' => GetSpaceRequest::class, 'response' => GetSpaceResponse::class],
        'JoinSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/JoinSpace', 'request' => JoinSpaceRequest::class, 'response' => JoinSpaceResponse::class],
        'LeaveSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/LeaveSpace', 'request' => LeaveSpaceRequest::class, 'response' => LeaveSpaceResponse::class],
        'ListParticipants' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListParticipants', 'request' => ListParticipantsRequest::class, 'response' => ListParticipantsResponse::class],
        'SetHandRaised' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/SetHandRaised', 'request' => SetHandRaisedRequest::class, 'response' => SetHandRaisedResponse::class],
        'InviteToStage' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/InviteToStage', 'request' => InviteToStageRequest::class, 'response' => InviteToStageResponse::class],
        'RespondToStageInvite' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/RespondToStageInvite', 'request' => RespondToStageInviteRequest::class, 'response' => RespondToStageInviteResponse::class],
        'MoveToAudience' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/MoveToAudience', 'request' => MoveToAudienceRequest::class, 'response' => MoveToAudienceResponse::class],
        'SetCohost' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/SetCohost', 'request' => SetCohostRequest::class, 'response' => SetCohostResponse::class],
        'TransferHost' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/TransferHost', 'request' => TransferHostRequest::class, 'response' => TransferHostResponse::class],
        'MuteSpeaker' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/MuteSpeaker', 'request' => MuteSpeakerRequest::class, 'response' => MuteSpeakerResponse::class],
        'RemoveParticipant' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/RemoveParticipant', 'request' => RemoveParticipantRequest::class, 'response' => RemoveParticipantResponse::class],
        'UnbanUser' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/UnbanUser', 'request' => UnbanUserRequest::class, 'response' => UnbanUserResponse::class],
        'ListBans' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListBans', 'request' => ListBansRequest::class, 'response' => ListBansResponse::class],
        'SendReaction' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/SendReaction', 'request' => SendReactionRequest::class, 'response' => SendReactionResponse::class],
        'SetPin' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/SetPin', 'request' => SetPinRequest::class, 'response' => SetPinResponse::class],
        'InviteToSpace' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/InviteToSpace', 'request' => InviteToSpaceRequest::class, 'response' => InviteToSpaceResponse::class],
        'RevokeSpaceInvite' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/RevokeSpaceInvite', 'request' => RevokeSpaceInviteRequest::class, 'response' => RevokeSpaceInviteResponse::class],
        'ListSpaceInvites' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListSpaceInvites', 'request' => ListSpaceInvitesRequest::class, 'response' => ListSpaceInvitesResponse::class],
        'SetReminder' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/SetReminder', 'request' => SetReminderRequest::class, 'response' => SetReminderResponse::class],
        'ListLiveSpaces' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListLiveSpaces', 'request' => ListLiveSpacesRequest::class, 'response' => ListLiveSpacesResponse::class],
        'ListUpcomingSpaces' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListUpcomingSpaces', 'request' => ListUpcomingSpacesRequest::class, 'response' => ListUpcomingSpacesResponse::class],
        'ListMySpaces' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListMySpaces', 'request' => ListMySpacesRequest::class, 'response' => ListMySpacesResponse::class],
        'ListPopularTags' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListPopularTags', 'request' => ListPopularTagsRequest::class, 'response' => ListPopularTagsResponse::class],
        'ListFriendsInRooms' => ['kind' => 'unary', 'path' => '/tokuly.spaces.v1.SpaceService/ListFriendsInRooms', 'request' => ListFriendsInRoomsRequest::class, 'response' => ListFriendsInRoomsResponse::class],
    ];

    /**
     * @param GetSpacesConfigRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSpacesConfig(GetSpacesConfigRequest|array $request, array $headers = []): GetSpacesConfigResponse
    {
        return $this->callUnary('GetSpacesConfig', $request, GetSpacesConfigRequest::class, GetSpacesConfigResponse::class, $headers);
    }

    /**
     * @param CreateSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createSpace(CreateSpaceRequest|array $request, array $headers = []): CreateSpaceResponse
    {
        return $this->callUnary('CreateSpace', $request, CreateSpaceRequest::class, CreateSpaceResponse::class, $headers);
    }

    /**
     * @param UpdateSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSpace(UpdateSpaceRequest|array $request, array $headers = []): UpdateSpaceResponse
    {
        return $this->callUnary('UpdateSpace', $request, UpdateSpaceRequest::class, UpdateSpaceResponse::class, $headers);
    }

    /**
     * @param StartSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startSpace(StartSpaceRequest|array $request, array $headers = []): StartSpaceResponse
    {
        return $this->callUnary('StartSpace', $request, StartSpaceRequest::class, StartSpaceResponse::class, $headers);
    }

    /**
     * @param CancelSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelSpace(CancelSpaceRequest|array $request, array $headers = []): CancelSpaceResponse
    {
        return $this->callUnary('CancelSpace', $request, CancelSpaceRequest::class, CancelSpaceResponse::class, $headers);
    }

    /**
     * @param EndSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function endSpace(EndSpaceRequest|array $request, array $headers = []): EndSpaceResponse
    {
        return $this->callUnary('EndSpace', $request, EndSpaceRequest::class, EndSpaceResponse::class, $headers);
    }

    /**
     * @param DeleteSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteSpace(DeleteSpaceRequest|array $request, array $headers = []): DeleteSpaceResponse
    {
        return $this->callUnary('DeleteSpace', $request, DeleteSpaceRequest::class, DeleteSpaceResponse::class, $headers);
    }

    /**
     * @param GetSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSpace(GetSpaceRequest|array $request, array $headers = []): GetSpaceResponse
    {
        return $this->callUnary('GetSpace', $request, GetSpaceRequest::class, GetSpaceResponse::class, $headers);
    }

    /**
     * @param JoinSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function joinSpace(JoinSpaceRequest|array $request, array $headers = []): JoinSpaceResponse
    {
        return $this->callUnary('JoinSpace', $request, JoinSpaceRequest::class, JoinSpaceResponse::class, $headers);
    }

    /**
     * @param LeaveSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveSpace(LeaveSpaceRequest|array $request, array $headers = []): LeaveSpaceResponse
    {
        return $this->callUnary('LeaveSpace', $request, LeaveSpaceRequest::class, LeaveSpaceResponse::class, $headers);
    }

    /**
     * @param ListParticipantsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listParticipants(ListParticipantsRequest|array $request, array $headers = []): ListParticipantsResponse
    {
        return $this->callUnary('ListParticipants', $request, ListParticipantsRequest::class, ListParticipantsResponse::class, $headers);
    }

    /**
     * @param SetHandRaisedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setHandRaised(SetHandRaisedRequest|array $request, array $headers = []): SetHandRaisedResponse
    {
        return $this->callUnary('SetHandRaised', $request, SetHandRaisedRequest::class, SetHandRaisedResponse::class, $headers);
    }

    /**
     * @param InviteToStageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToStage(InviteToStageRequest|array $request, array $headers = []): InviteToStageResponse
    {
        return $this->callUnary('InviteToStage', $request, InviteToStageRequest::class, InviteToStageResponse::class, $headers);
    }

    /**
     * @param RespondToStageInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondToStageInvite(RespondToStageInviteRequest|array $request, array $headers = []): RespondToStageInviteResponse
    {
        return $this->callUnary('RespondToStageInvite', $request, RespondToStageInviteRequest::class, RespondToStageInviteResponse::class, $headers);
    }

    /**
     * @param MoveToAudienceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function moveToAudience(MoveToAudienceRequest|array $request, array $headers = []): MoveToAudienceResponse
    {
        return $this->callUnary('MoveToAudience', $request, MoveToAudienceRequest::class, MoveToAudienceResponse::class, $headers);
    }

    /**
     * @param SetCohostRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setCohost(SetCohostRequest|array $request, array $headers = []): SetCohostResponse
    {
        return $this->callUnary('SetCohost', $request, SetCohostRequest::class, SetCohostResponse::class, $headers);
    }

    /**
     * @param TransferHostRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function transferHost(TransferHostRequest|array $request, array $headers = []): TransferHostResponse
    {
        return $this->callUnary('TransferHost', $request, TransferHostRequest::class, TransferHostResponse::class, $headers);
    }

    /**
     * @param MuteSpeakerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function muteSpeaker(MuteSpeakerRequest|array $request, array $headers = []): MuteSpeakerResponse
    {
        return $this->callUnary('MuteSpeaker', $request, MuteSpeakerRequest::class, MuteSpeakerResponse::class, $headers);
    }

    /**
     * @param RemoveParticipantRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeParticipant(RemoveParticipantRequest|array $request, array $headers = []): RemoveParticipantResponse
    {
        return $this->callUnary('RemoveParticipant', $request, RemoveParticipantRequest::class, RemoveParticipantResponse::class, $headers);
    }

    /**
     * @param UnbanUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unbanUser(UnbanUserRequest|array $request, array $headers = []): UnbanUserResponse
    {
        return $this->callUnary('UnbanUser', $request, UnbanUserRequest::class, UnbanUserResponse::class, $headers);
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
     * @param SendReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendReaction(SendReactionRequest|array $request, array $headers = []): SendReactionResponse
    {
        return $this->callUnary('SendReaction', $request, SendReactionRequest::class, SendReactionResponse::class, $headers);
    }

    /**
     * @param SetPinRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPin(SetPinRequest|array $request, array $headers = []): SetPinResponse
    {
        return $this->callUnary('SetPin', $request, SetPinRequest::class, SetPinResponse::class, $headers);
    }

    /**
     * @param InviteToSpaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToSpace(InviteToSpaceRequest|array $request, array $headers = []): InviteToSpaceResponse
    {
        return $this->callUnary('InviteToSpace', $request, InviteToSpaceRequest::class, InviteToSpaceResponse::class, $headers);
    }

    /**
     * @param RevokeSpaceInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeSpaceInvite(RevokeSpaceInviteRequest|array $request, array $headers = []): RevokeSpaceInviteResponse
    {
        return $this->callUnary('RevokeSpaceInvite', $request, RevokeSpaceInviteRequest::class, RevokeSpaceInviteResponse::class, $headers);
    }

    /**
     * @param ListSpaceInvitesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSpaceInvites(ListSpaceInvitesRequest|array $request, array $headers = []): ListSpaceInvitesResponse
    {
        return $this->callUnary('ListSpaceInvites', $request, ListSpaceInvitesRequest::class, ListSpaceInvitesResponse::class, $headers);
    }

    /**
     * @param SetReminderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setReminder(SetReminderRequest|array $request, array $headers = []): SetReminderResponse
    {
        return $this->callUnary('SetReminder', $request, SetReminderRequest::class, SetReminderResponse::class, $headers);
    }

    /**
     * @param ListLiveSpacesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLiveSpaces(ListLiveSpacesRequest|array $request, array $headers = []): ListLiveSpacesResponse
    {
        return $this->callUnary('ListLiveSpaces', $request, ListLiveSpacesRequest::class, ListLiveSpacesResponse::class, $headers);
    }

    /**
     * @param ListUpcomingSpacesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUpcomingSpaces(ListUpcomingSpacesRequest|array $request, array $headers = []): ListUpcomingSpacesResponse
    {
        return $this->callUnary('ListUpcomingSpaces', $request, ListUpcomingSpacesRequest::class, ListUpcomingSpacesResponse::class, $headers);
    }

    /**
     * @param ListMySpacesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMySpaces(ListMySpacesRequest|array $request, array $headers = []): ListMySpacesResponse
    {
        return $this->callUnary('ListMySpaces', $request, ListMySpacesRequest::class, ListMySpacesResponse::class, $headers);
    }

    /**
     * @param ListPopularTagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPopularTags(ListPopularTagsRequest|array $request, array $headers = []): ListPopularTagsResponse
    {
        return $this->callUnary('ListPopularTags', $request, ListPopularTagsRequest::class, ListPopularTagsResponse::class, $headers);
    }

    /**
     * @param ListFriendsInRoomsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendsInRooms(ListFriendsInRoomsRequest|array $request, array $headers = []): ListFriendsInRoomsResponse
    {
        return $this->callUnary('ListFriendsInRooms', $request, ListFriendsInRoomsRequest::class, ListFriendsInRoomsResponse::class, $headers);
    }
}
