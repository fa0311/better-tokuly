<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.Circle`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Circle extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.Circle';

    public ?string $id = null;
    /** @var string|int|null CircleKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    public ?string $emoji = null;
    /** @var string|int|null CircleColor name */
    public string|int|null $color = null;
    public ?int $member_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', CircleKind::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['color', 'color', 5, 'enum', 'optional', ['enum', CircleColor::class]],
        ['member_count', 'memberCount', 6, 'int32', 'optional', null],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
