<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\DeleteHistoryRequest;
use Tokuly\Sdk\Generated\Geo\V1\DeleteHistoryResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetDayRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetDayResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetRouteRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetRouteResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetStatsRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetStatsResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListActiveDaysRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListActiveDaysResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListNightsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListNightsResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListVisitsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListVisitsResponse;
use Tokuly\Sdk\Generated\Geo\V1\SetDayMemoRequest;
use Tokuly\Sdk\Generated\Geo\V1\SetDayMemoResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.HistoryService`.
 */
final class HistoryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.HistoryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListVisits' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/ListVisits', 'request' => ListVisitsRequest::class, 'response' => ListVisitsResponse::class],
        'ListActiveDays' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/ListActiveDays', 'request' => ListActiveDaysRequest::class, 'response' => ListActiveDaysResponse::class],
        'GetDay' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/GetDay', 'request' => GetDayRequest::class, 'response' => GetDayResponse::class],
        'GetRoute' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/GetRoute', 'request' => GetRouteRequest::class, 'response' => GetRouteResponse::class],
        'SetDayMemo' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/SetDayMemo', 'request' => SetDayMemoRequest::class, 'response' => SetDayMemoResponse::class],
        'ListNights' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/ListNights', 'request' => ListNightsRequest::class, 'response' => ListNightsResponse::class],
        'GetStats' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/GetStats', 'request' => GetStatsRequest::class, 'response' => GetStatsResponse::class],
        'DeleteHistory' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.HistoryService/DeleteHistory', 'request' => DeleteHistoryRequest::class, 'response' => DeleteHistoryResponse::class],
    ];

    /**
     * @param ListVisitsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listVisits(ListVisitsRequest|array $request, array $headers = []): ListVisitsResponse
    {
        return $this->callUnary('ListVisits', $request, ListVisitsRequest::class, ListVisitsResponse::class, $headers);
    }

    /**
     * @param ListActiveDaysRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listActiveDays(ListActiveDaysRequest|array $request, array $headers = []): ListActiveDaysResponse
    {
        return $this->callUnary('ListActiveDays', $request, ListActiveDaysRequest::class, ListActiveDaysResponse::class, $headers);
    }

    /**
     * @param GetDayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDay(GetDayRequest|array $request, array $headers = []): GetDayResponse
    {
        return $this->callUnary('GetDay', $request, GetDayRequest::class, GetDayResponse::class, $headers);
    }

    /**
     * @param GetRouteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRoute(GetRouteRequest|array $request, array $headers = []): GetRouteResponse
    {
        return $this->callUnary('GetRoute', $request, GetRouteRequest::class, GetRouteResponse::class, $headers);
    }

    /**
     * @param SetDayMemoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setDayMemo(SetDayMemoRequest|array $request, array $headers = []): SetDayMemoResponse
    {
        return $this->callUnary('SetDayMemo', $request, SetDayMemoRequest::class, SetDayMemoResponse::class, $headers);
    }

    /**
     * @param ListNightsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNights(ListNightsRequest|array $request, array $headers = []): ListNightsResponse
    {
        return $this->callUnary('ListNights', $request, ListNightsRequest::class, ListNightsResponse::class, $headers);
    }

    /**
     * @param GetStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStats(GetStatsRequest|array $request, array $headers = []): GetStatsResponse
    {
        return $this->callUnary('GetStats', $request, GetStatsRequest::class, GetStatsResponse::class, $headers);
    }

    /**
     * @param DeleteHistoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteHistory(DeleteHistoryRequest|array $request, array $headers = []): DeleteHistoryResponse
    {
        return $this->callUnary('DeleteHistory', $request, DeleteHistoryRequest::class, DeleteHistoryResponse::class, $headers);
    }
}
