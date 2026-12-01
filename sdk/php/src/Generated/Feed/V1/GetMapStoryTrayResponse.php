<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.GetMapStoryTrayResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetMapStoryTrayResponse extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.GetMapStoryTrayResponse';

    /** @var list<MapStoryTrayEntry> */
    public array $entries = [];
    public ?int $unseen_reel_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['entries', 'entries', 1, 'message', 'repeated', ['message', MapStoryTrayEntry::class]],
        ['unseen_reel_count', 'unseenReelCount', 2, 'int32', 'optional', null],
        ];
    }
}
