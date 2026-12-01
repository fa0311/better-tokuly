<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.ReviewRecord`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReviewRecord extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.ReviewRecord';

    /** @var string|int|null ReviewDecision name */
    public string|int|null $decision = null;
    public ?string $note = null;
    public ?UserSummary $moderator = null;
    public ?\DateTimeImmutable $decided_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['decision', 'decision', 1, 'enum', 'optional', ['enum', ReviewDecision::class]],
        ['note', 'note', 2, 'string', 'optional', null],
        ['moderator', 'moderator', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['decided_at', 'decidedAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
