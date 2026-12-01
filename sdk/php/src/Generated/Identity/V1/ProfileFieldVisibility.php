<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.ProfileFieldVisibility`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ProfileFieldVisibility extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.ProfileFieldVisibility';

    /** @var string|int|null Visibility name */
    public string|int|null $mbti = null;
    /** @var string|int|null Visibility name */
    public string|int|null $blood_type = null;
    /** @var string|int|null Visibility name */
    public string|int|null $pronouns = null;
    /** @var string|int|null Visibility name */
    public string|int|null $zodiac = null;
    /** @var string|int|null Visibility name */
    public string|int|null $oshi = null;
    /** @var string|int|null Visibility name */
    public string|int|null $tags = null;
    /** @var string|int|null Visibility name */
    public string|int|null $links = null;
    /** @var string|int|null Visibility name */
    public string|int|null $long_bio = null;
    /** @var string|int|null Visibility name */
    public string|int|null $pinned_song = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['mbti', 'mbti', 1, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['blood_type', 'bloodType', 2, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['pronouns', 'pronouns', 3, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['zodiac', 'zodiac', 4, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['oshi', 'oshi', 5, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['tags', 'tags', 6, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['links', 'links', 7, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['long_bio', 'longBio', 8, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['pinned_song', 'pinnedSong', 9, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ];
    }
}
