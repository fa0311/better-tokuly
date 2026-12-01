<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.PlaceAlert`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlaceAlert extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.PlaceAlert';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?UserSummary $subject = null;
    public ?string $place_name = null;
    public ?LatLng $center = null;
    public ?float $radius_meters = null;
    /** @var string|int|null AlertTrigger name */
    public string|int|null $trigger = null;
    public ?bool $recurring = null;
    /** @var string|int|null AlertStatus name */
    public string|int|null $status = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $last_fired_at = null;
    /** @var string|int|null PlaceLabel name */
    public string|int|null $subject_place_label = null;
    public ?\DateTimeImmutable $expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['subject', 'subject', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['place_name', 'placeName', 4, 'string', 'optional', null],
        ['center', 'center', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['radius_meters', 'radiusMeters', 6, 'double', 'optional', null],
        ['trigger', 'trigger', 7, 'enum', 'optional', ['enum', AlertTrigger::class]],
        ['recurring', 'recurring', 8, 'bool', 'optional', null],
        ['status', 'status', 9, 'enum', 'optional', ['enum', AlertStatus::class]],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['last_fired_at', 'lastFiredAt', 11, 'message', 'optional', 'timestamp'],
        ['subject_place_label', 'subjectPlaceLabel', 12, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['expires_at', 'expiresAt', 13, 'message', 'optional', 'timestamp'],
        ];
    }
}
