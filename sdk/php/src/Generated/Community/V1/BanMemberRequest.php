<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.BanMemberRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BanMemberRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.BanMemberRequest';

    public ?string $community_id = null;
    public ?string $user_id = null;
    public ?string $reason = null;
    public ?\DateTimeImmutable $expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['community_id', 'communityId', 1, 'string', 'optional', null],
        ['user_id', 'userId', 2, 'string', 'optional', null],
        ['reason', 'reason', 3, 'string', 'optional', null],
        ['expires_at', 'expiresAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
