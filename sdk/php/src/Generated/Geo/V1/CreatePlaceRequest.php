<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.CreatePlaceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatePlaceRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.CreatePlaceRequest';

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
    public ?string $suggestion_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['emoji', 'emoji', 2, 'string', 'optional', null],
        ['label', 'label', 3, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['center', 'center', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['radius_meters', 'radiusMeters', 5, 'double', 'optional', null],
        ['visibility', 'visibility', 6, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['category', 'category', 7, 'string', 'optional', null],
        ['photo_asset_id', 'photoAssetId', 8, 'string', 'optional', null],
        ['suggestion_id', 'suggestionId', 9, 'string', 'optional', null],
        ];
    }
}
