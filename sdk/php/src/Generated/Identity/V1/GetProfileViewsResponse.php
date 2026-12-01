<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.GetProfileViewsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetProfileViewsResponse extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.GetProfileViewsResponse';

    public string|int|null $total = null;
    public ?int $last_24h = null;
    /** @var list<ProfileViewer> */
    public array $viewers = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['total', 'total', 1, 'int64', 'optional', null],
        ['last_24h', 'last24h', 2, 'int32', 'optional', null],
        ['viewers', 'viewers', 3, 'message', 'repeated', ['message', ProfileViewer::class]],
        ];
    }
}
