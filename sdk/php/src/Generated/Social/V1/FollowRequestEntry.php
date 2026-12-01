<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.FollowRequestEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FollowRequestEntry extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.FollowRequestEntry';

    public ?string $id = null;
    public ?UserSummary $from = null;
    public ?UserSummary $to = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?int $known_follower_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['from', 'from', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['to', 'to', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 4, 'message', 'optional', 'timestamp'],
        ['known_follower_count', 'knownFollowerCount', 5, 'int32', 'optional', null],
        ];
    }
}
