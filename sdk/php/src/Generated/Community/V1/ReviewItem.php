<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ReviewItem`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReviewItem extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ReviewItem';

    public ?Thread $thread = null;
    public ?Reply $reply = null;
    /** @var string|int|null HiddenReason name */
    public string|int|null $reason = null;
    public ?int $report_count = null;
    public ?\DateTimeImmutable $hidden_at = null;
    public ?string $thread_title = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['thread', 'thread', 1, 'message', 'optional', ['message', Thread::class]],
        ['reply', 'reply', 2, 'message', 'optional', ['message', Reply::class]],
        ['reason', 'reason', 3, 'enum', 'optional', ['enum', HiddenReason::class]],
        ['report_count', 'reportCount', 4, 'int32', 'optional', null],
        ['hidden_at', 'hiddenAt', 5, 'message', 'optional', 'timestamp'],
        ['thread_title', 'threadTitle', 6, 'string', 'optional', null],
        ];
    }
}
