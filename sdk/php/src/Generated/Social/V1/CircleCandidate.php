<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.CircleCandidate`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CircleCandidate extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.CircleCandidate';

    public ?UserSummary $user = null;
    public ?bool $friend = null;
    public ?bool $follower = null;
    public ?bool $member = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['friend', 'friend', 2, 'bool', 'optional', null],
        ['follower', 'follower', 3, 'bool', 'optional', null],
        ['member', 'member', 4, 'bool', 'optional', null],
        ];
    }
}
