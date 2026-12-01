<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.LayoutPresetInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LayoutPresetInfo extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.LayoutPresetInfo';

    /** @var string|int|null LayoutPreset name */
    public string|int|null $preset = null;
    public ?LocalizedText $name = null;
    public ?LocalizedText $description = null;
    public ?PeriodLayout $layout = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['preset', 'preset', 1, 'enum', 'optional', ['enum', LayoutPreset::class]],
        ['name', 'name', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['description', 'description', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['layout', 'layout', 4, 'message', 'optional', ['message', PeriodLayout::class]],
        ];
    }
}
