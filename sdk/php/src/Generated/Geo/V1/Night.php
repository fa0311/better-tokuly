<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Night`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Night extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Night';

    public ?string $date = null;
    public ?Place $place = null;
    public ?string $name = null;
    public ?LatLng $center = null;
    public ?\DateTimeImmutable $from = null;
    public ?\DateTimeImmutable $to = null;
    /** @var list<UserSummary> */
    public array $with_friends = [];
    public ?bool $at_home = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['place', 'place', 2, 'message', 'optional', ['message', Place::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['center', 'center', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['from', 'from', 5, 'message', 'optional', 'timestamp'],
        ['to', 'to', 6, 'message', 'optional', 'timestamp'],
        ['with_friends', 'withFriends', 7, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['at_home', 'atHome', 8, 'bool', 'optional', null],
        ];
    }
}
