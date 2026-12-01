<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.PartySession`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PartySession extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.PartySession';

    public ?Party $party = null;
    public ?PartyMember $self = null;
    /** @var list<PartyMember> */
    public array $members = [];
    /** @var list<PartyMessage> */
    public array $recent_messages = [];
    public ?string $realtime_topic = null;
    public ?\DateTimeImmutable $server_time = null;
    public ?string $guest_token = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['party', 'party', 1, 'message', 'optional', ['message', Party::class]],
        ['self', 'self', 2, 'message', 'optional', ['message', PartyMember::class]],
        ['members', 'members', 3, 'message', 'repeated', ['message', PartyMember::class]],
        ['recent_messages', 'recentMessages', 4, 'message', 'repeated', ['message', PartyMessage::class]],
        ['realtime_topic', 'realtimeTopic', 5, 'string', 'optional', null],
        ['server_time', 'serverTime', 6, 'message', 'optional', 'timestamp'],
        ['guest_token', 'guestToken', 7, 'string', 'optional', null],
        ];
    }
}
