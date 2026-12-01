<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.GetTopFlamesResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetTopFlamesResponse extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.GetTopFlamesResponse';

    /** @var list<TopFlameEntry> */
    public array $entries = [];
    public ?\DateTimeImmutable $week_start = null;
    public ?int $my_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['entries', 'entries', 1, 'message', 'repeated', ['message', TopFlameEntry::class]],
        ['week_start', 'weekStart', 2, 'message', 'optional', 'timestamp'],
        ['my_count', 'myCount', 3, 'int32', 'optional', null],
        ];
    }
}
