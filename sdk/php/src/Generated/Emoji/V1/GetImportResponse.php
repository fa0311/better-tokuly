<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.GetImportResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetImportResponse extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.GetImportResponse';

    public ?Import $import = null;
    /** @var list<ImportEntry> */
    public array $entries = [];
    public ?PageInfo $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['import', 'import', 1, 'message', 'optional', ['message', Import::class]],
        ['entries', 'entries', 2, 'message', 'repeated', ['message', ImportEntry::class]],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ];
    }
}
