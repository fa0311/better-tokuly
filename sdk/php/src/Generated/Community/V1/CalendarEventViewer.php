<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CalendarEventViewer`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CalendarEventViewer extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CalendarEventViewer';

    /** @var string|int|null AttendanceStatus name */
    public string|int|null $status = null;
    public ?int $waitlist_position = null;
    public ?\DateTimeImmutable $checked_in_at = null;
    public ?bool $can_manage = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['status', 'status', 1, 'enum', 'optional', ['enum', AttendanceStatus::class]],
        ['waitlist_position', 'waitlistPosition', 2, 'int32', 'optional', null],
        ['checked_in_at', 'checkedInAt', 3, 'message', 'optional', 'timestamp'],
        ['can_manage', 'canManage', 4, 'bool', 'optional', null],
        ];
    }
}
