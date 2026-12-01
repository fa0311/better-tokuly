<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.UpdateAnniversaryRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateAnniversaryRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.UpdateAnniversaryRequest';

    public ?string $anniversary_id = null;
    public ?string $start_date = null;
    public ?bool $count_start_day = null;
    public ?string $title = null;
    public ?string $emoji = null;
    public ?bool $show_on_profile = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['anniversary_id', 'anniversaryId', 1, 'string', 'optional', null],
        ['start_date', 'startDate', 2, 'string', 'optional', null],
        ['count_start_day', 'countStartDay', 3, 'bool', 'optional', null],
        ['title', 'title', 4, 'string', 'optional', null],
        ['emoji', 'emoji', 5, 'string', 'optional', null],
        ['show_on_profile', 'showOnProfile', 6, 'bool', 'optional', null],
        ];
    }
}
