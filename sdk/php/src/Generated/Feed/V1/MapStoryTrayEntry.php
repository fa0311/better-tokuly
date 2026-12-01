<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.MapStoryTrayEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MapStoryTrayEntry extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.MapStoryTrayEntry';

    public ?UserSummary $user = null;
    public ?int $item_count = null;
    public ?int $unseen_count = null;
    public ?\DateTimeImmutable $latest_at = null;
    public ?LatLng $latest_location = null;
    public ?string $preview_image_url = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['item_count', 'itemCount', 2, 'int32', 'optional', null],
        ['unseen_count', 'unseenCount', 3, 'int32', 'optional', null],
        ['latest_at', 'latestAt', 4, 'message', 'optional', 'timestamp'],
        ['latest_location', 'latestLocation', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['preview_image_url', 'previewImageUrl', 6, 'string', 'optional', null],
        ];
    }
}
