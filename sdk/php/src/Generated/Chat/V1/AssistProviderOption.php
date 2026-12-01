<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.AssistProviderOption`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AssistProviderOption extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.AssistProviderOption';

    /** @var string|int|null AiProvider name */
    public string|int|null $provider = null;
    public ?string $recipient = null;
    public ?string $model = null;
    public ?bool $is_default = null;
    public ?bool $accepts_own_key = null;
    public ?bool $usable = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['provider', 'provider', 1, 'enum', 'optional', ['enum', AiProvider::class]],
        ['recipient', 'recipient', 2, 'string', 'optional', null],
        ['model', 'model', 3, 'string', 'optional', null],
        ['is_default', 'isDefault', 4, 'bool', 'optional', null],
        ['accepts_own_key', 'acceptsOwnKey', 5, 'bool', 'optional', null],
        ['usable', 'usable', 6, 'bool', 'optional', null],
        ];
    }
}
