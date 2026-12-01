<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.CreateCommentRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateCommentRequest extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.CreateCommentRequest';

    public ?SubjectRef $subject = null;
    public ?string $parent_id = null;
    public ?string $text = null;
    public ?string $stamp_id = null;
    public ?string $image_asset_id = null;
    public ?int $timestamp_seconds = null;
    public ?string $channel_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject', 'subject', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['parent_id', 'parentId', 2, 'string', 'optional', null],
        ['text', 'text', 3, 'string', 'optional', null],
        ['stamp_id', 'stampId', 4, 'string', 'optional', null],
        ['image_asset_id', 'imageAssetId', 5, 'string', 'optional', null],
        ['timestamp_seconds', 'timestampSeconds', 6, 'int32', 'optional', null],
        ['channel_id', 'channelId', 7, 'string', 'optional', null],
        ];
    }
}
