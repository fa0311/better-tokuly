<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\ApproveAuthorizationRequest;
use Tokuly\Sdk\Generated\Dev\V1\ApproveAuthorizationResponse;
use Tokuly\Sdk\Generated\Dev\V1\ApproveDeviceRequest;
use Tokuly\Sdk\Generated\Dev\V1\ApproveDeviceResponse;
use Tokuly\Sdk\Generated\Dev\V1\DenyAuthorizationRequest;
use Tokuly\Sdk\Generated\Dev\V1\DenyAuthorizationResponse;
use Tokuly\Sdk\Generated\Dev\V1\DenyDeviceRequest;
use Tokuly\Sdk\Generated\Dev\V1\DenyDeviceResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetConsentRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetConsentResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetDeviceConsentRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetDeviceConsentResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetPublicAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetPublicAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListAuthorizedAppsRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListAuthorizedAppsResponse;
use Tokuly\Sdk\Generated\Dev\V1\RevokeAuthorizedAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\RevokeAuthorizedAppResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.AuthorizationService`.
 */
final class AuthorizationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.AuthorizationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetPublicApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/GetPublicApp', 'request' => GetPublicAppRequest::class, 'response' => GetPublicAppResponse::class],
        'GetConsent' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/GetConsent', 'request' => GetConsentRequest::class, 'response' => GetConsentResponse::class],
        'ApproveAuthorization' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/ApproveAuthorization', 'request' => ApproveAuthorizationRequest::class, 'response' => ApproveAuthorizationResponse::class],
        'DenyAuthorization' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/DenyAuthorization', 'request' => DenyAuthorizationRequest::class, 'response' => DenyAuthorizationResponse::class],
        'GetDeviceConsent' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/GetDeviceConsent', 'request' => GetDeviceConsentRequest::class, 'response' => GetDeviceConsentResponse::class],
        'ApproveDevice' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/ApproveDevice', 'request' => ApproveDeviceRequest::class, 'response' => ApproveDeviceResponse::class],
        'DenyDevice' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/DenyDevice', 'request' => DenyDeviceRequest::class, 'response' => DenyDeviceResponse::class],
        'ListAuthorizedApps' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/ListAuthorizedApps', 'request' => ListAuthorizedAppsRequest::class, 'response' => ListAuthorizedAppsResponse::class],
        'RevokeAuthorizedApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp', 'request' => RevokeAuthorizedAppRequest::class, 'response' => RevokeAuthorizedAppResponse::class],
    ];

    /**
     * @param GetPublicAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPublicApp(GetPublicAppRequest|array $request, array $headers = []): GetPublicAppResponse
    {
        return $this->callUnary('GetPublicApp', $request, GetPublicAppRequest::class, GetPublicAppResponse::class, $headers);
    }

    /**
     * @param GetConsentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getConsent(GetConsentRequest|array $request, array $headers = []): GetConsentResponse
    {
        return $this->callUnary('GetConsent', $request, GetConsentRequest::class, GetConsentResponse::class, $headers);
    }

    /**
     * @param ApproveAuthorizationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approveAuthorization(ApproveAuthorizationRequest|array $request, array $headers = []): ApproveAuthorizationResponse
    {
        return $this->callUnary('ApproveAuthorization', $request, ApproveAuthorizationRequest::class, ApproveAuthorizationResponse::class, $headers);
    }

    /**
     * @param DenyAuthorizationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function denyAuthorization(DenyAuthorizationRequest|array $request, array $headers = []): DenyAuthorizationResponse
    {
        return $this->callUnary('DenyAuthorization', $request, DenyAuthorizationRequest::class, DenyAuthorizationResponse::class, $headers);
    }

    /**
     * @param GetDeviceConsentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDeviceConsent(GetDeviceConsentRequest|array $request, array $headers = []): GetDeviceConsentResponse
    {
        return $this->callUnary('GetDeviceConsent', $request, GetDeviceConsentRequest::class, GetDeviceConsentResponse::class, $headers);
    }

    /**
     * @param ApproveDeviceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approveDevice(ApproveDeviceRequest|array $request, array $headers = []): ApproveDeviceResponse
    {
        return $this->callUnary('ApproveDevice', $request, ApproveDeviceRequest::class, ApproveDeviceResponse::class, $headers);
    }

    /**
     * @param DenyDeviceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function denyDevice(DenyDeviceRequest|array $request, array $headers = []): DenyDeviceResponse
    {
        return $this->callUnary('DenyDevice', $request, DenyDeviceRequest::class, DenyDeviceResponse::class, $headers);
    }

    /**
     * @param ListAuthorizedAppsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAuthorizedApps(ListAuthorizedAppsRequest|array $request, array $headers = []): ListAuthorizedAppsResponse
    {
        return $this->callUnary('ListAuthorizedApps', $request, ListAuthorizedAppsRequest::class, ListAuthorizedAppsResponse::class, $headers);
    }

    /**
     * @param RevokeAuthorizedAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeAuthorizedApp(RevokeAuthorizedAppRequest|array $request, array $headers = []): RevokeAuthorizedAppResponse
    {
        return $this->callUnary('RevokeAuthorizedApp', $request, RevokeAuthorizedAppRequest::class, RevokeAuthorizedAppResponse::class, $headers);
    }
}
