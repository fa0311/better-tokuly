<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Playback`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Playback extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Playback';

    public ?string $hls_url = null;
    public ?string $whep_url = null;
    public ?string $dvr_list_url = null;
    public ?string $dvr_get_url = null;
    public ?int $dvr_window_seconds = null;
    public ?string $token = null;
    public ?\DateTimeImmutable $expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['hls_url', 'hlsUrl', 1, 'string', 'optional', null],
        ['whep_url', 'whepUrl', 2, 'string', 'optional', null],
        ['dvr_list_url', 'dvrListUrl', 3, 'string', 'optional', null],
        ['dvr_get_url', 'dvrGetUrl', 4, 'string', 'optional', null],
        ['dvr_window_seconds', 'dvrWindowSeconds', 5, 'int32', 'optional', null],
        ['token', 'token', 6, 'string', 'optional', null],
        ['expires_at', 'expiresAt', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
