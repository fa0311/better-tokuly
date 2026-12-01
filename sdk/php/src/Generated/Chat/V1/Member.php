<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.Member`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Member extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.Member';

    public ?UserSummary $user = null;
    /** @var string|int|null MemberRole name */
    public string|int|null $role = null;
    public ?\DateTimeImmutable $joined_at = null;
    public ?string $added_by_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['role', 'role', 2, 'enum', 'optional', ['enum', MemberRole::class]],
        ['joined_at', 'joinedAt', 3, 'message', 'optional', 'timestamp'],
        ['added_by_id', 'addedById', 4, 'string', 'optional', null],
        ];
    }
}
