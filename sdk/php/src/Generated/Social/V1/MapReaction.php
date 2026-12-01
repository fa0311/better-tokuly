<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\StampRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.MapReaction`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MapReaction extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.MapReaction';

    public ?string $id = null;
    public ?UserSummary $from = null;
    public ?string $to_user_id = null;
    /** @var string|int|null MapReactionKind name */
    public string|int|null $kind = null;
    public ?string $emoji = null;
    public ?StampRef $stamp = null;
    public ?int $intensity = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['from', 'from', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['to_user_id', 'toUserId', 3, 'string', 'optional', null],
        ['kind', 'kind', 4, 'enum', 'optional', ['enum', MapReactionKind::class]],
        ['emoji', 'emoji', 5, 'string', 'optional', null],
        ['stamp', 'stamp', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['intensity', 'intensity', 7, 'int32', 'optional', null],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
