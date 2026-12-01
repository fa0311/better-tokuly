<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.PartyMember`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PartyMember extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.PartyMember';

    public ?string $id = null;
    public ?UserSummary $user = null;
    public ?string $name = null;
    /** @var string|int|null PartyRole name */
    public string|int|null $role = null;
    public ?bool $is_guest = null;
    public ?\DateTimeImmutable $joined_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['role', 'role', 4, 'enum', 'optional', ['enum', PartyRole::class]],
        ['is_guest', 'isGuest', 5, 'bool', 'optional', null],
        ['joined_at', 'joinedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
