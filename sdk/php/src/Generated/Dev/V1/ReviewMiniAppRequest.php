<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.ReviewMiniAppRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReviewMiniAppRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.ReviewMiniAppRequest';

    public ?string $app_id = null;
    public ?int $revision = null;
    public ?bool $approve = null;
    public ?string $note = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['app_id', 'appId', 1, 'string', 'optional', null],
        ['revision', 'revision', 2, 'int32', 'optional', null],
        ['approve', 'approve', 3, 'bool', 'optional', null],
        ['note', 'note', 4, 'string', 'optional', null],
        ];
    }
}
