<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Quest\V1\AwardBadgeRequest;
use Tokuly\Sdk\Generated\Quest\V1\AwardBadgeResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListBadgeActionsRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListBadgeActionsResponse;
use Tokuly\Sdk\Generated\Quest\V1\RevokeBadgeRequest;
use Tokuly\Sdk\Generated\Quest\V1\RevokeBadgeResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.quest.v1.QuestAdminService`.
 */
final class QuestAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.quest.v1.QuestAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'AwardBadge' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestAdminService/AwardBadge', 'request' => AwardBadgeRequest::class, 'response' => AwardBadgeResponse::class],
        'RevokeBadge' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestAdminService/RevokeBadge', 'request' => RevokeBadgeRequest::class, 'response' => RevokeBadgeResponse::class],
        'ListBadgeActions' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestAdminService/ListBadgeActions', 'request' => ListBadgeActionsRequest::class, 'response' => ListBadgeActionsResponse::class],
    ];

    /**
     * @param AwardBadgeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function awardBadge(AwardBadgeRequest|array $request, array $headers = []): AwardBadgeResponse
    {
        return $this->callUnary('AwardBadge', $request, AwardBadgeRequest::class, AwardBadgeResponse::class, $headers);
    }

    /**
     * @param RevokeBadgeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeBadge(RevokeBadgeRequest|array $request, array $headers = []): RevokeBadgeResponse
    {
        return $this->callUnary('RevokeBadge', $request, RevokeBadgeRequest::class, RevokeBadgeResponse::class, $headers);
    }

    /**
     * @param ListBadgeActionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBadgeActions(ListBadgeActionsRequest|array $request, array $headers = []): ListBadgeActionsResponse
    {
        return $this->callUnary('ListBadgeActions', $request, ListBadgeActionsRequest::class, ListBadgeActionsResponse::class, $headers);
    }
}
