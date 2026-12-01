<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.SubtitleTrack`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SubtitleTrack extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.SubtitleTrack';

    public ?string $id = null;
    public ?string $language = null;
    public ?string $label = null;
    public ?string $url = null;
    public ?bool $is_default = null;
    /** @var string|int|null SubtitleFormat name */
    public string|int|null $original_format = null;
    public ?int $cue_count = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['language', 'language', 2, 'string', 'optional', null],
        ['label', 'label', 3, 'string', 'optional', null],
        ['url', 'url', 4, 'string', 'optional', null],
        ['is_default', 'isDefault', 5, 'bool', 'optional', null],
        ['original_format', 'originalFormat', 6, 'enum', 'optional', ['enum', SubtitleFormat::class]],
        ['cue_count', 'cueCount', 7, 'int32', 'optional', null],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
