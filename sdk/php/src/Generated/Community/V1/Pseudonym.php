<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.Pseudonym`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Pseudonym extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Pseudonym';

    public ?LocalizedText $name = null;
    public ?string $emoji = null;
    public ?string $color = null;
    public ?string $tag = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['emoji', 'emoji', 2, 'string', 'optional', null],
        ['color', 'color', 3, 'string', 'optional', null],
        ['tag', 'tag', 4, 'string', 'optional', null],
        ];
    }
}
