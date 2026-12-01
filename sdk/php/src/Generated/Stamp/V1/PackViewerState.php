<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.PackViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PackViewerState extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.PackViewerState';

    public ?bool $installed = null;
    public ?bool $owned = null;
    public ?bool $can_manage = null;
    public ?bool $usable = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['installed', 'installed', 1, 'bool', 'optional', null],
        ['owned', 'owned', 2, 'bool', 'optional', null],
        ['can_manage', 'canManage', 3, 'bool', 'optional', null],
        ['usable', 'usable', 4, 'bool', 'optional', null],
        ];
    }
}
