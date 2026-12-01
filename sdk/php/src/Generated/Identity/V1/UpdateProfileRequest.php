<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.UpdateProfileRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateProfileRequest extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.UpdateProfileRequest';

    public ?string $display_name = null;
    public ?string $handle = null;
    public ?string $bio = null;
    public ?string $avatar_asset_id = null;
    public ?string $avatar_video_asset_id = null;
    public ?string $banner_asset_id = null;
    public ?string $locale = null;
    public ?string $time_zone = null;
    public ?string $school_name = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['display_name', 'displayName', 1, 'string', 'optional', null],
        ['handle', 'handle', 2, 'string', 'optional', null],
        ['bio', 'bio', 3, 'string', 'optional', null],
        ['avatar_asset_id', 'avatarAssetId', 4, 'string', 'optional', null],
        ['avatar_video_asset_id', 'avatarVideoAssetId', 5, 'string', 'optional', null],
        ['banner_asset_id', 'bannerAssetId', 6, 'string', 'optional', null],
        ['locale', 'locale', 7, 'string', 'optional', null],
        ['time_zone', 'timeZone', 8, 'string', 'optional', null],
        ['school_name', 'schoolName', 9, 'string', 'optional', null],
        ];
    }
}
