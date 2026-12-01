<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.UpdateFriendPrefsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateFriendPrefsRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.UpdateFriendPrefsRequest';

    public ?string $user_id = null;
    public ?string $nickname = null;
    public ?bool $favorite = null;
    public ?bool $muted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['nickname', 'nickname', 2, 'string', 'optional', null],
        ['favorite', 'favorite', 3, 'bool', 'optional', null],
        ['muted', 'muted', 4, 'bool', 'optional', null],
        ];
    }
}
