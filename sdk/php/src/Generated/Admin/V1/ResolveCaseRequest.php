<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ResolveCaseRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ResolveCaseRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ResolveCaseRequest';

    public ?string $case_id = null;
    /** @var string|int|null ModerationActionKind name */
    public string|int|null $action = null;
    public ?bool $remove_content = null;
    public ?string $reason = null;
    public ?string $note = null;
    public string|int|null $suspension_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['case_id', 'caseId', 1, 'string', 'optional', null],
        ['action', 'action', 2, 'enum', 'optional', ['enum', ModerationActionKind::class]],
        ['remove_content', 'removeContent', 3, 'bool', 'optional', null],
        ['reason', 'reason', 4, 'string', 'optional', null],
        ['note', 'note', 5, 'string', 'optional', null],
        ['suspension_seconds', 'suspensionSeconds', 6, 'int64', 'optional', null],
        ];
    }
}
