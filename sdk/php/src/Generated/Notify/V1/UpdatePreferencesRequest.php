<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.UpdatePreferencesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdatePreferencesRequest extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.UpdatePreferencesRequest';

    /** @var list<CategoryChange> */
    public array $categories = [];
    public ?QuietHours $quiet_hours = null;
    /** @var string|int|null PushPreview name */
    public string|int|null $push_preview = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['categories', 'categories', 1, 'message', 'repeated', ['message', CategoryChange::class]],
        ['quiet_hours', 'quietHours', 2, 'message', 'optional', ['message', QuietHours::class]],
        ['push_preview', 'pushPreview', 3, 'enum', 'optional', ['enum', PushPreview::class]],
        ];
    }
}
