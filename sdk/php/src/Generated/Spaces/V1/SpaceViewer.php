<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.SpaceViewer`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpaceViewer extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.SpaceViewer';

    public ?bool $inside = null;
    /** @var string|int|null SpaceRole name */
    public string|int|null $role = null;
    public ?bool $hand_raised = null;
    public ?bool $stage_invited = null;
    public ?bool $reminder_set = null;
    public ?bool $invited = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['inside', 'inside', 1, 'bool', 'optional', null],
        ['role', 'role', 2, 'enum', 'optional', ['enum', SpaceRole::class]],
        ['hand_raised', 'handRaised', 3, 'bool', 'optional', null],
        ['stage_invited', 'stageInvited', 4, 'bool', 'optional', null],
        ['reminder_set', 'reminderSet', 5, 'bool', 'optional', null],
        ['invited', 'invited', 6, 'bool', 'optional', null],
        ];
    }
}
