<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.StreamStudioInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StreamStudioInfo extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.StreamStudioInfo';

    public ?bool $encoder_connected = null;
    public ?string $encoder_protocol = null;
    public ?bool $auto_start = null;
    public string|int|null $gift_coins = null;
    public string|int|null $gift_count = null;
    public string|int|null $chat_message_count = null;
    public string|int|null $new_subscribers = null;
    public ?string $archive_error = null;
    /** @var string|int|null EndReason name */
    public string|int|null $end_reason = null;
    public ?string $circle_id = null;
    public ?bool $gifts_age_restricted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['encoder_connected', 'encoderConnected', 1, 'bool', 'optional', null],
        ['encoder_protocol', 'encoderProtocol', 2, 'string', 'optional', null],
        ['auto_start', 'autoStart', 3, 'bool', 'optional', null],
        ['gift_coins', 'giftCoins', 4, 'int64', 'optional', null],
        ['gift_count', 'giftCount', 5, 'int64', 'optional', null],
        ['chat_message_count', 'chatMessageCount', 6, 'int64', 'optional', null],
        ['new_subscribers', 'newSubscribers', 7, 'int64', 'optional', null],
        ['archive_error', 'archiveError', 8, 'string', 'optional', null],
        ['end_reason', 'endReason', 9, 'enum', 'optional', ['enum', EndReason::class]],
        ['circle_id', 'circleId', 10, 'string', 'optional', null],
        ['gifts_age_restricted', 'giftsAgeRestricted', 11, 'bool', 'optional', null],
        ];
    }
}
