<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Gathering`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Gathering extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Gathering';

    public ?string $id = null;
    public ?LatLng $center = null;
    /** @var list<GatheringMember> */
    public array $members = [];
    public ?string $place_name = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?bool $at_private_place = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['center', 'center', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['members', 'members', 3, 'message', 'repeated', ['message', GatheringMember::class]],
        ['place_name', 'placeName', 4, 'string', 'optional', null],
        ['started_at', 'startedAt', 5, 'message', 'optional', 'timestamp'],
        ['at_private_place', 'atPrivatePlace', 6, 'bool', 'optional', null],
        ];
    }
}
