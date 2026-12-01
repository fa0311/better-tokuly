<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\AddListMembersRequest;
use Tokuly\Sdk\Generated\Notes\V1\AddListMembersResponse;
use Tokuly\Sdk\Generated\Notes\V1\CreateListRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateListResponse;
use Tokuly\Sdk\Generated\Notes\V1\DeleteListRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteListResponse;
use Tokuly\Sdk\Generated\Notes\V1\FollowListRequest;
use Tokuly\Sdk\Generated\Notes\V1\FollowListResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetListRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetListResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetListTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetListTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\LeaveListRequest;
use Tokuly\Sdk\Generated\Notes\V1\LeaveListResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListFollowedListsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListFollowedListsResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListListMembersRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListListMembersResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListListsContainingMeRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListListsContainingMeResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListListsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListListsResponse;
use Tokuly\Sdk\Generated\Notes\V1\RemoveListMembersRequest;
use Tokuly\Sdk\Generated\Notes\V1\RemoveListMembersResponse;
use Tokuly\Sdk\Generated\Notes\V1\UnfollowListRequest;
use Tokuly\Sdk\Generated\Notes\V1\UnfollowListResponse;
use Tokuly\Sdk\Generated\Notes\V1\UpdateListRequest;
use Tokuly\Sdk\Generated\Notes\V1\UpdateListResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.NoteListService`.
 */
final class NoteListServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.NoteListService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/CreateList', 'request' => CreateListRequest::class, 'response' => CreateListResponse::class],
        'UpdateList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/UpdateList', 'request' => UpdateListRequest::class, 'response' => UpdateListResponse::class],
        'DeleteList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/DeleteList', 'request' => DeleteListRequest::class, 'response' => DeleteListResponse::class],
        'GetList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/GetList', 'request' => GetListRequest::class, 'response' => GetListResponse::class],
        'ListLists' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/ListLists', 'request' => ListListsRequest::class, 'response' => ListListsResponse::class],
        'ListFollowedLists' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/ListFollowedLists', 'request' => ListFollowedListsRequest::class, 'response' => ListFollowedListsResponse::class],
        'ListListsContainingMe' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/ListListsContainingMe', 'request' => ListListsContainingMeRequest::class, 'response' => ListListsContainingMeResponse::class],
        'AddListMembers' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/AddListMembers', 'request' => AddListMembersRequest::class, 'response' => AddListMembersResponse::class],
        'RemoveListMembers' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/RemoveListMembers', 'request' => RemoveListMembersRequest::class, 'response' => RemoveListMembersResponse::class],
        'ListListMembers' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/ListListMembers', 'request' => ListListMembersRequest::class, 'response' => ListListMembersResponse::class],
        'LeaveList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/LeaveList', 'request' => LeaveListRequest::class, 'response' => LeaveListResponse::class],
        'FollowList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/FollowList', 'request' => FollowListRequest::class, 'response' => FollowListResponse::class],
        'UnfollowList' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/UnfollowList', 'request' => UnfollowListRequest::class, 'response' => UnfollowListResponse::class],
        'GetListTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteListService/GetListTimeline', 'request' => GetListTimelineRequest::class, 'response' => GetListTimelineResponse::class],
    ];

    /**
     * @param CreateListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createList(CreateListRequest|array $request, array $headers = []): CreateListResponse
    {
        return $this->callUnary('CreateList', $request, CreateListRequest::class, CreateListResponse::class, $headers);
    }

    /**
     * @param UpdateListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateList(UpdateListRequest|array $request, array $headers = []): UpdateListResponse
    {
        return $this->callUnary('UpdateList', $request, UpdateListRequest::class, UpdateListResponse::class, $headers);
    }

    /**
     * @param DeleteListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteList(DeleteListRequest|array $request, array $headers = []): DeleteListResponse
    {
        return $this->callUnary('DeleteList', $request, DeleteListRequest::class, DeleteListResponse::class, $headers);
    }

    /**
     * @param GetListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getList(GetListRequest|array $request, array $headers = []): GetListResponse
    {
        return $this->callUnary('GetList', $request, GetListRequest::class, GetListResponse::class, $headers);
    }

    /**
     * @param ListListsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLists(ListListsRequest|array $request, array $headers = []): ListListsResponse
    {
        return $this->callUnary('ListLists', $request, ListListsRequest::class, ListListsResponse::class, $headers);
    }

    /**
     * @param ListFollowedListsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFollowedLists(ListFollowedListsRequest|array $request, array $headers = []): ListFollowedListsResponse
    {
        return $this->callUnary('ListFollowedLists', $request, ListFollowedListsRequest::class, ListFollowedListsResponse::class, $headers);
    }

    /**
     * @param ListListsContainingMeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listListsContainingMe(ListListsContainingMeRequest|array $request, array $headers = []): ListListsContainingMeResponse
    {
        return $this->callUnary('ListListsContainingMe', $request, ListListsContainingMeRequest::class, ListListsContainingMeResponse::class, $headers);
    }

    /**
     * @param AddListMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addListMembers(AddListMembersRequest|array $request, array $headers = []): AddListMembersResponse
    {
        return $this->callUnary('AddListMembers', $request, AddListMembersRequest::class, AddListMembersResponse::class, $headers);
    }

    /**
     * @param RemoveListMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeListMembers(RemoveListMembersRequest|array $request, array $headers = []): RemoveListMembersResponse
    {
        return $this->callUnary('RemoveListMembers', $request, RemoveListMembersRequest::class, RemoveListMembersResponse::class, $headers);
    }

    /**
     * @param ListListMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listListMembers(ListListMembersRequest|array $request, array $headers = []): ListListMembersResponse
    {
        return $this->callUnary('ListListMembers', $request, ListListMembersRequest::class, ListListMembersResponse::class, $headers);
    }

    /**
     * @param LeaveListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveList(LeaveListRequest|array $request, array $headers = []): LeaveListResponse
    {
        return $this->callUnary('LeaveList', $request, LeaveListRequest::class, LeaveListResponse::class, $headers);
    }

    /**
     * @param FollowListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function followList(FollowListRequest|array $request, array $headers = []): FollowListResponse
    {
        return $this->callUnary('FollowList', $request, FollowListRequest::class, FollowListResponse::class, $headers);
    }

    /**
     * @param UnfollowListRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unfollowList(UnfollowListRequest|array $request, array $headers = []): UnfollowListResponse
    {
        return $this->callUnary('UnfollowList', $request, UnfollowListRequest::class, UnfollowListResponse::class, $headers);
    }

    /**
     * @param GetListTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getListTimeline(GetListTimelineRequest|array $request, array $headers = []): GetListTimelineResponse
    {
        return $this->callUnary('GetListTimeline', $request, GetListTimelineRequest::class, GetListTimelineResponse::class, $headers);
    }
}
