<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.UpdatePreferencesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdatePreferencesRequest extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.UpdatePreferencesRequest';

    public ?string $conversation_id = null;
    public ?bool $pinned = null;
    public ?bool $muted = null;
    public ?\DateTimeImmutable $muted_until = null;
    public ?bool $archived = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['conversation_id', 'conversationId', 1, 'string', 'optional', null],
        ['pinned', 'pinned', 2, 'bool', 'optional', null],
        ['muted', 'muted', 3, 'bool', 'optional', null],
        ['muted_until', 'mutedUntil', 4, 'message', 'optional', 'timestamp'],
        ['archived', 'archived', 5, 'bool', 'optional', null],
        ];
    }
}
