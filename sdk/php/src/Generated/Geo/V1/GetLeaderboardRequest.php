<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetLeaderboardRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetLeaderboardRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetLeaderboardRequest';

    public ?string $region_id = null;
    /** @var string|int|null LeaderboardScope name */
    public string|int|null $scope = null;
    public ?int $limit = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['region_id', 'regionId', 1, 'string', 'optional', null],
        ['scope', 'scope', 2, 'enum', 'optional', ['enum', LeaderboardScope::class]],
        ['limit', 'limit', 3, 'int32', 'optional', null],
        ];
    }
}
