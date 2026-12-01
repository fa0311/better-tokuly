<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.NewsArticle`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NewsArticle extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.NewsArticle';

    public ?string $id = null;
    public ?string $title = null;
    public ?string $url = null;
    public ?string $summary = null;
    public ?string $image_url = null;
    public ?NewsSource $source = null;
    /** @var list<string> */
    public array $tags = [];
    public ?\DateTimeImmutable $published_at = null;
    public ?bool $random_pick = null;
    public ?bool $clicked = null;
    /** @var string|int|null NewsFeedback name */
    public string|int|null $feedback = null;
    public ?string $path = null;
    public string|int|null $click_count = null;
    public string|int|null $like_count = null;
    public string|int|null $comment_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['url', 'url', 3, 'string', 'optional', null],
        ['summary', 'summary', 4, 'string', 'optional', null],
        ['image_url', 'imageUrl', 5, 'string', 'optional', null],
        ['source', 'source', 6, 'message', 'optional', ['message', NewsSource::class]],
        ['tags', 'tags', 7, 'string', 'repeated', null],
        ['published_at', 'publishedAt', 8, 'message', 'optional', 'timestamp'],
        ['random_pick', 'randomPick', 9, 'bool', 'optional', null],
        ['clicked', 'clicked', 10, 'bool', 'optional', null],
        ['feedback', 'feedback', 11, 'enum', 'optional', ['enum', NewsFeedback::class]],
        ['path', 'path', 12, 'string', 'optional', null],
        ['click_count', 'clickCount', 13, 'int64', 'optional', null],
        ['like_count', 'likeCount', 14, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 15, 'int64', 'optional', null],
        ];
    }
}
