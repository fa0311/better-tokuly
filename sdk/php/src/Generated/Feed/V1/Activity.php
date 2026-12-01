<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.Activity`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Activity extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.Activity';

    public ?string $id = null;
    public ?UserSummary $actor = null;
    public ?string $kind = null;
    public ?string $kind_label = null;
    /** @var string|int|null ActivityAudience name */
    public string|int|null $audience = null;
    public ?SubjectRef $subject = null;
    /** @var list<UserSummary> */
    public array $with_users = [];
    public ?string $summary = null;
    public ?string $path = null;
    public ?string $image_url = null;
    public ?LatLng $location = null;
    public ?string $data_json = null;
    public ?\DateTimeImmutable $occurred_at = null;
    public ?bool $hidden_from_others = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['actor', 'actor', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['kind', 'kind', 3, 'string', 'optional', null],
        ['kind_label', 'kindLabel', 4, 'string', 'optional', null],
        ['audience', 'audience', 5, 'enum', 'optional', ['enum', ActivityAudience::class]],
        ['subject', 'subject', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['with_users', 'withUsers', 7, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['summary', 'summary', 8, 'string', 'optional', null],
        ['path', 'path', 9, 'string', 'optional', null],
        ['image_url', 'imageUrl', 10, 'string', 'optional', null],
        ['location', 'location', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['data_json', 'dataJson', 12, 'string', 'optional', null],
        ['occurred_at', 'occurredAt', 13, 'message', 'optional', 'timestamp'],
        ['hidden_from_others', 'hiddenFromOthers', 14, 'bool', 'optional', null],
        ];
    }
}
