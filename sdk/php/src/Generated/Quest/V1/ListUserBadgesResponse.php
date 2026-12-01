<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.ListUserBadgesResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListUserBadgesResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.ListUserBadgesResponse';

    /** @var list<Badge> */
    public array $badges = [];
    /** @var list<Badge> */
    public array $showcase = [];
    public ?Title $title = null;
    public ?bool $hidden = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['badges', 'badges', 1, 'message', 'repeated', ['message', Badge::class]],
        ['showcase', 'showcase', 2, 'message', 'repeated', ['message', Badge::class]],
        ['title', 'title', 3, 'message', 'optional', ['message', Title::class]],
        ['hidden', 'hidden', 4, 'bool', 'optional', null],
        ];
    }
}
