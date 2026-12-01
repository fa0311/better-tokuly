<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Poll`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Poll extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Poll';

    /** @var list<PollChoice> */
    public array $choices = [];
    public ?bool $multiple = null;
    public ?\DateTimeImmutable $ends_at = null;
    /** @var string|int|null PollResultsVisibility name */
    public string|int|null $results_visibility = null;
    public ?bool $closed = null;
    public ?bool $results_visible = null;
    public string|int|null $voter_count = null;
    /** @var list<int> */
    public array $my_choices = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['choices', 'choices', 1, 'message', 'repeated', ['message', PollChoice::class]],
        ['multiple', 'multiple', 2, 'bool', 'optional', null],
        ['ends_at', 'endsAt', 3, 'message', 'optional', 'timestamp'],
        ['results_visibility', 'resultsVisibility', 4, 'enum', 'optional', ['enum', PollResultsVisibility::class]],
        ['closed', 'closed', 5, 'bool', 'optional', null],
        ['results_visible', 'resultsVisible', 6, 'bool', 'optional', null],
        ['voter_count', 'voterCount', 7, 'int64', 'optional', null],
        ['my_choices', 'myChoices', 8, 'int32', 'repeated', null],
        ];
    }
}
