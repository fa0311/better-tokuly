<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.SearchHit`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SearchHit extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.SearchHit';

    /** @var string|int|null SearchKind name */
    public string|int|null $kind = null;
    public ?string $id = null;
    public ?string $title = null;
    /** @var list<TextSegment> */
    public array $title_segments = [];
    /** @var list<TextSegment> */
    public array $snippet = [];
    public ?string $image_url = null;
    public ?string $path = null;
    public ?UserSummary $owner = null;
    public ?\DateTimeImmutable $created_at = null;
    /** @var list<string> */
    public array $tags = [];
    public ?string $extra_json = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', SearchKind::class]],
        ['id', 'id', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['title_segments', 'titleSegments', 4, 'message', 'repeated', ['message', TextSegment::class]],
        ['snippet', 'snippet', 5, 'message', 'repeated', ['message', TextSegment::class]],
        ['image_url', 'imageUrl', 6, 'string', 'optional', null],
        ['path', 'path', 7, 'string', 'optional', null],
        ['owner', 'owner', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 9, 'message', 'optional', 'timestamp'],
        ['tags', 'tags', 10, 'string', 'repeated', null],
        ['extra_json', 'extraJson', 11, 'string', 'optional', null],
        ];
    }
}
