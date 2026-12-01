<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.SystemEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SystemEvent extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.SystemEvent';

    /** @var string|int|null SystemEventType name */
    public string|int|null $type = null;
    public ?UserSummary $actor = null;
    /** @var list<UserSummary> */
    public array $targets = [];
    public ?string $text = null;
    public ?string $message_id = null;
    public ?LocalizedText $notice = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['type', 'type', 1, 'enum', 'optional', ['enum', SystemEventType::class]],
        ['actor', 'actor', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['targets', 'targets', 3, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['text', 'text', 4, 'string', 'optional', null],
        ['message_id', 'messageId', 5, 'string', 'optional', null],
        ['notice', 'notice', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ];
    }
}
