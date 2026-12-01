<?php

declare(strict_types=1);

/*
 * Zero-dependency test runner: php tests/run.php
 * Uses a mock Transport, so no network and no Composer/PHPUnit are needed.
 */

require __DIR__ . '/../autoload.php';
require __DIR__ . '/MockTransport.php';

use Tokuly\Sdk\ApiException;
use Tokuly\Sdk\Client;
use Tokuly\Sdk\ConnectCode;
use Tokuly\Sdk\HttpResponse;
use Tokuly\Sdk\JsonFields;
use Tokuly\Sdk\Services;
use Tokuly\Sdk\Tests\MockTransport;

$passed = 0;
$failed = 0;

function check(bool $condition, string $label): void
{
    global $passed, $failed;
    if ($condition) {
        $passed++;
        return;
    }
    $failed++;
    fwrite(STDERR, "FAIL: {$label}\n");
}

function same(mixed $expected, mixed $actual, string $label): void
{
    global $passed, $failed;
    if ($expected === $actual) {
        $passed++;
        return;
    }
    $failed++;
    fwrite(STDERR, "FAIL: {$label}\n  expected: " . var_export($expected, true) . "\n  actual:   " . var_export($actual, true) . "\n");
}

/** @param array<string, string> $headers */
function headerValue(array $headers, string $name): ?string
{
    foreach ($headers as $key => $value) {
        if (strtolower($key) === strtolower($name)) {
            return $value;
        }
    }
    return null;
}

function testSuccessAndRequestHeaders(): void
{
    $mock = new MockTransport([
        new HttpResponse(200, ['content-type' => 'application/json'], '{"capabilities":{"passkeysAvailable":true}}'),
    ]);
    $client = new Client([
        'baseUrl' => 'http://localhost:8081/',
        'accessToken' => 'token-abc',
        'client' => 'php-test',
        'transport' => $mock,
    ]);

    check($client->getAuthCapabilities()->passkeysAvailable, 'passkeysAvailable decoded');
    $request = $mock->requests[0];
    same('http://localhost:8081/tokuly.identity.v1.AuthService/GetAuthCapabilities', $request['url'], 'request path');
    same('{}', $request['body'], 'empty request is protoJSON {}');
    same('application/json', headerValue($request['headers'], 'Content-Type'), 'content-type');
    same('application/json', headerValue($request['headers'], 'Accept'), 'accept');
    same('1', headerValue($request['headers'], 'Connect-Protocol-Version'), 'connect protocol version');
    same('30000', headerValue($request['headers'], 'Connect-Timeout-Ms'), 'timeout header');
    same('Bearer token-abc', headerValue($request['headers'], 'Authorization'), 'bearer token');
    same('php-test', headerValue($request['headers'], 'x-tokuly-client'), 'client header');
}

function testLowLevelCallAndTokenProvider(): void
{
    $mock = new MockTransport([
        new HttpResponse(200, [], '{"version":3,"agreed":false,"agreed_version":1}'),
    ]);
    $client = new Client([
        'baseUrl' => 'https://api.example.test',
        'accessToken' => static fn (): string => 'fresh-token',
        'transport' => $mock,
    ]);

    $json = $client->call(Services::NOTES, 'GetNoteRules');
    same(3, $json['version'] ?? null, 'low-level call decoded');
    same(1, JsonFields::value($json, 'agreedVersion'), 'protoJSON snake_case fallback');
    $request = $mock->requests[0];
    same('https://api.example.test/tokuly.notes.v1.NoteService/GetNoteRules', $request['url'], 'other service path');
    same('Bearer fresh-token', headerValue($request['headers'], 'Authorization'), 'token provider used');
}

function testAnonymousCall(): void
{
    $mock = new MockTransport([new HttpResponse(200, [], '{}')]);
    $client = new Client(['baseUrl' => 'http://localhost:8081', 'transport' => $mock]);

    same([], $client->call(Services::AUTH, 'GetAuthCapabilities'), 'empty response decoded');
    same('{}', $mock->requests[0]['body'], 'null request body');
    check(headerValue($mock->requests[0]['headers'], 'Authorization') === null, 'no bearer header when anonymous');
}

function testCheckHandleRequestAndTypedResult(): void
{
    $mock = new MockTransport([
        new HttpResponse(200, [], '{"available":false,"normalized":"taken","reason":"TAKEN"}'),
    ]);
    $client = new Client(['baseUrl' => 'http://localhost:8081', 'transport' => $mock]);

    $result = $client->checkHandle('Taken');
    check(!$result->available, 'checkHandle available');
    same('taken', $result->normalized, 'checkHandle normalized');
    same('TAKEN', $result->reason, 'checkHandle reason');
    same('{"handle":"Taken"}', $mock->requests[0]['body'], 'request uses lowerCamelCase');
    same(
        'http://localhost:8081/tokuly.identity.v1.AuthService/CheckHandle',
        $mock->requests[0]['url'],
        'checkHandle path',
    );
}

function testErrorPreservation(): void
{
    $mock = new MockTransport([
        new HttpResponse(
            400,
            ['content-type' => 'application/json', 'x-tokuly-error' => 'HANDLE_TAKEN, HANDLE_TAKEN'],
            '{"code":"invalid_argument","message":"handle is taken","details":[{"type":"type.googleapis.com/tokuly.ErrorDetail","value":"eyJ9"}]}',
        ),
    ]);
    $client = new Client(['baseUrl' => 'http://localhost:8081', 'transport' => $mock]);

    try {
        $client->checkHandle('taken');
        check(false, 'Connect error must throw');
        return;
    } catch (ApiException $e) {
        same(400, $e->status, 'HTTP status preserved');
        same(ConnectCode::INVALID_ARGUMENT, $e->connectCode, 'Connect code preserved');
        same('handle is taken', $e->getMessage(), 'Connect message preserved');
        same('type.googleapis.com/tokuly.ErrorDetail', $e->details[0]['type'] ?? null, 'Connect details preserved');
        same('HANDLE_TAKEN', $e->reason, 'reason header preserved (repeated values)');
        check($e->is('HANDLE_TAKEN'), 'reason comparison helper');
    }
    same('{"handle":"taken"}', $mock->requests[0]['body'], 'error request body');
}

function testNonConnectErrorBody(): void
{
    $mock = new MockTransport([
        new HttpResponse(502, ['x-tokuly-error' => 'UPSTREAM_DOWN'], '<html>bad gateway</html>'),
    ]);
    $client = new Client(['baseUrl' => 'http://localhost:8081', 'transport' => $mock]);

    try {
        $client->getAuthCapabilities();
        check(false, 'non-JSON error must throw');
    } catch (ApiException $e) {
        same(502, $e->status, 'non-Connect HTTP status preserved');
        check($e->connectCode === null, 'no code when body is not JSON');
        same('UPSTREAM_DOWN', $e->reason, 'reason preserved on non-Connect body');
    }
}

function testInvalidJsonSuccess(): void
{
    $mock = new MockTransport([new HttpResponse(200, [], 'not json')]);
    $client = new Client(['baseUrl' => 'http://localhost:8081', 'transport' => $mock]);

    try {
        $client->getAuthCapabilities();
        check(false, 'unreadable success must throw');
    } catch (ApiException $e) {
        same(200, $e->status, 'unreadable response status');
        same(ConnectCode::INTERNAL, $e->connectCode, 'unreadable response code');
    }
}

function testValidation(): void
{
    try {
        new Client(['baseUrl' => 'not-a-url']);
        check(false, 'invalid baseUrl rejected');
    } catch (InvalidArgumentException) {
        check(true, 'invalid baseUrl rejected');
    }

    $client = new Client([
        'baseUrl' => 'http://localhost:8081',
        'transport' => new MockTransport([]),
    ]);
    try {
        $client->call('../evil', 'Method');
        check(false, 'invalid service rejected');
    } catch (InvalidArgumentException) {
        check(true, 'invalid service rejected');
    }
}


function connectFrame(string $payload, bool $end = false): string
{
    return chr($end ? 2 : 0) . pack('N', strlen($payload)) . $payload;
}

function testGeneratedUnaryWrapper(): void
{
    $mock = new MockTransport([
        new HttpResponse(200, [], '{"available":true,"normalized":"alice"}'),
    ]);
    $client = new Client(['baseUrl' => 'http://localhost:8081', 'transport' => $mock]);

    $result = $client->generated()->identity->v1->authService->checkHandle(['handle' => 'Alice']);
    same(true, $result['available'] ?? null, 'generated unary result');
    same(
        'http://localhost:8081/tokuly.identity.v1.AuthService/CheckHandle',
        $mock->requests[0]['url'],
        'generated unary path',
    );
    same('{"handle":"Alice"}', $mock->requests[0]['body'], 'generated unary body');
}

function testGeneratedServerStreamingWrapper(): void
{
    $body = connectFrame('{"n":1}') . connectFrame('{"n":2}') . connectFrame('{}', true);
    $mock = new MockTransport([
        new HttpResponse(200, ['content-type' => 'application/connect+json'], $body),
    ]);
    $client = new Client([
        'baseUrl' => 'http://localhost:8081',
        'accessToken' => 'stream-token',
        'transport' => $mock,
    ]);

    $frames = [];
    $client->generated()->geo->v1->locationService->watchFriendLocations([], static function (array $frame) use (&$frames): void {
        $frames[] = $frame;
    });
    same([['n' => 1], ['n' => 2]], $frames, 'streaming frames decoded');
    $request = $mock->requests[0];
    same(
        'http://localhost:8081/tokuly.geo.v1.LocationService/WatchFriendLocations',
        $request['url'],
        'streaming path',
    );
    same('application/connect+json', headerValue($request['headers'], 'Content-Type'), 'streaming content type');
    same('Bearer stream-token', headerValue($request['headers'], 'Authorization'), 'streaming bearer token');
    same('{}', substr($request['body'], 5), 'streaming framed request payload');
}

testSuccessAndRequestHeaders();
testLowLevelCallAndTokenProvider();
testAnonymousCall();
testCheckHandleRequestAndTypedResult();
testErrorPreservation();
testNonConnectErrorBody();
testInvalidJsonSuccess();
testValidation();
testGeneratedUnaryWrapper();
testGeneratedServerStreamingWrapper();

printf("%d passed, %d failed\n", $passed, $failed);
exit($failed === 0 ? 0 : 1);
