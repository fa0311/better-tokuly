<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.UsageMethod`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UsageMethod extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.UsageMethod';

    public ?string $procedure = null;
    public string|int|null $requests = null;
    public string|int|null $errors = null;
    public ?int $average_ms = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['procedure', 'procedure', 1, 'string', 'optional', null],
        ['requests', 'requests', 2, 'int64', 'optional', null],
        ['errors', 'errors', 3, 'int64', 'optional', null],
        ['average_ms', 'averageMs', 4, 'int32', 'optional', null],
        ];
    }
}
