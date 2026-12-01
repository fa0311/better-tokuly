<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.Badge`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Badge extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.Badge';

    public ?string $key = null;
    public ?string $family = null;
    public ?string $line = null;
    /** @var string|int|null BadgeTier name */
    public string|int|null $tier = null;
    public ?LocalizedText $name = null;
    public ?LocalizedText $description = null;
    public ?string $emoji = null;
    public ?bool $secret = null;
    public ?LocalizedText $title = null;
    /** @var string|int|null BadgeRarity name */
    public string|int|null $rarity = null;
    public ?float $owner_share = null;
    public ?bool $owned = null;
    public ?\DateTimeImmutable $earned_at = null;
    public string|int|null $progress = null;
    public string|int|null $target = null;
    public ?int $times = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['key', 'key', 1, 'string', 'optional', null],
        ['family', 'family', 2, 'string', 'optional', null],
        ['line', 'line', 3, 'string', 'optional', null],
        ['tier', 'tier', 4, 'enum', 'optional', ['enum', BadgeTier::class]],
        ['name', 'name', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['description', 'description', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['emoji', 'emoji', 7, 'string', 'optional', null],
        ['secret', 'secret', 8, 'bool', 'optional', null],
        ['title', 'title', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['rarity', 'rarity', 10, 'enum', 'optional', ['enum', BadgeRarity::class]],
        ['owner_share', 'ownerShare', 11, 'double', 'optional', null],
        ['owned', 'owned', 12, 'bool', 'optional', null],
        ['earned_at', 'earnedAt', 13, 'message', 'optional', 'timestamp'],
        ['progress', 'progress', 14, 'int64', 'optional', null],
        ['target', 'target', 15, 'int64', 'optional', null],
        ['times', 'times', 16, 'int32', 'optional', null],
        ];
    }
}
