<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.Poll`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Poll extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.Poll';

    public ?string $id = null;
    public ?int $position = null;
    public ?PollQuestion $question = null;
    /** @var list<UserSummary> */
    public array $choices = [];
    public ?int $shuffles_left = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['position', 'position', 2, 'int32', 'optional', null],
        ['question', 'question', 3, 'message', 'optional', ['message', PollQuestion::class]],
        ['choices', 'choices', 4, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['shuffles_left', 'shufflesLeft', 5, 'int32', 'optional', null],
        ];
    }
}
