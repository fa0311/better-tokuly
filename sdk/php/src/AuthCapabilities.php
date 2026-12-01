<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** `tokuly.identity.v1.AuthCapabilities` — only the field this SDK needs. */
final class AuthCapabilities
{
    public function __construct(public readonly bool $passkeysAvailable)
    {
    }

    public static function fromJson(array $json): self
    {
        $capabilities = $json['capabilities'] ?? [];
        if (!is_array($capabilities)) {
            $capabilities = [];
        }
        return new self((bool) JsonFields::value($capabilities, 'passkeysAvailable', false));
    }
}
