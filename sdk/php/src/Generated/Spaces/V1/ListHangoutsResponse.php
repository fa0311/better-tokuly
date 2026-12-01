<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.ListHangoutsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListHangoutsResponse extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.ListHangoutsResponse';

    /** @var list<Hangout> */
    public array $hangouts = [];
    /** @var list<Hangout> */
    public array $invitations = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['hangouts', 'hangouts', 1, 'message', 'repeated', ['message', Hangout::class]],
        ['invitations', 'invitations', 2, 'message', 'repeated', ['message', Hangout::class]],
        ];
    }
}
