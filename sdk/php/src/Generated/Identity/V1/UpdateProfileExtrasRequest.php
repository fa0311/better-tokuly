<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.UpdateProfileExtrasRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateProfileExtrasRequest extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.UpdateProfileExtrasRequest';

    public ?string $mbti = null;
    /** @var string|int|null BloodType name */
    public string|int|null $blood_type = null;
    public ?string $pronouns = null;
    public ?string $long_bio = null;
    public ?ProfileTheme $theme = null;
    public ?ProfileFieldVisibility $visibility = null;
    public ?OshiList $oshi = null;
    public ?ProfileTagList $tags = null;
    public ?ProfileLinkList $links = null;
    public ?ProfileQaCardList $qa_cards = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['mbti', 'mbti', 1, 'string', 'optional', null],
        ['blood_type', 'bloodType', 2, 'enum', 'optional', ['enum', BloodType::class]],
        ['pronouns', 'pronouns', 3, 'string', 'optional', null],
        ['long_bio', 'longBio', 4, 'string', 'optional', null],
        ['theme', 'theme', 5, 'message', 'optional', ['message', ProfileTheme::class]],
        ['visibility', 'visibility', 6, 'message', 'optional', ['message', ProfileFieldVisibility::class]],
        ['oshi', 'oshi', 7, 'message', 'optional', ['message', OshiList::class]],
        ['tags', 'tags', 8, 'message', 'optional', ['message', ProfileTagList::class]],
        ['links', 'links', 9, 'message', 'optional', ['message', ProfileLinkList::class]],
        ['qa_cards', 'qaCards', 10, 'message', 'optional', ['message', ProfileQaCardList::class]],
        ];
    }
}
