<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.Invite`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Invite extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Invite';

    public ?string $id = null;
    public ?string $community_id = null;
    public ?string $code = null;
    public ?string $url = null;
    public ?UserSummary $creator = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?int $max_uses = null;
    public ?int $use_count = null;
    public ?string $note = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['community_id', 'communityId', 2, 'string', 'optional', null],
        ['code', 'code', 3, 'string', 'optional', null],
        ['url', 'url', 4, 'string', 'optional', null],
        ['creator', 'creator', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['expires_at', 'expiresAt', 6, 'message', 'optional', 'timestamp'],
        ['max_uses', 'maxUses', 7, 'int32', 'optional', null],
        ['use_count', 'useCount', 8, 'int32', 'optional', null],
        ['note', 'note', 9, 'string', 'optional', null],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
