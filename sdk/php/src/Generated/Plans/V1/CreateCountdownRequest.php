<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.CreateCountdownRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateCountdownRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.CreateCountdownRequest';

    public ?string $title = null;
    public ?string $emoji = null;
    public ?string $date = null;
    public ?bool $repeats_yearly = null;
    /** @var string|int|null CountdownSharing name */
    public string|int|null $sharing = null;
    /** @var list<string> */
    public array $shared_with_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['emoji', 'emoji', 2, 'string', 'optional', null],
        ['date', 'date', 3, 'string', 'optional', null],
        ['repeats_yearly', 'repeatsYearly', 4, 'bool', 'optional', null],
        ['sharing', 'sharing', 5, 'enum', 'optional', ['enum', CountdownSharing::class]],
        ['shared_with_ids', 'sharedWithIds', 6, 'string', 'repeated', null],
        ];
    }
}
