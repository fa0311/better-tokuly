<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notify\V1\ClearNotificationsRequest;
use Tokuly\Sdk\Generated\Notify\V1\ClearNotificationsResponse;
use Tokuly\Sdk\Generated\Notify\V1\DeleteNotificationsRequest;
use Tokuly\Sdk\Generated\Notify\V1\DeleteNotificationsResponse;
use Tokuly\Sdk\Generated\Notify\V1\GetUnreadCountRequest;
use Tokuly\Sdk\Generated\Notify\V1\GetUnreadCountResponse;
use Tokuly\Sdk\Generated\Notify\V1\ListNotificationsRequest;
use Tokuly\Sdk\Generated\Notify\V1\ListNotificationsResponse;
use Tokuly\Sdk\Generated\Notify\V1\MarkReadRequest;
use Tokuly\Sdk\Generated\Notify\V1\MarkReadResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notify.v1.InboxService`.
 */
final class InboxServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notify.v1.InboxService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListNotifications' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.InboxService/ListNotifications', 'request' => ListNotificationsRequest::class, 'response' => ListNotificationsResponse::class],
        'GetUnreadCount' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.InboxService/GetUnreadCount', 'request' => GetUnreadCountRequest::class, 'response' => GetUnreadCountResponse::class],
        'MarkRead' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.InboxService/MarkRead', 'request' => MarkReadRequest::class, 'response' => MarkReadResponse::class],
        'DeleteNotifications' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.InboxService/DeleteNotifications', 'request' => DeleteNotificationsRequest::class, 'response' => DeleteNotificationsResponse::class],
        'ClearNotifications' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.InboxService/ClearNotifications', 'request' => ClearNotificationsRequest::class, 'response' => ClearNotificationsResponse::class],
    ];

    /**
     * @param ListNotificationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNotifications(ListNotificationsRequest|array $request, array $headers = []): ListNotificationsResponse
    {
        return $this->callUnary('ListNotifications', $request, ListNotificationsRequest::class, ListNotificationsResponse::class, $headers);
    }

    /**
     * @param GetUnreadCountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUnreadCount(GetUnreadCountRequest|array $request, array $headers = []): GetUnreadCountResponse
    {
        return $this->callUnary('GetUnreadCount', $request, GetUnreadCountRequest::class, GetUnreadCountResponse::class, $headers);
    }

    /**
     * @param MarkReadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markRead(MarkReadRequest|array $request, array $headers = []): MarkReadResponse
    {
        return $this->callUnary('MarkRead', $request, MarkReadRequest::class, MarkReadResponse::class, $headers);
    }

    /**
     * @param DeleteNotificationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteNotifications(DeleteNotificationsRequest|array $request, array $headers = []): DeleteNotificationsResponse
    {
        return $this->callUnary('DeleteNotifications', $request, DeleteNotificationsRequest::class, DeleteNotificationsResponse::class, $headers);
    }

    /**
     * @param ClearNotificationsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearNotifications(ClearNotificationsRequest|array $request, array $headers = []): ClearNotificationsResponse
    {
        return $this->callUnary('ClearNotifications', $request, ClearNotificationsRequest::class, ClearNotificationsResponse::class, $headers);
    }
}
