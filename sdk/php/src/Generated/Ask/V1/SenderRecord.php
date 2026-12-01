<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.SenderRecord`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SenderRecord extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.SenderRecord';

    public ?UserSummary $sender = null;
    public ?UserSummary $recipient = null;
    public ?bool $signed = null;
    public ?bool $dropped = null;
    public ?bool $sender_banned = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['sender', 'sender', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['recipient', 'recipient', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['signed', 'signed', 3, 'bool', 'optional', null],
        ['dropped', 'dropped', 4, 'bool', 'optional', null],
        ['sender_banned', 'senderBanned', 5, 'bool', 'optional', null],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
