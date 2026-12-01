<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.CalendarEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CalendarEntry extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.CalendarEntry';

    /** @var string|int|null CalendarEntryKind name */
    public string|int|null $kind = null;
    public ?string $date = null;
    public ?\DateTimeImmutable $start_at = null;
    public ?string $title = null;
    public ?LocalizedText $label = null;
    public ?string $emoji = null;
    public ?string $ref_id = null;
    public ?UserSummary $user = null;
    public ?string $path = null;
    /** @var string|int|null Rsvp name */
    public string|int|null $rsvp = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', CalendarEntryKind::class]],
        ['date', 'date', 2, 'string', 'optional', null],
        ['start_at', 'startAt', 3, 'message', 'optional', 'timestamp'],
        ['title', 'title', 4, 'string', 'optional', null],
        ['label', 'label', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['emoji', 'emoji', 6, 'string', 'optional', null],
        ['ref_id', 'refId', 7, 'string', 'optional', null],
        ['user', 'user', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['path', 'path', 9, 'string', 'optional', null],
        ['rsvp', 'rsvp', 10, 'enum', 'optional', ['enum', Rsvp::class]],
        ];
    }
}
