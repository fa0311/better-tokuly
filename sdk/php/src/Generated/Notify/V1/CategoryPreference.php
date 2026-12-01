<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.CategoryPreference`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CategoryPreference extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.CategoryPreference';

    public ?string $category = null;
    public ?string $label = null;
    public ?string $description = null;
    public ?bool $inbox = null;
    public ?bool $push = null;
    public ?bool $inbox_locked = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['category', 'category', 1, 'string', 'optional', null],
        ['label', 'label', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['inbox', 'inbox', 4, 'bool', 'optional', null],
        ['push', 'push', 5, 'bool', 'optional', null],
        ['inbox_locked', 'inboxLocked', 6, 'bool', 'optional', null],
        ];
    }
}
