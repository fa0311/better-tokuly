<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GeoEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GeoEvent extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GeoEvent';

    public ?FriendLocation $location = null;
    public ?string $location_removed_user_id = null;
    public ?Gathering $gathering_updated = null;
    public ?string $gathering_ended_id = null;
    public ?Trip $trip_updated = null;
    public ?PlaceAlert $place_alert_updated = null;
    public ?PlaceAlertFired $place_alert_fired = null;
    public ?Sos $sos_updated = null;
    public ?VisitEvent $visit = null;
    public ?FootprintProgress $footprint_progress = null;
    public string|int|null $removal_sequence = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['location', 'location', 1, 'message', 'optional', ['message', FriendLocation::class]],
        ['location_removed_user_id', 'locationRemovedUserId', 2, 'string', 'optional', null],
        ['gathering_updated', 'gatheringUpdated', 3, 'message', 'optional', ['message', Gathering::class]],
        ['gathering_ended_id', 'gatheringEndedId', 4, 'string', 'optional', null],
        ['trip_updated', 'tripUpdated', 5, 'message', 'optional', ['message', Trip::class]],
        ['place_alert_updated', 'placeAlertUpdated', 6, 'message', 'optional', ['message', PlaceAlert::class]],
        ['place_alert_fired', 'placeAlertFired', 7, 'message', 'optional', ['message', PlaceAlertFired::class]],
        ['sos_updated', 'sosUpdated', 8, 'message', 'optional', ['message', Sos::class]],
        ['visit', 'visit', 9, 'message', 'optional', ['message', VisitEvent::class]],
        ['footprint_progress', 'footprintProgress', 10, 'message', 'optional', ['message', FootprintProgress::class]],
        ['removal_sequence', 'removalSequence', 11, 'int64', 'optional', null],
        ];
    }
}
