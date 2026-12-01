<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.SendMapReactionRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SendMapReactionRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.SendMapReactionRequest';

    /** @var list<string> */
    public array $user_ids = [];
    /** @var string|int|null MapReactionKind name */
    public string|int|null $kind = null;
    public ?string $emoji = null;
    public ?string $stamp_id = null;
    public ?int $intensity = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_ids', 'userIds', 1, 'string', 'repeated', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', MapReactionKind::class]],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['stamp_id', 'stampId', 5, 'string', 'optional', null],
        ['intensity', 'intensity', 6, 'int32', 'optional', null],
        ];
    }
}
