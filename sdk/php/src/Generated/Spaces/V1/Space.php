<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.Space`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Space extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.Space';

    public ?string $id = null;
    public ?string $title = null;
    /** @var list<string> */
    public array $tags = [];
    public ?string $language = null;
    /** @var string|int|null SpaceAudience name */
    public string|int|null $audience = null;
    /** @var string|int|null SpaceState name */
    public string|int|null $state = null;
    public ?UserSummary $host = null;
    public ?\DateTimeImmutable $scheduled_at = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $ended_at = null;
    /** @var string|int|null SpaceEndReason name */
    public string|int|null $end_reason = null;
    public ?int $listener_count = null;
    public ?int $speaker_count = null;
    public ?int $hand_count = null;
    public ?int $peak_listeners = null;
    public ?int $total_listeners = null;
    public ?int $max_speakers = null;
    public ?SpacePin $pin = null;
    /** @var list<SpaceParticipant> */
    public array $stage = [];
    public ?int $reminder_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?SpaceViewer $viewer = null;
    /** @var list<UserSummary> */
    public array $friends_inside = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['tags', 'tags', 3, 'string', 'repeated', null],
        ['language', 'language', 4, 'string', 'optional', null],
        ['audience', 'audience', 5, 'enum', 'optional', ['enum', SpaceAudience::class]],
        ['state', 'state', 6, 'enum', 'optional', ['enum', SpaceState::class]],
        ['host', 'host', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['scheduled_at', 'scheduledAt', 8, 'message', 'optional', 'timestamp'],
        ['started_at', 'startedAt', 9, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 10, 'message', 'optional', 'timestamp'],
        ['end_reason', 'endReason', 11, 'enum', 'optional', ['enum', SpaceEndReason::class]],
        ['listener_count', 'listenerCount', 12, 'int32', 'optional', null],
        ['speaker_count', 'speakerCount', 13, 'int32', 'optional', null],
        ['hand_count', 'handCount', 14, 'int32', 'optional', null],
        ['peak_listeners', 'peakListeners', 15, 'int32', 'optional', null],
        ['total_listeners', 'totalListeners', 16, 'int32', 'optional', null],
        ['max_speakers', 'maxSpeakers', 17, 'int32', 'optional', null],
        ['pin', 'pin', 18, 'message', 'optional', ['message', SpacePin::class]],
        ['stage', 'stage', 19, 'message', 'repeated', ['message', SpaceParticipant::class]],
        ['reminder_count', 'reminderCount', 20, 'int32', 'optional', null],
        ['created_at', 'createdAt', 21, 'message', 'optional', 'timestamp'],
        ['viewer', 'viewer', 22, 'message', 'optional', ['message', SpaceViewer::class]],
        ['friends_inside', 'friendsInside', 23, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ];
    }
}
