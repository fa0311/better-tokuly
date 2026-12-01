<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.Round`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Round extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.Round';

    public ?string $id = null;
    /** @var string|int|null RoundState name */
    public string|int|null $state = null;
    public ?int $poll_count = null;
    public ?int $answered_count = null;
    public ?Poll $poll = null;
    public ?\DateTimeImmutable $next_round_at = null;
    public string|int|null $reward_coins = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['state', 'state', 2, 'enum', 'optional', ['enum', RoundState::class]],
        ['poll_count', 'pollCount', 3, 'int32', 'optional', null],
        ['answered_count', 'answeredCount', 4, 'int32', 'optional', null],
        ['poll', 'poll', 5, 'message', 'optional', ['message', Poll::class]],
        ['next_round_at', 'nextRoundAt', 6, 'message', 'optional', 'timestamp'],
        ['reward_coins', 'rewardCoins', 7, 'int64', 'optional', null],
        ];
    }
}
