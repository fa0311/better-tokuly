<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ReactedSubject`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReactedSubject extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ReactedSubject';

    public ?SubjectPreview $subject = null;
    public ?Reaction $reaction = null;
    public ?\DateTimeImmutable $reacted_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject', 'subject', 1, 'message', 'optional', ['message', SubjectPreview::class]],
        ['reaction', 'reaction', 2, 'message', 'optional', ['message', Reaction::class]],
        ['reacted_at', 'reactedAt', 3, 'message', 'optional', 'timestamp'],
        ];
    }
}
