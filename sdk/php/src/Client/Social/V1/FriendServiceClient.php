<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Social\V1\BlockUserRequest;
use Tokuly\Sdk\Generated\Social\V1\BlockUserResponse;
use Tokuly\Sdk\Generated\Social\V1\CancelFriendRequestRequest;
use Tokuly\Sdk\Generated\Social\V1\CancelFriendRequestResponse;
use Tokuly\Sdk\Generated\Social\V1\DiscoverNearbyRequest;
use Tokuly\Sdk\Generated\Social\V1\DiscoverNearbyResponse;
use Tokuly\Sdk\Generated\Social\V1\DismissSuggestionRequest;
use Tokuly\Sdk\Generated\Social\V1\DismissSuggestionResponse;
use Tokuly\Sdk\Generated\Social\V1\GetFriendshipRequest;
use Tokuly\Sdk\Generated\Social\V1\GetFriendshipResponse;
use Tokuly\Sdk\Generated\Social\V1\GetMyInviteRequest;
use Tokuly\Sdk\Generated\Social\V1\GetMyInviteResponse;
use Tokuly\Sdk\Generated\Social\V1\ListBestFriendsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListBestFriendsResponse;
use Tokuly\Sdk\Generated\Social\V1\ListBlockedUsersRequest;
use Tokuly\Sdk\Generated\Social\V1\ListBlockedUsersResponse;
use Tokuly\Sdk\Generated\Social\V1\ListFriendRequestsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListFriendRequestsResponse;
use Tokuly\Sdk\Generated\Social\V1\ListFriendsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListFriendsResponse;
use Tokuly\Sdk\Generated\Social\V1\ListIntrosRequest;
use Tokuly\Sdk\Generated\Social\V1\ListIntrosResponse;
use Tokuly\Sdk\Generated\Social\V1\ListSuggestionsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListSuggestionsResponse;
use Tokuly\Sdk\Generated\Social\V1\MatchContactsRequest;
use Tokuly\Sdk\Generated\Social\V1\MatchContactsResponse;
use Tokuly\Sdk\Generated\Social\V1\RemoveFriendRequest;
use Tokuly\Sdk\Generated\Social\V1\RemoveFriendResponse;
use Tokuly\Sdk\Generated\Social\V1\ResetMyInviteRequest;
use Tokuly\Sdk\Generated\Social\V1\ResetMyInviteResponse;
use Tokuly\Sdk\Generated\Social\V1\ResolveInviteRequest;
use Tokuly\Sdk\Generated\Social\V1\ResolveInviteResponse;
use Tokuly\Sdk\Generated\Social\V1\RespondFriendRequestRequest;
use Tokuly\Sdk\Generated\Social\V1\RespondFriendRequestResponse;
use Tokuly\Sdk\Generated\Social\V1\SendFriendRequestRequest;
use Tokuly\Sdk\Generated\Social\V1\SendFriendRequestResponse;
use Tokuly\Sdk\Generated\Social\V1\UnblockUserRequest;
use Tokuly\Sdk\Generated\Social\V1\UnblockUserResponse;
use Tokuly\Sdk\Generated\Social\V1\UpdateFriendPrefsRequest;
use Tokuly\Sdk\Generated\Social\V1\UpdateFriendPrefsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.social.v1.FriendService`.
 */
final class FriendServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.social.v1.FriendService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SendFriendRequest' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/SendFriendRequest', 'request' => SendFriendRequestRequest::class, 'response' => SendFriendRequestResponse::class],
        'CancelFriendRequest' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/CancelFriendRequest', 'request' => CancelFriendRequestRequest::class, 'response' => CancelFriendRequestResponse::class],
        'RespondFriendRequest' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/RespondFriendRequest', 'request' => RespondFriendRequestRequest::class, 'response' => RespondFriendRequestResponse::class],
        'ListFriendRequests' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ListFriendRequests', 'request' => ListFriendRequestsRequest::class, 'response' => ListFriendRequestsResponse::class],
        'ListFriends' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ListFriends', 'request' => ListFriendsRequest::class, 'response' => ListFriendsResponse::class],
        'RemoveFriend' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/RemoveFriend', 'request' => RemoveFriendRequest::class, 'response' => RemoveFriendResponse::class],
        'GetFriendship' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/GetFriendship', 'request' => GetFriendshipRequest::class, 'response' => GetFriendshipResponse::class],
        'UpdateFriendPrefs' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/UpdateFriendPrefs', 'request' => UpdateFriendPrefsRequest::class, 'response' => UpdateFriendPrefsResponse::class],
        'ListBestFriends' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ListBestFriends', 'request' => ListBestFriendsRequest::class, 'response' => ListBestFriendsResponse::class],
        'ListSuggestions' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ListSuggestions', 'request' => ListSuggestionsRequest::class, 'response' => ListSuggestionsResponse::class],
        'DismissSuggestion' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/DismissSuggestion', 'request' => DismissSuggestionRequest::class, 'response' => DismissSuggestionResponse::class],
        'MatchContacts' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/MatchContacts', 'request' => MatchContactsRequest::class, 'response' => MatchContactsResponse::class],
        'BlockUser' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/BlockUser', 'request' => BlockUserRequest::class, 'response' => BlockUserResponse::class],
        'UnblockUser' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/UnblockUser', 'request' => UnblockUserRequest::class, 'response' => UnblockUserResponse::class],
        'ListBlockedUsers' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ListBlockedUsers', 'request' => ListBlockedUsersRequest::class, 'response' => ListBlockedUsersResponse::class],
        'GetMyInvite' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/GetMyInvite', 'request' => GetMyInviteRequest::class, 'response' => GetMyInviteResponse::class],
        'ResetMyInvite' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ResetMyInvite', 'request' => ResetMyInviteRequest::class, 'response' => ResetMyInviteResponse::class],
        'ResolveInvite' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ResolveInvite', 'request' => ResolveInviteRequest::class, 'response' => ResolveInviteResponse::class],
        'ListIntros' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.FriendService/ListIntros', 'request' => ListIntrosRequest::class, 'response' => ListIntrosResponse::class],
        'DiscoverNearby' => ['kind' => 'server_streaming', 'path' => '/tokuly.social.v1.FriendService/DiscoverNearby', 'request' => DiscoverNearbyRequest::class, 'response' => DiscoverNearbyResponse::class],
    ];

    /**
     * @param SendFriendRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendFriendRequest(SendFriendRequestRequest|array $request, array $headers = []): SendFriendRequestResponse
    {
        return $this->callUnary('SendFriendRequest', $request, SendFriendRequestRequest::class, SendFriendRequestResponse::class, $headers);
    }

    /**
     * @param CancelFriendRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelFriendRequest(CancelFriendRequestRequest|array $request, array $headers = []): CancelFriendRequestResponse
    {
        return $this->callUnary('CancelFriendRequest', $request, CancelFriendRequestRequest::class, CancelFriendRequestResponse::class, $headers);
    }

    /**
     * @param RespondFriendRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondFriendRequest(RespondFriendRequestRequest|array $request, array $headers = []): RespondFriendRequestResponse
    {
        return $this->callUnary('RespondFriendRequest', $request, RespondFriendRequestRequest::class, RespondFriendRequestResponse::class, $headers);
    }

    /**
     * @param ListFriendRequestsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendRequests(ListFriendRequestsRequest|array $request, array $headers = []): ListFriendRequestsResponse
    {
        return $this->callUnary('ListFriendRequests', $request, ListFriendRequestsRequest::class, ListFriendRequestsResponse::class, $headers);
    }

    /**
     * @param ListFriendsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriends(ListFriendsRequest|array $request, array $headers = []): ListFriendsResponse
    {
        return $this->callUnary('ListFriends', $request, ListFriendsRequest::class, ListFriendsResponse::class, $headers);
    }

    /**
     * @param RemoveFriendRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeFriend(RemoveFriendRequest|array $request, array $headers = []): RemoveFriendResponse
    {
        return $this->callUnary('RemoveFriend', $request, RemoveFriendRequest::class, RemoveFriendResponse::class, $headers);
    }

    /**
     * @param GetFriendshipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFriendship(GetFriendshipRequest|array $request, array $headers = []): GetFriendshipResponse
    {
        return $this->callUnary('GetFriendship', $request, GetFriendshipRequest::class, GetFriendshipResponse::class, $headers);
    }

    /**
     * @param UpdateFriendPrefsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateFriendPrefs(UpdateFriendPrefsRequest|array $request, array $headers = []): UpdateFriendPrefsResponse
    {
        return $this->callUnary('UpdateFriendPrefs', $request, UpdateFriendPrefsRequest::class, UpdateFriendPrefsResponse::class, $headers);
    }

    /**
     * @param ListBestFriendsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBestFriends(ListBestFriendsRequest|array $request, array $headers = []): ListBestFriendsResponse
    {
        return $this->callUnary('ListBestFriends', $request, ListBestFriendsRequest::class, ListBestFriendsResponse::class, $headers);
    }

    /**
     * @param ListSuggestionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSuggestions(ListSuggestionsRequest|array $request, array $headers = []): ListSuggestionsResponse
    {
        return $this->callUnary('ListSuggestions', $request, ListSuggestionsRequest::class, ListSuggestionsResponse::class, $headers);
    }

    /**
     * @param DismissSuggestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function dismissSuggestion(DismissSuggestionRequest|array $request, array $headers = []): DismissSuggestionResponse
    {
        return $this->callUnary('DismissSuggestion', $request, DismissSuggestionRequest::class, DismissSuggestionResponse::class, $headers);
    }

    /**
     * @param MatchContactsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function matchContacts(MatchContactsRequest|array $request, array $headers = []): MatchContactsResponse
    {
        return $this->callUnary('MatchContacts', $request, MatchContactsRequest::class, MatchContactsResponse::class, $headers);
    }

    /**
     * @param BlockUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function blockUser(BlockUserRequest|array $request, array $headers = []): BlockUserResponse
    {
        return $this->callUnary('BlockUser', $request, BlockUserRequest::class, BlockUserResponse::class, $headers);
    }

    /**
     * @param UnblockUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unblockUser(UnblockUserRequest|array $request, array $headers = []): UnblockUserResponse
    {
        return $this->callUnary('UnblockUser', $request, UnblockUserRequest::class, UnblockUserResponse::class, $headers);
    }

    /**
     * @param ListBlockedUsersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBlockedUsers(ListBlockedUsersRequest|array $request, array $headers = []): ListBlockedUsersResponse
    {
        return $this->callUnary('ListBlockedUsers', $request, ListBlockedUsersRequest::class, ListBlockedUsersResponse::class, $headers);
    }

    /**
     * @param GetMyInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMyInvite(GetMyInviteRequest|array $request, array $headers = []): GetMyInviteResponse
    {
        return $this->callUnary('GetMyInvite', $request, GetMyInviteRequest::class, GetMyInviteResponse::class, $headers);
    }

    /**
     * @param ResetMyInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resetMyInvite(ResetMyInviteRequest|array $request, array $headers = []): ResetMyInviteResponse
    {
        return $this->callUnary('ResetMyInvite', $request, ResetMyInviteRequest::class, ResetMyInviteResponse::class, $headers);
    }

    /**
     * @param ResolveInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resolveInvite(ResolveInviteRequest|array $request, array $headers = []): ResolveInviteResponse
    {
        return $this->callUnary('ResolveInvite', $request, ResolveInviteRequest::class, ResolveInviteResponse::class, $headers);
    }

    /**
     * @param ListIntrosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listIntros(ListIntrosRequest|array $request, array $headers = []): ListIntrosResponse
    {
        return $this->callUnary('ListIntros', $request, ListIntrosRequest::class, ListIntrosResponse::class, $headers);
    }

    /**
     * @param DiscoverNearbyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     * @return iterable<DiscoverNearbyResponse>
     */
    public function discoverNearby(DiscoverNearbyRequest|array $request, array $headers = []): iterable
    {
        yield from $this->callServerStreaming('DiscoverNearby', $request, DiscoverNearbyRequest::class, DiscoverNearbyResponse::class, $headers);
    }
}
