<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Quest\V1\GetStreakRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetStreakResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListStreaksRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListStreaksResponse;
use Tokuly\Sdk\Generated\Quest\V1\RestoreStreakRequest;
use Tokuly\Sdk\Generated\Quest\V1\RestoreStreakResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.quest.v1.StreakService`.
 */
final class StreakServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.quest.v1.StreakService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListStreaks' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.StreakService/ListStreaks', 'request' => ListStreaksRequest::class, 'response' => ListStreaksResponse::class],
        'GetStreak' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.StreakService/GetStreak', 'request' => GetStreakRequest::class, 'response' => GetStreakResponse::class],
        'RestoreStreak' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.StreakService/RestoreStreak', 'request' => RestoreStreakRequest::class, 'response' => RestoreStreakResponse::class],
    ];

    /**
     * @param ListStreaksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStreaks(ListStreaksRequest|array $request, array $headers = []): ListStreaksResponse
    {
        return $this->callUnary('ListStreaks', $request, ListStreaksRequest::class, ListStreaksResponse::class, $headers);
    }

    /**
     * @param GetStreakRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStreak(GetStreakRequest|array $request, array $headers = []): GetStreakResponse
    {
        return $this->callUnary('GetStreak', $request, GetStreakRequest::class, GetStreakResponse::class, $headers);
    }

    /**
     * @param RestoreStreakRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function restoreStreak(RestoreStreakRequest|array $request, array $headers = []): RestoreStreakResponse
    {
        return $this->callUnary('RestoreStreak', $request, RestoreStreakRequest::class, RestoreStreakResponse::class, $headers);
    }
}
