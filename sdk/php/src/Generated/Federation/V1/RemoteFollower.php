<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.federation.v1.RemoteFollower`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RemoteFollower extends Message
{
    public const FULL_NAME = 'tokuly.federation.v1.RemoteFollower';

    public ?string $id = null;
    public ?string $actor_url = null;
    public ?string $address = null;
    public ?string $display_name = null;
    public ?string $profile_url = null;
    public ?\DateTimeImmutable $followed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['actor_url', 'actorUrl', 2, 'string', 'optional', null],
        ['address', 'address', 3, 'string', 'optional', null],
        ['display_name', 'displayName', 4, 'string', 'optional', null],
        ['profile_url', 'profileUrl', 5, 'string', 'optional', null],
        ['followed_at', 'followedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
