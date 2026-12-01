<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.ListMissionsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListMissionsResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.ListMissionsResponse';

    /** @var list<Mission> */
    public array $daily = [];
    public ?Mission $weekly = null;
    public ?DailyBonus $daily_bonus = null;
    public ?int $rerolls_left = null;
    /** @var list<Mission> */
    public array $unclaimed = [];
    public ?\DateTimeImmutable $daily_resets_at = null;
    public ?\DateTimeImmutable $weekly_resets_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['daily', 'daily', 1, 'message', 'repeated', ['message', Mission::class]],
        ['weekly', 'weekly', 2, 'message', 'optional', ['message', Mission::class]],
        ['daily_bonus', 'dailyBonus', 3, 'message', 'optional', ['message', DailyBonus::class]],
        ['rerolls_left', 'rerollsLeft', 4, 'int32', 'optional', null],
        ['unclaimed', 'unclaimed', 5, 'message', 'repeated', ['message', Mission::class]],
        ['daily_resets_at', 'dailyResetsAt', 6, 'message', 'optional', 'timestamp'],
        ['weekly_resets_at', 'weeklyResetsAt', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
