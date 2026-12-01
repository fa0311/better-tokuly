<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.Moment`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Moment extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.Moment';

    public ?string $id = null;
    public ?UserSummary $author = null;
    public ?MomentDay $day = null;
    public ?\DateTimeImmutable $posted_at = null;
    public string|int|null $late_seconds = null;
    public ?int $retakes = null;
    public ?Image $back = null;
    public ?Image $front = null;
    public ?string $caption = null;
    public ?LatLng $location = null;
    public ?bool $locked = null;
    public ?int $reaction_count = null;
    /** @var list<MomentReaction> */
    public array $reactions = [];
    public ?MomentReaction $my_reaction = null;
    public ?bool $mine = null;
    /** @var string|int|null MomentAudience name */
    public string|int|null $audience = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['author', 'author', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['day', 'day', 3, 'message', 'optional', ['message', MomentDay::class]],
        ['posted_at', 'postedAt', 4, 'message', 'optional', 'timestamp'],
        ['late_seconds', 'lateSeconds', 5, 'int64', 'optional', null],
        ['retakes', 'retakes', 6, 'int32', 'optional', null],
        ['back', 'back', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['front', 'front', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['caption', 'caption', 9, 'string', 'optional', null],
        ['location', 'location', 10, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['locked', 'locked', 11, 'bool', 'optional', null],
        ['reaction_count', 'reactionCount', 12, 'int32', 'optional', null],
        ['reactions', 'reactions', 13, 'message', 'repeated', ['message', MomentReaction::class]],
        ['my_reaction', 'myReaction', 14, 'message', 'optional', ['message', MomentReaction::class]],
        ['mine', 'mine', 15, 'bool', 'optional', null],
        ['audience', 'audience', 16, 'enum', 'optional', ['enum', MomentAudience::class]],
        ];
    }
}
