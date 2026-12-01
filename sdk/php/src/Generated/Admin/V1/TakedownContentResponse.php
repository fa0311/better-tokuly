<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.TakedownContentResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TakedownContentResponse extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.TakedownContentResponse';

    public ?ModerationAction $action = null;
    public ?ModerationCase $resolved_case = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['action', 'action', 1, 'message', 'optional', ['message', ModerationAction::class]],
        ['resolved_case', 'resolvedCase', 2, 'message', 'optional', ['message', ModerationCase::class]],
        ];
    }
}
