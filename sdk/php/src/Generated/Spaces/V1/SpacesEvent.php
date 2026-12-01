<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.SpacesEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpacesEvent extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.SpacesEvent';

    public ?SpaceUpdated $space_updated = null;
    public ?SpaceParticipantUpdated $participant_updated = null;
    public ?SpaceParticipantLeft $participant_left = null;
    public ?SpaceCounts $counts = null;
    public ?SpaceReaction $reaction = null;
    public ?SpeakerMuted $speaker_muted = null;
    public ?StageInvitation $stage_invitation = null;
    public ?SpaceInvitation $space_invitation = null;
    public ?HangoutUpdated $hangout_updated = null;
    public ?HangoutRemoved $hangout_removed = null;
    public ?HangoutPresence $hangout_presence = null;
    public ?HangoutInvitation $hangout_invitation = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['space_updated', 'spaceUpdated', 1, 'message', 'optional', ['message', SpaceUpdated::class]],
        ['participant_updated', 'participantUpdated', 2, 'message', 'optional', ['message', SpaceParticipantUpdated::class]],
        ['participant_left', 'participantLeft', 3, 'message', 'optional', ['message', SpaceParticipantLeft::class]],
        ['counts', 'counts', 4, 'message', 'optional', ['message', SpaceCounts::class]],
        ['reaction', 'reaction', 5, 'message', 'optional', ['message', SpaceReaction::class]],
        ['speaker_muted', 'speakerMuted', 6, 'message', 'optional', ['message', SpeakerMuted::class]],
        ['stage_invitation', 'stageInvitation', 7, 'message', 'optional', ['message', StageInvitation::class]],
        ['space_invitation', 'spaceInvitation', 8, 'message', 'optional', ['message', SpaceInvitation::class]],
        ['hangout_updated', 'hangoutUpdated', 9, 'message', 'optional', ['message', HangoutUpdated::class]],
        ['hangout_removed', 'hangoutRemoved', 10, 'message', 'optional', ['message', HangoutRemoved::class]],
        ['hangout_presence', 'hangoutPresence', 11, 'message', 'optional', ['message', HangoutPresence::class]],
        ['hangout_invitation', 'hangoutInvitation', 12, 'message', 'optional', ['message', HangoutInvitation::class]],
        ];
    }
}
