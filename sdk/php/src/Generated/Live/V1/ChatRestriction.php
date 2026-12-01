<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ChatRestriction`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChatRestriction extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ChatRestriction';

    public ?UserSummary $user = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?string $reason = null;
    public ?UserSummary $moderator = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['expires_at', 'expiresAt', 2, 'message', 'optional', 'timestamp'],
        ['reason', 'reason', 3, 'string', 'optional', null],
        ['moderator', 'moderator', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
