<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.UserModerationSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UserModerationSummary extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.UserModerationSummary';

    public ?int $reports_received = null;
    public ?int $reports_filed = null;
    public ?int $open_cases = null;
    public ?int $warnings = null;
    public ?int $content_removals = null;
    public ?int $suspensions = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reports_received', 'reportsReceived', 1, 'int32', 'optional', null],
        ['reports_filed', 'reportsFiled', 2, 'int32', 'optional', null],
        ['open_cases', 'openCases', 3, 'int32', 'optional', null],
        ['warnings', 'warnings', 4, 'int32', 'optional', null],
        ['content_removals', 'contentRemovals', 5, 'int32', 'optional', null],
        ['suspensions', 'suspensions', 6, 'int32', 'optional', null],
        ];
    }
}
