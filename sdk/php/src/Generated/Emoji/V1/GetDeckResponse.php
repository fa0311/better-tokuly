<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.GetDeckResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetDeckResponse extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.GetDeckResponse';

    /** @var list<PickerItem> */
    public array $items = [];
    public ?bool $is_default = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['items', 'items', 1, 'message', 'repeated', ['message', PickerItem::class]],
        ['is_default', 'isDefault', 2, 'bool', 'optional', null],
        ];
    }
}
