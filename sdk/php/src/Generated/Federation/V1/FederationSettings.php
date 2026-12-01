<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.federation.v1.FederationSettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FederationSettings extends Message
{
    public const FULL_NAME = 'tokuly.federation.v1.FederationSettings';

    public ?bool $enabled = null;
    /** @var string|int|null FederationUnavailableReason name */
    public string|int|null $unavailable_reason = null;
    public ?string $address = null;
    public ?string $actor_url = null;
    public ?\DateTimeImmutable $key_created_at = null;
    public ?int $remote_follower_count = null;
    public ?int $remote_following_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['enabled', 'enabled', 1, 'bool', 'optional', null],
        ['unavailable_reason', 'unavailableReason', 2, 'enum', 'optional', ['enum', FederationUnavailableReason::class]],
        ['address', 'address', 3, 'string', 'optional', null],
        ['actor_url', 'actorUrl', 4, 'string', 'optional', null],
        ['key_created_at', 'keyCreatedAt', 5, 'message', 'optional', 'timestamp'],
        ['remote_follower_count', 'remoteFollowerCount', 6, 'int32', 'optional', null],
        ['remote_following_count', 'remoteFollowingCount', 7, 'int32', 'optional', null],
        ];
    }
}
