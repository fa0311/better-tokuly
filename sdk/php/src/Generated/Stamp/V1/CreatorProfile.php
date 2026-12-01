<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.CreatorProfile`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatorProfile extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.CreatorProfile';

    public ?bool $trusted = null;
    public ?int $pack_count = null;
    public ?int $published_pack_count = null;
    public string|int|null $install_count = null;
    public string|int|null $send_count = null;
    public string|int|null $sale_count = null;
    public string|int|null $earnings = null;
    public ?int $fee_percent = null;
    public ?int $max_packs = null;
    public ?int $max_stamps_per_pack = null;
    public ?int $min_price = null;
    public ?int $max_price = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['trusted', 'trusted', 1, 'bool', 'optional', null],
        ['pack_count', 'packCount', 2, 'int32', 'optional', null],
        ['published_pack_count', 'publishedPackCount', 3, 'int32', 'optional', null],
        ['install_count', 'installCount', 4, 'int64', 'optional', null],
        ['send_count', 'sendCount', 5, 'int64', 'optional', null],
        ['sale_count', 'saleCount', 6, 'int64', 'optional', null],
        ['earnings', 'earnings', 7, 'int64', 'optional', null],
        ['fee_percent', 'feePercent', 8, 'int32', 'optional', null],
        ['max_packs', 'maxPacks', 9, 'int32', 'optional', null],
        ['max_stamps_per_pack', 'maxStampsPerPack', 10, 'int32', 'optional', null],
        ['min_price', 'minPrice', 11, 'int32', 'optional', null],
        ['max_price', 'maxPrice', 12, 'int32', 'optional', null],
        ];
    }
}
