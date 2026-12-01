<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.UpdatePlaceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdatePlaceRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.UpdatePlaceRequest';

    public ?string $place_id = null;
    public ?string $name = null;
    public ?string $emoji = null;
    /** @var string|int|null PlaceLabel name */
    public string|int|null $label = null;
    public ?LatLng $center = null;
    public ?float $radius_meters = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?string $category = null;
    public ?string $photo_asset_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['place_id', 'placeId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['label', 'label', 4, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['center', 'center', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['radius_meters', 'radiusMeters', 6, 'double', 'optional', null],
        ['visibility', 'visibility', 7, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['category', 'category', 8, 'string', 'optional', null],
        ['photo_asset_id', 'photoAssetId', 9, 'string', 'optional', null],
        ];
    }
}
