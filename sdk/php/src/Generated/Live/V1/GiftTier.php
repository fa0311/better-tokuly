<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.GiftTier`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GiftTier extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.GiftTier';

    public ?int $level = null;
    public string|int|null $min_coins = null;
    public ?string $color = null;
    public ?string $background_color = null;
    public ?string $text_color = null;
    /** @var list<string> */
    public array $gradient_colors = [];
    public ?int $max_message_length = null;
    public ?int $highlight_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['level', 'level', 1, 'int32', 'optional', null],
        ['min_coins', 'minCoins', 2, 'int64', 'optional', null],
        ['color', 'color', 3, 'string', 'optional', null],
        ['background_color', 'backgroundColor', 4, 'string', 'optional', null],
        ['text_color', 'textColor', 5, 'string', 'optional', null],
        ['gradient_colors', 'gradientColors', 6, 'string', 'repeated', null],
        ['max_message_length', 'maxMessageLength', 7, 'int32', 'optional', null],
        ['highlight_seconds', 'highlightSeconds', 8, 'int32', 'optional', null],
        ];
    }
}
