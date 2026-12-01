<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.Flame`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Flame extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.Flame';

    public ?string $id = null;
    public ?PollQuestion $question = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $seen = null;
    /** @var list<Hint> */
    public array $hints = [];
    public string|int|null $next_hint_price = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['question', 'question', 2, 'message', 'optional', ['message', PollQuestion::class]],
        ['created_at', 'createdAt', 3, 'message', 'optional', 'timestamp'],
        ['seen', 'seen', 4, 'bool', 'optional', null],
        ['hints', 'hints', 5, 'message', 'repeated', ['message', Hint::class]],
        ['next_hint_price', 'nextHintPrice', 6, 'int64', 'optional', null],
        ];
    }
}
