<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Live\V1\GetGiftTiersRequest;
use Tokuly\Sdk\Generated\Live\V1\GetGiftTiersResponse;
use Tokuly\Sdk\Generated\Live\V1\ListReceivedGiftsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListReceivedGiftsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListSentGiftsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListSentGiftsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListTopSupportersRequest;
use Tokuly\Sdk\Generated\Live\V1\ListTopSupportersResponse;
use Tokuly\Sdk\Generated\Live\V1\SendGiftRequest;
use Tokuly\Sdk\Generated\Live\V1\SendGiftResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.live.v1.LiveGiftService`.
 */
final class LiveGiftServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.live.v1.LiveGiftService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetGiftTiers' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveGiftService/GetGiftTiers', 'request' => GetGiftTiersRequest::class, 'response' => GetGiftTiersResponse::class],
        'SendGift' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveGiftService/SendGift', 'request' => SendGiftRequest::class, 'response' => SendGiftResponse::class],
        'ListSentGifts' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveGiftService/ListSentGifts', 'request' => ListSentGiftsRequest::class, 'response' => ListSentGiftsResponse::class],
        'ListReceivedGifts' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveGiftService/ListReceivedGifts', 'request' => ListReceivedGiftsRequest::class, 'response' => ListReceivedGiftsResponse::class],
        'ListTopSupporters' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveGiftService/ListTopSupporters', 'request' => ListTopSupportersRequest::class, 'response' => ListTopSupportersResponse::class],
    ];

    /**
     * @param GetGiftTiersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getGiftTiers(GetGiftTiersRequest|array $request, array $headers = []): GetGiftTiersResponse
    {
        return $this->callUnary('GetGiftTiers', $request, GetGiftTiersRequest::class, GetGiftTiersResponse::class, $headers);
    }

    /**
     * @param SendGiftRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendGift(SendGiftRequest|array $request, array $headers = []): SendGiftResponse
    {
        return $this->callUnary('SendGift', $request, SendGiftRequest::class, SendGiftResponse::class, $headers);
    }

    /**
     * @param ListSentGiftsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSentGifts(ListSentGiftsRequest|array $request, array $headers = []): ListSentGiftsResponse
    {
        return $this->callUnary('ListSentGifts', $request, ListSentGiftsRequest::class, ListSentGiftsResponse::class, $headers);
    }

    /**
     * @param ListReceivedGiftsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReceivedGifts(ListReceivedGiftsRequest|array $request, array $headers = []): ListReceivedGiftsResponse
    {
        return $this->callUnary('ListReceivedGifts', $request, ListReceivedGiftsRequest::class, ListReceivedGiftsResponse::class, $headers);
    }

    /**
     * @param ListTopSupportersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTopSupporters(ListTopSupportersRequest|array $request, array $headers = []): ListTopSupportersResponse
    {
        return $this->callUnary('ListTopSupporters', $request, ListTopSupportersRequest::class, ListTopSupportersResponse::class, $headers);
    }
}
