<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.AssistInstance`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AssistInstance extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.AssistInstance';

    /** @var list<AssistProviderConfig> */
    public array $providers = [];
    /** @var string|int|null AiProvider name */
    public string|int|null $default_provider = null;
    /** @var string|int|null AiProvider name */
    public string|int|null $effective_default = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['providers', 'providers', 1, 'message', 'repeated', ['message', AssistProviderConfig::class]],
        ['default_provider', 'defaultProvider', 2, 'enum', 'optional', ['enum', AiProvider::class]],
        ['effective_default', 'effectiveDefault', 3, 'enum', 'optional', ['enum', AiProvider::class]],
        ];
    }
}
