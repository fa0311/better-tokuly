<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.GetStampResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStampResponse extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.GetStampResponse';

    public ?Stamp $stamp = null;
    public ?PackSummary $pack = null;
    public ?bool $can_save = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stamp', 'stamp', 1, 'message', 'optional', ['message', Stamp::class]],
        ['pack', 'pack', 2, 'message', 'optional', ['message', PackSummary::class]],
        ['can_save', 'canSave', 3, 'bool', 'optional', null],
        ];
    }
}
