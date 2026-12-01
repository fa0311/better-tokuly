<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Quest\V1\ClaimMissionRequest;
use Tokuly\Sdk\Generated\Quest\V1\ClaimMissionResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListMissionsRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListMissionsResponse;
use Tokuly\Sdk\Generated\Quest\V1\RerollMissionRequest;
use Tokuly\Sdk\Generated\Quest\V1\RerollMissionResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.quest.v1.MissionService`.
 */
final class MissionServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.quest.v1.MissionService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListMissions' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.MissionService/ListMissions', 'request' => ListMissionsRequest::class, 'response' => ListMissionsResponse::class],
        'ClaimMission' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.MissionService/ClaimMission', 'request' => ClaimMissionRequest::class, 'response' => ClaimMissionResponse::class],
        'RerollMission' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.MissionService/RerollMission', 'request' => RerollMissionRequest::class, 'response' => RerollMissionResponse::class],
    ];

    /**
     * @param ListMissionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMissions(ListMissionsRequest|array $request, array $headers = []): ListMissionsResponse
    {
        return $this->callUnary('ListMissions', $request, ListMissionsRequest::class, ListMissionsResponse::class, $headers);
    }

    /**
     * @param ClaimMissionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function claimMission(ClaimMissionRequest|array $request, array $headers = []): ClaimMissionResponse
    {
        return $this->callUnary('ClaimMission', $request, ClaimMissionRequest::class, ClaimMissionResponse::class, $headers);
    }

    /**
     * @param RerollMissionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rerollMission(RerollMissionRequest|array $request, array $headers = []): RerollMissionResponse
    {
        return $this->callUnary('RerollMission', $request, RerollMissionRequest::class, RerollMissionResponse::class, $headers);
    }
}
