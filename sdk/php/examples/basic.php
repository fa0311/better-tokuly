<?php

declare(strict_types=1);

require __DIR__ . '/../autoload.php';

use Tokuly\Sdk\ApiException;
use Tokuly\Sdk\Client;
use Tokuly\Sdk\Services;

$client = new Client([
    'baseUrl' => getenv('TOKULY_BASE_URL') ?: 'http://localhost:8081',
    'accessToken' => getenv('TOKULY_ACCESS_TOKEN') ?: null,
    'client' => 'php-example',
]);

try {
    $capabilities = $client->getAuthCapabilities();
    echo 'Passkeys: ' . ($capabilities->passkeysAvailable ? 'available' : 'unavailable') . PHP_EOL;

    // Any unary RPC: fully-qualified service, method, and a protoJSON-ish request.
    $rules = $client->call(Services::NOTES, 'GetNoteRules');
    echo json_encode($rules, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . PHP_EOL;
} catch (ApiException $e) {
    fwrite(STDERR, sprintf(
        "API error: HTTP %d, code=%s, reason=%s, message=%s\n",
        $e->status,
        $e->connectCode ?? '-',
        $e->reason ?? '-',
        $e->getMessage(),
    ));
    exit(1);
}
