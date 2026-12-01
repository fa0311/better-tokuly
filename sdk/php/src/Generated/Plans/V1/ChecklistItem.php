<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.ChecklistItem`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChecklistItem extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.ChecklistItem';

    public ?string $id = null;
    public ?string $plan_id = null;
    /** @var string|int|null ChecklistKind name */
    public string|int|null $kind = null;
    public ?string $text = null;
    public ?string $created_by_user_id = null;
    public ?string $claimed_by_user_id = null;
    public ?bool $done = null;
    public ?string $done_by_user_id = null;
    public ?\DateTimeImmutable $done_at = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['plan_id', 'planId', 2, 'string', 'optional', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', ChecklistKind::class]],
        ['text', 'text', 4, 'string', 'optional', null],
        ['created_by_user_id', 'createdByUserId', 5, 'string', 'optional', null],
        ['claimed_by_user_id', 'claimedByUserId', 6, 'string', 'optional', null],
        ['done', 'done', 7, 'bool', 'optional', null],
        ['done_by_user_id', 'doneByUserId', 8, 'string', 'optional', null],
        ['done_at', 'doneAt', 9, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
