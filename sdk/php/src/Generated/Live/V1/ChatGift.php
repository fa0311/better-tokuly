<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ChatGift`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChatGift extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ChatGift';

    public ?string $gift_id = null;
    public string|int|null $coins = null;
    public ?int $tier = null;
    public ?\DateTimeImmutable $highlighted_until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['gift_id', 'giftId', 1, 'string', 'optional', null],
        ['coins', 'coins', 2, 'int64', 'optional', null],
        ['tier', 'tier', 3, 'int32', 'optional', null],
        ['highlighted_until', 'highlightedUntil', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
