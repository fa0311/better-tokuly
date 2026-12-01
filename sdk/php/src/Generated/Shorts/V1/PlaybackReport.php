<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.PlaybackReport`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlaybackReport extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.PlaybackReport';

    public ?string $short_id = null;
    /** @var string|int|null PlaybackSource name */
    public string|int|null $source = null;
    public string|int|null $watched_ms = null;
    public ?int $completions = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['short_id', 'shortId', 1, 'string', 'optional', null],
        ['source', 'source', 2, 'enum', 'optional', ['enum', PlaybackSource::class]],
        ['watched_ms', 'watchedMs', 3, 'int64', 'optional', null],
        ['completions', 'completions', 4, 'int32', 'optional', null],
        ];
    }
}
