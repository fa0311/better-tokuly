<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ServerSettingChange`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ServerSettingChange extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ServerSettingChange';

    public ?string $id = null;
    public ?string $section = null;
    public ?string $key = null;
    public ?string $old_value = null;
    public ?string $new_value = null;
    public ?bool $secret = null;
    public ?UserSummary $actor = null;
    public ?\DateTimeImmutable $changed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['section', 'section', 2, 'string', 'optional', null],
        ['key', 'key', 3, 'string', 'optional', null],
        ['old_value', 'oldValue', 4, 'string', 'optional', null],
        ['new_value', 'newValue', 5, 'string', 'optional', null],
        ['secret', 'secret', 6, 'bool', 'optional', null],
        ['actor', 'actor', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['changed_at', 'changedAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
