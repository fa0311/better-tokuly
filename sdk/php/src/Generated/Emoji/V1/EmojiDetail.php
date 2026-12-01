<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.EmojiDetail`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EmojiDetail extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.EmojiDetail';

    public ?CustomEmoji $emoji = null;
    /** @var string|int|null EmojiState name */
    public string|int|null $state = null;
    public ?UserSummary $author = null;
    public ?string $license = null;
    public string|int|null $use_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?string $review_note = null;
    public ?\DateTimeImmutable $reviewed_at = null;
    /** @var list<ReviewRecord> */
    public array $history = [];
    public ?bool $can_edit = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['emoji', 'emoji', 1, 'message', 'optional', ['message', CustomEmoji::class]],
        ['state', 'state', 2, 'enum', 'optional', ['enum', EmojiState::class]],
        ['author', 'author', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['license', 'license', 4, 'string', 'optional', null],
        ['use_count', 'useCount', 5, 'int64', 'optional', null],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 7, 'message', 'optional', 'timestamp'],
        ['review_note', 'reviewNote', 8, 'string', 'optional', null],
        ['reviewed_at', 'reviewedAt', 9, 'message', 'optional', 'timestamp'],
        ['history', 'history', 10, 'message', 'repeated', ['message', ReviewRecord::class]],
        ['can_edit', 'canEdit', 11, 'bool', 'optional', null],
        ];
    }
}
