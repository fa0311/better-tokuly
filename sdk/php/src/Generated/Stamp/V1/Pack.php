<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.Pack`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Pack extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.Pack';

    public ?PackSummary $summary = null;
    public ?string $description = null;
    /** @var list<Stamp> */
    public array $stamps = [];
    public ?string $cover_stamp_id = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?PackReview $review = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['summary', 'summary', 1, 'message', 'optional', ['message', PackSummary::class]],
        ['description', 'description', 2, 'string', 'optional', null],
        ['stamps', 'stamps', 3, 'message', 'repeated', ['message', Stamp::class]],
        ['cover_stamp_id', 'coverStampId', 4, 'string', 'optional', null],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 6, 'message', 'optional', 'timestamp'],
        ['review', 'review', 7, 'message', 'optional', ['message', PackReview::class]],
        ];
    }
}
