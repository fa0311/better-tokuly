<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.GetTodayResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetTodayResponse extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.GetTodayResponse';

    public ?MomentDay $day = null;
    public ?Moment $mine = null;
    public ?bool $posted = null;
    public ?bool $unlocked = null;
    public ?MomentSettings $settings = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['day', 'day', 1, 'message', 'optional', ['message', MomentDay::class]],
        ['mine', 'mine', 2, 'message', 'optional', ['message', Moment::class]],
        ['posted', 'posted', 3, 'bool', 'optional', null],
        ['unlocked', 'unlocked', 4, 'bool', 'optional', null],
        ['settings', 'settings', 5, 'message', 'optional', ['message', MomentSettings::class]],
        ];
    }
}
