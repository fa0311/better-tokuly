<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.PollInput`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PollInput extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.PollInput';

    /** @var list<string> */
    public array $choices = [];
    public ?bool $multiple = null;
    public string|int|null $duration_seconds = null;
    /** @var string|int|null PollResultsVisibility name */
    public string|int|null $results_visibility = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['choices', 'choices', 1, 'string', 'repeated', null],
        ['multiple', 'multiple', 2, 'bool', 'optional', null],
        ['duration_seconds', 'durationSeconds', 3, 'int64', 'optional', null],
        ['results_visibility', 'resultsVisibility', 4, 'enum', 'optional', ['enum', PollResultsVisibility::class]],
        ];
    }
}
