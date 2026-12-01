<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.Notification`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Notification extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.Notification';

    public ?string $id = null;
    public ?string $kind = null;
    public ?string $category = null;
    public ?UserSummary $actor = null;
    public ?string $title = null;
    public ?string $body = null;
    public ?string $image_url = null;
    public ?string $path = null;
    public ?SubjectRef $subject = null;
    public ?string $collapse_key = null;
    public ?int $group_count = null;
    public ?bool $read = null;
    public ?\DateTimeImmutable $read_at = null;
    public ?\DateTimeImmutable $occurred_at = null;
    public ?string $data_json = null;
    public ?bool $urgent = null;
    public ?bool $actor_unnamed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'string', 'optional', null],
        ['category', 'category', 3, 'string', 'optional', null],
        ['actor', 'actor', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['title', 'title', 5, 'string', 'optional', null],
        ['body', 'body', 6, 'string', 'optional', null],
        ['image_url', 'imageUrl', 7, 'string', 'optional', null],
        ['path', 'path', 8, 'string', 'optional', null],
        ['subject', 'subject', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['collapse_key', 'collapseKey', 10, 'string', 'optional', null],
        ['group_count', 'groupCount', 11, 'int32', 'optional', null],
        ['read', 'read', 12, 'bool', 'optional', null],
        ['read_at', 'readAt', 13, 'message', 'optional', 'timestamp'],
        ['occurred_at', 'occurredAt', 14, 'message', 'optional', 'timestamp'],
        ['data_json', 'dataJson', 15, 'string', 'optional', null],
        ['urgent', 'urgent', 16, 'bool', 'optional', null],
        ['actor_unnamed', 'actorUnnamed', 17, 'bool', 'optional', null],
        ];
    }
}
