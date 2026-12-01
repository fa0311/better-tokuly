<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ChatSettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChatSettings extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ChatSettings';

    public ?bool $enabled = null;
    public ?int $slow_mode_seconds = null;
    /** @var string|int|null ChatAudience name */
    public string|int|null $audience = null;
    public ?int $min_account_age_minutes = null;
    /** @var string|int|null LinkPolicy name */
    public string|int|null $link_policy = null;
    public ?bool $stamps_enabled = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['enabled', 'enabled', 1, 'bool', 'optional', null],
        ['slow_mode_seconds', 'slowModeSeconds', 2, 'int32', 'optional', null],
        ['audience', 'audience', 3, 'enum', 'optional', ['enum', ChatAudience::class]],
        ['min_account_age_minutes', 'minAccountAgeMinutes', 4, 'int32', 'optional', null],
        ['link_policy', 'linkPolicy', 5, 'enum', 'optional', ['enum', LinkPolicy::class]],
        ['stamps_enabled', 'stampsEnabled', 6, 'bool', 'optional', null],
        ];
    }
}
