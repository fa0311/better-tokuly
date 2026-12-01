<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Live\V1\CreateOverlayRequest;
use Tokuly\Sdk\Generated\Live\V1\CreateOverlayResponse;
use Tokuly\Sdk\Generated\Live\V1\DeleteOverlayRequest;
use Tokuly\Sdk\Generated\Live\V1\DeleteOverlayResponse;
use Tokuly\Sdk\Generated\Live\V1\GetOverlayRequest;
use Tokuly\Sdk\Generated\Live\V1\GetOverlayResponse;
use Tokuly\Sdk\Generated\Live\V1\ListOverlayPresetsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListOverlayPresetsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListOverlaysRequest;
use Tokuly\Sdk\Generated\Live\V1\ListOverlaysResponse;
use Tokuly\Sdk\Generated\Live\V1\RotateOverlayTokenRequest;
use Tokuly\Sdk\Generated\Live\V1\RotateOverlayTokenResponse;
use Tokuly\Sdk\Generated\Live\V1\SendTestAlertRequest;
use Tokuly\Sdk\Generated\Live\V1\SendTestAlertResponse;
use Tokuly\Sdk\Generated\Live\V1\UpdateOverlayRequest;
use Tokuly\Sdk\Generated\Live\V1\UpdateOverlayResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.live.v1.OverlayService`.
 */
final class OverlayServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.live.v1.OverlayService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListOverlayPresets' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/ListOverlayPresets', 'request' => ListOverlayPresetsRequest::class, 'response' => ListOverlayPresetsResponse::class],
        'ListOverlays' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/ListOverlays', 'request' => ListOverlaysRequest::class, 'response' => ListOverlaysResponse::class],
        'CreateOverlay' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/CreateOverlay', 'request' => CreateOverlayRequest::class, 'response' => CreateOverlayResponse::class],
        'UpdateOverlay' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/UpdateOverlay', 'request' => UpdateOverlayRequest::class, 'response' => UpdateOverlayResponse::class],
        'DeleteOverlay' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/DeleteOverlay', 'request' => DeleteOverlayRequest::class, 'response' => DeleteOverlayResponse::class],
        'RotateOverlayToken' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/RotateOverlayToken', 'request' => RotateOverlayTokenRequest::class, 'response' => RotateOverlayTokenResponse::class],
        'GetOverlay' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/GetOverlay', 'request' => GetOverlayRequest::class, 'response' => GetOverlayResponse::class],
        'SendTestAlert' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.OverlayService/SendTestAlert', 'request' => SendTestAlertRequest::class, 'response' => SendTestAlertResponse::class],
    ];

    /**
     * @param ListOverlayPresetsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listOverlayPresets(ListOverlayPresetsRequest|array $request, array $headers = []): ListOverlayPresetsResponse
    {
        return $this->callUnary('ListOverlayPresets', $request, ListOverlayPresetsRequest::class, ListOverlayPresetsResponse::class, $headers);
    }

    /**
     * @param ListOverlaysRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listOverlays(ListOverlaysRequest|array $request, array $headers = []): ListOverlaysResponse
    {
        return $this->callUnary('ListOverlays', $request, ListOverlaysRequest::class, ListOverlaysResponse::class, $headers);
    }

    /**
     * @param CreateOverlayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createOverlay(CreateOverlayRequest|array $request, array $headers = []): CreateOverlayResponse
    {
        return $this->callUnary('CreateOverlay', $request, CreateOverlayRequest::class, CreateOverlayResponse::class, $headers);
    }

    /**
     * @param UpdateOverlayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateOverlay(UpdateOverlayRequest|array $request, array $headers = []): UpdateOverlayResponse
    {
        return $this->callUnary('UpdateOverlay', $request, UpdateOverlayRequest::class, UpdateOverlayResponse::class, $headers);
    }

    /**
     * @param DeleteOverlayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteOverlay(DeleteOverlayRequest|array $request, array $headers = []): DeleteOverlayResponse
    {
        return $this->callUnary('DeleteOverlay', $request, DeleteOverlayRequest::class, DeleteOverlayResponse::class, $headers);
    }

    /**
     * @param RotateOverlayTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rotateOverlayToken(RotateOverlayTokenRequest|array $request, array $headers = []): RotateOverlayTokenResponse
    {
        return $this->callUnary('RotateOverlayToken', $request, RotateOverlayTokenRequest::class, RotateOverlayTokenResponse::class, $headers);
    }

    /**
     * @param GetOverlayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getOverlay(GetOverlayRequest|array $request, array $headers = []): GetOverlayResponse
    {
        return $this->callUnary('GetOverlay', $request, GetOverlayRequest::class, GetOverlayResponse::class, $headers);
    }

    /**
     * @param SendTestAlertRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendTestAlert(SendTestAlertRequest|array $request, array $headers = []): SendTestAlertResponse
    {
        return $this->callUnary('SendTestAlert', $request, SendTestAlertRequest::class, SendTestAlertResponse::class, $headers);
    }
}
