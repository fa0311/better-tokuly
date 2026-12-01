<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.Mission`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Mission extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.Mission';

    public ?string $id = null;
    public ?string $key = null;
    /** @var string|int|null MissionPeriod name */
    public string|int|null $period = null;
    /** @var string|int|null MissionDifficulty name */
    public string|int|null $difficulty = null;
    public ?LocalizedText $title = null;
    public ?LocalizedText $description = null;
    public ?string $emoji = null;
    public string|int|null $progress = null;
    public string|int|null $target = null;
    /** @var string|int|null MissionState name */
    public string|int|null $state = null;
    public ?Reward $reward = null;
    public ?string $period_start = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?\DateTimeImmutable $completed_at = null;
    public ?\DateTimeImmutable $claimed_at = null;
    public ?bool $rerolled = null;
    public ?string $path = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['key', 'key', 2, 'string', 'optional', null],
        ['period', 'period', 3, 'enum', 'optional', ['enum', MissionPeriod::class]],
        ['difficulty', 'difficulty', 4, 'enum', 'optional', ['enum', MissionDifficulty::class]],
        ['title', 'title', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['description', 'description', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['emoji', 'emoji', 7, 'string', 'optional', null],
        ['progress', 'progress', 8, 'int64', 'optional', null],
        ['target', 'target', 9, 'int64', 'optional', null],
        ['state', 'state', 10, 'enum', 'optional', ['enum', MissionState::class]],
        ['reward', 'reward', 11, 'message', 'optional', ['message', Reward::class]],
        ['period_start', 'periodStart', 12, 'string', 'optional', null],
        ['ends_at', 'endsAt', 13, 'message', 'optional', 'timestamp'],
        ['completed_at', 'completedAt', 14, 'message', 'optional', 'timestamp'],
        ['claimed_at', 'claimedAt', 15, 'message', 'optional', 'timestamp'],
        ['rerolled', 'rerolled', 16, 'bool', 'optional', null],
        ['path', 'path', 17, 'string', 'optional', null],
        ];
    }
}
