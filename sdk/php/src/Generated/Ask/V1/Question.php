<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.Question`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Question extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.Question';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?string $text = null;
    public ?Image $image = null;
    public ?bool $anonymous = null;
    public ?UserSummary $asker = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?Answer $answer = null;
    /** @var string|int|null QuestionFolder name */
    public string|int|null $folder = null;
    public ?bool $read = null;
    public ?bool $sent_by_me = null;
    /** @var string|int|null SentState name */
    public string|int|null $sent_state = null;
    public ?int $like_count = null;
    public ?int $comment_count = null;
    public ?string $path = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['text', 'text', 3, 'string', 'optional', null],
        ['image', 'image', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['anonymous', 'anonymous', 5, 'bool', 'optional', null],
        ['asker', 'asker', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['answer', 'answer', 8, 'message', 'optional', ['message', Answer::class]],
        ['folder', 'folder', 9, 'enum', 'optional', ['enum', QuestionFolder::class]],
        ['read', 'read', 10, 'bool', 'optional', null],
        ['sent_by_me', 'sentByMe', 11, 'bool', 'optional', null],
        ['sent_state', 'sentState', 12, 'enum', 'optional', ['enum', SentState::class]],
        ['like_count', 'likeCount', 13, 'int32', 'optional', null],
        ['comment_count', 'commentCount', 14, 'int32', 'optional', null],
        ['path', 'path', 15, 'string', 'optional', null],
        ];
    }
}
