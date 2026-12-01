<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.ListRecommendedChannelsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListRecommendedChannelsResponse extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.ListRecommendedChannelsResponse';

    /** @var list<ChannelSummary> */
    public array $channels = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channels', 'channels', 1, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ];
    }
}
