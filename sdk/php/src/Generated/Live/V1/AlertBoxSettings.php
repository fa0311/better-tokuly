<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.AlertBoxSettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AlertBoxSettings extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.AlertBoxSettings';

    public ?bool $hide_gifts = null;
    public string|int|null $min_gift_coins = null;
    public ?bool $hide_subscribers = null;
    public ?bool $hide_raids = null;
    public ?int $duration_seconds = null;
    public ?string $gift_template = null;
    public ?string $subscriber_template = null;
    public ?string $raid_template = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['hide_gifts', 'hideGifts', 1, 'bool', 'optional', null],
        ['min_gift_coins', 'minGiftCoins', 2, 'int64', 'optional', null],
        ['hide_subscribers', 'hideSubscribers', 3, 'bool', 'optional', null],
        ['hide_raids', 'hideRaids', 4, 'bool', 'optional', null],
        ['duration_seconds', 'durationSeconds', 5, 'int32', 'optional', null],
        ['gift_template', 'giftTemplate', 6, 'string', 'optional', null],
        ['subscriber_template', 'subscriberTemplate', 7, 'string', 'optional', null],
        ['raid_template', 'raidTemplate', 8, 'string', 'optional', null],
        ];
    }
}
