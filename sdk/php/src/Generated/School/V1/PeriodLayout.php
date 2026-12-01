<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.PeriodLayout`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PeriodLayout extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.PeriodLayout';

    /** @var string|int|null LayoutPreset name */
    public string|int|null $preset = null;
    /** @var list<Period> */
    public array $periods = [];
    /** @var list<string|int> */
    public array $weekdays = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['preset', 'preset', 1, 'enum', 'optional', ['enum', LayoutPreset::class]],
        ['periods', 'periods', 2, 'message', 'repeated', ['message', Period::class]],
        ['weekdays', 'weekdays', 3, 'enum', 'repeated', ['enum', Weekday::class]],
        ];
    }
}
