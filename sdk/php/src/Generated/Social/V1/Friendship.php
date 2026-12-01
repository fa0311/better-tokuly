<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.Friendship`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Friendship extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.Friendship';

    public ?Friend $friend = null;
    /** @var string|int|null FriendSource name */
    public string|int|null $source = null;
    public ?int $bump_count = null;
    public ?\DateTimeImmutable $last_bump_at = null;
    public string|int|null $time_together_seconds = null;
    public ?int $nights_together = null;
    public ?int $streak_weeks = null;
    /** @var list<string> */
    public array $titles = [];
    public ?int $mutual_friend_count = null;
    public ?int $interaction_score = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['friend', 'friend', 1, 'message', 'optional', ['message', Friend::class]],
        ['source', 'source', 2, 'enum', 'optional', ['enum', FriendSource::class]],
        ['bump_count', 'bumpCount', 3, 'int32', 'optional', null],
        ['last_bump_at', 'lastBumpAt', 4, 'message', 'optional', 'timestamp'],
        ['time_together_seconds', 'timeTogetherSeconds', 5, 'int64', 'optional', null],
        ['nights_together', 'nightsTogether', 6, 'int32', 'optional', null],
        ['streak_weeks', 'streakWeeks', 7, 'int32', 'optional', null],
        ['titles', 'titles', 8, 'string', 'repeated', null],
        ['mutual_friend_count', 'mutualFriendCount', 9, 'int32', 'optional', null],
        ['interaction_score', 'interactionScore', 10, 'int32', 'optional', null],
        ];
    }
}
