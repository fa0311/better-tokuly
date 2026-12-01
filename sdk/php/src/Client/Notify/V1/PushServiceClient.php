<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notify\V1\GetPushConfigRequest;
use Tokuly\Sdk\Generated\Notify\V1\GetPushConfigResponse;
use Tokuly\Sdk\Generated\Notify\V1\ListDevicesRequest;
use Tokuly\Sdk\Generated\Notify\V1\ListDevicesResponse;
use Tokuly\Sdk\Generated\Notify\V1\RegisterDeviceRequest;
use Tokuly\Sdk\Generated\Notify\V1\RegisterDeviceResponse;
use Tokuly\Sdk\Generated\Notify\V1\SendTestPushRequest;
use Tokuly\Sdk\Generated\Notify\V1\SendTestPushResponse;
use Tokuly\Sdk\Generated\Notify\V1\UnregisterDeviceRequest;
use Tokuly\Sdk\Generated\Notify\V1\UnregisterDeviceResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notify.v1.PushService`.
 */
final class PushServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notify.v1.PushService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetPushConfig' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PushService/GetPushConfig', 'request' => GetPushConfigRequest::class, 'response' => GetPushConfigResponse::class],
        'RegisterDevice' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PushService/RegisterDevice', 'request' => RegisterDeviceRequest::class, 'response' => RegisterDeviceResponse::class],
        'UnregisterDevice' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PushService/UnregisterDevice', 'request' => UnregisterDeviceRequest::class, 'response' => UnregisterDeviceResponse::class],
        'ListDevices' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PushService/ListDevices', 'request' => ListDevicesRequest::class, 'response' => ListDevicesResponse::class],
        'SendTestPush' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PushService/SendTestPush', 'request' => SendTestPushRequest::class, 'response' => SendTestPushResponse::class],
    ];

    /**
     * @param GetPushConfigRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPushConfig(GetPushConfigRequest|array $request, array $headers = []): GetPushConfigResponse
    {
        return $this->callUnary('GetPushConfig', $request, GetPushConfigRequest::class, GetPushConfigResponse::class, $headers);
    }

    /**
     * @param RegisterDeviceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function registerDevice(RegisterDeviceRequest|array $request, array $headers = []): RegisterDeviceResponse
    {
        return $this->callUnary('RegisterDevice', $request, RegisterDeviceRequest::class, RegisterDeviceResponse::class, $headers);
    }

    /**
     * @param UnregisterDeviceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unregisterDevice(UnregisterDeviceRequest|array $request, array $headers = []): UnregisterDeviceResponse
    {
        return $this->callUnary('UnregisterDevice', $request, UnregisterDeviceRequest::class, UnregisterDeviceResponse::class, $headers);
    }

    /**
     * @param ListDevicesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDevices(ListDevicesRequest|array $request, array $headers = []): ListDevicesResponse
    {
        return $this->callUnary('ListDevices', $request, ListDevicesRequest::class, ListDevicesResponse::class, $headers);
    }

    /**
     * @param SendTestPushRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendTestPush(SendTestPushRequest|array $request, array $headers = []): SendTestPushResponse
    {
        return $this->callUnary('SendTestPush', $request, SendTestPushRequest::class, SendTestPushResponse::class, $headers);
    }
}
