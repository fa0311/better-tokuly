<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetCellsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetCellsResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetCellsResponse';

    /** @var list<string> */
    public array $cells = [];
    public ?int $resolution = null;
    public ?bool $truncated = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['cells', 'cells', 1, 'string', 'repeated', null],
        ['resolution', 'resolution', 2, 'int32', 'optional', null],
        ['truncated', 'truncated', 3, 'bool', 'optional', null],
        ];
    }
}
