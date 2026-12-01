<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.Poll`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Poll extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Poll';

    /** @var list<PollOption> */
    public array $options = [];
    public ?bool $multiple_choice = null;
    public ?\DateTimeImmutable $closes_at = null;
    public ?bool $closed = null;
    public ?int $voter_count = null;
    public ?bool $results_visible = null;
    /** @var list<string> */
    public array $my_option_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['options', 'options', 1, 'message', 'repeated', ['message', PollOption::class]],
        ['multiple_choice', 'multipleChoice', 2, 'bool', 'optional', null],
        ['closes_at', 'closesAt', 3, 'message', 'optional', 'timestamp'],
        ['closed', 'closed', 4, 'bool', 'optional', null],
        ['voter_count', 'voterCount', 5, 'int32', 'optional', null],
        ['results_visible', 'resultsVisible', 6, 'bool', 'optional', null],
        ['my_option_ids', 'myOptionIds', 7, 'string', 'repeated', null],
        ];
    }
}
