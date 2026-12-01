<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.RecapHighlight`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RecapHighlight extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.RecapHighlight';

    /** @var string|int|null RecapHighlightType name */
    public string|int|null $type = null;
    public ?string $text = null;
    public ?int $value = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['type', 'type', 1, 'enum', 'optional', ['enum', RecapHighlightType::class]],
        ['text', 'text', 2, 'string', 'optional', null],
        ['value', 'value', 3, 'int32', 'optional', null],
        ];
    }
}
