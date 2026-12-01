<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.BumpRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BumpRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.BumpRequest';

    public ?LatLng $location = null;
    public ?float $accuracy_meters = null;
    public ?\DateTimeImmutable $shaken_at = null;
    public ?float $intensity = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['location', 'location', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['accuracy_meters', 'accuracyMeters', 2, 'double', 'optional', null],
        ['shaken_at', 'shakenAt', 3, 'message', 'optional', 'timestamp'],
        ['intensity', 'intensity', 4, 'double', 'optional', null],
        ];
    }
}
