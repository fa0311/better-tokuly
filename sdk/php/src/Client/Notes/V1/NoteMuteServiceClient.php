<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\GetMuteSettingsRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetMuteSettingsResponse;
use Tokuly\Sdk\Generated\Notes\V1\HideRenotesFromRequest;
use Tokuly\Sdk\Generated\Notes\V1\HideRenotesFromResponse;
use Tokuly\Sdk\Generated\Notes\V1\MuteThreadRequest;
use Tokuly\Sdk\Generated\Notes\V1\MuteThreadResponse;
use Tokuly\Sdk\Generated\Notes\V1\ShowRenotesFromRequest;
use Tokuly\Sdk\Generated\Notes\V1\ShowRenotesFromResponse;
use Tokuly\Sdk\Generated\Notes\V1\UnmuteThreadRequest;
use Tokuly\Sdk\Generated\Notes\V1\UnmuteThreadResponse;
use Tokuly\Sdk\Generated\Notes\V1\UpdateMutedWordsRequest;
use Tokuly\Sdk\Generated\Notes\V1\UpdateMutedWordsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.NoteMuteService`.
 */
final class NoteMuteServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.NoteMuteService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetMuteSettings' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteMuteService/GetMuteSettings', 'request' => GetMuteSettingsRequest::class, 'response' => GetMuteSettingsResponse::class],
        'UpdateMutedWords' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteMuteService/UpdateMutedWords', 'request' => UpdateMutedWordsRequest::class, 'response' => UpdateMutedWordsResponse::class],
        'MuteThread' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteMuteService/MuteThread', 'request' => MuteThreadRequest::class, 'response' => MuteThreadResponse::class],
        'UnmuteThread' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteMuteService/UnmuteThread', 'request' => UnmuteThreadRequest::class, 'response' => UnmuteThreadResponse::class],
        'HideRenotesFrom' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteMuteService/HideRenotesFrom', 'request' => HideRenotesFromRequest::class, 'response' => HideRenotesFromResponse::class],
        'ShowRenotesFrom' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteMuteService/ShowRenotesFrom', 'request' => ShowRenotesFromRequest::class, 'response' => ShowRenotesFromResponse::class],
    ];

    /**
     * @param GetMuteSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMuteSettings(GetMuteSettingsRequest|array $request, array $headers = []): GetMuteSettingsResponse
    {
        return $this->callUnary('GetMuteSettings', $request, GetMuteSettingsRequest::class, GetMuteSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateMutedWordsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateMutedWords(UpdateMutedWordsRequest|array $request, array $headers = []): UpdateMutedWordsResponse
    {
        return $this->callUnary('UpdateMutedWords', $request, UpdateMutedWordsRequest::class, UpdateMutedWordsResponse::class, $headers);
    }

    /**
     * @param MuteThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function muteThread(MuteThreadRequest|array $request, array $headers = []): MuteThreadResponse
    {
        return $this->callUnary('MuteThread', $request, MuteThreadRequest::class, MuteThreadResponse::class, $headers);
    }

    /**
     * @param UnmuteThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unmuteThread(UnmuteThreadRequest|array $request, array $headers = []): UnmuteThreadResponse
    {
        return $this->callUnary('UnmuteThread', $request, UnmuteThreadRequest::class, UnmuteThreadResponse::class, $headers);
    }

    /**
     * @param HideRenotesFromRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function hideRenotesFrom(HideRenotesFromRequest|array $request, array $headers = []): HideRenotesFromResponse
    {
        return $this->callUnary('HideRenotesFrom', $request, HideRenotesFromRequest::class, HideRenotesFromResponse::class, $headers);
    }

    /**
     * @param ShowRenotesFromRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function showRenotesFrom(ShowRenotesFromRequest|array $request, array $headers = []): ShowRenotesFromResponse
    {
        return $this->callUnary('ShowRenotesFrom', $request, ShowRenotesFromRequest::class, ShowRenotesFromResponse::class, $headers);
    }
}
