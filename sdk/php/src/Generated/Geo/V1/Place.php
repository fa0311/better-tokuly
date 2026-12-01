<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Place`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Place extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Place';

    public ?string $id = null;
    public ?string $owner_id = null;
    public ?string $name = null;
    public ?string $emoji = null;
    /** @var string|int|null PlaceLabel name */
    public string|int|null $label = null;
    public ?LatLng $center = null;
    public ?float $radius_meters = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?string $address = null;
    public ?string $category = null;
    public ?bool $auto_detected = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?int $my_visit_count = null;
    public ?\DateTimeImmutable $my_last_visit_at = null;
    public ?bool $saved = null;
    public ?Image $photo = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner_id', 'ownerId', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['label', 'label', 5, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['center', 'center', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['radius_meters', 'radiusMeters', 7, 'double', 'optional', null],
        ['visibility', 'visibility', 8, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['address', 'address', 9, 'string', 'optional', null],
        ['category', 'category', 10, 'string', 'optional', null],
        ['auto_detected', 'autoDetected', 11, 'bool', 'optional', null],
        ['created_at', 'createdAt', 12, 'message', 'optional', 'timestamp'],
        ['my_visit_count', 'myVisitCount', 13, 'int32', 'optional', null],
        ['my_last_visit_at', 'myLastVisitAt', 14, 'message', 'optional', 'timestamp'],
        ['saved', 'saved', 15, 'bool', 'optional', null],
        ['photo', 'photo', 16, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ];
    }
}
