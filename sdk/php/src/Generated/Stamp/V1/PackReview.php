<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.PackReview`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PackReview extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.PackReview';

    public ?\DateTimeImmutable $submitted_at = null;
    public ?\DateTimeImmutable $reviewed_at = null;
    public ?string $note = null;
    public ?int $pending_stamp_count = null;
    public ?bool $needs_review = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['submitted_at', 'submittedAt', 1, 'message', 'optional', 'timestamp'],
        ['reviewed_at', 'reviewedAt', 2, 'message', 'optional', 'timestamp'],
        ['note', 'note', 3, 'string', 'optional', null],
        ['pending_stamp_count', 'pendingStampCount', 4, 'int32', 'optional', null],
        ['needs_review', 'needsReview', 5, 'bool', 'optional', null],
        ];
    }
}
