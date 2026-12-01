<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.PlaceSuggestion`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlaceSuggestion extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.PlaceSuggestion';

    public ?LatLng $center = null;
    public ?string $suggested_name = null;
    /** @var string|int|null PlaceLabel name */
    public string|int|null $suggested_label = null;
    public ?int $visit_count = null;
    public string|int|null $total_seconds = null;
    /** @var string|int|null PlaceSuggestionSource name */
    public string|int|null $source = null;
    public ?string $id = null;
    public ?string $import_id = null;
    public ?string $address = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['center', 'center', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['suggested_name', 'suggestedName', 2, 'string', 'optional', null],
        ['suggested_label', 'suggestedLabel', 3, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['visit_count', 'visitCount', 4, 'int32', 'optional', null],
        ['total_seconds', 'totalSeconds', 5, 'int64', 'optional', null],
        ['source', 'source', 6, 'enum', 'optional', ['enum', PlaceSuggestionSource::class]],
        ['id', 'id', 7, 'string', 'optional', null],
        ['import_id', 'importId', 8, 'string', 'optional', null],
        ['address', 'address', 9, 'string', 'optional', null],
        ];
    }
}
