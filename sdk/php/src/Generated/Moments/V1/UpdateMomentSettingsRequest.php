<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.UpdateMomentSettingsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateMomentSettingsRequest extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.UpdateMomentSettingsRequest';

    public ?bool $share_location = null;
    /** @var string|int|null MomentAudience name */
    public string|int|null $audience = null;
    public ?bool $prompts = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['share_location', 'shareLocation', 1, 'bool', 'optional', null],
        ['audience', 'audience', 2, 'enum', 'optional', ['enum', MomentAudience::class]],
        ['prompts', 'prompts', 3, 'bool', 'optional', null],
        ];
    }
}
