<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.CheckInRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CheckInRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.CheckInRequest';

    public ?string $place_id = null;
    public ?LatLng $position = null;
    public ?string $message = null;
    /** @var list<string> */
    public array $with_user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['place_id', 'placeId', 1, 'string', 'optional', null],
        ['position', 'position', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['message', 'message', 3, 'string', 'optional', null],
        ['with_user_ids', 'withUserIds', 4, 'string', 'repeated', null],
        ];
    }
}
