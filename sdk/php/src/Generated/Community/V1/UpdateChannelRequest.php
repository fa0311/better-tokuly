<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.UpdateChannelRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateChannelRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.UpdateChannelRequest';

    public ?string $channel_id = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?string $emoji = null;
    /** @var string|int|null PostingPolicy name */
    public string|int|null $posting = null;
    public ?bool $anonymous = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['posting', 'posting', 5, 'enum', 'optional', ['enum', PostingPolicy::class]],
        ['anonymous', 'anonymous', 6, 'bool', 'optional', null],
        ];
    }
}
