<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ModerationStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ModerationStats extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ModerationStats';

    public string|int|null $open_cases = null;
    public string|int|null $unassigned_cases = null;
    public string|int|null $reports_24h = null;
    public string|int|null $resolved_7d = null;
    public ?\DateTimeImmutable $oldest_open_case_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['open_cases', 'openCases', 1, 'int64', 'optional', null],
        ['unassigned_cases', 'unassignedCases', 2, 'int64', 'optional', null],
        ['reports_24h', 'reports24h', 3, 'int64', 'optional', null],
        ['resolved_7d', 'resolved7d', 4, 'int64', 'optional', null],
        ['oldest_open_case_at', 'oldestOpenCaseAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
