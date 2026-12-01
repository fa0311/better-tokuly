<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.SubmitterProfile`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SubmitterProfile extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.SubmitterProfile';

    public ?bool $trusted = null;
    public ?int $pending_count = null;
    public ?int $max_pending = null;
    public ?int $approved_count = null;
    public string|int|null $max_image_bytes = null;
    public ?int $min_image_edge = null;
    public ?int $max_aliases = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['trusted', 'trusted', 1, 'bool', 'optional', null],
        ['pending_count', 'pendingCount', 2, 'int32', 'optional', null],
        ['max_pending', 'maxPending', 3, 'int32', 'optional', null],
        ['approved_count', 'approvedCount', 4, 'int32', 'optional', null],
        ['max_image_bytes', 'maxImageBytes', 5, 'int64', 'optional', null],
        ['min_image_edge', 'minImageEdge', 6, 'int32', 'optional', null],
        ['max_aliases', 'maxAliases', 7, 'int32', 'optional', null],
        ];
    }
}
