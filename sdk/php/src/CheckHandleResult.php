<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** `tokuly.identity.v1.CheckHandleResponse` — the whole (small) message. */
final class CheckHandleResult
{
    public function __construct(
        public readonly bool $available,
        public readonly string $normalized,
        public readonly ?string $reason,
    ) {
    }

    public static function fromJson(array $json): self
    {
        $reason = JsonFields::value($json, 'reason');
        return new self(
            (bool) JsonFields::value($json, 'available', false),
            (string) JsonFields::value($json, 'normalized', ''),
            is_string($reason) && $reason !== '' ? $reason : null,
        );
    }
}
