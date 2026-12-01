<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.FeatureFlag`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FeatureFlag extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.FeatureFlag';

    public ?string $name = null;
    public ?string $description = null;
    public ?bool $enabled = null;
    public ?int $rollout_percent = null;
    /** @var list<UserSummary> */
    public array $allow_users = [];
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['enabled', 'enabled', 3, 'bool', 'optional', null],
        ['rollout_percent', 'rolloutPercent', 4, 'int32', 'optional', null],
        ['allow_users', 'allowUsers', 5, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['updated_at', 'updatedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
