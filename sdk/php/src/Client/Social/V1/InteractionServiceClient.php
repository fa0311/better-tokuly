<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Social\V1\AckMapReactionsRequest;
use Tokuly\Sdk\Generated\Social\V1\AckMapReactionsResponse;
use Tokuly\Sdk\Generated\Social\V1\BumpRequest;
use Tokuly\Sdk\Generated\Social\V1\BumpResponse;
use Tokuly\Sdk\Generated\Social\V1\BuzzRequest;
use Tokuly\Sdk\Generated\Social\V1\BuzzResponse;
use Tokuly\Sdk\Generated\Social\V1\GetMapViewsRequest;
use Tokuly\Sdk\Generated\Social\V1\GetMapViewsResponse;
use Tokuly\Sdk\Generated\Social\V1\KnockRequest;
use Tokuly\Sdk\Generated\Social\V1\KnockResponse;
use Tokuly\Sdk\Generated\Social\V1\ListBumpsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListBumpsResponse;
use Tokuly\Sdk\Generated\Social\V1\ListPendingMapReactionsRequest;
use Tokuly\Sdk\Generated\Social\V1\ListPendingMapReactionsResponse;
use Tokuly\Sdk\Generated\Social\V1\RecordMapViewRequest;
use Tokuly\Sdk\Generated\Social\V1\RecordMapViewResponse;
use Tokuly\Sdk\Generated\Social\V1\SendMapReactionRequest;
use Tokuly\Sdk\Generated\Social\V1\SendMapReactionResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.social.v1.InteractionService`.
 */
final class InteractionServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.social.v1.InteractionService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'Bump' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/Bump', 'request' => BumpRequest::class, 'response' => BumpResponse::class],
        'ListBumps' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/ListBumps', 'request' => ListBumpsRequest::class, 'response' => ListBumpsResponse::class],
        'Buzz' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/Buzz', 'request' => BuzzRequest::class, 'response' => BuzzResponse::class],
        'Knock' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/Knock', 'request' => KnockRequest::class, 'response' => KnockResponse::class],
        'SendMapReaction' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/SendMapReaction', 'request' => SendMapReactionRequest::class, 'response' => SendMapReactionResponse::class],
        'ListPendingMapReactions' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/ListPendingMapReactions', 'request' => ListPendingMapReactionsRequest::class, 'response' => ListPendingMapReactionsResponse::class],
        'AckMapReactions' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/AckMapReactions', 'request' => AckMapReactionsRequest::class, 'response' => AckMapReactionsResponse::class],
        'RecordMapView' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/RecordMapView', 'request' => RecordMapViewRequest::class, 'response' => RecordMapViewResponse::class],
        'GetMapViews' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.InteractionService/GetMapViews', 'request' => GetMapViewsRequest::class, 'response' => GetMapViewsResponse::class],
    ];

    /**
     * @param BumpRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function bump(BumpRequest|array $request, array $headers = []): BumpResponse
    {
        return $this->callUnary('Bump', $request, BumpRequest::class, BumpResponse::class, $headers);
    }

    /**
     * @param ListBumpsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBumps(ListBumpsRequest|array $request, array $headers = []): ListBumpsResponse
    {
        return $this->callUnary('ListBumps', $request, ListBumpsRequest::class, ListBumpsResponse::class, $headers);
    }

    /**
     * @param BuzzRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function buzz(BuzzRequest|array $request, array $headers = []): BuzzResponse
    {
        return $this->callUnary('Buzz', $request, BuzzRequest::class, BuzzResponse::class, $headers);
    }

    /**
     * @param KnockRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function knock(KnockRequest|array $request, array $headers = []): KnockResponse
    {
        return $this->callUnary('Knock', $request, KnockRequest::class, KnockResponse::class, $headers);
    }

    /**
     * @param SendMapReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendMapReaction(SendMapReactionRequest|array $request, array $headers = []): SendMapReactionResponse
    {
        return $this->callUnary('SendMapReaction', $request, SendMapReactionRequest::class, SendMapReactionResponse::class, $headers);
    }

    /**
     * @param ListPendingMapReactionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPendingMapReactions(ListPendingMapReactionsRequest|array $request, array $headers = []): ListPendingMapReactionsResponse
    {
        return $this->callUnary('ListPendingMapReactions', $request, ListPendingMapReactionsRequest::class, ListPendingMapReactionsResponse::class, $headers);
    }

    /**
     * @param AckMapReactionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function ackMapReactions(AckMapReactionsRequest|array $request, array $headers = []): AckMapReactionsResponse
    {
        return $this->callUnary('AckMapReactions', $request, AckMapReactionsRequest::class, AckMapReactionsResponse::class, $headers);
    }

    /**
     * @param RecordMapViewRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recordMapView(RecordMapViewRequest|array $request, array $headers = []): RecordMapViewResponse
    {
        return $this->callUnary('RecordMapView', $request, RecordMapViewRequest::class, RecordMapViewResponse::class, $headers);
    }

    /**
     * @param GetMapViewsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMapViews(GetMapViewsRequest|array $request, array $headers = []): GetMapViewsResponse
    {
        return $this->callUnary('GetMapViews', $request, GetMapViewsRequest::class, GetMapViewsResponse::class, $headers);
    }
}
