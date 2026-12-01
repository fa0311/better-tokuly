<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.PollInput`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PollInput extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.PollInput';

    /** @var list<string> */
    public array $options = [];
    public ?bool $multiple_choice = null;
    public ?\DateTimeImmutable $closes_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['options', 'options', 1, 'string', 'repeated', null],
        ['multiple_choice', 'multipleChoice', 2, 'bool', 'optional', null],
        ['closes_at', 'closesAt', 3, 'message', 'optional', 'timestamp'],
        ];
    }
}
