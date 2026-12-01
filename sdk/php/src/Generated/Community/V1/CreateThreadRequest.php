<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CreateThreadRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateThreadRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CreateThreadRequest';

    public ?string $channel_id = null;
    public ?string $title = null;
    public ?string $body = null;
    /** @var list<string> */
    public array $asset_ids = [];
    public ?string $stamp_id = null;
    public ?PollInput $poll = null;
    /** @var list<string> */
    public array $tags = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['body', 'body', 3, 'string', 'optional', null],
        ['asset_ids', 'assetIds', 4, 'string', 'repeated', null],
        ['stamp_id', 'stampId', 5, 'string', 'optional', null],
        ['poll', 'poll', 6, 'message', 'optional', ['message', PollInput::class]],
        ['tags', 'tags', 7, 'string', 'repeated', null],
        ];
    }
}
