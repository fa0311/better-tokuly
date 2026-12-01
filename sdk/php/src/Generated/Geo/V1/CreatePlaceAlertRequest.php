<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.CreatePlaceAlertRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatePlaceAlertRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.CreatePlaceAlertRequest';

    public ?string $subject_user_id = null;
    public ?string $place_id = null;
    public ?LatLng $center = null;
    /** @var string|int|null PlaceLabel name */
    public string|int|null $subject_place_label = null;
    public ?float $radius_meters = null;
    public ?string $place_name = null;
    /** @var string|int|null AlertTrigger name */
    public string|int|null $trigger = null;
    public ?bool $recurring = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject_user_id', 'subjectUserId', 1, 'string', 'optional', null],
        ['place_id', 'placeId', 2, 'string', 'optional', null],
        ['center', 'center', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['subject_place_label', 'subjectPlaceLabel', 4, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['radius_meters', 'radiusMeters', 5, 'double', 'optional', null],
        ['place_name', 'placeName', 6, 'string', 'optional', null],
        ['trigger', 'trigger', 7, 'enum', 'optional', ['enum', AlertTrigger::class]],
        ['recurring', 'recurring', 8, 'bool', 'optional', null],
        ];
    }
}
