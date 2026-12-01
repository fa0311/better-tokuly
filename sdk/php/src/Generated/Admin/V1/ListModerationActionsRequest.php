<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ListModerationActionsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListModerationActionsRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ListModerationActionsRequest';

    public ?PageRequest $page = null;
    public ?string $user_id = null;
    public ?string $moderator_id = null;
    /** @var string|int|null ModerationActionKind name */
    public string|int|null $kind = null;
    public ?string $case_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['page', 'page', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['user_id', 'userId', 2, 'string', 'optional', null],
        ['moderator_id', 'moderatorId', 3, 'string', 'optional', null],
        ['kind', 'kind', 4, 'enum', 'optional', ['enum', ModerationActionKind::class]],
        ['case_id', 'caseId', 5, 'string', 'optional', null],
        ];
    }
}
