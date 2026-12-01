<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.ListRecentStampsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListRecentStampsRequest extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.ListRecentStampsRequest';

    /** @var string|int|null RecentOrder name */
    public string|int|null $order = null;
    public ?int $limit = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['order', 'order', 1, 'enum', 'optional', ['enum', RecentOrder::class]],
        ['limit', 'limit', 2, 'int32', 'optional', null],
        ];
    }
}
