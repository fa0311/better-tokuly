<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Common\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.common.v1.ChannelSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChannelSummary extends Message
{
    public const FULL_NAME = 'tokuly.common.v1.ChannelSummary';

    public ?string $id = null;
    public ?string $handle = null;
    public ?string $name = null;
    public ?Image $icon = null;
    public ?bool $verified = null;
    public string|int|null $subscriber_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['handle', 'handle', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['icon', 'icon', 4, 'message', 'optional', ['message', Image::class]],
        ['verified', 'verified', 5, 'bool', 'optional', null],
        ['subscriber_count', 'subscriberCount', 6, 'int64', 'optional', null],
        ];
    }
}
