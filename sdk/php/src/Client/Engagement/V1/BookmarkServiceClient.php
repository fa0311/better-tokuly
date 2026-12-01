<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Engagement\V1\AddBookmarkRequest;
use Tokuly\Sdk\Generated\Engagement\V1\AddBookmarkResponse;
use Tokuly\Sdk\Generated\Engagement\V1\CreateCollectionRequest;
use Tokuly\Sdk\Generated\Engagement\V1\CreateCollectionResponse;
use Tokuly\Sdk\Generated\Engagement\V1\DeleteCollectionRequest;
use Tokuly\Sdk\Generated\Engagement\V1\DeleteCollectionResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListBookmarksRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListBookmarksResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListCollectionsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListCollectionsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\RemoveBookmarkRequest;
use Tokuly\Sdk\Generated\Engagement\V1\RemoveBookmarkResponse;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateCollectionRequest;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateCollectionResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.engagement.v1.BookmarkService`.
 */
final class BookmarkServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.engagement.v1.BookmarkService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'AddBookmark' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/AddBookmark', 'request' => AddBookmarkRequest::class, 'response' => AddBookmarkResponse::class],
        'RemoveBookmark' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/RemoveBookmark', 'request' => RemoveBookmarkRequest::class, 'response' => RemoveBookmarkResponse::class],
        'ListBookmarks' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/ListBookmarks', 'request' => ListBookmarksRequest::class, 'response' => ListBookmarksResponse::class],
        'ListCollections' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/ListCollections', 'request' => ListCollectionsRequest::class, 'response' => ListCollectionsResponse::class],
        'CreateCollection' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/CreateCollection', 'request' => CreateCollectionRequest::class, 'response' => CreateCollectionResponse::class],
        'UpdateCollection' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/UpdateCollection', 'request' => UpdateCollectionRequest::class, 'response' => UpdateCollectionResponse::class],
        'DeleteCollection' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.BookmarkService/DeleteCollection', 'request' => DeleteCollectionRequest::class, 'response' => DeleteCollectionResponse::class],
    ];

    /**
     * @param AddBookmarkRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addBookmark(AddBookmarkRequest|array $request, array $headers = []): AddBookmarkResponse
    {
        return $this->callUnary('AddBookmark', $request, AddBookmarkRequest::class, AddBookmarkResponse::class, $headers);
    }

    /**
     * @param RemoveBookmarkRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeBookmark(RemoveBookmarkRequest|array $request, array $headers = []): RemoveBookmarkResponse
    {
        return $this->callUnary('RemoveBookmark', $request, RemoveBookmarkRequest::class, RemoveBookmarkResponse::class, $headers);
    }

    /**
     * @param ListBookmarksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBookmarks(ListBookmarksRequest|array $request, array $headers = []): ListBookmarksResponse
    {
        return $this->callUnary('ListBookmarks', $request, ListBookmarksRequest::class, ListBookmarksResponse::class, $headers);
    }

    /**
     * @param ListCollectionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCollections(ListCollectionsRequest|array $request, array $headers = []): ListCollectionsResponse
    {
        return $this->callUnary('ListCollections', $request, ListCollectionsRequest::class, ListCollectionsResponse::class, $headers);
    }

    /**
     * @param CreateCollectionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createCollection(CreateCollectionRequest|array $request, array $headers = []): CreateCollectionResponse
    {
        return $this->callUnary('CreateCollection', $request, CreateCollectionRequest::class, CreateCollectionResponse::class, $headers);
    }

    /**
     * @param UpdateCollectionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateCollection(UpdateCollectionRequest|array $request, array $headers = []): UpdateCollectionResponse
    {
        return $this->callUnary('UpdateCollection', $request, UpdateCollectionRequest::class, UpdateCollectionResponse::class, $headers);
    }

    /**
     * @param DeleteCollectionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteCollection(DeleteCollectionRequest|array $request, array $headers = []): DeleteCollectionResponse
    {
        return $this->callUnary('DeleteCollection', $request, DeleteCollectionRequest::class, DeleteCollectionResponse::class, $headers);
    }
}
