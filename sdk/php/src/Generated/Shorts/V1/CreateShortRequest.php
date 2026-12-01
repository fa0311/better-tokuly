<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.CreateShortRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateShortRequest extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.CreateShortRequest';

    public ?string $channel_id = null;
    public ?string $asset_id = null;
    public ?string $caption = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?bool $comments_enabled = null;
    public ?bool $allow_remix = null;
    public ?bool $allow_duet = null;
    public ?CoverInput $cover = null;
    public ?SoundInput $sound = null;
    public ?SubjectRef $source = null;
    public ?RemixInput $remix = null;
    public ?bool $notify_subscribers = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['asset_id', 'assetId', 2, 'string', 'optional', null],
        ['caption', 'caption', 3, 'string', 'optional', null],
        ['visibility', 'visibility', 4, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['comments_enabled', 'commentsEnabled', 5, 'bool', 'optional', null],
        ['allow_remix', 'allowRemix', 6, 'bool', 'optional', null],
        ['allow_duet', 'allowDuet', 7, 'bool', 'optional', null],
        ['cover', 'cover', 8, 'message', 'optional', ['message', CoverInput::class]],
        ['sound', 'sound', 9, 'message', 'optional', ['message', SoundInput::class]],
        ['source', 'source', 10, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['remix', 'remix', 11, 'message', 'optional', ['message', RemixInput::class]],
        ['notify_subscribers', 'notifySubscribers', 12, 'bool', 'optional', null],
        ['circle_id', 'circleId', 13, 'string', 'optional', null],
        ];
    }
}
