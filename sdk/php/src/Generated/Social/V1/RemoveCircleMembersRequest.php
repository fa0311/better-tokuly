<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.RemoveCircleMembersRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RemoveCircleMembersRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.RemoveCircleMembersRequest';

    public ?string $circle_id = null;
    /** @var list<string> */
    public array $user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['circle_id', 'circleId', 1, 'string', 'optional', null],
        ['user_ids', 'userIds', 2, 'string', 'repeated', null],
        ];
    }
}
