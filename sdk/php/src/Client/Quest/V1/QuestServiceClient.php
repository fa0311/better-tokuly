<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Quest\V1\GetPreferencesRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetPreferencesResponse;
use Tokuly\Sdk\Generated\Quest\V1\GetProfileRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetProfileResponse;
use Tokuly\Sdk\Generated\Quest\V1\GetProgressRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetProgressResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListEarningRulesRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListEarningRulesResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListXpHistoryRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListXpHistoryResponse;
use Tokuly\Sdk\Generated\Quest\V1\UpdatePreferencesRequest;
use Tokuly\Sdk\Generated\Quest\V1\UpdatePreferencesResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.quest.v1.QuestService`.
 */
final class QuestServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.quest.v1.QuestService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetProgress' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestService/GetProgress', 'request' => GetProgressRequest::class, 'response' => GetProgressResponse::class],
        'ListXpHistory' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestService/ListXpHistory', 'request' => ListXpHistoryRequest::class, 'response' => ListXpHistoryResponse::class],
        'ListEarningRules' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestService/ListEarningRules', 'request' => ListEarningRulesRequest::class, 'response' => ListEarningRulesResponse::class],
        'GetProfile' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestService/GetProfile', 'request' => GetProfileRequest::class, 'response' => GetProfileResponse::class],
        'GetPreferences' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestService/GetPreferences', 'request' => GetPreferencesRequest::class, 'response' => GetPreferencesResponse::class],
        'UpdatePreferences' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.QuestService/UpdatePreferences', 'request' => UpdatePreferencesRequest::class, 'response' => UpdatePreferencesResponse::class],
    ];

    /**
     * @param GetProgressRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getProgress(GetProgressRequest|array $request, array $headers = []): GetProgressResponse
    {
        return $this->callUnary('GetProgress', $request, GetProgressRequest::class, GetProgressResponse::class, $headers);
    }

    /**
     * @param ListXpHistoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listXpHistory(ListXpHistoryRequest|array $request, array $headers = []): ListXpHistoryResponse
    {
        return $this->callUnary('ListXpHistory', $request, ListXpHistoryRequest::class, ListXpHistoryResponse::class, $headers);
    }

    /**
     * @param ListEarningRulesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listEarningRules(ListEarningRulesRequest|array $request, array $headers = []): ListEarningRulesResponse
    {
        return $this->callUnary('ListEarningRules', $request, ListEarningRulesRequest::class, ListEarningRulesResponse::class, $headers);
    }

    /**
     * @param GetProfileRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getProfile(GetProfileRequest|array $request, array $headers = []): GetProfileResponse
    {
        return $this->callUnary('GetProfile', $request, GetProfileRequest::class, GetProfileResponse::class, $headers);
    }

    /**
     * @param GetPreferencesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPreferences(GetPreferencesRequest|array $request, array $headers = []): GetPreferencesResponse
    {
        return $this->callUnary('GetPreferences', $request, GetPreferencesRequest::class, GetPreferencesResponse::class, $headers);
    }

    /**
     * @param UpdatePreferencesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePreferences(UpdatePreferencesRequest|array $request, array $headers = []): UpdatePreferencesResponse
    {
        return $this->callUnary('UpdatePreferences', $request, UpdatePreferencesRequest::class, UpdatePreferencesResponse::class, $headers);
    }
}
