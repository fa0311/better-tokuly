<?php

declare(strict_types=1);

namespace Tokuly\Sdk;

/** Reads protoJSON fields: lowerCamelCase first, snake_case as a fallback. */
final class JsonFields
{
    public static function value(array $json, string $lowerCamel, mixed $default = null): mixed
    {
        if (array_key_exists($lowerCamel, $json)) {
            return $json[$lowerCamel];
        }
        $snake = strtolower((string) preg_replace('/[A-Z]/', '_$0', $lowerCamel));
        return array_key_exists($snake, $json) ? $json[$snake] : $default;
    }

    private function __construct()
    {
    }
}
