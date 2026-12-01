<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.HangoutViewer`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class HangoutViewer extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.HangoutViewer';

    /** @var string|int|null HangoutMemberState name */
    public string|int|null $state = null;
    public ?bool $owner = null;
    public ?bool $inside = null;
    public ?bool $muted = null;
    public ?bool $can_invite = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['state', 'state', 1, 'enum', 'optional', ['enum', HangoutMemberState::class]],
        ['owner', 'owner', 2, 'bool', 'optional', null],
        ['inside', 'inside', 3, 'bool', 'optional', null],
        ['muted', 'muted', 4, 'bool', 'optional', null],
        ['can_invite', 'canInvite', 5, 'bool', 'optional', null],
        ];
    }
}
