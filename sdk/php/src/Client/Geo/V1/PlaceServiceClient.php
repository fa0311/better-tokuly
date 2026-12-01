<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\CheckInRequest;
use Tokuly\Sdk\Generated\Geo\V1\CheckInResponse;
use Tokuly\Sdk\Generated\Geo\V1\CreatePlaceRequest;
use Tokuly\Sdk\Generated\Geo\V1\CreatePlaceResponse;
use Tokuly\Sdk\Generated\Geo\V1\DeletePlaceRequest;
use Tokuly\Sdk\Generated\Geo\V1\DeletePlaceResponse;
use Tokuly\Sdk\Generated\Geo\V1\DismissPlaceSuggestionRequest;
use Tokuly\Sdk\Generated\Geo\V1\DismissPlaceSuggestionResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetPlaceRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetPlaceResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListMyPlacesRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListMyPlacesResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListPlaceSuggestionsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListPlaceSuggestionsResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListSavedPlacesRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListSavedPlacesResponse;
use Tokuly\Sdk\Generated\Geo\V1\ReverseGeocodeRequest;
use Tokuly\Sdk\Generated\Geo\V1\ReverseGeocodeResponse;
use Tokuly\Sdk\Generated\Geo\V1\SavePlaceRequest;
use Tokuly\Sdk\Generated\Geo\V1\SavePlaceResponse;
use Tokuly\Sdk\Generated\Geo\V1\SearchPlacesRequest;
use Tokuly\Sdk\Generated\Geo\V1\SearchPlacesResponse;
use Tokuly\Sdk\Generated\Geo\V1\UnsavePlaceRequest;
use Tokuly\Sdk\Generated\Geo\V1\UnsavePlaceResponse;
use Tokuly\Sdk\Generated\Geo\V1\UpdatePlaceRequest;
use Tokuly\Sdk\Generated\Geo\V1\UpdatePlaceResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.PlaceService`.
 */
final class PlaceServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.PlaceService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListMyPlaces' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/ListMyPlaces', 'request' => ListMyPlacesRequest::class, 'response' => ListMyPlacesResponse::class],
        'CreatePlace' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/CreatePlace', 'request' => CreatePlaceRequest::class, 'response' => CreatePlaceResponse::class],
        'UpdatePlace' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/UpdatePlace', 'request' => UpdatePlaceRequest::class, 'response' => UpdatePlaceResponse::class],
        'DeletePlace' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/DeletePlace', 'request' => DeletePlaceRequest::class, 'response' => DeletePlaceResponse::class],
        'GetPlace' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/GetPlace', 'request' => GetPlaceRequest::class, 'response' => GetPlaceResponse::class],
        'SearchPlaces' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/SearchPlaces', 'request' => SearchPlacesRequest::class, 'response' => SearchPlacesResponse::class],
        'ListPlaceSuggestions' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/ListPlaceSuggestions', 'request' => ListPlaceSuggestionsRequest::class, 'response' => ListPlaceSuggestionsResponse::class],
        'DismissPlaceSuggestion' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/DismissPlaceSuggestion', 'request' => DismissPlaceSuggestionRequest::class, 'response' => DismissPlaceSuggestionResponse::class],
        'SavePlace' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/SavePlace', 'request' => SavePlaceRequest::class, 'response' => SavePlaceResponse::class],
        'UnsavePlace' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/UnsavePlace', 'request' => UnsavePlaceRequest::class, 'response' => UnsavePlaceResponse::class],
        'ListSavedPlaces' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/ListSavedPlaces', 'request' => ListSavedPlacesRequest::class, 'response' => ListSavedPlacesResponse::class],
        'ReverseGeocode' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/ReverseGeocode', 'request' => ReverseGeocodeRequest::class, 'response' => ReverseGeocodeResponse::class],
        'CheckIn' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.PlaceService/CheckIn', 'request' => CheckInRequest::class, 'response' => CheckInResponse::class],
    ];

    /**
     * @param ListMyPlacesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyPlaces(ListMyPlacesRequest|array $request, array $headers = []): ListMyPlacesResponse
    {
        return $this->callUnary('ListMyPlaces', $request, ListMyPlacesRequest::class, ListMyPlacesResponse::class, $headers);
    }

    /**
     * @param CreatePlaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPlace(CreatePlaceRequest|array $request, array $headers = []): CreatePlaceResponse
    {
        return $this->callUnary('CreatePlace', $request, CreatePlaceRequest::class, CreatePlaceResponse::class, $headers);
    }

    /**
     * @param UpdatePlaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePlace(UpdatePlaceRequest|array $request, array $headers = []): UpdatePlaceResponse
    {
        return $this->callUnary('UpdatePlace', $request, UpdatePlaceRequest::class, UpdatePlaceResponse::class, $headers);
    }

    /**
     * @param DeletePlaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePlace(DeletePlaceRequest|array $request, array $headers = []): DeletePlaceResponse
    {
        return $this->callUnary('DeletePlace', $request, DeletePlaceRequest::class, DeletePlaceResponse::class, $headers);
    }

    /**
     * @param GetPlaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPlace(GetPlaceRequest|array $request, array $headers = []): GetPlaceResponse
    {
        return $this->callUnary('GetPlace', $request, GetPlaceRequest::class, GetPlaceResponse::class, $headers);
    }

    /**
     * @param SearchPlacesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchPlaces(SearchPlacesRequest|array $request, array $headers = []): SearchPlacesResponse
    {
        return $this->callUnary('SearchPlaces', $request, SearchPlacesRequest::class, SearchPlacesResponse::class, $headers);
    }

    /**
     * @param ListPlaceSuggestionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPlaceSuggestions(ListPlaceSuggestionsRequest|array $request, array $headers = []): ListPlaceSuggestionsResponse
    {
        return $this->callUnary('ListPlaceSuggestions', $request, ListPlaceSuggestionsRequest::class, ListPlaceSuggestionsResponse::class, $headers);
    }

    /**
     * @param DismissPlaceSuggestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function dismissPlaceSuggestion(DismissPlaceSuggestionRequest|array $request, array $headers = []): DismissPlaceSuggestionResponse
    {
        return $this->callUnary('DismissPlaceSuggestion', $request, DismissPlaceSuggestionRequest::class, DismissPlaceSuggestionResponse::class, $headers);
    }

    /**
     * @param SavePlaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function savePlace(SavePlaceRequest|array $request, array $headers = []): SavePlaceResponse
    {
        return $this->callUnary('SavePlace', $request, SavePlaceRequest::class, SavePlaceResponse::class, $headers);
    }

    /**
     * @param UnsavePlaceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unsavePlace(UnsavePlaceRequest|array $request, array $headers = []): UnsavePlaceResponse
    {
        return $this->callUnary('UnsavePlace', $request, UnsavePlaceRequest::class, UnsavePlaceResponse::class, $headers);
    }

    /**
     * @param ListSavedPlacesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSavedPlaces(ListSavedPlacesRequest|array $request, array $headers = []): ListSavedPlacesResponse
    {
        return $this->callUnary('ListSavedPlaces', $request, ListSavedPlacesRequest::class, ListSavedPlacesResponse::class, $headers);
    }

    /**
     * @param ReverseGeocodeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reverseGeocode(ReverseGeocodeRequest|array $request, array $headers = []): ReverseGeocodeResponse
    {
        return $this->callUnary('ReverseGeocode', $request, ReverseGeocodeRequest::class, ReverseGeocodeResponse::class, $headers);
    }

    /**
     * @param CheckInRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkIn(CheckInRequest|array $request, array $headers = []): CheckInResponse
    {
        return $this->callUnary('CheckIn', $request, CheckInRequest::class, CheckInResponse::class, $headers);
    }
}
