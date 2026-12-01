<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.FreeStatus`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FreeStatus extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.FreeStatus';

    public ?string $id = null;
    public ?UserSummary $user = null;
    /** @var string|int|null FreeWindow name */
    public string|int|null $window = null;
    public ?\DateTimeImmutable $starts_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?string $note = null;
    public ?LatLng $area = null;
    public ?string $area_name = null;
    public ?bool $free_now = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $answered_by_me = null;
    /** @var string|int|null FreeAudience name */
    public string|int|null $audience = null;
    /** @var list<UserSummary> */
    public array $chosen = [];
    public ?int $answer_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['window', 'window', 3, 'enum', 'optional', ['enum', FreeWindow::class]],
        ['starts_at', 'startsAt', 4, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 5, 'message', 'optional', 'timestamp'],
        ['note', 'note', 6, 'string', 'optional', null],
        ['area', 'area', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['area_name', 'areaName', 8, 'string', 'optional', null],
        ['free_now', 'freeNow', 9, 'bool', 'optional', null],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['answered_by_me', 'answeredByMe', 11, 'bool', 'optional', null],
        ['audience', 'audience', 12, 'enum', 'optional', ['enum', FreeAudience::class]],
        ['chosen', 'chosen', 13, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['answer_count', 'answerCount', 14, 'int32', 'optional', null],
        ];
    }
}
