<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CreateReplyRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateReplyRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CreateReplyRequest';

    public ?string $thread_id = null;
    public ?string $body = null;
    /** @var list<string> */
    public array $asset_ids = [];
    public ?string $stamp_id = null;
    public ?string $reply_to_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['thread_id', 'threadId', 1, 'string', 'optional', null],
        ['body', 'body', 2, 'string', 'optional', null],
        ['asset_ids', 'assetIds', 3, 'string', 'repeated', null],
        ['stamp_id', 'stampId', 4, 'string', 'optional', null],
        ['reply_to_id', 'replyToId', 5, 'string', 'optional', null],
        ];
    }
}
