<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.CreateTokenRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateTokenRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.CreateTokenRequest';

    public ?string $name = null;
    /** @var list<string> */
    public array $scopes = [];
    /** @var string|int|null TokenExpiry name */
    public string|int|null $expiry = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['scopes', 'scopes', 2, 'string', 'repeated', null],
        ['expiry', 'expiry', 3, 'enum', 'optional', ['enum', TokenExpiry::class]],
        ];
    }
}
