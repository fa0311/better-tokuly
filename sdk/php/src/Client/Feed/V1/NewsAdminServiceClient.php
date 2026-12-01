<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Feed\V1\CreateNewsSourceRequest;
use Tokuly\Sdk\Generated\Feed\V1\CreateNewsSourceResponse;
use Tokuly\Sdk\Generated\Feed\V1\DeleteNewsSourceRequest;
use Tokuly\Sdk\Generated\Feed\V1\DeleteNewsSourceResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListManagedNewsSourcesRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListManagedNewsSourcesResponse;
use Tokuly\Sdk\Generated\Feed\V1\RefreshNewsSourcesRequest;
use Tokuly\Sdk\Generated\Feed\V1\RefreshNewsSourcesResponse;
use Tokuly\Sdk\Generated\Feed\V1\RemoveNewsArticleRequest;
use Tokuly\Sdk\Generated\Feed\V1\RemoveNewsArticleResponse;
use Tokuly\Sdk\Generated\Feed\V1\UpdateNewsSourceRequest;
use Tokuly\Sdk\Generated\Feed\V1\UpdateNewsSourceResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.feed.v1.NewsAdminService`.
 */
final class NewsAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.feed.v1.NewsAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListManagedNewsSources' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsAdminService/ListManagedNewsSources', 'request' => ListManagedNewsSourcesRequest::class, 'response' => ListManagedNewsSourcesResponse::class],
        'CreateNewsSource' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsAdminService/CreateNewsSource', 'request' => CreateNewsSourceRequest::class, 'response' => CreateNewsSourceResponse::class],
        'UpdateNewsSource' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsAdminService/UpdateNewsSource', 'request' => UpdateNewsSourceRequest::class, 'response' => UpdateNewsSourceResponse::class],
        'DeleteNewsSource' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsAdminService/DeleteNewsSource', 'request' => DeleteNewsSourceRequest::class, 'response' => DeleteNewsSourceResponse::class],
        'RefreshNewsSources' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsAdminService/RefreshNewsSources', 'request' => RefreshNewsSourcesRequest::class, 'response' => RefreshNewsSourcesResponse::class],
        'RemoveNewsArticle' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsAdminService/RemoveNewsArticle', 'request' => RemoveNewsArticleRequest::class, 'response' => RemoveNewsArticleResponse::class],
    ];

    /**
     * @param ListManagedNewsSourcesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listManagedNewsSources(ListManagedNewsSourcesRequest|array $request, array $headers = []): ListManagedNewsSourcesResponse
    {
        return $this->callUnary('ListManagedNewsSources', $request, ListManagedNewsSourcesRequest::class, ListManagedNewsSourcesResponse::class, $headers);
    }

    /**
     * @param CreateNewsSourceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createNewsSource(CreateNewsSourceRequest|array $request, array $headers = []): CreateNewsSourceResponse
    {
        return $this->callUnary('CreateNewsSource', $request, CreateNewsSourceRequest::class, CreateNewsSourceResponse::class, $headers);
    }

    /**
     * @param UpdateNewsSourceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateNewsSource(UpdateNewsSourceRequest|array $request, array $headers = []): UpdateNewsSourceResponse
    {
        return $this->callUnary('UpdateNewsSource', $request, UpdateNewsSourceRequest::class, UpdateNewsSourceResponse::class, $headers);
    }

    /**
     * @param DeleteNewsSourceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteNewsSource(DeleteNewsSourceRequest|array $request, array $headers = []): DeleteNewsSourceResponse
    {
        return $this->callUnary('DeleteNewsSource', $request, DeleteNewsSourceRequest::class, DeleteNewsSourceResponse::class, $headers);
    }

    /**
     * @param RefreshNewsSourcesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function refreshNewsSources(RefreshNewsSourcesRequest|array $request, array $headers = []): RefreshNewsSourcesResponse
    {
        return $this->callUnary('RefreshNewsSources', $request, RefreshNewsSourcesRequest::class, RefreshNewsSourcesResponse::class, $headers);
    }

    /**
     * @param RemoveNewsArticleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeNewsArticle(RemoveNewsArticleRequest|array $request, array $headers = []): RemoveNewsArticleResponse
    {
        return $this->callUnary('RemoveNewsArticle', $request, RemoveNewsArticleRequest::class, RemoveNewsArticleResponse::class, $headers);
    }
}
