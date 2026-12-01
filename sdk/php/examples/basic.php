<?php

declare(strict_types=1);

require dirname(__DIR__) . '/autoload.php';

use Tokuly\Sdk\Client;

$client = new Client([
    'baseUrl' => getenv('TOKULY_BASE_URL') ?: 'http://127.0.0.1:8080',
    'accessToken' => getenv('TOKULY_ACCESS_TOKEN') ?: null,
    'client' => 'php-example',
]);

var_dump($client->generated()->identity->v1->authService->getAuthCapabilities([]));
