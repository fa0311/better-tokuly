<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.JoinRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class JoinRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.JoinRequest';

    public ?string $id = null;
    public ?string $community_id = null;
    public ?UserSummary $user = null;
    /** @var list<JoinAnswer> */
    public array $answers = [];
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['community_id', 'communityId', 2, 'string', 'optional', null],
        ['user', 'user', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['answers', 'answers', 4, 'message', 'repeated', ['message', JoinAnswer::class]],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
