<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.ShortStudioInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ShortStudioInfo extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.ShortStudioInfo';

    public ?string $asset_id = null;
    public ?string $processing_error = null;
    public ?int $cover_offset_ms = null;
    public ?bool $cover_pending = null;
    public ?bool $notify_subscribers = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['asset_id', 'assetId', 1, 'string', 'optional', null],
        ['processing_error', 'processingError', 2, 'string', 'optional', null],
        ['cover_offset_ms', 'coverOffsetMs', 3, 'int32', 'optional', null],
        ['cover_pending', 'coverPending', 4, 'bool', 'optional', null],
        ['notify_subscribers', 'notifySubscribers', 5, 'bool', 'optional', null],
        ['circle_id', 'circleId', 8, 'string', 'optional', null],
        ];
    }
}
