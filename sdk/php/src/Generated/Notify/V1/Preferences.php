<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.Preferences`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Preferences extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.Preferences';

    /** @var list<CategoryPreference> */
    public array $categories = [];
    public ?QuietHours $quiet_hours = null;
    public ?PushPause $push_pause = null;
    public ?string $time_zone = null;
    public ?bool $quiet_now = null;
    /** @var string|int|null PushPreview name */
    public string|int|null $push_preview = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['categories', 'categories', 1, 'message', 'repeated', ['message', CategoryPreference::class]],
        ['quiet_hours', 'quietHours', 2, 'message', 'optional', ['message', QuietHours::class]],
        ['push_pause', 'pushPause', 3, 'message', 'optional', ['message', PushPause::class]],
        ['time_zone', 'timeZone', 4, 'string', 'optional', null],
        ['quiet_now', 'quietNow', 5, 'bool', 'optional', null],
        ['push_preview', 'pushPreview', 6, 'enum', 'optional', ['enum', PushPreview::class]],
        ];
    }
}
