<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Milestone`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Milestone extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Milestone';

    /** @var string|int|null MilestoneKind name */
    public string|int|null $kind = null;
    public ?int $number = null;
    public ?string $date = null;
    public ?int $days_left = null;
    public ?LocalizedText $label = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', MilestoneKind::class]],
        ['number', 'number', 2, 'int32', 'optional', null],
        ['date', 'date', 3, 'string', 'optional', null],
        ['days_left', 'daysLeft', 4, 'int32', 'optional', null],
        ['label', 'label', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ];
    }
}
