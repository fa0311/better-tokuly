<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.DailyPackStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DailyPackStats extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.DailyPackStats';

    public ?string $date = null;
    public string|int|null $sends = null;
    public string|int|null $installs = null;
    public string|int|null $sales = null;
    public string|int|null $earnings = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['sends', 'sends', 2, 'int64', 'optional', null],
        ['installs', 'installs', 3, 'int64', 'optional', null],
        ['sales', 'sales', 4, 'int64', 'optional', null],
        ['earnings', 'earnings', 5, 'int64', 'optional', null],
        ];
    }
}
