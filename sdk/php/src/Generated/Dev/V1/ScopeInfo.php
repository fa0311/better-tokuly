<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.ScopeInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ScopeInfo extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.ScopeInfo';

    public ?string $scope = null;
    public ?string $domain = null;
    public ?bool $write = null;
    public ?LocalizedText $description = null;
    public ?bool $sensitive = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['scope', 'scope', 1, 'string', 'optional', null],
        ['domain', 'domain', 2, 'string', 'optional', null],
        ['write', 'write', 3, 'bool', 'optional', null],
        ['description', 'description', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['sensitive', 'sensitive', 5, 'bool', 'optional', null],
        ];
    }
}
