<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.DeckColumn`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DeckColumn extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.DeckColumn';

    public ?string $id = null;
    public ?string $kind = null;
    /** @var array<string,string> */
    public array $params = [];
    public ?string $title = null;
    public ?int $width = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'string', 'optional', null],
        ['params', 'params', 3, 'message', 'repeated', ['map', 'string', 'string', null]],
        ['title', 'title', 4, 'string', 'optional', null],
        ['width', 'width', 5, 'int32', 'optional', null],
        ];
    }
}
