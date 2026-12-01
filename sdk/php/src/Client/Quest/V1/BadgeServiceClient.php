<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Quest\V1\GetBadgeRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetBadgeResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListBadgeCatalogRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListBadgeCatalogResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListUserBadgesRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListUserBadgesResponse;
use Tokuly\Sdk\Generated\Quest\V1\SetShowcaseRequest;
use Tokuly\Sdk\Generated\Quest\V1\SetShowcaseResponse;
use Tokuly\Sdk\Generated\Quest\V1\SetTitleRequest;
use Tokuly\Sdk\Generated\Quest\V1\SetTitleResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.quest.v1.BadgeService`.
 */
final class BadgeServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.quest.v1.BadgeService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListBadgeCatalog' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.BadgeService/ListBadgeCatalog', 'request' => ListBadgeCatalogRequest::class, 'response' => ListBadgeCatalogResponse::class],
        'GetBadge' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.BadgeService/GetBadge', 'request' => GetBadgeRequest::class, 'response' => GetBadgeResponse::class],
        'ListUserBadges' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.BadgeService/ListUserBadges', 'request' => ListUserBadgesRequest::class, 'response' => ListUserBadgesResponse::class],
        'SetShowcase' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.BadgeService/SetShowcase', 'request' => SetShowcaseRequest::class, 'response' => SetShowcaseResponse::class],
        'SetTitle' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.BadgeService/SetTitle', 'request' => SetTitleRequest::class, 'response' => SetTitleResponse::class],
    ];

    /**
     * @param ListBadgeCatalogRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBadgeCatalog(ListBadgeCatalogRequest|array $request, array $headers = []): ListBadgeCatalogResponse
    {
        return $this->callUnary('ListBadgeCatalog', $request, ListBadgeCatalogRequest::class, ListBadgeCatalogResponse::class, $headers);
    }

    /**
     * @param GetBadgeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getBadge(GetBadgeRequest|array $request, array $headers = []): GetBadgeResponse
    {
        return $this->callUnary('GetBadge', $request, GetBadgeRequest::class, GetBadgeResponse::class, $headers);
    }

    /**
     * @param ListUserBadgesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUserBadges(ListUserBadgesRequest|array $request, array $headers = []): ListUserBadgesResponse
    {
        return $this->callUnary('ListUserBadges', $request, ListUserBadgesRequest::class, ListUserBadgesResponse::class, $headers);
    }

    /**
     * @param SetShowcaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setShowcase(SetShowcaseRequest|array $request, array $headers = []): SetShowcaseResponse
    {
        return $this->callUnary('SetShowcase', $request, SetShowcaseRequest::class, SetShowcaseResponse::class, $headers);
    }

    /**
     * @param SetTitleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setTitle(SetTitleRequest|array $request, array $headers = []): SetTitleResponse
    {
        return $this->callUnary('SetTitle', $request, SetTitleRequest::class, SetTitleResponse::class, $headers);
    }
}
