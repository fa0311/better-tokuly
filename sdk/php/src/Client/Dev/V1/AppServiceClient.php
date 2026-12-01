<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\CreateAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\CreateAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\DeleteAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\DeleteAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListAppUsersRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListAppUsersResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListAppsRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListAppsResponse;
use Tokuly\Sdk\Generated\Dev\V1\RotateClientSecretRequest;
use Tokuly\Sdk\Generated\Dev\V1\RotateClientSecretResponse;
use Tokuly\Sdk\Generated\Dev\V1\UpdateAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\UpdateAppResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.AppService`.
 */
final class AppServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.AppService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/CreateApp', 'request' => CreateAppRequest::class, 'response' => CreateAppResponse::class],
        'UpdateApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/UpdateApp', 'request' => UpdateAppRequest::class, 'response' => UpdateAppResponse::class],
        'GetApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/GetApp', 'request' => GetAppRequest::class, 'response' => GetAppResponse::class],
        'ListApps' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/ListApps', 'request' => ListAppsRequest::class, 'response' => ListAppsResponse::class],
        'DeleteApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/DeleteApp', 'request' => DeleteAppRequest::class, 'response' => DeleteAppResponse::class],
        'RotateClientSecret' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/RotateClientSecret', 'request' => RotateClientSecretRequest::class, 'response' => RotateClientSecretResponse::class],
        'ListAppUsers' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.AppService/ListAppUsers', 'request' => ListAppUsersRequest::class, 'response' => ListAppUsersResponse::class],
    ];

    /**
     * @param CreateAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createApp(CreateAppRequest|array $request, array $headers = []): CreateAppResponse
    {
        return $this->callUnary('CreateApp', $request, CreateAppRequest::class, CreateAppResponse::class, $headers);
    }

    /**
     * @param UpdateAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateApp(UpdateAppRequest|array $request, array $headers = []): UpdateAppResponse
    {
        return $this->callUnary('UpdateApp', $request, UpdateAppRequest::class, UpdateAppResponse::class, $headers);
    }

    /**
     * @param GetAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getApp(GetAppRequest|array $request, array $headers = []): GetAppResponse
    {
        return $this->callUnary('GetApp', $request, GetAppRequest::class, GetAppResponse::class, $headers);
    }

    /**
     * @param ListAppsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listApps(ListAppsRequest|array $request, array $headers = []): ListAppsResponse
    {
        return $this->callUnary('ListApps', $request, ListAppsRequest::class, ListAppsResponse::class, $headers);
    }

    /**
     * @param DeleteAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteApp(DeleteAppRequest|array $request, array $headers = []): DeleteAppResponse
    {
        return $this->callUnary('DeleteApp', $request, DeleteAppRequest::class, DeleteAppResponse::class, $headers);
    }

    /**
     * @param RotateClientSecretRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rotateClientSecret(RotateClientSecretRequest|array $request, array $headers = []): RotateClientSecretResponse
    {
        return $this->callUnary('RotateClientSecret', $request, RotateClientSecretRequest::class, RotateClientSecretResponse::class, $headers);
    }

    /**
     * @param ListAppUsersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAppUsers(ListAppUsersRequest|array $request, array $headers = []): ListAppUsersResponse
    {
        return $this->callUnary('ListAppUsers', $request, ListAppUsersRequest::class, ListAppUsersResponse::class, $headers);
    }
}
