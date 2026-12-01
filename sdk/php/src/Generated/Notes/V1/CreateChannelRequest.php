<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.CreateChannelRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateChannelRequest extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.CreateChannelRequest';

    public ?string $name = null;
    public ?string $description = null;
    public ?string $banner_asset_id = null;
    public ?string $color = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['banner_asset_id', 'bannerAssetId', 3, 'string', 'optional', null],
        ['color', 'color', 4, 'string', 'optional', null],
        ];
    }
}
