<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.ActivityCard`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ActivityCard extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.ActivityCard';

    /** @var string|int|null ActivityCardType name */
    public string|int|null $type = null;
    public ?Activity $activity = null;
    public ?int $count = null;
    /** @var list<Activity> */
    public array $more = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['type', 'type', 1, 'enum', 'optional', ['enum', ActivityCardType::class]],
        ['activity', 'activity', 2, 'message', 'optional', ['message', Activity::class]],
        ['count', 'count', 3, 'int32', 'optional', null],
        ['more', 'more', 4, 'message', 'repeated', ['message', Activity::class]],
        ];
    }
}
