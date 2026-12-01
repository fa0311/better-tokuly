<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.SpacesConfig`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpacesConfig extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.SpacesConfig';

    public ?bool $audio_enabled = null;
    public ?int $max_speakers = null;
    public ?int $max_cohosts = null;
    public ?int $max_listeners = null;
    public ?int $max_title_length = null;
    public ?int $max_tags = null;
    public ?int $max_schedule_days = null;
    public ?int $host_grace_seconds = null;
    public ?int $max_hangouts = null;
    public ?int $max_hangout_members = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['audio_enabled', 'audioEnabled', 1, 'bool', 'optional', null],
        ['max_speakers', 'maxSpeakers', 2, 'int32', 'optional', null],
        ['max_cohosts', 'maxCohosts', 3, 'int32', 'optional', null],
        ['max_listeners', 'maxListeners', 4, 'int32', 'optional', null],
        ['max_title_length', 'maxTitleLength', 5, 'int32', 'optional', null],
        ['max_tags', 'maxTags', 6, 'int32', 'optional', null],
        ['max_schedule_days', 'maxScheduleDays', 7, 'int32', 'optional', null],
        ['host_grace_seconds', 'hostGraceSeconds', 8, 'int32', 'optional', null],
        ['max_hangouts', 'maxHangouts', 9, 'int32', 'optional', null],
        ['max_hangout_members', 'maxHangoutMembers', 10, 'int32', 'optional', null],
        ];
    }
}
