<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.CreateWebhookRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateWebhookRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.CreateWebhookRequest';

    public ?string $url = null;
    public ?string $description = null;
    /** @var list<string> */
    public array $event_types = [];
    public ?string $bot_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['url', 'url', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['event_types', 'eventTypes', 3, 'string', 'repeated', null],
        ['bot_id', 'botId', 4, 'string', 'optional', null],
        ];
    }
}
