<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.UpdateAssistProviderRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateAssistProviderRequest extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.UpdateAssistProviderRequest';

    /** @var string|int|null AiProvider name */
    public string|int|null $provider = null;
    public ?bool $enabled = null;
    public ?string $model = null;
    public ?string $base_url = null;
    /** @var string|int|null ApiKeyChange name */
    public string|int|null $api_key_change = null;
    public ?string $api_key = null;
    public ?bool $allow_private_host = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['provider', 'provider', 1, 'enum', 'optional', ['enum', AiProvider::class]],
        ['enabled', 'enabled', 2, 'bool', 'optional', null],
        ['model', 'model', 3, 'string', 'optional', null],
        ['base_url', 'baseUrl', 4, 'string', 'optional', null],
        ['api_key_change', 'apiKeyChange', 5, 'enum', 'optional', ['enum', ApiKeyChange::class]],
        ['api_key', 'apiKey', 6, 'string', 'optional', null],
        ['allow_private_host', 'allowPrivateHost', 7, 'bool', 'optional', null],
        ];
    }
}
