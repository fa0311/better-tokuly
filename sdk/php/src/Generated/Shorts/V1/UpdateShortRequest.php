<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.UpdateShortRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateShortRequest extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.UpdateShortRequest';

    public ?string $short_id = null;
    public ?string $caption = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?bool $comments_enabled = null;
    public ?bool $allow_remix = null;
    public ?bool $allow_duet = null;
    public ?CoverInput $cover = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['short_id', 'shortId', 1, 'string', 'optional', null],
        ['caption', 'caption', 2, 'string', 'optional', null],
        ['visibility', 'visibility', 3, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['comments_enabled', 'commentsEnabled', 4, 'bool', 'optional', null],
        ['allow_remix', 'allowRemix', 5, 'bool', 'optional', null],
        ['allow_duet', 'allowDuet', 6, 'bool', 'optional', null],
        ['cover', 'cover', 7, 'message', 'optional', ['message', CoverInput::class]],
        ['circle_id', 'circleId', 8, 'string', 'optional', null],
        ];
    }
}
