<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.GetCaseResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetCaseResponse extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.GetCaseResponse';

    public ?ModerationCase $moderation_case = null;
    /** @var list<CaseReport> */
    public array $reports = [];
    /** @var list<CaseNote> */
    public array $notes = [];
    /** @var list<ModerationAction> */
    public array $actions = [];
    public ?UserModerationSummary $owner_record = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['moderation_case', 'moderationCase', 1, 'message', 'optional', ['message', ModerationCase::class]],
        ['reports', 'reports', 2, 'message', 'repeated', ['message', CaseReport::class]],
        ['notes', 'notes', 3, 'message', 'repeated', ['message', CaseNote::class]],
        ['actions', 'actions', 4, 'message', 'repeated', ['message', ModerationAction::class]],
        ['owner_record', 'ownerRecord', 5, 'message', 'optional', ['message', UserModerationSummary::class]],
        ];
    }
}
