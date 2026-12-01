<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Stamp\V1\GetPackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\GetPackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\GetStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\GetStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\GetStoreHomeRequest;
use Tokuly\Sdk\Generated\Stamp\V1\GetStoreHomeResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListCreatorPacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListCreatorPacksResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListPopularTagsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListPopularTagsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListStorePacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListStorePacksResponse;
use Tokuly\Sdk\Generated\Stamp\V1\SearchPacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\SearchPacksResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.stamp.v1.StampStoreService`.
 */
final class StampStoreServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.stamp.v1.StampStoreService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetStoreHome' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/GetStoreHome', 'request' => GetStoreHomeRequest::class, 'response' => GetStoreHomeResponse::class],
        'ListStorePacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/ListStorePacks', 'request' => ListStorePacksRequest::class, 'response' => ListStorePacksResponse::class],
        'SearchPacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/SearchPacks', 'request' => SearchPacksRequest::class, 'response' => SearchPacksResponse::class],
        'ListPopularTags' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/ListPopularTags', 'request' => ListPopularTagsRequest::class, 'response' => ListPopularTagsResponse::class],
        'ListCreatorPacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/ListCreatorPacks', 'request' => ListCreatorPacksRequest::class, 'response' => ListCreatorPacksResponse::class],
        'GetPack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/GetPack', 'request' => GetPackRequest::class, 'response' => GetPackResponse::class],
        'GetStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStoreService/GetStamp', 'request' => GetStampRequest::class, 'response' => GetStampResponse::class],
    ];

    /**
     * @param GetStoreHomeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStoreHome(GetStoreHomeRequest|array $request, array $headers = []): GetStoreHomeResponse
    {
        return $this->callUnary('GetStoreHome', $request, GetStoreHomeRequest::class, GetStoreHomeResponse::class, $headers);
    }

    /**
     * @param ListStorePacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStorePacks(ListStorePacksRequest|array $request, array $headers = []): ListStorePacksResponse
    {
        return $this->callUnary('ListStorePacks', $request, ListStorePacksRequest::class, ListStorePacksResponse::class, $headers);
    }

    /**
     * @param SearchPacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchPacks(SearchPacksRequest|array $request, array $headers = []): SearchPacksResponse
    {
        return $this->callUnary('SearchPacks', $request, SearchPacksRequest::class, SearchPacksResponse::class, $headers);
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
     * @param ListCreatorPacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCreatorPacks(ListCreatorPacksRequest|array $request, array $headers = []): ListCreatorPacksResponse
    {
        return $this->callUnary('ListCreatorPacks', $request, ListCreatorPacksRequest::class, ListCreatorPacksResponse::class, $headers);
    }

    /**
     * @param GetPackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPack(GetPackRequest|array $request, array $headers = []): GetPackResponse
    {
        return $this->callUnary('GetPack', $request, GetPackRequest::class, GetPackResponse::class, $headers);
    }

    /**
     * @param GetStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStamp(GetStampRequest|array $request, array $headers = []): GetStampResponse
    {
        return $this->callUnary('GetStamp', $request, GetStampRequest::class, GetStampResponse::class, $headers);
    }
}
