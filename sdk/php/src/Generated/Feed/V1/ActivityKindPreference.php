<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.ActivityKindPreference`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ActivityKindPreference extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.ActivityKindPreference';

    public ?string $kind = null;
    public ?string $label = null;
    public ?bool $visible_to_others = null;
    public ?int $entry_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'string', 'optional', null],
        ['label', 'label', 2, 'string', 'optional', null],
        ['visible_to_others', 'visibleToOthers', 3, 'bool', 'optional', null],
        ['entry_count', 'entryCount', 4, 'int32', 'optional', null],
        ];
    }
}
