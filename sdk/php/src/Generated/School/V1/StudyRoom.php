<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.StudyRoom`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StudyRoom extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.StudyRoom';

    public ?string $id = null;
    public ?string $title = null;
    public ?UserSummary $host = null;
    /** @var string|int|null RoomAudience name */
    public string|int|null $audience = null;
    public ?TimerSnapshot $timer = null;
    public ?int $member_count = null;
    public ?int $member_cap = null;
    /** @var list<RoomMember> */
    public array $members = [];
    public ?bool $joined = null;
    public ?bool $host_present = null;
    public ?bool $invited = null;
    /** @var list<UserSummary> */
    public array $invitees = [];
    public ?string $topic = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $closed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['host', 'host', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['audience', 'audience', 4, 'enum', 'optional', ['enum', RoomAudience::class]],
        ['timer', 'timer', 5, 'message', 'optional', ['message', TimerSnapshot::class]],
        ['member_count', 'memberCount', 6, 'int32', 'optional', null],
        ['member_cap', 'memberCap', 7, 'int32', 'optional', null],
        ['members', 'members', 8, 'message', 'repeated', ['message', RoomMember::class]],
        ['joined', 'joined', 9, 'bool', 'optional', null],
        ['host_present', 'hostPresent', 10, 'bool', 'optional', null],
        ['invited', 'invited', 11, 'bool', 'optional', null],
        ['invitees', 'invitees', 12, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['topic', 'topic', 13, 'string', 'optional', null],
        ['created_at', 'createdAt', 14, 'message', 'optional', 'timestamp'],
        ['closed_at', 'closedAt', 15, 'message', 'optional', 'timestamp'],
        ];
    }
}
