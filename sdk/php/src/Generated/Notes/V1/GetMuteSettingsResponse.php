<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.GetMuteSettingsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetMuteSettingsResponse extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.GetMuteSettingsResponse';

    /** @var list<MutedWord> */
    public array $words = [];
    /** @var list<UserSummary> */
    public array $renotes_hidden_from = [];
    /** @var list<string> */
    public array $muted_thread_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['words', 'words', 1, 'message', 'repeated', ['message', MutedWord::class]],
        ['renotes_hidden_from', 'renotesHiddenFrom', 2, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['muted_thread_ids', 'mutedThreadIds', 3, 'string', 'repeated', null],
        ];
    }
}
