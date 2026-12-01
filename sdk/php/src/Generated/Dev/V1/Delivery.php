<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.Delivery`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Delivery extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.Delivery';

    public ?string $id = null;
    public ?string $webhook_id = null;
    public ?string $event_id = null;
    public ?string $event_type = null;
    /** @var string|int|null DeliveryStatus name */
    public string|int|null $status = null;
    public ?int $attempt_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $next_attempt_at = null;
    public ?\DateTimeImmutable $completed_at = null;
    public ?string $replay_of = null;
    /** @var list<DeliveryAttempt> */
    public array $attempts = [];
    public ?string $payload = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['webhook_id', 'webhookId', 2, 'string', 'optional', null],
        ['event_id', 'eventId', 3, 'string', 'optional', null],
        ['event_type', 'eventType', 4, 'string', 'optional', null],
        ['status', 'status', 5, 'enum', 'optional', ['enum', DeliveryStatus::class]],
        ['attempt_count', 'attemptCount', 6, 'int32', 'optional', null],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['next_attempt_at', 'nextAttemptAt', 8, 'message', 'optional', 'timestamp'],
        ['completed_at', 'completedAt', 9, 'message', 'optional', 'timestamp'],
        ['replay_of', 'replayOf', 10, 'string', 'optional', null],
        ['attempts', 'attempts', 11, 'message', 'repeated', ['message', DeliveryAttempt::class]],
        ['payload', 'payload', 12, 'string', 'optional', null],
        ];
    }
}
