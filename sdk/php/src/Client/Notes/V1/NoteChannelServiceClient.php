<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\AddChannelModeratorRequest;
use Tokuly\Sdk\Generated\Notes\V1\AddChannelModeratorResponse;
use Tokuly\Sdk\Generated\Notes\V1\ArchiveChannelRequest;
use Tokuly\Sdk\Generated\Notes\V1\ArchiveChannelResponse;
use Tokuly\Sdk\Generated\Notes\V1\CreateChannelRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateChannelResponse;
use Tokuly\Sdk\Generated\Notes\V1\FollowChannelRequest;
use Tokuly\Sdk\Generated\Notes\V1\FollowChannelResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetChannelRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetChannelResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetChannelTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetChannelTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListChannelModeratorsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListChannelModeratorsResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListChannelsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListChannelsResponse;
use Tokuly\Sdk\Generated\Notes\V1\PinChannelNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\PinChannelNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\RemoveChannelModeratorRequest;
use Tokuly\Sdk\Generated\Notes\V1\RemoveChannelModeratorResponse;
use Tokuly\Sdk\Generated\Notes\V1\RemoveChannelNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\RemoveChannelNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\UnfollowChannelRequest;
use Tokuly\Sdk\Generated\Notes\V1\UnfollowChannelResponse;
use Tokuly\Sdk\Generated\Notes\V1\UnpinChannelNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\UnpinChannelNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\UpdateChannelRequest;
use Tokuly\Sdk\Generated\Notes\V1\UpdateChannelResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.NoteChannelService`.
 */
final class NoteChannelServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.NoteChannelService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateChannel' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/CreateChannel', 'request' => CreateChannelRequest::class, 'response' => CreateChannelResponse::class],
        'UpdateChannel' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/UpdateChannel', 'request' => UpdateChannelRequest::class, 'response' => UpdateChannelResponse::class],
        'ArchiveChannel' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/ArchiveChannel', 'request' => ArchiveChannelRequest::class, 'response' => ArchiveChannelResponse::class],
        'GetChannel' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/GetChannel', 'request' => GetChannelRequest::class, 'response' => GetChannelResponse::class],
        'ListChannels' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/ListChannels', 'request' => ListChannelsRequest::class, 'response' => ListChannelsResponse::class],
        'FollowChannel' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/FollowChannel', 'request' => FollowChannelRequest::class, 'response' => FollowChannelResponse::class],
        'UnfollowChannel' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/UnfollowChannel', 'request' => UnfollowChannelRequest::class, 'response' => UnfollowChannelResponse::class],
        'AddChannelModerator' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/AddChannelModerator', 'request' => AddChannelModeratorRequest::class, 'response' => AddChannelModeratorResponse::class],
        'RemoveChannelModerator' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/RemoveChannelModerator', 'request' => RemoveChannelModeratorRequest::class, 'response' => RemoveChannelModeratorResponse::class],
        'ListChannelModerators' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/ListChannelModerators', 'request' => ListChannelModeratorsRequest::class, 'response' => ListChannelModeratorsResponse::class],
        'PinChannelNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/PinChannelNote', 'request' => PinChannelNoteRequest::class, 'response' => PinChannelNoteResponse::class],
        'UnpinChannelNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/UnpinChannelNote', 'request' => UnpinChannelNoteRequest::class, 'response' => UnpinChannelNoteResponse::class],
        'RemoveChannelNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/RemoveChannelNote', 'request' => RemoveChannelNoteRequest::class, 'response' => RemoveChannelNoteResponse::class],
        'GetChannelTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteChannelService/GetChannelTimeline', 'request' => GetChannelTimelineRequest::class, 'response' => GetChannelTimelineResponse::class],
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
     * @param ArchiveChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function archiveChannel(ArchiveChannelRequest|array $request, array $headers = []): ArchiveChannelResponse
    {
        return $this->callUnary('ArchiveChannel', $request, ArchiveChannelRequest::class, ArchiveChannelResponse::class, $headers);
    }

    /**
     * @param GetChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getChannel(GetChannelRequest|array $request, array $headers = []): GetChannelResponse
    {
        return $this->callUnary('GetChannel', $request, GetChannelRequest::class, GetChannelResponse::class, $headers);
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
     * @param FollowChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function followChannel(FollowChannelRequest|array $request, array $headers = []): FollowChannelResponse
    {
        return $this->callUnary('FollowChannel', $request, FollowChannelRequest::class, FollowChannelResponse::class, $headers);
    }

    /**
     * @param UnfollowChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unfollowChannel(UnfollowChannelRequest|array $request, array $headers = []): UnfollowChannelResponse
    {
        return $this->callUnary('UnfollowChannel', $request, UnfollowChannelRequest::class, UnfollowChannelResponse::class, $headers);
    }

    /**
     * @param AddChannelModeratorRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addChannelModerator(AddChannelModeratorRequest|array $request, array $headers = []): AddChannelModeratorResponse
    {
        return $this->callUnary('AddChannelModerator', $request, AddChannelModeratorRequest::class, AddChannelModeratorResponse::class, $headers);
    }

    /**
     * @param RemoveChannelModeratorRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeChannelModerator(RemoveChannelModeratorRequest|array $request, array $headers = []): RemoveChannelModeratorResponse
    {
        return $this->callUnary('RemoveChannelModerator', $request, RemoveChannelModeratorRequest::class, RemoveChannelModeratorResponse::class, $headers);
    }

    /**
     * @param ListChannelModeratorsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChannelModerators(ListChannelModeratorsRequest|array $request, array $headers = []): ListChannelModeratorsResponse
    {
        return $this->callUnary('ListChannelModerators', $request, ListChannelModeratorsRequest::class, ListChannelModeratorsResponse::class, $headers);
    }

    /**
     * @param PinChannelNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinChannelNote(PinChannelNoteRequest|array $request, array $headers = []): PinChannelNoteResponse
    {
        return $this->callUnary('PinChannelNote', $request, PinChannelNoteRequest::class, PinChannelNoteResponse::class, $headers);
    }

    /**
     * @param UnpinChannelNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpinChannelNote(UnpinChannelNoteRequest|array $request, array $headers = []): UnpinChannelNoteResponse
    {
        return $this->callUnary('UnpinChannelNote', $request, UnpinChannelNoteRequest::class, UnpinChannelNoteResponse::class, $headers);
    }

    /**
     * @param RemoveChannelNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeChannelNote(RemoveChannelNoteRequest|array $request, array $headers = []): RemoveChannelNoteResponse
    {
        return $this->callUnary('RemoveChannelNote', $request, RemoveChannelNoteRequest::class, RemoveChannelNoteResponse::class, $headers);
    }

    /**
     * @param GetChannelTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getChannelTimeline(GetChannelTimelineRequest|array $request, array $headers = []): GetChannelTimelineResponse
    {
        return $this->callUnary('GetChannelTimeline', $request, GetChannelTimelineRequest::class, GetChannelTimelineResponse::class, $headers);
    }
}
