<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\AddPlaylistItemRequest;
use Tokuly\Sdk\Generated\Video\V1\AddPlaylistItemResponse;
use Tokuly\Sdk\Generated\Video\V1\CreatePlaylistRequest;
use Tokuly\Sdk\Generated\Video\V1\CreatePlaylistResponse;
use Tokuly\Sdk\Generated\Video\V1\DeletePlaylistRequest;
use Tokuly\Sdk\Generated\Video\V1\DeletePlaylistResponse;
use Tokuly\Sdk\Generated\Video\V1\GetPlaylistRequest;
use Tokuly\Sdk\Generated\Video\V1\GetPlaylistResponse;
use Tokuly\Sdk\Generated\Video\V1\ListChannelPlaylistsRequest;
use Tokuly\Sdk\Generated\Video\V1\ListChannelPlaylistsResponse;
use Tokuly\Sdk\Generated\Video\V1\ListMyPlaylistsRequest;
use Tokuly\Sdk\Generated\Video\V1\ListMyPlaylistsResponse;
use Tokuly\Sdk\Generated\Video\V1\ListPlaylistItemsRequest;
use Tokuly\Sdk\Generated\Video\V1\ListPlaylistItemsResponse;
use Tokuly\Sdk\Generated\Video\V1\MovePlaylistItemRequest;
use Tokuly\Sdk\Generated\Video\V1\MovePlaylistItemResponse;
use Tokuly\Sdk\Generated\Video\V1\RemovePlaylistItemRequest;
use Tokuly\Sdk\Generated\Video\V1\RemovePlaylistItemResponse;
use Tokuly\Sdk\Generated\Video\V1\UpdatePlaylistRequest;
use Tokuly\Sdk\Generated\Video\V1\UpdatePlaylistResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.PlaylistService`.
 */
final class PlaylistServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.PlaylistService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreatePlaylist' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/CreatePlaylist', 'request' => CreatePlaylistRequest::class, 'response' => CreatePlaylistResponse::class],
        'UpdatePlaylist' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/UpdatePlaylist', 'request' => UpdatePlaylistRequest::class, 'response' => UpdatePlaylistResponse::class],
        'DeletePlaylist' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/DeletePlaylist', 'request' => DeletePlaylistRequest::class, 'response' => DeletePlaylistResponse::class],
        'GetPlaylist' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/GetPlaylist', 'request' => GetPlaylistRequest::class, 'response' => GetPlaylistResponse::class],
        'ListMyPlaylists' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/ListMyPlaylists', 'request' => ListMyPlaylistsRequest::class, 'response' => ListMyPlaylistsResponse::class],
        'ListChannelPlaylists' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/ListChannelPlaylists', 'request' => ListChannelPlaylistsRequest::class, 'response' => ListChannelPlaylistsResponse::class],
        'ListPlaylistItems' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/ListPlaylistItems', 'request' => ListPlaylistItemsRequest::class, 'response' => ListPlaylistItemsResponse::class],
        'AddPlaylistItem' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/AddPlaylistItem', 'request' => AddPlaylistItemRequest::class, 'response' => AddPlaylistItemResponse::class],
        'RemovePlaylistItem' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/RemovePlaylistItem', 'request' => RemovePlaylistItemRequest::class, 'response' => RemovePlaylistItemResponse::class],
        'MovePlaylistItem' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaylistService/MovePlaylistItem', 'request' => MovePlaylistItemRequest::class, 'response' => MovePlaylistItemResponse::class],
    ];

    /**
     * @param CreatePlaylistRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPlaylist(CreatePlaylistRequest|array $request, array $headers = []): CreatePlaylistResponse
    {
        return $this->callUnary('CreatePlaylist', $request, CreatePlaylistRequest::class, CreatePlaylistResponse::class, $headers);
    }

    /**
     * @param UpdatePlaylistRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePlaylist(UpdatePlaylistRequest|array $request, array $headers = []): UpdatePlaylistResponse
    {
        return $this->callUnary('UpdatePlaylist', $request, UpdatePlaylistRequest::class, UpdatePlaylistResponse::class, $headers);
    }

    /**
     * @param DeletePlaylistRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePlaylist(DeletePlaylistRequest|array $request, array $headers = []): DeletePlaylistResponse
    {
        return $this->callUnary('DeletePlaylist', $request, DeletePlaylistRequest::class, DeletePlaylistResponse::class, $headers);
    }

    /**
     * @param GetPlaylistRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPlaylist(GetPlaylistRequest|array $request, array $headers = []): GetPlaylistResponse
    {
        return $this->callUnary('GetPlaylist', $request, GetPlaylistRequest::class, GetPlaylistResponse::class, $headers);
    }

    /**
     * @param ListMyPlaylistsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyPlaylists(ListMyPlaylistsRequest|array $request, array $headers = []): ListMyPlaylistsResponse
    {
        return $this->callUnary('ListMyPlaylists', $request, ListMyPlaylistsRequest::class, ListMyPlaylistsResponse::class, $headers);
    }

    /**
     * @param ListChannelPlaylistsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChannelPlaylists(ListChannelPlaylistsRequest|array $request, array $headers = []): ListChannelPlaylistsResponse
    {
        return $this->callUnary('ListChannelPlaylists', $request, ListChannelPlaylistsRequest::class, ListChannelPlaylistsResponse::class, $headers);
    }

    /**
     * @param ListPlaylistItemsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPlaylistItems(ListPlaylistItemsRequest|array $request, array $headers = []): ListPlaylistItemsResponse
    {
        return $this->callUnary('ListPlaylistItems', $request, ListPlaylistItemsRequest::class, ListPlaylistItemsResponse::class, $headers);
    }

    /**
     * @param AddPlaylistItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addPlaylistItem(AddPlaylistItemRequest|array $request, array $headers = []): AddPlaylistItemResponse
    {
        return $this->callUnary('AddPlaylistItem', $request, AddPlaylistItemRequest::class, AddPlaylistItemResponse::class, $headers);
    }

    /**
     * @param RemovePlaylistItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removePlaylistItem(RemovePlaylistItemRequest|array $request, array $headers = []): RemovePlaylistItemResponse
    {
        return $this->callUnary('RemovePlaylistItem', $request, RemovePlaylistItemRequest::class, RemovePlaylistItemResponse::class, $headers);
    }

    /**
     * @param MovePlaylistItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function movePlaylistItem(MovePlaylistItemRequest|array $request, array $headers = []): MovePlaylistItemResponse
    {
        return $this->callUnary('MovePlaylistItem', $request, MovePlaylistItemRequest::class, MovePlaylistItemResponse::class, $headers);
    }
}
