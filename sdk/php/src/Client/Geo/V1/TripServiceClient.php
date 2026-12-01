<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\EndTripRequest;
use Tokuly\Sdk\Generated\Geo\V1\EndTripResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetDirectionsRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetDirectionsResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetTripRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetTripResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListActiveTripsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListActiveTripsResponse;
use Tokuly\Sdk\Generated\Geo\V1\StartTripRequest;
use Tokuly\Sdk\Generated\Geo\V1\StartTripResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.TripService`.
 */
final class TripServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.TripService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'StartTrip' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.TripService/StartTrip', 'request' => StartTripRequest::class, 'response' => StartTripResponse::class],
        'EndTrip' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.TripService/EndTrip', 'request' => EndTripRequest::class, 'response' => EndTripResponse::class],
        'GetTrip' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.TripService/GetTrip', 'request' => GetTripRequest::class, 'response' => GetTripResponse::class],
        'ListActiveTrips' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.TripService/ListActiveTrips', 'request' => ListActiveTripsRequest::class, 'response' => ListActiveTripsResponse::class],
        'GetDirections' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.TripService/GetDirections', 'request' => GetDirectionsRequest::class, 'response' => GetDirectionsResponse::class],
    ];

    /**
     * @param StartTripRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startTrip(StartTripRequest|array $request, array $headers = []): StartTripResponse
    {
        return $this->callUnary('StartTrip', $request, StartTripRequest::class, StartTripResponse::class, $headers);
    }

    /**
     * @param EndTripRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function endTrip(EndTripRequest|array $request, array $headers = []): EndTripResponse
    {
        return $this->callUnary('EndTrip', $request, EndTripRequest::class, EndTripResponse::class, $headers);
    }

    /**
     * @param GetTripRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getTrip(GetTripRequest|array $request, array $headers = []): GetTripResponse
    {
        return $this->callUnary('GetTrip', $request, GetTripRequest::class, GetTripResponse::class, $headers);
    }

    /**
     * @param ListActiveTripsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listActiveTrips(ListActiveTripsRequest|array $request, array $headers = []): ListActiveTripsResponse
    {
        return $this->callUnary('ListActiveTrips', $request, ListActiveTripsRequest::class, ListActiveTripsResponse::class, $headers);
    }

    /**
     * @param GetDirectionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDirections(GetDirectionsRequest|array $request, array $headers = []): GetDirectionsResponse
    {
        return $this->callUnary('GetDirections', $request, GetDirectionsRequest::class, GetDirectionsResponse::class, $headers);
    }
}
