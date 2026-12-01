<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.TrafficSourceStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TrafficSourceStats extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.TrafficSourceStats';

    /** @var string|int|null TrafficSource name */
    public string|int|null $source = null;
    public string|int|null $views = null;
    public ?float $watch_time_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['source', 'source', 1, 'enum', 'optional', ['enum', TrafficSource::class]],
        ['views', 'views', 2, 'int64', 'optional', null],
        ['watch_time_seconds', 'watchTimeSeconds', 3, 'double', 'optional', null],
        ];
    }
}
