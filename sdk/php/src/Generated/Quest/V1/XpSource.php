<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.XpSource`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class XpSource extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.XpSource';

    public ?string $key = null;
    public ?LocalizedText $name = null;
    public ?string $emoji = null;
    public ?int $daily_cap = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['key', 'key', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['daily_cap', 'dailyCap', 4, 'int32', 'optional', null],
        ];
    }
}
