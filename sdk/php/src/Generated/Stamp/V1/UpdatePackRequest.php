<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.UpdatePackRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdatePackRequest extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.UpdatePackRequest';

    public ?string $pack_id = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?TagList $tags = null;
    public ?int $price = null;
    public ?string $cover_stamp_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['pack_id', 'packId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['tags', 'tags', 4, 'message', 'optional', ['message', TagList::class]],
        ['price', 'price', 5, 'int32', 'optional', null],
        ['cover_stamp_id', 'coverStampId', 6, 'string', 'optional', null],
        ];
    }
}
