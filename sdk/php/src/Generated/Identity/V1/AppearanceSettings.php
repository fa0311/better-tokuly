<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.AppearanceSettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AppearanceSettings extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.AppearanceSettings';

    public ?string $theme = null;
    public ?string $map_style = null;
    public ?string $accent_color = null;
    public ?int $dopamine_level = null;
    public ?bool $sounds = null;
    public ?bool $haptics = null;
    public ?string $distance_unit = null;
    public ?bool $autoplay = null;
    public ?ThemeColors $custom_colors = null;
    public ?DeckLayout $deck = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['theme', 'theme', 1, 'string', 'optional', null],
        ['map_style', 'mapStyle', 2, 'string', 'optional', null],
        ['accent_color', 'accentColor', 3, 'string', 'optional', null],
        ['dopamine_level', 'dopamineLevel', 4, 'int32', 'optional', null],
        ['sounds', 'sounds', 5, 'bool', 'optional', null],
        ['haptics', 'haptics', 6, 'bool', 'optional', null],
        ['distance_unit', 'distanceUnit', 7, 'string', 'optional', null],
        ['autoplay', 'autoplay', 8, 'bool', 'optional', null],
        ['custom_colors', 'customColors', 9, 'message', 'optional', ['message', ThemeColors::class]],
        ['deck', 'deck', 10, 'message', 'optional', ['message', DeckLayout::class]],
        ];
    }
}
