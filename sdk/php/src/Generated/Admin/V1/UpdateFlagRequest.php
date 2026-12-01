<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.UpdateFlagRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateFlagRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.UpdateFlagRequest';

    public ?string $name = null;
    public ?string $description = null;
    public ?bool $enabled = null;
    public ?int $rollout_percent = null;
    /** @var list<string> */
    public array $add_allow_user_ids = [];
    /** @var list<string> */
    public array $remove_allow_user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['enabled', 'enabled', 3, 'bool', 'optional', null],
        ['rollout_percent', 'rolloutPercent', 4, 'int32', 'optional', null],
        ['add_allow_user_ids', 'addAllowUserIds', 5, 'string', 'repeated', null],
        ['remove_allow_user_ids', 'removeAllowUserIds', 6, 'string', 'repeated', null],
        ];
    }
}
