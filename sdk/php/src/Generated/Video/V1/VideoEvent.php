<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.VideoEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class VideoEvent extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.VideoEvent';

    public ?VideoSummary $video_updated = null;
    public ?PartyPlayback $party_playback = null;
    public ?PartyMember $party_member_joined = null;
    public ?PartyMemberLeft $party_member_left = null;
    public ?PartyMember $party_member_updated = null;
    public ?PartyMessage $party_message = null;
    public ?Party $party_updated = null;
    public ?PartyEnded $party_ended = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['video_updated', 'videoUpdated', 1, 'message', 'optional', ['message', VideoSummary::class]],
        ['party_playback', 'partyPlayback', 2, 'message', 'optional', ['message', PartyPlayback::class]],
        ['party_member_joined', 'partyMemberJoined', 3, 'message', 'optional', ['message', PartyMember::class]],
        ['party_member_left', 'partyMemberLeft', 4, 'message', 'optional', ['message', PartyMemberLeft::class]],
        ['party_member_updated', 'partyMemberUpdated', 5, 'message', 'optional', ['message', PartyMember::class]],
        ['party_message', 'partyMessage', 6, 'message', 'optional', ['message', PartyMessage::class]],
        ['party_updated', 'partyUpdated', 7, 'message', 'optional', ['message', Party::class]],
        ['party_ended', 'partyEnded', 8, 'message', 'optional', ['message', PartyEnded::class]],
        ];
    }
}
