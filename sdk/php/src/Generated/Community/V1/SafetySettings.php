<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.SafetySettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SafetySettings extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.SafetySettings';

    /** @var list<string> */
    public array $muted_words = [];
    public ?int $auto_hide_reports = null;
    public ?int $effective_auto_hide_reports = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['muted_words', 'mutedWords', 1, 'string', 'repeated', null],
        ['auto_hide_reports', 'autoHideReports', 2, 'int32', 'optional', null],
        ['effective_auto_hide_reports', 'effectiveAutoHideReports', 3, 'int32', 'optional', null],
        ];
    }
}
