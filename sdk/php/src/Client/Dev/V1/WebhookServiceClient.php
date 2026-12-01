<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\CreateWebhookRequest;
use Tokuly\Sdk\Generated\Dev\V1\CreateWebhookResponse;
use Tokuly\Sdk\Generated\Dev\V1\DeleteWebhookRequest;
use Tokuly\Sdk\Generated\Dev\V1\DeleteWebhookResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetDeliveryRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetDeliveryResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetWebhookRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetWebhookResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListDeliveriesRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListDeliveriesResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListEventTypesRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListEventTypesResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListWebhooksRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListWebhooksResponse;
use Tokuly\Sdk\Generated\Dev\V1\PingWebhookRequest;
use Tokuly\Sdk\Generated\Dev\V1\PingWebhookResponse;
use Tokuly\Sdk\Generated\Dev\V1\ReplayDeliveryRequest;
use Tokuly\Sdk\Generated\Dev\V1\ReplayDeliveryResponse;
use Tokuly\Sdk\Generated\Dev\V1\RotateWebhookSecretRequest;
use Tokuly\Sdk\Generated\Dev\V1\RotateWebhookSecretResponse;
use Tokuly\Sdk\Generated\Dev\V1\UpdateWebhookRequest;
use Tokuly\Sdk\Generated\Dev\V1\UpdateWebhookResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.WebhookService`.
 */
final class WebhookServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.WebhookService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListEventTypes' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/ListEventTypes', 'request' => ListEventTypesRequest::class, 'response' => ListEventTypesResponse::class],
        'CreateWebhook' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/CreateWebhook', 'request' => CreateWebhookRequest::class, 'response' => CreateWebhookResponse::class],
        'UpdateWebhook' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/UpdateWebhook', 'request' => UpdateWebhookRequest::class, 'response' => UpdateWebhookResponse::class],
        'GetWebhook' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/GetWebhook', 'request' => GetWebhookRequest::class, 'response' => GetWebhookResponse::class],
        'ListWebhooks' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/ListWebhooks', 'request' => ListWebhooksRequest::class, 'response' => ListWebhooksResponse::class],
        'DeleteWebhook' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/DeleteWebhook', 'request' => DeleteWebhookRequest::class, 'response' => DeleteWebhookResponse::class],
        'RotateWebhookSecret' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/RotateWebhookSecret', 'request' => RotateWebhookSecretRequest::class, 'response' => RotateWebhookSecretResponse::class],
        'PingWebhook' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/PingWebhook', 'request' => PingWebhookRequest::class, 'response' => PingWebhookResponse::class],
        'ListDeliveries' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/ListDeliveries', 'request' => ListDeliveriesRequest::class, 'response' => ListDeliveriesResponse::class],
        'GetDelivery' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/GetDelivery', 'request' => GetDeliveryRequest::class, 'response' => GetDeliveryResponse::class],
        'ReplayDelivery' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.WebhookService/ReplayDelivery', 'request' => ReplayDeliveryRequest::class, 'response' => ReplayDeliveryResponse::class],
    ];

    /**
     * @param ListEventTypesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listEventTypes(ListEventTypesRequest|array $request, array $headers = []): ListEventTypesResponse
    {
        return $this->callUnary('ListEventTypes', $request, ListEventTypesRequest::class, ListEventTypesResponse::class, $headers);
    }

    /**
     * @param CreateWebhookRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createWebhook(CreateWebhookRequest|array $request, array $headers = []): CreateWebhookResponse
    {
        return $this->callUnary('CreateWebhook', $request, CreateWebhookRequest::class, CreateWebhookResponse::class, $headers);
    }

    /**
     * @param UpdateWebhookRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateWebhook(UpdateWebhookRequest|array $request, array $headers = []): UpdateWebhookResponse
    {
        return $this->callUnary('UpdateWebhook', $request, UpdateWebhookRequest::class, UpdateWebhookResponse::class, $headers);
    }

    /**
     * @param GetWebhookRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getWebhook(GetWebhookRequest|array $request, array $headers = []): GetWebhookResponse
    {
        return $this->callUnary('GetWebhook', $request, GetWebhookRequest::class, GetWebhookResponse::class, $headers);
    }

    /**
     * @param ListWebhooksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listWebhooks(ListWebhooksRequest|array $request, array $headers = []): ListWebhooksResponse
    {
        return $this->callUnary('ListWebhooks', $request, ListWebhooksRequest::class, ListWebhooksResponse::class, $headers);
    }

    /**
     * @param DeleteWebhookRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteWebhook(DeleteWebhookRequest|array $request, array $headers = []): DeleteWebhookResponse
    {
        return $this->callUnary('DeleteWebhook', $request, DeleteWebhookRequest::class, DeleteWebhookResponse::class, $headers);
    }

    /**
     * @param RotateWebhookSecretRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rotateWebhookSecret(RotateWebhookSecretRequest|array $request, array $headers = []): RotateWebhookSecretResponse
    {
        return $this->callUnary('RotateWebhookSecret', $request, RotateWebhookSecretRequest::class, RotateWebhookSecretResponse::class, $headers);
    }

    /**
     * @param PingWebhookRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pingWebhook(PingWebhookRequest|array $request, array $headers = []): PingWebhookResponse
    {
        return $this->callUnary('PingWebhook', $request, PingWebhookRequest::class, PingWebhookResponse::class, $headers);
    }

    /**
     * @param ListDeliveriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDeliveries(ListDeliveriesRequest|array $request, array $headers = []): ListDeliveriesResponse
    {
        return $this->callUnary('ListDeliveries', $request, ListDeliveriesRequest::class, ListDeliveriesResponse::class, $headers);
    }

    /**
     * @param GetDeliveryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDelivery(GetDeliveryRequest|array $request, array $headers = []): GetDeliveryResponse
    {
        return $this->callUnary('GetDelivery', $request, GetDeliveryRequest::class, GetDeliveryResponse::class, $headers);
    }

    /**
     * @param ReplayDeliveryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function replayDelivery(ReplayDeliveryRequest|array $request, array $headers = []): ReplayDeliveryResponse
    {
        return $this->callUnary('ReplayDelivery', $request, ReplayDeliveryRequest::class, ReplayDeliveryResponse::class, $headers);
    }
}
