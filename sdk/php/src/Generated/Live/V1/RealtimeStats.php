<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.RealtimeStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RealtimeStats extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.RealtimeStats';

    /** @var string|int|null StreamStatus name */
    public string|int|null $status = null;
    public ?bool $encoder_connected = null;
    public string|int|null $viewers = null;
    public string|int|null $peak_viewers = null;
    public string|int|null $uptime_seconds = null;
    public string|int|null $like_count = null;
    public string|int|null $chat_message_count = null;
    public string|int|null $chat_messages_per_minute = null;
    public string|int|null $gift_coins = null;
    public string|int|null $gift_count = null;
    public string|int|null $new_subscribers = null;
    /** @var list<ViewerSample> */
    public array $viewer_samples = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['status', 'status', 1, 'enum', 'optional', ['enum', StreamStatus::class]],
        ['encoder_connected', 'encoderConnected', 2, 'bool', 'optional', null],
        ['viewers', 'viewers', 3, 'int64', 'optional', null],
        ['peak_viewers', 'peakViewers', 4, 'int64', 'optional', null],
        ['uptime_seconds', 'uptimeSeconds', 5, 'int64', 'optional', null],
        ['like_count', 'likeCount', 6, 'int64', 'optional', null],
        ['chat_message_count', 'chatMessageCount', 7, 'int64', 'optional', null],
        ['chat_messages_per_minute', 'chatMessagesPerMinute', 8, 'int64', 'optional', null],
        ['gift_coins', 'giftCoins', 9, 'int64', 'optional', null],
        ['gift_count', 'giftCount', 10, 'int64', 'optional', null],
        ['new_subscribers', 'newSubscribers', 11, 'int64', 'optional', null],
        ['viewer_samples', 'viewerSamples', 12, 'message', 'repeated', ['message', ViewerSample::class]],
        ];
    }
}
