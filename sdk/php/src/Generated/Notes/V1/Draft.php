<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\Attachment;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Draft`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Draft extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Draft';

    public ?string $id = null;
    public ?DraftContent $content = null;
    /** @var list<Attachment> */
    public array $attachments = [];
    public ?\DateTimeImmutable $scheduled_at = null;
    public ?string $failure_reason = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['content', 'content', 2, 'message', 'optional', ['message', DraftContent::class]],
        ['attachments', 'attachments', 3, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Media\V1\Attachment::class]],
        ['scheduled_at', 'scheduledAt', 4, 'message', 'optional', 'timestamp'],
        ['failure_reason', 'failureReason', 5, 'string', 'optional', null],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
