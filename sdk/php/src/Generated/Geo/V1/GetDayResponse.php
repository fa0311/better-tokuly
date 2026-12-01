<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\BoundingBox;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetDayResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetDayResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetDayResponse';

    public ?DaySummary $summary = null;
    public ?string $path_polyline = null;
    /** @var list<Visit> */
    public array $visits = [];
    /** @var list<UserSummary> */
    public array $friends_met = [];
    public ?DayMemo $memo = null;
    public ?BoundingBox $bounds = null;
    public ?float $max_speed_mps = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['summary', 'summary', 1, 'message', 'optional', ['message', DaySummary::class]],
        ['path_polyline', 'pathPolyline', 2, 'string', 'optional', null],
        ['visits', 'visits', 3, 'message', 'repeated', ['message', Visit::class]],
        ['friends_met', 'friendsMet', 4, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['memo', 'memo', 5, 'message', 'optional', ['message', DayMemo::class]],
        ['bounds', 'bounds', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\BoundingBox::class]],
        ['max_speed_mps', 'maxSpeedMps', 7, 'double', 'optional', null],
        ];
    }
}
