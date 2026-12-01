<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\BoundingBox;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetCellsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetCellsRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetCellsRequest';

    public ?string $user_id = null;
    public ?BoundingBox $bounds = null;
    public ?float $zoom = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['bounds', 'bounds', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\BoundingBox::class]],
        ['zoom', 'zoom', 3, 'double', 'optional', null],
        ];
    }
}
