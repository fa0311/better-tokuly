<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.SpacePin`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpacePin extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.SpacePin';

    public ?string $text = null;
    public ?string $url = null;
    public ?\DateTimeImmutable $pinned_at = null;
    public ?string $pinned_by_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['text', 'text', 1, 'string', 'optional', null],
        ['url', 'url', 2, 'string', 'optional', null],
        ['pinned_at', 'pinnedAt', 3, 'message', 'optional', 'timestamp'],
        ['pinned_by_id', 'pinnedById', 4, 'string', 'optional', null],
        ];
    }
}
