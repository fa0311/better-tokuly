<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.BirthdayView`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BirthdayView extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.BirthdayView';

    public ?int $month = null;
    public ?int $day = null;
    public ?int $year = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['month', 'month', 1, 'int32', 'optional', null],
        ['day', 'day', 2, 'int32', 'optional', null],
        ['year', 'year', 3, 'int32', 'optional', null],
        ];
    }
}
