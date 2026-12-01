<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Common\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.common.v1.Image`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Image extends Message
{
    public const FULL_NAME = 'tokuly.common.v1.Image';

    public ?string $asset_id = null;
    public ?string $url = null;
    public ?int $width = null;
    public ?int $height = null;
    public ?string $thumbhash = null;
    public ?string $dominant_color = null;
    /** @var list<ImageVariant> */
    public array $variants = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['asset_id', 'assetId', 1, 'string', 'optional', null],
        ['url', 'url', 2, 'string', 'optional', null],
        ['width', 'width', 3, 'int32', 'optional', null],
        ['height', 'height', 4, 'int32', 'optional', null],
        ['thumbhash', 'thumbhash', 5, 'string', 'optional', null],
        ['dominant_color', 'dominantColor', 6, 'string', 'optional', null],
        ['variants', 'variants', 7, 'message', 'repeated', ['message', ImageVariant::class]],
        ];
    }
}
