<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.UpdatePersonalStampRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdatePersonalStampRequest extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.UpdatePersonalStampRequest';

    public ?string $stamp_id = null;
    public ?string $name = null;
    public ?string $emoji = null;
    public ?KeywordList $keywords = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stamp_id', 'stampId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['keywords', 'keywords', 4, 'message', 'optional', ['message', KeywordList::class]],
        ];
    }
}
