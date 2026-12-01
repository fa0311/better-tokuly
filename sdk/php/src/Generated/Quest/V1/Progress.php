<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.Progress`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Progress extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.Progress';

    public ?LevelProgress $level = null;
    public ?int $xp_today = null;
    /** @var list<SourceProgress> */
    public array $sources = [];
    public ?string $today = null;
    public ?string $time_zone = null;
    public ?\DateTimeImmutable $day_resets_at = null;
    public ?Title $title = null;
    public ?int $badge_count = null;
    public ?int $active_days = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['level', 'level', 1, 'message', 'optional', ['message', LevelProgress::class]],
        ['xp_today', 'xpToday', 2, 'int32', 'optional', null],
        ['sources', 'sources', 3, 'message', 'repeated', ['message', SourceProgress::class]],
        ['today', 'today', 4, 'string', 'optional', null],
        ['time_zone', 'timeZone', 5, 'string', 'optional', null],
        ['day_resets_at', 'dayResetsAt', 6, 'message', 'optional', 'timestamp'],
        ['title', 'title', 7, 'message', 'optional', ['message', Title::class]],
        ['badge_count', 'badgeCount', 8, 'int32', 'optional', null],
        ['active_days', 'activeDays', 9, 'int32', 'optional', null],
        ];
    }
}
