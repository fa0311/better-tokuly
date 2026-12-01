<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Common\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.common.v1.UserSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UserSummary extends Message
{
    public const FULL_NAME = 'tokuly.common.v1.UserSummary';

    public ?string $id = null;
    public ?string $handle = null;
    public ?string $display_name = null;
    public ?Image $avatar = null;
    public ?string $avatar_video_url = null;
    public ?bool $verified = null;
    public ?bool $deleted = null;
    public ?bool $bot = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['handle', 'handle', 2, 'string', 'optional', null],
        ['display_name', 'displayName', 3, 'string', 'optional', null],
        ['avatar', 'avatar', 4, 'message', 'optional', ['message', Image::class]],
        ['avatar_video_url', 'avatarVideoUrl', 5, 'string', 'optional', null],
        ['verified', 'verified', 6, 'bool', 'optional', null],
        ['deleted', 'deleted', 7, 'bool', 'optional', null],
        ['bot', 'bot', 8, 'bool', 'optional', null],
        ];
    }
}
