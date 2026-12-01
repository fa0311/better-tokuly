<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.ProfileExtras`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ProfileExtras extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.ProfileExtras';

    public ?string $mbti = null;
    /** @var string|int|null BloodType name */
    public string|int|null $blood_type = null;
    public ?string $pronouns = null;
    /** @var string|int|null Zodiac name */
    public string|int|null $zodiac = null;
    /** @var list<Oshi> */
    public array $oshi = [];
    /** @var list<ProfileTag> */
    public array $tags = [];
    /** @var list<ProfileLink> */
    public array $links = [];
    public ?string $long_bio = null;
    public ?ProfileTheme $theme = null;
    public ?PinnedSong $pinned_song = null;
    /** @var list<ProfileQaCard> */
    public array $qa_cards = [];
    public ?ProfileFieldVisibility $visibility = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['mbti', 'mbti', 1, 'string', 'optional', null],
        ['blood_type', 'bloodType', 2, 'enum', 'optional', ['enum', BloodType::class]],
        ['pronouns', 'pronouns', 3, 'string', 'optional', null],
        ['zodiac', 'zodiac', 4, 'enum', 'optional', ['enum', Zodiac::class]],
        ['oshi', 'oshi', 5, 'message', 'repeated', ['message', Oshi::class]],
        ['tags', 'tags', 6, 'message', 'repeated', ['message', ProfileTag::class]],
        ['links', 'links', 7, 'message', 'repeated', ['message', ProfileLink::class]],
        ['long_bio', 'longBio', 8, 'string', 'optional', null],
        ['theme', 'theme', 9, 'message', 'optional', ['message', ProfileTheme::class]],
        ['pinned_song', 'pinnedSong', 10, 'message', 'optional', ['message', PinnedSong::class]],
        ['qa_cards', 'qaCards', 11, 'message', 'repeated', ['message', ProfileQaCard::class]],
        ['visibility', 'visibility', 12, 'message', 'optional', ['message', ProfileFieldVisibility::class]],
        ];
    }
}
