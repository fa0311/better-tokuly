<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;
use Tokuly\Sdk\Generated\Video\V1\VideoCategory;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ListLiveStreamsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListLiveStreamsRequest extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ListLiveStreamsRequest';

    /** @var string|int|null VideoCategory name */
    public string|int|null $category = null;
    public ?string $game = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['category', 'category', 1, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Video\V1\VideoCategory::class]],
        ['game', 'game', 2, 'string', 'optional', null],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
