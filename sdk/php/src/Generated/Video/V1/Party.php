<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.Party`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Party extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.Party';

    public ?string $id = null;
    public ?string $code = null;
    public ?string $invite_url = null;
    public ?VideoSummary $video = null;
    public ?string $playlist_id = null;
    public ?PartyPlayback $playback = null;
    public ?bool $allow_guests = null;
    public ?int $member_count = null;
    public ?int $max_members = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $ended_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['code', 'code', 2, 'string', 'optional', null],
        ['invite_url', 'inviteUrl', 3, 'string', 'optional', null],
        ['video', 'video', 4, 'message', 'optional', ['message', VideoSummary::class]],
        ['playlist_id', 'playlistId', 5, 'string', 'optional', null],
        ['playback', 'playback', 6, 'message', 'optional', ['message', PartyPlayback::class]],
        ['allow_guests', 'allowGuests', 7, 'bool', 'optional', null],
        ['member_count', 'memberCount', 8, 'int32', 'optional', null],
        ['max_members', 'maxMembers', 9, 'int32', 'optional', null],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
