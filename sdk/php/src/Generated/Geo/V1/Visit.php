<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Visit`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Visit extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Visit';

    public ?string $id = null;
    public ?Place $place = null;
    public ?string $name = null;
    public ?LatLng $center = null;
    public ?\DateTimeImmutable $arrived_at = null;
    public ?\DateTimeImmutable $departed_at = null;
    public string|int|null $duration_seconds = null;
    /** @var list<UserSummary> */
    public array $with_friends = [];
    public ?bool $check_in = null;
    public ?string $message = null;
    public ?string $locality = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['place', 'place', 2, 'message', 'optional', ['message', Place::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['center', 'center', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['arrived_at', 'arrivedAt', 5, 'message', 'optional', 'timestamp'],
        ['departed_at', 'departedAt', 6, 'message', 'optional', 'timestamp'],
        ['duration_seconds', 'durationSeconds', 7, 'int64', 'optional', null],
        ['with_friends', 'withFriends', 8, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['check_in', 'checkIn', 9, 'bool', 'optional', null],
        ['message', 'message', 10, 'string', 'optional', null],
        ['locality', 'locality', 11, 'string', 'optional', null],
        ];
    }
}
