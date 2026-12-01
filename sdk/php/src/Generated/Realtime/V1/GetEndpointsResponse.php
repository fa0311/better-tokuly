<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.realtime.v1.GetEndpointsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetEndpointsResponse extends Message
{
    public const FULL_NAME = 'tokuly.realtime.v1.GetEndpointsResponse';

    public ?string $webtransport_url = null;
    /** @var list<string> */
    public array $webtransport_cert_hashes = [];
    public ?string $websocket_url = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['webtransport_url', 'webtransportUrl', 1, 'string', 'optional', null],
        ['webtransport_cert_hashes', 'webtransportCertHashes', 2, 'bytes', 'repeated', null],
        ['websocket_url', 'websocketUrl', 3, 'string', 'optional', null],
        ];
    }
}
