<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.GetUsageRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetUsageRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.GetUsageRequest';

    public ?string $token_id = null;
    public ?string $app_id = null;
    public ?string $bot_id = null;
    public ?int $days = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['token_id', 'tokenId', 1, 'string', 'optional', null],
        ['app_id', 'appId', 2, 'string', 'optional', null],
        ['bot_id', 'botId', 3, 'string', 'optional', null],
        ['days', 'days', 4, 'int32', 'optional', null],
        ];
    }
}
