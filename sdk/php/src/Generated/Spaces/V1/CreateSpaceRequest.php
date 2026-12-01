<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.CreateSpaceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateSpaceRequest extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.CreateSpaceRequest';

    public ?string $title = null;
    /** @var list<string> */
    public array $tags = [];
    public ?string $language = null;
    /** @var string|int|null SpaceAudience name */
    public string|int|null $audience = null;
    public ?\DateTimeImmutable $scheduled_at = null;
    /** @var list<string> */
    public array $invitee_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['tags', 'tags', 2, 'string', 'repeated', null],
        ['language', 'language', 3, 'string', 'optional', null],
        ['audience', 'audience', 4, 'enum', 'optional', ['enum', SpaceAudience::class]],
        ['scheduled_at', 'scheduledAt', 5, 'message', 'optional', 'timestamp'],
        ['invitee_ids', 'inviteeIds', 6, 'string', 'repeated', null],
        ];
    }
}
