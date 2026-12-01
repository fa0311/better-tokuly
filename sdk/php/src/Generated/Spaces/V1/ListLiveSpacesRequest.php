<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.ListLiveSpacesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListLiveSpacesRequest extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.ListLiveSpacesRequest';

    /** @var string|int|null LiveScope name */
    public string|int|null $scope = null;
    public ?string $tag = null;
    public ?string $language = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['scope', 'scope', 1, 'enum', 'optional', ['enum', LiveScope::class]],
        ['tag', 'tag', 2, 'string', 'optional', null],
        ['language', 'language', 3, 'string', 'optional', null],
        ['page', 'page', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
