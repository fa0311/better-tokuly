<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Gift`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Gift extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Gift';

    public ?string $id = null;
    public ?string $stream_id = null;
    public ?string $stream_title = null;
    public ?ChannelSummary $channel = null;
    public ?UserSummary $sender = null;
    public string|int|null $coins = null;
    public ?int $tier = null;
    public ?string $message = null;
    public ?\DateTimeImmutable $created_at = null;
    public string|int|null $offset_ms = null;
    public string|int|null $net_coins = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['stream_id', 'streamId', 2, 'string', 'optional', null],
        ['stream_title', 'streamTitle', 3, 'string', 'optional', null],
        ['channel', 'channel', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['sender', 'sender', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['coins', 'coins', 6, 'int64', 'optional', null],
        ['tier', 'tier', 7, 'int32', 'optional', null],
        ['message', 'message', 8, 'string', 'optional', null],
        ['created_at', 'createdAt', 9, 'message', 'optional', 'timestamp'],
        ['offset_ms', 'offsetMs', 10, 'int64', 'optional', null],
        ['net_coins', 'netCoins', 11, 'int64', 'optional', null],
        ];
    }
}
