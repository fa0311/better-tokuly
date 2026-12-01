<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.PostMomentRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PostMomentRequest extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.PostMomentRequest';

    public ?string $back_asset_id = null;
    public ?string $front_asset_id = null;
    public ?string $caption = null;
    public ?LatLng $location = null;
    public ?int $retakes = null;
    /** @var string|int|null MomentAudience name */
    public string|int|null $audience = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['back_asset_id', 'backAssetId', 1, 'string', 'optional', null],
        ['front_asset_id', 'frontAssetId', 2, 'string', 'optional', null],
        ['caption', 'caption', 3, 'string', 'optional', null],
        ['location', 'location', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['retakes', 'retakes', 5, 'int32', 'optional', null],
        ['audience', 'audience', 6, 'enum', 'optional', ['enum', MomentAudience::class]],
        ];
    }
}
