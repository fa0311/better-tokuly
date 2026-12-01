<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.FreePeriod`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FreePeriod extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.FreePeriod';

    public ?string $date = null;
    public ?int $period = null;
    public ?\DateTimeImmutable $starts_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?int $start_minute = null;
    public ?int $end_minute = null;
    public ?bool $between_classes = null;
    /** @var list<UserSummary> */
    public array $free_friends = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['period', 'period', 2, 'int32', 'optional', null],
        ['starts_at', 'startsAt', 3, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 4, 'message', 'optional', 'timestamp'],
        ['start_minute', 'startMinute', 5, 'int32', 'optional', null],
        ['end_minute', 'endMinute', 6, 'int32', 'optional', null],
        ['between_classes', 'betweenClasses', 7, 'bool', 'optional', null],
        ['free_friends', 'freeFriends', 8, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ];
    }
}
