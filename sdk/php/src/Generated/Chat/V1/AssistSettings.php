<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.AssistSettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AssistSettings extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.AssistSettings';

    /** @var list<AssistProviderOption> */
    public array $providers = [];
    /** @var string|int|null AiProvider name */
    public string|int|null $chosen_provider = null;
    public ?bool $off = null;
    /** @var string|int|null AiProvider name */
    public string|int|null $effective_provider = null;
    public ?string $effective_recipient = null;
    /** @var list<OwnApiKey> */
    public array $own_keys = [];
    public ?bool $allow_message_use = null;
    public ?bool $allow_message_use_is_default = null;
    public ?UserSummary $bot = null;
    public ?bool $bot_enabled = null;
    public ?bool $bot_enabled_is_default = null;
    /** @var list<string|int> */
    public array $bot_tools_allowed = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['providers', 'providers', 1, 'message', 'repeated', ['message', AssistProviderOption::class]],
        ['chosen_provider', 'chosenProvider', 2, 'enum', 'optional', ['enum', AiProvider::class]],
        ['off', 'off', 3, 'bool', 'optional', null],
        ['effective_provider', 'effectiveProvider', 4, 'enum', 'optional', ['enum', AiProvider::class]],
        ['effective_recipient', 'effectiveRecipient', 5, 'string', 'optional', null],
        ['own_keys', 'ownKeys', 6, 'message', 'repeated', ['message', OwnApiKey::class]],
        ['allow_message_use', 'allowMessageUse', 7, 'bool', 'optional', null],
        ['allow_message_use_is_default', 'allowMessageUseIsDefault', 8, 'bool', 'optional', null],
        ['bot', 'bot', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['bot_enabled', 'botEnabled', 10, 'bool', 'optional', null],
        ['bot_enabled_is_default', 'botEnabledIsDefault', 11, 'bool', 'optional', null],
        ['bot_tools_allowed', 'botToolsAllowed', 12, 'enum', 'repeated', ['enum', BotTool::class]],
        ];
    }
}
