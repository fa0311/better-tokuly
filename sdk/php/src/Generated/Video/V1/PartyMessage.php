<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\StampRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.PartyMessage`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PartyMessage extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.PartyMessage';

    public ?string $id = null;
    public ?PartyMember $sender = null;
    public ?string $text = null;
    public ?StampRef $stamp = null;
    public ?\DateTimeImmutable $sent_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['sender', 'sender', 2, 'message', 'optional', ['message', PartyMember::class]],
        ['text', 'text', 3, 'string', 'optional', null],
        ['stamp', 'stamp', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['sent_at', 'sentAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
