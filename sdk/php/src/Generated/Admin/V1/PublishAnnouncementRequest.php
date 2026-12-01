<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.PublishAnnouncementRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PublishAnnouncementRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.PublishAnnouncementRequest';

    public ?string $id = null;
    public ?\DateTimeImmutable $publish_at = null;
    public ?bool $notify_users = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['publish_at', 'publishAt', 2, 'message', 'optional', 'timestamp'],
        ['notify_users', 'notifyUsers', 3, 'bool', 'optional', null],
        ];
    }
}
