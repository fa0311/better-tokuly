<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Admin\V1\CreateAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\CreateAnnouncementResponse;
use Tokuly\Sdk\Generated\Admin\V1\DeleteAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\DeleteAnnouncementResponse;
use Tokuly\Sdk\Generated\Admin\V1\GetAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\GetAnnouncementResponse;
use Tokuly\Sdk\Generated\Admin\V1\GetManagedAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\GetManagedAnnouncementResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListAnnouncementsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListAnnouncementsResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListManagedAnnouncementsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListManagedAnnouncementsResponse;
use Tokuly\Sdk\Generated\Admin\V1\PublishAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\PublishAnnouncementResponse;
use Tokuly\Sdk\Generated\Admin\V1\UnpublishAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\UnpublishAnnouncementResponse;
use Tokuly\Sdk\Generated\Admin\V1\UpdateAnnouncementRequest;
use Tokuly\Sdk\Generated\Admin\V1\UpdateAnnouncementResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.admin.v1.AnnouncementService`.
 */
final class AnnouncementServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.admin.v1.AnnouncementService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListAnnouncements' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/ListAnnouncements', 'request' => ListAnnouncementsRequest::class, 'response' => ListAnnouncementsResponse::class],
        'GetAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/GetAnnouncement', 'request' => GetAnnouncementRequest::class, 'response' => GetAnnouncementResponse::class],
        'ListManagedAnnouncements' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements', 'request' => ListManagedAnnouncementsRequest::class, 'response' => ListManagedAnnouncementsResponse::class],
        'GetManagedAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/GetManagedAnnouncement', 'request' => GetManagedAnnouncementRequest::class, 'response' => GetManagedAnnouncementResponse::class],
        'CreateAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/CreateAnnouncement', 'request' => CreateAnnouncementRequest::class, 'response' => CreateAnnouncementResponse::class],
        'UpdateAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/UpdateAnnouncement', 'request' => UpdateAnnouncementRequest::class, 'response' => UpdateAnnouncementResponse::class],
        'PublishAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/PublishAnnouncement', 'request' => PublishAnnouncementRequest::class, 'response' => PublishAnnouncementResponse::class],
        'UnpublishAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/UnpublishAnnouncement', 'request' => UnpublishAnnouncementRequest::class, 'response' => UnpublishAnnouncementResponse::class],
        'DeleteAnnouncement' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.AnnouncementService/DeleteAnnouncement', 'request' => DeleteAnnouncementRequest::class, 'response' => DeleteAnnouncementResponse::class],
    ];

    /**
     * @param ListAnnouncementsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAnnouncements(ListAnnouncementsRequest|array $request, array $headers = []): ListAnnouncementsResponse
    {
        return $this->callUnary('ListAnnouncements', $request, ListAnnouncementsRequest::class, ListAnnouncementsResponse::class, $headers);
    }

    /**
     * @param GetAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAnnouncement(GetAnnouncementRequest|array $request, array $headers = []): GetAnnouncementResponse
    {
        return $this->callUnary('GetAnnouncement', $request, GetAnnouncementRequest::class, GetAnnouncementResponse::class, $headers);
    }

    /**
     * @param ListManagedAnnouncementsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listManagedAnnouncements(ListManagedAnnouncementsRequest|array $request, array $headers = []): ListManagedAnnouncementsResponse
    {
        return $this->callUnary('ListManagedAnnouncements', $request, ListManagedAnnouncementsRequest::class, ListManagedAnnouncementsResponse::class, $headers);
    }

    /**
     * @param GetManagedAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getManagedAnnouncement(GetManagedAnnouncementRequest|array $request, array $headers = []): GetManagedAnnouncementResponse
    {
        return $this->callUnary('GetManagedAnnouncement', $request, GetManagedAnnouncementRequest::class, GetManagedAnnouncementResponse::class, $headers);
    }

    /**
     * @param CreateAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createAnnouncement(CreateAnnouncementRequest|array $request, array $headers = []): CreateAnnouncementResponse
    {
        return $this->callUnary('CreateAnnouncement', $request, CreateAnnouncementRequest::class, CreateAnnouncementResponse::class, $headers);
    }

    /**
     * @param UpdateAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateAnnouncement(UpdateAnnouncementRequest|array $request, array $headers = []): UpdateAnnouncementResponse
    {
        return $this->callUnary('UpdateAnnouncement', $request, UpdateAnnouncementRequest::class, UpdateAnnouncementResponse::class, $headers);
    }

    /**
     * @param PublishAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function publishAnnouncement(PublishAnnouncementRequest|array $request, array $headers = []): PublishAnnouncementResponse
    {
        return $this->callUnary('PublishAnnouncement', $request, PublishAnnouncementRequest::class, PublishAnnouncementResponse::class, $headers);
    }

    /**
     * @param UnpublishAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpublishAnnouncement(UnpublishAnnouncementRequest|array $request, array $headers = []): UnpublishAnnouncementResponse
    {
        return $this->callUnary('UnpublishAnnouncement', $request, UnpublishAnnouncementRequest::class, UnpublishAnnouncementResponse::class, $headers);
    }

    /**
     * @param DeleteAnnouncementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteAnnouncement(DeleteAnnouncementRequest|array $request, array $headers = []): DeleteAnnouncementResponse
    {
        return $this->callUnary('DeleteAnnouncement', $request, DeleteAnnouncementRequest::class, DeleteAnnouncementResponse::class, $headers);
    }
}
