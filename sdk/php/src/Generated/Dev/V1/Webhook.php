<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.Webhook`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Webhook extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.Webhook';

    public ?string $id = null;
    public ?string $account_id = null;
    public ?string $url = null;
    public ?string $description = null;
    /** @var list<string> */
    public array $event_types = [];
    /** @var string|int|null WebhookStatus name */
    public string|int|null $status = null;
    public ?string $disabled_reason = null;
    public ?string $secret_hint = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?\DateTimeImmutable $last_success_at = null;
    public ?\DateTimeImmutable $last_failure_at = null;
    public ?int $consecutive_failures = null;
    public ?\DateTimeImmutable $previous_secret_expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['account_id', 'accountId', 2, 'string', 'optional', null],
        ['url', 'url', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['event_types', 'eventTypes', 5, 'string', 'repeated', null],
        ['status', 'status', 6, 'enum', 'optional', ['enum', WebhookStatus::class]],
        ['disabled_reason', 'disabledReason', 7, 'string', 'optional', null],
        ['secret_hint', 'secretHint', 8, 'string', 'optional', null],
        ['created_at', 'createdAt', 9, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 10, 'message', 'optional', 'timestamp'],
        ['last_success_at', 'lastSuccessAt', 11, 'message', 'optional', 'timestamp'],
        ['last_failure_at', 'lastFailureAt', 12, 'message', 'optional', 'timestamp'],
        ['consecutive_failures', 'consecutiveFailures', 13, 'int32', 'optional', null],
        ['previous_secret_expires_at', 'previousSecretExpiresAt', 14, 'message', 'optional', 'timestamp'],
        ];
    }
}
