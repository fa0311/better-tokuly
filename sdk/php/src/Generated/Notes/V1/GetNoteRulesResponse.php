<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.GetNoteRulesResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetNoteRulesResponse extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.GetNoteRulesResponse';

    public ?int $version = null;
    /** @var list<NoteRule> */
    public array $rules = [];
    public ?bool $agreed = null;
    public ?int $agreed_version = null;
    public ?\DateTimeImmutable $agreed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['version', 'version', 1, 'int32', 'optional', null],
        ['rules', 'rules', 2, 'message', 'repeated', ['message', NoteRule::class]],
        ['agreed', 'agreed', 3, 'bool', 'optional', null],
        ['agreed_version', 'agreedVersion', 4, 'int32', 'optional', null],
        ['agreed_at', 'agreedAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
