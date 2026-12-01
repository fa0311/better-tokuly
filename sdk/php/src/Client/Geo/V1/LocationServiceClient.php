<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\CreateLiveShareRequest;
use Tokuly\Sdk\Generated\Geo\V1\CreateLiveShareResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetGhostSettingsRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetGhostSettingsResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetLiveShareRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetLiveShareResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetMyLocationRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetMyLocationResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListFriendLocationsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListFriendLocationsResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListGatheringsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListGatheringsResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListLiveSharesRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListLiveSharesResponse;
use Tokuly\Sdk\Generated\Geo\V1\ReportLocationsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ReportLocationsResponse;
use Tokuly\Sdk\Generated\Geo\V1\RevokeLiveShareRequest;
use Tokuly\Sdk\Generated\Geo\V1\RevokeLiveShareResponse;
use Tokuly\Sdk\Generated\Geo\V1\SetGhostModeRequest;
use Tokuly\Sdk\Generated\Geo\V1\SetGhostModeResponse;
use Tokuly\Sdk\Generated\Geo\V1\StopSharingRequest;
use Tokuly\Sdk\Generated\Geo\V1\StopSharingResponse;
use Tokuly\Sdk\Generated\Geo\V1\WatchFriendLocationsRequest;
use Tokuly\Sdk\Generated\Geo\V1\WatchFriendLocationsResponse;
use Tokuly\Sdk\Generated\Geo\V1\WatchLiveShareRequest;
use Tokuly\Sdk\Generated\Geo\V1\WatchLiveShareResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.LocationService`.
 */
final class LocationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.LocationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ReportLocations' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/ReportLocations', 'request' => ReportLocationsRequest::class, 'response' => ReportLocationsResponse::class],
        'StopSharing' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/StopSharing', 'request' => StopSharingRequest::class, 'response' => StopSharingResponse::class],
        'ListFriendLocations' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/ListFriendLocations', 'request' => ListFriendLocationsRequest::class, 'response' => ListFriendLocationsResponse::class],
        'WatchFriendLocations' => ['kind' => 'server_streaming', 'path' => '/tokuly.geo.v1.LocationService/WatchFriendLocations', 'request' => WatchFriendLocationsRequest::class, 'response' => WatchFriendLocationsResponse::class],
        'GetMyLocation' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/GetMyLocation', 'request' => GetMyLocationRequest::class, 'response' => GetMyLocationResponse::class],
        'GetGhostSettings' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/GetGhostSettings', 'request' => GetGhostSettingsRequest::class, 'response' => GetGhostSettingsResponse::class],
        'SetGhostMode' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/SetGhostMode', 'request' => SetGhostModeRequest::class, 'response' => SetGhostModeResponse::class],
        'ListGatherings' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/ListGatherings', 'request' => ListGatheringsRequest::class, 'response' => ListGatheringsResponse::class],
        'CreateLiveShare' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/CreateLiveShare', 'request' => CreateLiveShareRequest::class, 'response' => CreateLiveShareResponse::class],
        'ListLiveShares' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/ListLiveShares', 'request' => ListLiveSharesRequest::class, 'response' => ListLiveSharesResponse::class],
        'RevokeLiveShare' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/RevokeLiveShare', 'request' => RevokeLiveShareRequest::class, 'response' => RevokeLiveShareResponse::class],
        'GetLiveShare' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.LocationService/GetLiveShare', 'request' => GetLiveShareRequest::class, 'response' => GetLiveShareResponse::class],
        'WatchLiveShare' => ['kind' => 'server_streaming', 'path' => '/tokuly.geo.v1.LocationService/WatchLiveShare', 'request' => WatchLiveShareRequest::class, 'response' => WatchLiveShareResponse::class],
    ];

    /**
     * @param ReportLocationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reportLocations(ReportLocationsRequest|array $request, array $headers = []): ReportLocationsResponse
    {
        return $this->callUnary('ReportLocations', $request, ReportLocationsRequest::class, ReportLocationsResponse::class, $headers);
    }

    /**
     * @param StopSharingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function stopSharing(StopSharingRequest|array $request, array $headers = []): StopSharingResponse
    {
        return $this->callUnary('StopSharing', $request, StopSharingRequest::class, StopSharingResponse::class, $headers);
    }

    /**
     * @param ListFriendLocationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendLocations(ListFriendLocationsRequest|array $request, array $headers = []): ListFriendLocationsResponse
    {
        return $this->callUnary('ListFriendLocations', $request, ListFriendLocationsRequest::class, ListFriendLocationsResponse::class, $headers);
    }

    /**
     * @param WatchFriendLocationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     * @return iterable<WatchFriendLocationsResponse>
     */
    public function watchFriendLocations(WatchFriendLocationsRequest|array $request, array $headers = []): iterable
    {
        yield from $this->callServerStreaming('WatchFriendLocations', $request, WatchFriendLocationsRequest::class, WatchFriendLocationsResponse::class, $headers);
    }

    /**
     * @param GetMyLocationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMyLocation(GetMyLocationRequest|array $request, array $headers = []): GetMyLocationResponse
    {
        return $this->callUnary('GetMyLocation', $request, GetMyLocationRequest::class, GetMyLocationResponse::class, $headers);
    }

    /**
     * @param GetGhostSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getGhostSettings(GetGhostSettingsRequest|array $request, array $headers = []): GetGhostSettingsResponse
    {
        return $this->callUnary('GetGhostSettings', $request, GetGhostSettingsRequest::class, GetGhostSettingsResponse::class, $headers);
    }

    /**
     * @param SetGhostModeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setGhostMode(SetGhostModeRequest|array $request, array $headers = []): SetGhostModeResponse
    {
        return $this->callUnary('SetGhostMode', $request, SetGhostModeRequest::class, SetGhostModeResponse::class, $headers);
    }

    /**
     * @param ListGatheringsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listGatherings(ListGatheringsRequest|array $request, array $headers = []): ListGatheringsResponse
    {
        return $this->callUnary('ListGatherings', $request, ListGatheringsRequest::class, ListGatheringsResponse::class, $headers);
    }

    /**
     * @param CreateLiveShareRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createLiveShare(CreateLiveShareRequest|array $request, array $headers = []): CreateLiveShareResponse
    {
        return $this->callUnary('CreateLiveShare', $request, CreateLiveShareRequest::class, CreateLiveShareResponse::class, $headers);
    }

    /**
     * @param ListLiveSharesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLiveShares(ListLiveSharesRequest|array $request, array $headers = []): ListLiveSharesResponse
    {
        return $this->callUnary('ListLiveShares', $request, ListLiveSharesRequest::class, ListLiveSharesResponse::class, $headers);
    }

    /**
     * @param RevokeLiveShareRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeLiveShare(RevokeLiveShareRequest|array $request, array $headers = []): RevokeLiveShareResponse
    {
        return $this->callUnary('RevokeLiveShare', $request, RevokeLiveShareRequest::class, RevokeLiveShareResponse::class, $headers);
    }

    /**
     * @param GetLiveShareRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getLiveShare(GetLiveShareRequest|array $request, array $headers = []): GetLiveShareResponse
    {
        return $this->callUnary('GetLiveShare', $request, GetLiveShareRequest::class, GetLiveShareResponse::class, $headers);
    }

    /**
     * @param WatchLiveShareRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     * @return iterable<WatchLiveShareResponse>
     */
    public function watchLiveShare(WatchLiveShareRequest|array $request, array $headers = []): iterable
    {
        yield from $this->callServerStreaming('WatchLiveShare', $request, WatchLiveShareRequest::class, WatchLiveShareResponse::class, $headers);
    }
}
