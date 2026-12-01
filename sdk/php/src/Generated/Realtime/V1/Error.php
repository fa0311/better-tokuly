<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.realtime.v1.Error`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Error extends Message
{
    public const FULL_NAME = 'tokuly.realtime.v1.Error';

    public ?string $code = null;
    public ?string $message = null;
    public ?bool $fatal = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['code', 'code', 1, 'string', 'optional', null],
        ['message', 'message', 2, 'string', 'optional', null],
        ['fatal', 'fatal', 3, 'bool', 'optional', null],
        ];
    }
}
