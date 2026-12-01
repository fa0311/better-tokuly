<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.MomentsEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MomentsEvent extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.MomentsEvent';

    public ?MomentDay $prompt = null;
    public ?MomentRef $friend_posted = null;
    public ?MomentRef $deleted = null;
    public ?ReactionsChanged $reactions_changed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['prompt', 'prompt', 1, 'message', 'optional', ['message', MomentDay::class]],
        ['friend_posted', 'friendPosted', 2, 'message', 'optional', ['message', MomentRef::class]],
        ['deleted', 'deleted', 3, 'message', 'optional', ['message', MomentRef::class]],
        ['reactions_changed', 'reactionsChanged', 4, 'message', 'optional', ['message', ReactionsChanged::class]],
        ];
    }
}
