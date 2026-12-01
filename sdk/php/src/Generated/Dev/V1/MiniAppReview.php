<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.MiniAppReview`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MiniAppReview extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.MiniAppReview';

    public ?string $app_id = null;
    public ?PublicApp $app = null;
    public ?MiniAppManifest $draft = null;
    /** @var string|int|null MiniAppReviewState name */
    public string|int|null $state = null;
    public ?int $revision = null;
    public ?string $review_note = null;
    public ?\DateTimeImmutable $submitted_at = null;
    public ?\DateTimeImmutable $reviewed_at = null;
    public ?MiniAppManifest $live = null;
    public ?\DateTimeImmutable $approved_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['app_id', 'appId', 1, 'string', 'optional', null],
        ['app', 'app', 2, 'message', 'optional', ['message', PublicApp::class]],
        ['draft', 'draft', 3, 'message', 'optional', ['message', MiniAppManifest::class]],
        ['state', 'state', 4, 'enum', 'optional', ['enum', MiniAppReviewState::class]],
        ['revision', 'revision', 5, 'int32', 'optional', null],
        ['review_note', 'reviewNote', 6, 'string', 'optional', null],
        ['submitted_at', 'submittedAt', 7, 'message', 'optional', 'timestamp'],
        ['reviewed_at', 'reviewedAt', 8, 'message', 'optional', 'timestamp'],
        ['live', 'live', 9, 'message', 'optional', ['message', MiniAppManifest::class]],
        ['approved_at', 'approvedAt', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
