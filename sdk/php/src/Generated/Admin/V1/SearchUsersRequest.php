<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.SearchUsersRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SearchUsersRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.SearchUsersRequest';

    public ?PageRequest $page = null;
    public ?string $query = null;
    /** @var string|int|null AccountState name */
    public string|int|null $state = null;
    public ?string $role = null;
    public ?bool $verified_only = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['page', 'page', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['query', 'query', 2, 'string', 'optional', null],
        ['state', 'state', 3, 'enum', 'optional', ['enum', AccountState::class]],
        ['role', 'role', 4, 'string', 'optional', null],
        ['verified_only', 'verifiedOnly', 5, 'bool', 'optional', null],
        ];
    }
}
