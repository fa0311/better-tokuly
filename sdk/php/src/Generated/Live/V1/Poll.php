<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Poll`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Poll extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Poll';

    public ?string $id = null;
    public ?string $stream_id = null;
    public ?string $question = null;
    /** @var list<PollOption> */
    public array $options = [];
    public string|int|null $total_votes = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?\DateTimeImmutable $ended_at = null;
    public ?int $viewer_choice = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['stream_id', 'streamId', 2, 'string', 'optional', null],
        ['question', 'question', 3, 'string', 'optional', null],
        ['options', 'options', 4, 'message', 'repeated', ['message', PollOption::class]],
        ['total_votes', 'totalVotes', 5, 'int64', 'optional', null],
        ['started_at', 'startedAt', 6, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 7, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 8, 'message', 'optional', 'timestamp'],
        ['viewer_choice', 'viewerChoice', 9, 'int32', 'optional', null],
        ];
    }
}
