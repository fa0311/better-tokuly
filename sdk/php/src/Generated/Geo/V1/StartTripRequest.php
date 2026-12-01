<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.StartTripRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StartTripRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.StartTripRequest';

    public ?Destination $destination = null;
    /** @var string|int|null TravelMode name */
    public string|int|null $mode = null;
    /** @var list<string> */
    public array $share_with_user_ids = [];
    public ?bool $notify_on_arrival = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['destination', 'destination', 1, 'message', 'optional', ['message', Destination::class]],
        ['mode', 'mode', 2, 'enum', 'optional', ['enum', TravelMode::class]],
        ['share_with_user_ids', 'shareWithUserIds', 3, 'string', 'repeated', null],
        ['notify_on_arrival', 'notifyOnArrival', 4, 'bool', 'optional', null],
        ];
    }
}
