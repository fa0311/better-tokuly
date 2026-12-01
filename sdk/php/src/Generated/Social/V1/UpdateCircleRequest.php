<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.UpdateCircleRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateCircleRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.UpdateCircleRequest';

    public ?string $circle_id = null;
    public ?string $name = null;
    public ?string $emoji = null;
    /** @var string|int|null CircleColor name */
    public string|int|null $color = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['circle_id', 'circleId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['color', 'color', 4, 'enum', 'optional', ['enum', CircleColor::class]],
        ];
    }
}
