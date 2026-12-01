<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.FootprintProgress`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FootprintProgress extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.FootprintProgress';

    /** @var list<string> */
    public array $new_cells = [];
    public string|int|null $total_cell_count = null;
    public ?Region $new_region = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['new_cells', 'newCells', 1, 'string', 'repeated', null],
        ['total_cell_count', 'totalCellCount', 2, 'int64', 'optional', null],
        ['new_region', 'newRegion', 3, 'message', 'optional', ['message', Region::class]],
        ];
    }
}
