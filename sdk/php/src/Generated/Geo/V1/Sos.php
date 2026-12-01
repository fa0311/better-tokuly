<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Sos`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Sos extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Sos';

    public ?string $id = null;
    public ?UserSummary $user = null;
    public ?string $message = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $resolved_at = null;
    public ?FriendLocation $location = null;
    /** @var list<string> */
    public array $notified_user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['message', 'message', 3, 'string', 'optional', null],
        ['started_at', 'startedAt', 4, 'message', 'optional', 'timestamp'],
        ['resolved_at', 'resolvedAt', 5, 'message', 'optional', 'timestamp'],
        ['location', 'location', 6, 'message', 'optional', ['message', FriendLocation::class]],
        ['notified_user_ids', 'notifiedUserIds', 7, 'string', 'repeated', null],
        ];
    }
}
