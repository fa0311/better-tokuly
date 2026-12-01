<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ServerSetting`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ServerSetting extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ServerSetting';

    public ?string $section = null;
    public ?string $key = null;
    public ?string $env = null;
    public ?string $description = null;
    /** @var string|int|null ServerSettingKind name */
    public string|int|null $kind = null;
    /** @var list<string> */
    public array $choices = [];
    public ?string $default_value = null;
    public ?string $value = null;
    /** @var string|int|null ServerSettingSource name */
    public string|int|null $source = null;
    public ?bool $secret = null;
    public ?bool $secret_set = null;
    public ?string $secret_last4 = null;
    /** @var string|int|null ServerSettingLock name */
    public string|int|null $lock = null;
    public ?string $managed_at = null;
    public ?bool $live = null;
    /** @var list<string|int> */
    public array $processes = [];
    public ?bool $restart_pending = null;
    public ?string $console_value = null;
    public ?bool $console_secret_set = null;
    public ?string $console_rejected = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['section', 'section', 1, 'string', 'optional', null],
        ['key', 'key', 2, 'string', 'optional', null],
        ['env', 'env', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['kind', 'kind', 5, 'enum', 'optional', ['enum', ServerSettingKind::class]],
        ['choices', 'choices', 6, 'string', 'repeated', null],
        ['default_value', 'defaultValue', 7, 'string', 'optional', null],
        ['value', 'value', 8, 'string', 'optional', null],
        ['source', 'source', 9, 'enum', 'optional', ['enum', ServerSettingSource::class]],
        ['secret', 'secret', 10, 'bool', 'optional', null],
        ['secret_set', 'secretSet', 11, 'bool', 'optional', null],
        ['secret_last4', 'secretLast4', 12, 'string', 'optional', null],
        ['lock', 'lock', 13, 'enum', 'optional', ['enum', ServerSettingLock::class]],
        ['managed_at', 'managedAt', 14, 'string', 'optional', null],
        ['live', 'live', 15, 'bool', 'optional', null],
        ['processes', 'processes', 16, 'enum', 'repeated', ['enum', ServerProcess::class]],
        ['restart_pending', 'restartPending', 17, 'bool', 'optional', null],
        ['console_value', 'consoleValue', 18, 'string', 'optional', null],
        ['console_secret_set', 'consoleSecretSet', 19, 'bool', 'optional', null],
        ['console_rejected', 'consoleRejected', 20, 'string', 'optional', null],
        ];
    }
}
