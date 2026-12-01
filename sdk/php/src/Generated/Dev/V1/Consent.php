<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.Consent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Consent extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.Consent';

    public ?PublicApp $app = null;
    /** @var list<ScopeInfo> */
    public array $scopes = [];
    public ?bool $already_granted = null;
    public ?string $redirect_host = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['app', 'app', 1, 'message', 'optional', ['message', PublicApp::class]],
        ['scopes', 'scopes', 2, 'message', 'repeated', ['message', ScopeInfo::class]],
        ['already_granted', 'alreadyGranted', 3, 'bool', 'optional', null],
        ['redirect_host', 'redirectHost', 4, 'string', 'optional', null],
        ];
    }
}
