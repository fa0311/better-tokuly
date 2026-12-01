<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.DeliveryAttempt`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DeliveryAttempt extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.DeliveryAttempt';

    public ?\DateTimeImmutable $at = null;
    public ?int $status_code = null;
    public ?int $latency_ms = null;
    public ?string $response_snippet = null;
    public ?string $error = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['at', 'at', 1, 'message', 'optional', 'timestamp'],
        ['status_code', 'statusCode', 2, 'int32', 'optional', null],
        ['latency_ms', 'latencyMs', 3, 'int32', 'optional', null],
        ['response_snippet', 'responseSnippet', 4, 'string', 'optional', null],
        ['error', 'error', 5, 'string', 'optional', null],
        ];
    }
}
