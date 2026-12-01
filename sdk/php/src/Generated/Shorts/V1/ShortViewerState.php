<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.ShortViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ShortViewerState extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.ShortViewerState';

    public ?bool $is_owner = null;
    public ?bool $liked = null;
    public ?bool $saved = null;
    public ?bool $subscribed = null;
    public ?bool $seen = null;
    public ?bool $not_interested = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['is_owner', 'isOwner', 1, 'bool', 'optional', null],
        ['liked', 'liked', 2, 'bool', 'optional', null],
        ['saved', 'saved', 3, 'bool', 'optional', null],
        ['subscribed', 'subscribed', 4, 'bool', 'optional', null],
        ['seen', 'seen', 5, 'bool', 'optional', null],
        ['not_interested', 'notInterested', 6, 'bool', 'optional', null],
        ];
    }
}
