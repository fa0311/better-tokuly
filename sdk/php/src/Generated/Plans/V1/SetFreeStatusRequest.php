<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.SetFreeStatusRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetFreeStatusRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.SetFreeStatusRequest';

    /** @var string|int|null FreeWindow name */
    public string|int|null $window = null;
    public ?\DateTimeImmutable $starts_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?string $note = null;
    public ?LatLng $area = null;
    public ?string $area_name = null;
    /** @var string|int|null FreeAudience name */
    public string|int|null $audience = null;
    /** @var list<string> */
    public array $chosen_user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['window', 'window', 1, 'enum', 'optional', ['enum', FreeWindow::class]],
        ['starts_at', 'startsAt', 2, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 3, 'message', 'optional', 'timestamp'],
        ['note', 'note', 4, 'string', 'optional', null],
        ['area', 'area', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['area_name', 'areaName', 6, 'string', 'optional', null],
        ['audience', 'audience', 7, 'enum', 'optional', ['enum', FreeAudience::class]],
        ['chosen_user_ids', 'chosenUserIds', 8, 'string', 'repeated', null],
        ];
    }
}
