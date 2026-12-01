<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.GetLibraryResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetLibraryResponse extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.GetLibraryResponse';

    /** @var list<PackSummary> */
    public array $installed = [];
    /** @var list<Stamp> */
    public array $recents = [];
    /** @var list<Stamp> */
    public array $favorites = [];
    /** @var list<Stamp> */
    public array $personal = [];
    public ?bool $more_installed = null;
    public ?bool $more_favorites = null;
    public ?bool $more_personal = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['installed', 'installed', 1, 'message', 'repeated', ['message', PackSummary::class]],
        ['recents', 'recents', 2, 'message', 'repeated', ['message', Stamp::class]],
        ['favorites', 'favorites', 3, 'message', 'repeated', ['message', Stamp::class]],
        ['personal', 'personal', 4, 'message', 'repeated', ['message', Stamp::class]],
        ['more_installed', 'moreInstalled', 5, 'bool', 'optional', null],
        ['more_favorites', 'moreFavorites', 6, 'bool', 'optional', null],
        ['more_personal', 'morePersonal', 7, 'bool', 'optional', null],
        ];
    }
}
