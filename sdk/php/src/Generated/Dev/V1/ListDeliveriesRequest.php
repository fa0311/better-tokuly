<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.ListDeliveriesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListDeliveriesRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.ListDeliveriesRequest';

    public ?string $webhook_id = null;
    public ?PageRequest $page = null;
    /** @var string|int|null DeliveryStatus name */
    public string|int|null $status = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['webhook_id', 'webhookId', 1, 'string', 'optional', null],
        ['page', 'page', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['status', 'status', 3, 'enum', 'optional', ['enum', DeliveryStatus::class]],
        ];
    }
}
