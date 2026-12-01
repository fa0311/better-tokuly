<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.GetLeaderboardResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetLeaderboardResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.GetLeaderboardResponse';

    public ?Leaderboard $board = null;
    /** @var string|int|null LeaderboardPeriod name */
    public string|int|null $period = null;
    public ?string $period_start = null;
    public ?string $period_end = null;
    /** @var list<LeaderboardEntry> */
    public array $entries = [];
    public ?LeaderboardEntry $me = null;
    public ?int $ranked_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['board', 'board', 1, 'message', 'optional', ['message', Leaderboard::class]],
        ['period', 'period', 2, 'enum', 'optional', ['enum', LeaderboardPeriod::class]],
        ['period_start', 'periodStart', 3, 'string', 'optional', null],
        ['period_end', 'periodEnd', 4, 'string', 'optional', null],
        ['entries', 'entries', 5, 'message', 'repeated', ['message', LeaderboardEntry::class]],
        ['me', 'me', 6, 'message', 'optional', ['message', LeaderboardEntry::class]],
        ['ranked_count', 'rankedCount', 7, 'int32', 'optional', null],
        ];
    }
}
