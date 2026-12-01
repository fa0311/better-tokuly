<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Trip`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Trip extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Trip';

    public ?string $id = null;
    public ?UserSummary $user = null;
    public ?Destination $destination = null;
    /** @var string|int|null TravelMode name */
    public string|int|null $mode = null;
    /** @var string|int|null TripStatus name */
    public string|int|null $status = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $eta = null;
    public ?float $distance_remaining_meters = null;
    public ?string $route_polyline = null;
    public ?\DateTimeImmutable $ended_at = null;
    /** @var list<string> */
    public array $shared_with_user_ids = [];
    public ?bool $notify_on_arrival = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['destination', 'destination', 3, 'message', 'optional', ['message', Destination::class]],
        ['mode', 'mode', 4, 'enum', 'optional', ['enum', TravelMode::class]],
        ['status', 'status', 5, 'enum', 'optional', ['enum', TripStatus::class]],
        ['started_at', 'startedAt', 6, 'message', 'optional', 'timestamp'],
        ['eta', 'eta', 7, 'message', 'optional', 'timestamp'],
        ['distance_remaining_meters', 'distanceRemainingMeters', 8, 'double', 'optional', null],
        ['route_polyline', 'routePolyline', 9, 'string', 'optional', null],
        ['ended_at', 'endedAt', 10, 'message', 'optional', 'timestamp'],
        ['shared_with_user_ids', 'sharedWithUserIds', 11, 'string', 'repeated', null],
        ['notify_on_arrival', 'notifyOnArrival', 12, 'bool', 'optional', null],
        ];
    }
}
