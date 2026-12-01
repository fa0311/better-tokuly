<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\AudienceRef;
use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.ProfileQaCard`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ProfileQaCard extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.ProfileQaCard';

    public ?string $id = null;
    public ?string $prompt_id = null;
    public ?LocalizedText $question = null;
    public ?string $answer = null;
    public ?bool $hidden = null;
    public ?AudienceRef $audience = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['prompt_id', 'promptId', 2, 'string', 'optional', null],
        ['question', 'question', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['answer', 'answer', 4, 'string', 'optional', null],
        ['hidden', 'hidden', 6, 'bool', 'optional', null],
        ['audience', 'audience', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\AudienceRef::class]],
        ];
    }
}
