<?php

declare(strict_types=1);

/*
 * Tiny PSR-4 autoloader so the SDK works without Composer.
 * If you installed it with Composer, require `vendor/autoload.php` instead.
 */
spl_autoload_register(static function (string $class): void {
    $prefix = 'Tokuly\\Sdk\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $path = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($path)) {
        require $path;
    }
});
