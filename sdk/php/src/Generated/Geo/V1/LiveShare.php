<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.LiveShare`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LiveShare extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.LiveShare';

    public ?string $id = null;
    public ?string $label = null;
    public ?string $url = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?int $view_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['label', 'label', 2, 'string', 'optional', null],
        ['url', 'url', 3, 'string', 'optional', null],
        ['created_at', 'createdAt', 4, 'message', 'optional', 'timestamp'],
        ['expires_at', 'expiresAt', 5, 'message', 'optional', 'timestamp'],
        ['view_count', 'viewCount', 6, 'int32', 'optional', null],
        ];
    }
}
