<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PollParticipant`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PollParticipant extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PollParticipant';

    public ?UserSummary $user = null;
    public ?bool $invited = null;
    /** @var list<SlotAnswer> */
    public array $answers = [];
    public ?string $comment = null;
    public ?\DateTimeImmutable $answered_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['invited', 'invited', 2, 'bool', 'optional', null],
        ['answers', 'answers', 3, 'message', 'repeated', ['message', SlotAnswer::class]],
        ['comment', 'comment', 4, 'string', 'optional', null],
        ['answered_at', 'answeredAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
