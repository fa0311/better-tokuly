<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.GetUsageResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetUsageResponse extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.GetUsageResponse';

    public string|int|null $requests = null;
    public string|int|null $errors = null;
    /** @var list<UsageDay> */
    public array $days = [];
    /** @var list<UsageMethod> */
    public array $methods = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['requests', 'requests', 1, 'int64', 'optional', null],
        ['errors', 'errors', 2, 'int64', 'optional', null],
        ['days', 'days', 3, 'message', 'repeated', ['message', UsageDay::class]],
        ['methods', 'methods', 4, 'message', 'repeated', ['message', UsageMethod::class]],
        ];
    }
}
