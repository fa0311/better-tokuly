<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Alert`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Alert extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Alert';

    /** @var string|int|null AlertKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    public ?Image $avatar = null;
    public string|int|null $coins = null;
    public ?int $tier = null;
    public ?string $message = null;
    public string|int|null $viewer_count = null;
    public ?bool $test = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', AlertKind::class]],
        ['name', 'name', 2, 'string', 'optional', null],
        ['avatar', 'avatar', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['coins', 'coins', 4, 'int64', 'optional', null],
        ['tier', 'tier', 5, 'int32', 'optional', null],
        ['message', 'message', 6, 'string', 'optional', null],
        ['viewer_count', 'viewerCount', 7, 'int64', 'optional', null],
        ['test', 'test', 8, 'bool', 'optional', null],
        ];
    }
}
