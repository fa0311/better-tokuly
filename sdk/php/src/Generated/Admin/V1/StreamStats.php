<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.StreamStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StreamStats extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.StreamStats';

    public ?string $name = null;
    public string|int|null $messages = null;
    public string|int|null $bytes = null;
    /** @var list<ConsumerStats> */
    public array $consumers = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['messages', 'messages', 2, 'int64', 'optional', null],
        ['bytes', 'bytes', 3, 'int64', 'optional', null],
        ['consumers', 'consumers', 4, 'message', 'repeated', ['message', ConsumerStats::class]],
        ];
    }
}
