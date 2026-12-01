<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.CoverInput`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CoverInput extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.CoverInput';

    public ?int $offset_ms = null;
    public ?string $asset_id = null;
    public ?bool $poster = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['offset_ms', 'offsetMs', 1, 'int32', 'optional', null],
        ['asset_id', 'assetId', 2, 'string', 'optional', null],
        ['poster', 'poster', 3, 'bool', 'optional', null],
        ];
    }
}
