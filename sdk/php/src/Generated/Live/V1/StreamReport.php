<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.StreamReport`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StreamReport extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.StreamReport';

    public ?StreamSummary $stream = null;
    public string|int|null $duration_seconds = null;
    public string|int|null $peak_viewers = null;
    public ?float $average_viewers = null;
    public string|int|null $chat_message_count = null;
    public string|int|null $new_subscribers = null;
    public string|int|null $gift_coins = null;
    public string|int|null $gift_net_coins = null;
    public string|int|null $gift_count = null;
    public string|int|null $like_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stream', 'stream', 1, 'message', 'optional', ['message', StreamSummary::class]],
        ['duration_seconds', 'durationSeconds', 2, 'int64', 'optional', null],
        ['peak_viewers', 'peakViewers', 3, 'int64', 'optional', null],
        ['average_viewers', 'averageViewers', 4, 'double', 'optional', null],
        ['chat_message_count', 'chatMessageCount', 5, 'int64', 'optional', null],
        ['new_subscribers', 'newSubscribers', 6, 'int64', 'optional', null],
        ['gift_coins', 'giftCoins', 7, 'int64', 'optional', null],
        ['gift_net_coins', 'giftNetCoins', 8, 'int64', 'optional', null],
        ['gift_count', 'giftCount', 9, 'int64', 'optional', null],
        ['like_count', 'likeCount', 10, 'int64', 'optional', null],
        ];
    }
}
