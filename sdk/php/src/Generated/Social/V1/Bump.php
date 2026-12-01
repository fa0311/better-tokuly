<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.Bump`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Bump extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.Bump';

    public ?string $id = null;
    /** @var list<UserSummary> */
    public array $participants = [];
    public ?LatLng $location = null;
    public ?string $place_name = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?int $pair_count = null;
    public ?bool $friend_request_created = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['participants', 'participants', 2, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['location', 'location', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['place_name', 'placeName', 4, 'string', 'optional', null],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ['pair_count', 'pairCount', 6, 'int32', 'optional', null],
        ['friend_request_created', 'friendRequestCreated', 7, 'bool', 'optional', null],
        ];
    }
}
