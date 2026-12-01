<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.federation.v1.Instance`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Instance extends Message
{
    public const FULL_NAME = 'tokuly.federation.v1.Instance';

    public ?string $host = null;
    /** @var string|int|null InstancePolicy name */
    public string|int|null $policy = null;
    public ?string $reason = null;
    public ?\DateTimeImmutable $first_seen_at = null;
    public ?\DateTimeImmutable $last_seen_at = null;
    public ?\DateTimeImmutable $policy_changed_at = null;
    public string|int|null $account_count = null;
    public string|int|null $follower_count = null;
    public string|int|null $following_count = null;
    public string|int|null $interaction_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['host', 'host', 1, 'string', 'optional', null],
        ['policy', 'policy', 2, 'enum', 'optional', ['enum', InstancePolicy::class]],
        ['reason', 'reason', 3, 'string', 'optional', null],
        ['first_seen_at', 'firstSeenAt', 4, 'message', 'optional', 'timestamp'],
        ['last_seen_at', 'lastSeenAt', 5, 'message', 'optional', 'timestamp'],
        ['policy_changed_at', 'policyChangedAt', 6, 'message', 'optional', 'timestamp'],
        ['account_count', 'accountCount', 7, 'int64', 'optional', null],
        ['follower_count', 'followerCount', 8, 'int64', 'optional', null],
        ['following_count', 'followingCount', 9, 'int64', 'optional', null],
        ['interaction_count', 'interactionCount', 10, 'int64', 'optional', null],
        ];
    }
}
