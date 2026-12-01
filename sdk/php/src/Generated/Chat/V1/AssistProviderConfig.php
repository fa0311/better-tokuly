<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.AssistProviderConfig`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AssistProviderConfig extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.AssistProviderConfig';

    /** @var string|int|null AiProvider name */
    public string|int|null $provider = null;
    public ?bool $enabled = null;
    public ?string $model = null;
    public ?string $base_url = null;
    public ?bool $api_key_set = null;
    public ?string $api_key_last4 = null;
    public ?bool $allow_private_host = null;
    public ?bool $from_environment = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?bool $ready = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['provider', 'provider', 1, 'enum', 'optional', ['enum', AiProvider::class]],
        ['enabled', 'enabled', 2, 'bool', 'optional', null],
        ['model', 'model', 3, 'string', 'optional', null],
        ['base_url', 'baseUrl', 4, 'string', 'optional', null],
        ['api_key_set', 'apiKeySet', 5, 'bool', 'optional', null],
        ['api_key_last4', 'apiKeyLast4', 6, 'string', 'optional', null],
        ['allow_private_host', 'allowPrivateHost', 7, 'bool', 'optional', null],
        ['from_environment', 'fromEnvironment', 8, 'bool', 'optional', null],
        ['updated_at', 'updatedAt', 9, 'message', 'optional', 'timestamp'],
        ['ready', 'ready', 10, 'bool', 'optional', null],
        ];
    }
}
