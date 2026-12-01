<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CreateEventRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateEventRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CreateEventRequest';

    public ?string $community_id = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?\DateTimeImmutable $starts_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?EventPlace $place = null;
    public ?bool $online = null;
    public ?string $online_url = null;
    public ?string $cover_asset_id = null;
    public ?int $capacity = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['community_id', 'communityId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['starts_at', 'startsAt', 4, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 5, 'message', 'optional', 'timestamp'],
        ['place', 'place', 6, 'message', 'optional', ['message', EventPlace::class]],
        ['online', 'online', 7, 'bool', 'optional', null],
        ['online_url', 'onlineUrl', 8, 'string', 'optional', null],
        ['cover_asset_id', 'coverAssetId', 9, 'string', 'optional', null],
        ['capacity', 'capacity', 10, 'int32', 'optional', null],
        ];
    }
}
