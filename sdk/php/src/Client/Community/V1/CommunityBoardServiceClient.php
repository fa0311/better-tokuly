<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Community\V1\ClosePollRequest;
use Tokuly\Sdk\Generated\Community\V1\ClosePollResponse;
use Tokuly\Sdk\Generated\Community\V1\CreateChannelRequest;
use Tokuly\Sdk\Generated\Community\V1\CreateChannelResponse;
use Tokuly\Sdk\Generated\Community\V1\CreateReplyRequest;
use Tokuly\Sdk\Generated\Community\V1\CreateReplyResponse;
use Tokuly\Sdk\Generated\Community\V1\CreateThreadRequest;
use Tokuly\Sdk\Generated\Community\V1\CreateThreadResponse;
use Tokuly\Sdk\Generated\Community\V1\DeleteChannelRequest;
use Tokuly\Sdk\Generated\Community\V1\DeleteChannelResponse;
use Tokuly\Sdk\Generated\Community\V1\DeleteReplyRequest;
use Tokuly\Sdk\Generated\Community\V1\DeleteReplyResponse;
use Tokuly\Sdk\Generated\Community\V1\DeleteThreadRequest;
use Tokuly\Sdk\Generated\Community\V1\DeleteThreadResponse;
use Tokuly\Sdk\Generated\Community\V1\GetReplyRequest;
use Tokuly\Sdk\Generated\Community\V1\GetReplyResponse;
use Tokuly\Sdk\Generated\Community\V1\GetThreadRequest;
use Tokuly\Sdk\Generated\Community\V1\GetThreadResponse;
use Tokuly\Sdk\Generated\Community\V1\ListAnnouncementsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListAnnouncementsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListChannelsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListChannelsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListFollowedThreadsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListFollowedThreadsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListRepliesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListRepliesResponse;
use Tokuly\Sdk\Generated\Community\V1\ListThreadsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListThreadsResponse;
use Tokuly\Sdk\Generated\Community\V1\LockThreadRequest;
use Tokuly\Sdk\Generated\Community\V1\LockThreadResponse;
use Tokuly\Sdk\Generated\Community\V1\MarkReadRequest;
use Tokuly\Sdk\Generated\Community\V1\MarkReadResponse;
use Tokuly\Sdk\Generated\Community\V1\PinThreadRequest;
use Tokuly\Sdk\Generated\Community\V1\PinThreadResponse;
use Tokuly\Sdk\Generated\Community\V1\ReorderChannelsRequest;
use Tokuly\Sdk\Generated\Community\V1\ReorderChannelsResponse;
use Tokuly\Sdk\Generated\Community\V1\SetAnnouncementRequest;
use Tokuly\Sdk\Generated\Community\V1\SetAnnouncementResponse;
use Tokuly\Sdk\Generated\Community\V1\SetThreadFollowRequest;
use Tokuly\Sdk\Generated\Community\V1\SetThreadFollowResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateChannelRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateChannelResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateReplyRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateReplyResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateThreadRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateThreadResponse;
use Tokuly\Sdk\Generated\Community\V1\VotePollRequest;
use Tokuly\Sdk\Generated\Community\V1\VotePollResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.community.v1.CommunityBoardService`.
 */
final class CommunityBoardServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.community.v1.CommunityBoardService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateChannel' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/CreateChannel', 'request' => CreateChannelRequest::class, 'response' => CreateChannelResponse::class],
        'UpdateChannel' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/UpdateChannel', 'request' => UpdateChannelRequest::class, 'response' => UpdateChannelResponse::class],
        'DeleteChannel' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/DeleteChannel', 'request' => DeleteChannelRequest::class, 'response' => DeleteChannelResponse::class],
        'ReorderChannels' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ReorderChannels', 'request' => ReorderChannelsRequest::class, 'response' => ReorderChannelsResponse::class],
        'ListChannels' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ListChannels', 'request' => ListChannelsRequest::class, 'response' => ListChannelsResponse::class],
        'CreateThread' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/CreateThread', 'request' => CreateThreadRequest::class, 'response' => CreateThreadResponse::class],
        'GetThread' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/GetThread', 'request' => GetThreadRequest::class, 'response' => GetThreadResponse::class],
        'UpdateThread' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/UpdateThread', 'request' => UpdateThreadRequest::class, 'response' => UpdateThreadResponse::class],
        'DeleteThread' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/DeleteThread', 'request' => DeleteThreadRequest::class, 'response' => DeleteThreadResponse::class],
        'ListThreads' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ListThreads', 'request' => ListThreadsRequest::class, 'response' => ListThreadsResponse::class],
        'ListAnnouncements' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ListAnnouncements', 'request' => ListAnnouncementsRequest::class, 'response' => ListAnnouncementsResponse::class],
        'ListFollowedThreads' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ListFollowedThreads', 'request' => ListFollowedThreadsRequest::class, 'response' => ListFollowedThreadsResponse::class],
        'PinThread' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/PinThread', 'request' => PinThreadRequest::class, 'response' => PinThreadResponse::class],
        'LockThread' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/LockThread', 'request' => LockThreadRequest::class, 'response' => LockThreadResponse::class],
        'SetAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/SetAnnouncement', 'request' => SetAnnouncementRequest::class, 'response' => SetAnnouncementResponse::class],
        'SetThreadFollow' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/SetThreadFollow', 'request' => SetThreadFollowRequest::class, 'response' => SetThreadFollowResponse::class],
        'MarkRead' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/MarkRead', 'request' => MarkReadRequest::class, 'response' => MarkReadResponse::class],
        'VotePoll' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/VotePoll', 'request' => VotePollRequest::class, 'response' => VotePollResponse::class],
        'ClosePoll' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ClosePoll', 'request' => ClosePollRequest::class, 'response' => ClosePollResponse::class],
        'CreateReply' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/CreateReply', 'request' => CreateReplyRequest::class, 'response' => CreateReplyResponse::class],
        'GetReply' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/GetReply', 'request' => GetReplyRequest::class, 'response' => GetReplyResponse::class],
        'UpdateReply' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/UpdateReply', 'request' => UpdateReplyRequest::class, 'response' => UpdateReplyResponse::class],
        'DeleteReply' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/DeleteReply', 'request' => DeleteReplyRequest::class, 'response' => DeleteReplyResponse::class],
        'ListReplies' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityBoardService/ListReplies', 'request' => ListRepliesRequest::class, 'response' => ListRepliesResponse::class],
    ];

    /**
     * @param CreateChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createChannel(CreateChannelRequest|array $request, array $headers = []): CreateChannelResponse
    {
        return $this->callUnary('CreateChannel', $request, CreateChannelRequest::class, CreateChannelResponse::class, $headers);
    }

    /**
     * @param UpdateChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateChannel(UpdateChannelRequest|array $request, array $headers = []): UpdateChannelResponse
    {
        return $this->callUnary('UpdateChannel', $request, UpdateChannelRequest::class, UpdateChannelResponse::class, $headers);
    }

    /**
     * @param DeleteChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteChannel(DeleteChannelRequest|array $request, array $headers = []): DeleteChannelResponse
    {
        return $this->callUnary('DeleteChannel', $request, DeleteChannelRequest::class, DeleteChannelResponse::class, $headers);
    }

    /**
     * @param ReorderChannelsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderChannels(ReorderChannelsRequest|array $request, array $headers = []): ReorderChannelsResponse
    {
        return $this->callUnary('ReorderChannels', $request, ReorderChannelsRequest::class, ReorderChannelsResponse::class, $headers);
    }

    /**
     * @param ListChannelsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChannels(ListChannelsRequest|array $request, array $headers = []): ListChannelsResponse
    {
        return $this->callUnary('ListChannels', $request, ListChannelsRequest::class, ListChannelsResponse::class, $headers);
    }

    /**
     * @param CreateThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createThread(CreateThreadRequest|array $request, array $headers = []): CreateThreadResponse
    {
        return $this->callUnary('CreateThread', $request, CreateThreadRequest::class, CreateThreadResponse::class, $headers);
    }

    /**
     * @param GetThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getThread(GetThreadRequest|array $request, array $headers = []): GetThreadResponse
    {
        return $this->callUnary('GetThread', $request, GetThreadRequest::class, GetThreadResponse::class, $headers);
    }

    /**
     * @param UpdateThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateThread(UpdateThreadRequest|array $request, array $headers = []): UpdateThreadResponse
    {
        return $this->callUnary('UpdateThread', $request, UpdateThreadRequest::class, UpdateThreadResponse::class, $headers);
    }

    /**
     * @param DeleteThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteThread(DeleteThreadRequest|array $request, array $headers = []): DeleteThreadResponse
    {
        return $this->callUnary('DeleteThread', $request, DeleteThreadRequest::class, DeleteThreadResponse::class, $headers);
    }

    /**
     * @param ListThreadsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listThreads(ListThreadsRequest|array $request, array $headers = []): ListThreadsResponse
    {
        return $this->callUnary('ListThreads', $request, ListThreadsRequest::class, ListThreadsResponse::class, $headers);
    }

    /**
     * @param ListAnnouncementsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAnnouncements(ListAnnouncementsRequest|array $request, array $headers = []): ListAnnouncementsResponse
    {
        return $this->callUnary('ListAnnouncements', $request, ListAnnouncementsRequest::class, ListAnnouncementsResponse::class, $headers);
    }

    /**
     * @param ListFollowedThreadsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFollowedThreads(ListFollowedThreadsRequest|array $request, array $headers = []): ListFollowedThreadsResponse
    {
        return $this->callUnary('ListFollowedThreads', $request, ListFollowedThreadsRequest::class, ListFollowedThreadsResponse::class, $headers);
    }

    /**
     * @param PinThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinThread(PinThreadRequest|array $request, array $headers = []): PinThreadResponse
    {
        return $this->callUnary('PinThread', $request, PinThreadRequest::class, PinThreadResponse::class, $headers);
    }

    /**
     * @param LockThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function lockThread(LockThreadRequest|array $request, array $headers = []): LockThreadResponse
    {
        return $this->callUnary('LockThread', $request, LockThreadRequest::class, LockThreadResponse::class, $headers);
    }

    /**
     * @param SetAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setAnnouncement(SetAnnouncementRequest|array $request, array $headers = []): SetAnnouncementResponse
    {
        return $this->callUnary('SetAnnouncement', $request, SetAnnouncementRequest::class, SetAnnouncementResponse::class, $headers);
    }

    /**
     * @param SetThreadFollowRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setThreadFollow(SetThreadFollowRequest|array $request, array $headers = []): SetThreadFollowResponse
    {
        return $this->callUnary('SetThreadFollow', $request, SetThreadFollowRequest::class, SetThreadFollowResponse::class, $headers);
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
     * @param VotePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function votePoll(VotePollRequest|array $request, array $headers = []): VotePollResponse
    {
        return $this->callUnary('VotePoll', $request, VotePollRequest::class, VotePollResponse::class, $headers);
    }

    /**
     * @param ClosePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function closePoll(ClosePollRequest|array $request, array $headers = []): ClosePollResponse
    {
        return $this->callUnary('ClosePoll', $request, ClosePollRequest::class, ClosePollResponse::class, $headers);
    }

    /**
     * @param CreateReplyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createReply(CreateReplyRequest|array $request, array $headers = []): CreateReplyResponse
    {
        return $this->callUnary('CreateReply', $request, CreateReplyRequest::class, CreateReplyResponse::class, $headers);
    }

    /**
     * @param GetReplyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getReply(GetReplyRequest|array $request, array $headers = []): GetReplyResponse
    {
        return $this->callUnary('GetReply', $request, GetReplyRequest::class, GetReplyResponse::class, $headers);
    }

    /**
     * @param UpdateReplyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateReply(UpdateReplyRequest|array $request, array $headers = []): UpdateReplyResponse
    {
        return $this->callUnary('UpdateReply', $request, UpdateReplyRequest::class, UpdateReplyResponse::class, $headers);
    }

    /**
     * @param DeleteReplyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteReply(DeleteReplyRequest|array $request, array $headers = []): DeleteReplyResponse
    {
        return $this->callUnary('DeleteReply', $request, DeleteReplyRequest::class, DeleteReplyResponse::class, $headers);
    }

    /**
     * @param ListRepliesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReplies(ListRepliesRequest|array $request, array $headers = []): ListRepliesResponse
    {
        return $this->callUnary('ListReplies', $request, ListRepliesRequest::class, ListRepliesResponse::class, $headers);
    }
}
