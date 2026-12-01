<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ListAttendeesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListAttendeesRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ListAttendeesRequest';

    public ?string $event_id = null;
    /** @var string|int|null AttendanceStatus name */
    public string|int|null $status = null;
    public ?bool $checked_in_only = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['event_id', 'eventId', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', AttendanceStatus::class]],
        ['checked_in_only', 'checkedInOnly', 3, 'bool', 'optional', null],
        ['page', 'page', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
