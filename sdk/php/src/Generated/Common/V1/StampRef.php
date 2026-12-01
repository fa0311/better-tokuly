<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Common\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.common.v1.StampRef`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StampRef extends Message
{
    public const FULL_NAME = 'tokuly.common.v1.StampRef';

    public ?string $id = null;
    public ?string $pack_id = null;
    public ?string $name = null;
    public ?string $image_url = null;
    public ?string $animation_url = null;
    /** @var string|int|null StampFormat name */
    public string|int|null $format = null;
    public ?int $width = null;
    public ?int $height = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['pack_id', 'packId', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['image_url', 'imageUrl', 4, 'string', 'optional', null],
        ['animation_url', 'animationUrl', 5, 'string', 'optional', null],
        ['format', 'format', 6, 'enum', 'optional', ['enum', StampFormat::class]],
        ['width', 'width', 7, 'int32', 'optional', null],
        ['height', 'height', 8, 'int32', 'optional', null],
        ];
    }
}
