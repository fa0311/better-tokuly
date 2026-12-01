<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.WebhookEventType`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class WebhookEventType extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.WebhookEventType';

    public ?string $type = null;
    public ?LocalizedText $description = null;
    public ?string $scope = null;
    public ?string $payload = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['type', 'type', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['scope', 'scope', 3, 'string', 'optional', null],
        ['payload', 'payload', 4, 'string', 'optional', null],
        ];
    }
}
