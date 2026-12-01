<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\StampRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.Stamp`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Stamp extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.Stamp';

    public ?StampRef $stamp_ref = null;
    public ?Image $image = null;
    public ?string $emoji = null;
    /** @var list<string> */
    public array $keywords = [];
    public ?bool $personal = null;
    public ?bool $favorited = null;
    public ?bool $usable = null;
    public ?bool $pending_review = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stamp_ref', 'stampRef', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['image', 'image', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['keywords', 'keywords', 4, 'string', 'repeated', null],
        ['personal', 'personal', 5, 'bool', 'optional', null],
        ['favorited', 'favorited', 6, 'bool', 'optional', null],
        ['usable', 'usable', 7, 'bool', 'optional', null],
        ['pending_review', 'pendingReview', 8, 'bool', 'optional', null],
        ['created_at', 'createdAt', 9, 'message', 'optional', 'timestamp'],
        ];
    }
}
