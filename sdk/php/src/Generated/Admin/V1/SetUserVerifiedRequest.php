<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.SetUserVerifiedRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetUserVerifiedRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.SetUserVerifiedRequest';

    public ?string $user_id = null;
    public ?bool $verified = null;
    public ?string $note = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['verified', 'verified', 2, 'bool', 'optional', null],
        ['note', 'note', 3, 'string', 'optional', null],
        ];
    }
}
