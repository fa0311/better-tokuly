<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.BadgeAction`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BadgeAction extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.BadgeAction';

    public ?string $id = null;
    public ?string $staff_id = null;
    public ?string $user_id = null;
    public ?string $badge_key = null;
    /** @var string|int|null BadgeActionKind name */
    public string|int|null $kind = null;
    public ?string $reason = null;
    public ?bool $changed = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['staff_id', 'staffId', 2, 'string', 'optional', null],
        ['user_id', 'userId', 3, 'string', 'optional', null],
        ['badge_key', 'badgeKey', 4, 'string', 'optional', null],
        ['kind', 'kind', 5, 'enum', 'optional', ['enum', BadgeActionKind::class]],
        ['reason', 'reason', 6, 'string', 'optional', null],
        ['changed', 'changed', 7, 'bool', 'optional', null],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
