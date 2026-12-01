<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.DeadLetter`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DeadLetter extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.DeadLetter';

    public string|int|null $sequence = null;
    public ?string $consumer = null;
    public ?string $subject = null;
    public ?string $error = null;
    public string|int|null $deliveries = null;
    public ?\DateTimeImmutable $died_at = null;
    public ?string $event_id = null;
    public ?\DateTimeImmutable $occurred_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['sequence', 'sequence', 1, 'int64', 'optional', null],
        ['consumer', 'consumer', 2, 'string', 'optional', null],
        ['subject', 'subject', 3, 'string', 'optional', null],
        ['error', 'error', 4, 'string', 'optional', null],
        ['deliveries', 'deliveries', 5, 'int64', 'optional', null],
        ['died_at', 'diedAt', 6, 'message', 'optional', 'timestamp'],
        ['event_id', 'eventId', 7, 'string', 'optional', null],
        ['occurred_at', 'occurredAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
