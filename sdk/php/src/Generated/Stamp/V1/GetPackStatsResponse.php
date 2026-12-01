<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.GetPackStatsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetPackStatsResponse extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.GetPackStatsResponse';

    public string|int|null $install_count = null;
    public string|int|null $send_count = null;
    public string|int|null $sale_count = null;
    public string|int|null $earnings = null;
    public string|int|null $like_count = null;
    /** @var list<DailyPackStats> */
    public array $daily = [];
    /** @var list<ContextSends> */
    public array $contexts = [];
    /** @var list<StampSends> */
    public array $top_stamps = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['install_count', 'installCount', 1, 'int64', 'optional', null],
        ['send_count', 'sendCount', 2, 'int64', 'optional', null],
        ['sale_count', 'saleCount', 3, 'int64', 'optional', null],
        ['earnings', 'earnings', 4, 'int64', 'optional', null],
        ['like_count', 'likeCount', 5, 'int64', 'optional', null],
        ['daily', 'daily', 6, 'message', 'repeated', ['message', DailyPackStats::class]],
        ['contexts', 'contexts', 7, 'message', 'repeated', ['message', ContextSends::class]],
        ['top_stamps', 'topStamps', 8, 'message', 'repeated', ['message', StampSends::class]],
        ];
    }
}
