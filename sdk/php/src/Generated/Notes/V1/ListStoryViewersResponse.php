<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.ListStoryViewersResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListStoryViewersResponse extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.ListStoryViewersResponse';

    /** @var list<StoryViewer> */
    public array $viewers = [];
    public ?PageInfo $page = null;
    public ?int $view_count = null;
    public ?int $reaction_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['viewers', 'viewers', 1, 'message', 'repeated', ['message', StoryViewer::class]],
        ['page', 'page', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ['view_count', 'viewCount', 3, 'int32', 'optional', null],
        ['reaction_count', 'reactionCount', 4, 'int32', 'optional', null],
        ];
    }
}
