<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ViewerSample`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ViewerSample extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ViewerSample';

    public ?\DateTimeImmutable $at = null;
    public string|int|null $viewers = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['at', 'at', 1, 'message', 'optional', 'timestamp'],
        ['viewers', 'viewers', 2, 'int64', 'optional', null],
        ];
    }
}
