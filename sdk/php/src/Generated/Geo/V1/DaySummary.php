<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.DaySummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DaySummary extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.DaySummary';

    public ?string $date = null;
    public ?float $distance_meters = null;
    public ?int $visit_count = null;
    public ?int $new_cell_count = null;
    public ?bool $has_memo = null;
    public ?Image $thumbnail = null;
    public ?string $top_locality = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['distance_meters', 'distanceMeters', 2, 'double', 'optional', null],
        ['visit_count', 'visitCount', 3, 'int32', 'optional', null],
        ['new_cell_count', 'newCellCount', 4, 'int32', 'optional', null],
        ['has_memo', 'hasMemo', 5, 'bool', 'optional', null],
        ['thumbnail', 'thumbnail', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['top_locality', 'topLocality', 7, 'string', 'optional', null],
        ];
    }
}
