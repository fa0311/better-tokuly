<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Shorts\V1\BatchGetShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\BatchGetShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\CreateShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\CreateShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\DeleteShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\DeleteShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\GetShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListLikedShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListLikedShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListMyShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListMyShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListRemixesRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListRemixesResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListSavedShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListSavedShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\PinShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\PinShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\SaveShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\SaveShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ShareShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ShareShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\UnpinShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\UnpinShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\UnsaveShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\UnsaveShortResponse;
use Tokuly\Sdk\Generated\Shorts\V1\UpdateShortRequest;
use Tokuly\Sdk\Generated\Shorts\V1\UpdateShortResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.shorts.v1.ShortService`.
 */
final class ShortServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.shorts.v1.ShortService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/CreateShort', 'request' => CreateShortRequest::class, 'response' => CreateShortResponse::class],
        'UpdateShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/UpdateShort', 'request' => UpdateShortRequest::class, 'response' => UpdateShortResponse::class],
        'DeleteShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/DeleteShort', 'request' => DeleteShortRequest::class, 'response' => DeleteShortResponse::class],
        'GetShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/GetShort', 'request' => GetShortRequest::class, 'response' => GetShortResponse::class],
        'BatchGetShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/BatchGetShorts', 'request' => BatchGetShortsRequest::class, 'response' => BatchGetShortsResponse::class],
        'ListMyShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/ListMyShorts', 'request' => ListMyShortsRequest::class, 'response' => ListMyShortsResponse::class],
        'PinShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/PinShort', 'request' => PinShortRequest::class, 'response' => PinShortResponse::class],
        'UnpinShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/UnpinShort', 'request' => UnpinShortRequest::class, 'response' => UnpinShortResponse::class],
        'SaveShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/SaveShort', 'request' => SaveShortRequest::class, 'response' => SaveShortResponse::class],
        'UnsaveShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/UnsaveShort', 'request' => UnsaveShortRequest::class, 'response' => UnsaveShortResponse::class],
        'ListSavedShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/ListSavedShorts', 'request' => ListSavedShortsRequest::class, 'response' => ListSavedShortsResponse::class],
        'ListLikedShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/ListLikedShorts', 'request' => ListLikedShortsRequest::class, 'response' => ListLikedShortsResponse::class],
        'ShareShort' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/ShareShort', 'request' => ShareShortRequest::class, 'response' => ShareShortResponse::class],
        'ListRemixes' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortService/ListRemixes', 'request' => ListRemixesRequest::class, 'response' => ListRemixesResponse::class],
    ];

    /**
     * @param CreateShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createShort(CreateShortRequest|array $request, array $headers = []): CreateShortResponse
    {
        return $this->callUnary('CreateShort', $request, CreateShortRequest::class, CreateShortResponse::class, $headers);
    }

    /**
     * @param UpdateShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateShort(UpdateShortRequest|array $request, array $headers = []): UpdateShortResponse
    {
        return $this->callUnary('UpdateShort', $request, UpdateShortRequest::class, UpdateShortResponse::class, $headers);
    }

    /**
     * @param DeleteShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteShort(DeleteShortRequest|array $request, array $headers = []): DeleteShortResponse
    {
        return $this->callUnary('DeleteShort', $request, DeleteShortRequest::class, DeleteShortResponse::class, $headers);
    }

    /**
     * @param GetShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getShort(GetShortRequest|array $request, array $headers = []): GetShortResponse
    {
        return $this->callUnary('GetShort', $request, GetShortRequest::class, GetShortResponse::class, $headers);
    }

    /**
     * @param BatchGetShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function batchGetShorts(BatchGetShortsRequest|array $request, array $headers = []): BatchGetShortsResponse
    {
        return $this->callUnary('BatchGetShorts', $request, BatchGetShortsRequest::class, BatchGetShortsResponse::class, $headers);
    }

    /**
     * @param ListMyShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyShorts(ListMyShortsRequest|array $request, array $headers = []): ListMyShortsResponse
    {
        return $this->callUnary('ListMyShorts', $request, ListMyShortsRequest::class, ListMyShortsResponse::class, $headers);
    }

    /**
     * @param PinShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinShort(PinShortRequest|array $request, array $headers = []): PinShortResponse
    {
        return $this->callUnary('PinShort', $request, PinShortRequest::class, PinShortResponse::class, $headers);
    }

    /**
     * @param UnpinShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpinShort(UnpinShortRequest|array $request, array $headers = []): UnpinShortResponse
    {
        return $this->callUnary('UnpinShort', $request, UnpinShortRequest::class, UnpinShortResponse::class, $headers);
    }

    /**
     * @param SaveShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function saveShort(SaveShortRequest|array $request, array $headers = []): SaveShortResponse
    {
        return $this->callUnary('SaveShort', $request, SaveShortRequest::class, SaveShortResponse::class, $headers);
    }

    /**
     * @param UnsaveShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unsaveShort(UnsaveShortRequest|array $request, array $headers = []): UnsaveShortResponse
    {
        return $this->callUnary('UnsaveShort', $request, UnsaveShortRequest::class, UnsaveShortResponse::class, $headers);
    }

    /**
     * @param ListSavedShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSavedShorts(ListSavedShortsRequest|array $request, array $headers = []): ListSavedShortsResponse
    {
        return $this->callUnary('ListSavedShorts', $request, ListSavedShortsRequest::class, ListSavedShortsResponse::class, $headers);
    }

    /**
     * @param ListLikedShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLikedShorts(ListLikedShortsRequest|array $request, array $headers = []): ListLikedShortsResponse
    {
        return $this->callUnary('ListLikedShorts', $request, ListLikedShortsRequest::class, ListLikedShortsResponse::class, $headers);
    }

    /**
     * @param ShareShortRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function shareShort(ShareShortRequest|array $request, array $headers = []): ShareShortResponse
    {
        return $this->callUnary('ShareShort', $request, ShareShortRequest::class, ShareShortResponse::class, $headers);
    }

    /**
     * @param ListRemixesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRemixes(ListRemixesRequest|array $request, array $headers = []): ListRemixesResponse
    {
        return $this->callUnary('ListRemixes', $request, ListRemixesRequest::class, ListRemixesResponse::class, $headers);
    }
}
