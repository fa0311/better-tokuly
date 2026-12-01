<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.MapStoryReel`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MapStoryReel extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.MapStoryReel';

    public ?UserSummary $user = null;
    /** @var list<MapStoryItem> */
    public array $items = [];
    public ?int $unseen_count = null;
    public ?\DateTimeImmutable $latest_at = null;
    public ?LatLng $latest_location = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['items', 'items', 2, 'message', 'repeated', ['message', MapStoryItem::class]],
        ['unseen_count', 'unseenCount', 3, 'int32', 'optional', null],
        ['latest_at', 'latestAt', 4, 'message', 'optional', 'timestamp'],
        ['latest_location', 'latestLocation', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ];
    }
}
