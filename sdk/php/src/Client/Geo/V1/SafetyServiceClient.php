<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\CreatePlaceAlertRequest;
use Tokuly\Sdk\Generated\Geo\V1\CreatePlaceAlertResponse;
use Tokuly\Sdk\Generated\Geo\V1\DeletePlaceAlertRequest;
use Tokuly\Sdk\Generated\Geo\V1\DeletePlaceAlertResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetActiveSosRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetActiveSosResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListPlaceAlertsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListPlaceAlertsResponse;
use Tokuly\Sdk\Generated\Geo\V1\ResolveSosRequest;
use Tokuly\Sdk\Generated\Geo\V1\ResolveSosResponse;
use Tokuly\Sdk\Generated\Geo\V1\RespondPlaceAlertRequest;
use Tokuly\Sdk\Generated\Geo\V1\RespondPlaceAlertResponse;
use Tokuly\Sdk\Generated\Geo\V1\TriggerSosRequest;
use Tokuly\Sdk\Generated\Geo\V1\TriggerSosResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.SafetyService`.
 */
final class SafetyServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.SafetyService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreatePlaceAlert' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/CreatePlaceAlert', 'request' => CreatePlaceAlertRequest::class, 'response' => CreatePlaceAlertResponse::class],
        'RespondPlaceAlert' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/RespondPlaceAlert', 'request' => RespondPlaceAlertRequest::class, 'response' => RespondPlaceAlertResponse::class],
        'ListPlaceAlerts' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/ListPlaceAlerts', 'request' => ListPlaceAlertsRequest::class, 'response' => ListPlaceAlertsResponse::class],
        'DeletePlaceAlert' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/DeletePlaceAlert', 'request' => DeletePlaceAlertRequest::class, 'response' => DeletePlaceAlertResponse::class],
        'TriggerSos' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/TriggerSos', 'request' => TriggerSosRequest::class, 'response' => TriggerSosResponse::class],
        'ResolveSos' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/ResolveSos', 'request' => ResolveSosRequest::class, 'response' => ResolveSosResponse::class],
        'GetActiveSos' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.SafetyService/GetActiveSos', 'request' => GetActiveSosRequest::class, 'response' => GetActiveSosResponse::class],
    ];

    /**
     * @param CreatePlaceAlertRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPlaceAlert(CreatePlaceAlertRequest|array $request, array $headers = []): CreatePlaceAlertResponse
    {
        return $this->callUnary('CreatePlaceAlert', $request, CreatePlaceAlertRequest::class, CreatePlaceAlertResponse::class, $headers);
    }

    /**
     * @param RespondPlaceAlertRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondPlaceAlert(RespondPlaceAlertRequest|array $request, array $headers = []): RespondPlaceAlertResponse
    {
        return $this->callUnary('RespondPlaceAlert', $request, RespondPlaceAlertRequest::class, RespondPlaceAlertResponse::class, $headers);
    }

    /**
     * @param ListPlaceAlertsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPlaceAlerts(ListPlaceAlertsRequest|array $request, array $headers = []): ListPlaceAlertsResponse
    {
        return $this->callUnary('ListPlaceAlerts', $request, ListPlaceAlertsRequest::class, ListPlaceAlertsResponse::class, $headers);
    }

    /**
     * @param DeletePlaceAlertRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePlaceAlert(DeletePlaceAlertRequest|array $request, array $headers = []): DeletePlaceAlertResponse
    {
        return $this->callUnary('DeletePlaceAlert', $request, DeletePlaceAlertRequest::class, DeletePlaceAlertResponse::class, $headers);
    }

    /**
     * @param TriggerSosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function triggerSos(TriggerSosRequest|array $request, array $headers = []): TriggerSosResponse
    {
        return $this->callUnary('TriggerSos', $request, TriggerSosRequest::class, TriggerSosResponse::class, $headers);
    }

    /**
     * @param ResolveSosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resolveSos(ResolveSosRequest|array $request, array $headers = []): ResolveSosResponse
    {
        return $this->callUnary('ResolveSos', $request, ResolveSosRequest::class, ResolveSosResponse::class, $headers);
    }

    /**
     * @param GetActiveSosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getActiveSos(GetActiveSosRequest|array $request, array $headers = []): GetActiveSosResponse
    {
        return $this->callUnary('GetActiveSos', $request, GetActiveSosRequest::class, GetActiveSosResponse::class, $headers);
    }
}
