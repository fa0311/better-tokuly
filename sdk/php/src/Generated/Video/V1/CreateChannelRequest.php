<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.CreateChannelRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateChannelRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.CreateChannelRequest';

    public ?string $handle = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?string $icon_asset_id = null;
    public ?string $banner_asset_id = null;
    /** @var list<ChannelLink> */
    public array $links = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['handle', 'handle', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['icon_asset_id', 'iconAssetId', 4, 'string', 'optional', null],
        ['banner_asset_id', 'bannerAssetId', 5, 'string', 'optional', null],
        ['links', 'links', 6, 'message', 'repeated', ['message', ChannelLink::class]],
        ];
    }
}
