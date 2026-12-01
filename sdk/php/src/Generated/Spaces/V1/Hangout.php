<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.Hangout`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Hangout extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.Hangout';

    public ?string $id = null;
    public ?string $name = null;
    public ?string $emoji = null;
    public ?UserSummary $owner = null;
    public ?bool $members_can_invite = null;
    public ?int $member_count = null;
    public ?int $inside_count = null;
    /** @var list<HangoutMember> */
    public array $members = [];
    public ?\DateTimeImmutable $last_active_at = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?HangoutViewer $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['owner', 'owner', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['members_can_invite', 'membersCanInvite', 5, 'bool', 'optional', null],
        ['member_count', 'memberCount', 6, 'int32', 'optional', null],
        ['inside_count', 'insideCount', 7, 'int32', 'optional', null],
        ['members', 'members', 8, 'message', 'repeated', ['message', HangoutMember::class]],
        ['last_active_at', 'lastActiveAt', 9, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['viewer', 'viewer', 11, 'message', 'optional', ['message', HangoutViewer::class]],
        ];
    }
}
