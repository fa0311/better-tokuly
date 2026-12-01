<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Chat\V1\ChooseAssistProviderRequest;
use Tokuly\Sdk\Generated\Chat\V1\ChooseAssistProviderResponse;
use Tokuly\Sdk\Generated\Chat\V1\GetAssistSettingsRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetAssistSettingsResponse;
use Tokuly\Sdk\Generated\Chat\V1\OpenBotConversationRequest;
use Tokuly\Sdk\Generated\Chat\V1\OpenBotConversationResponse;
use Tokuly\Sdk\Generated\Chat\V1\RemoveOwnApiKeyRequest;
use Tokuly\Sdk\Generated\Chat\V1\RemoveOwnApiKeyResponse;
use Tokuly\Sdk\Generated\Chat\V1\RewriteDraftRequest;
use Tokuly\Sdk\Generated\Chat\V1\RewriteDraftResponse;
use Tokuly\Sdk\Generated\Chat\V1\SetAiMessageConsentRequest;
use Tokuly\Sdk\Generated\Chat\V1\SetAiMessageConsentResponse;
use Tokuly\Sdk\Generated\Chat\V1\SetBotEnabledRequest;
use Tokuly\Sdk\Generated\Chat\V1\SetBotEnabledResponse;
use Tokuly\Sdk\Generated\Chat\V1\SetBotToolAllowedRequest;
use Tokuly\Sdk\Generated\Chat\V1\SetBotToolAllowedResponse;
use Tokuly\Sdk\Generated\Chat\V1\SetOwnApiKeyRequest;
use Tokuly\Sdk\Generated\Chat\V1\SetOwnApiKeyResponse;
use Tokuly\Sdk\Generated\Chat\V1\SuggestRepliesRequest;
use Tokuly\Sdk\Generated\Chat\V1\SuggestRepliesResponse;
use Tokuly\Sdk\Generated\Chat\V1\TranslateMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\TranslateMessageResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.chat.v1.AssistService`.
 */
final class AssistServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.chat.v1.AssistService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'RewriteDraft' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/RewriteDraft', 'request' => RewriteDraftRequest::class, 'response' => RewriteDraftResponse::class],
        'SuggestReplies' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/SuggestReplies', 'request' => SuggestRepliesRequest::class, 'response' => SuggestRepliesResponse::class],
        'TranslateMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/TranslateMessage', 'request' => TranslateMessageRequest::class, 'response' => TranslateMessageResponse::class],
        'GetAssistSettings' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/GetAssistSettings', 'request' => GetAssistSettingsRequest::class, 'response' => GetAssistSettingsResponse::class],
        'ChooseAssistProvider' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/ChooseAssistProvider', 'request' => ChooseAssistProviderRequest::class, 'response' => ChooseAssistProviderResponse::class],
        'SetOwnApiKey' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/SetOwnApiKey', 'request' => SetOwnApiKeyRequest::class, 'response' => SetOwnApiKeyResponse::class],
        'RemoveOwnApiKey' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/RemoveOwnApiKey', 'request' => RemoveOwnApiKeyRequest::class, 'response' => RemoveOwnApiKeyResponse::class],
        'SetAiMessageConsent' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/SetAiMessageConsent', 'request' => SetAiMessageConsentRequest::class, 'response' => SetAiMessageConsentResponse::class],
        'OpenBotConversation' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/OpenBotConversation', 'request' => OpenBotConversationRequest::class, 'response' => OpenBotConversationResponse::class],
        'SetBotEnabled' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/SetBotEnabled', 'request' => SetBotEnabledRequest::class, 'response' => SetBotEnabledResponse::class],
        'SetBotToolAllowed' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistService/SetBotToolAllowed', 'request' => SetBotToolAllowedRequest::class, 'response' => SetBotToolAllowedResponse::class],
    ];

    /**
     * @param RewriteDraftRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rewriteDraft(RewriteDraftRequest|array $request, array $headers = []): RewriteDraftResponse
    {
        return $this->callUnary('RewriteDraft', $request, RewriteDraftRequest::class, RewriteDraftResponse::class, $headers);
    }

    /**
     * @param SuggestRepliesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suggestReplies(SuggestRepliesRequest|array $request, array $headers = []): SuggestRepliesResponse
    {
        return $this->callUnary('SuggestReplies', $request, SuggestRepliesRequest::class, SuggestRepliesResponse::class, $headers);
    }

    /**
     * @param TranslateMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function translateMessage(TranslateMessageRequest|array $request, array $headers = []): TranslateMessageResponse
    {
        return $this->callUnary('TranslateMessage', $request, TranslateMessageRequest::class, TranslateMessageResponse::class, $headers);
    }

    /**
     * @param GetAssistSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAssistSettings(GetAssistSettingsRequest|array $request, array $headers = []): GetAssistSettingsResponse
    {
        return $this->callUnary('GetAssistSettings', $request, GetAssistSettingsRequest::class, GetAssistSettingsResponse::class, $headers);
    }

    /**
     * @param ChooseAssistProviderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function chooseAssistProvider(ChooseAssistProviderRequest|array $request, array $headers = []): ChooseAssistProviderResponse
    {
        return $this->callUnary('ChooseAssistProvider', $request, ChooseAssistProviderRequest::class, ChooseAssistProviderResponse::class, $headers);
    }

    /**
     * @param SetOwnApiKeyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setOwnApiKey(SetOwnApiKeyRequest|array $request, array $headers = []): SetOwnApiKeyResponse
    {
        return $this->callUnary('SetOwnApiKey', $request, SetOwnApiKeyRequest::class, SetOwnApiKeyResponse::class, $headers);
    }

    /**
     * @param RemoveOwnApiKeyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeOwnApiKey(RemoveOwnApiKeyRequest|array $request, array $headers = []): RemoveOwnApiKeyResponse
    {
        return $this->callUnary('RemoveOwnApiKey', $request, RemoveOwnApiKeyRequest::class, RemoveOwnApiKeyResponse::class, $headers);
    }

    /**
     * @param SetAiMessageConsentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setAiMessageConsent(SetAiMessageConsentRequest|array $request, array $headers = []): SetAiMessageConsentResponse
    {
        return $this->callUnary('SetAiMessageConsent', $request, SetAiMessageConsentRequest::class, SetAiMessageConsentResponse::class, $headers);
    }

    /**
     * @param OpenBotConversationRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function openBotConversation(OpenBotConversationRequest|array $request, array $headers = []): OpenBotConversationResponse
    {
        return $this->callUnary('OpenBotConversation', $request, OpenBotConversationRequest::class, OpenBotConversationResponse::class, $headers);
    }

    /**
     * @param SetBotEnabledRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setBotEnabled(SetBotEnabledRequest|array $request, array $headers = []): SetBotEnabledResponse
    {
        return $this->callUnary('SetBotEnabled', $request, SetBotEnabledRequest::class, SetBotEnabledResponse::class, $headers);
    }

    /**
     * @param SetBotToolAllowedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setBotToolAllowed(SetBotToolAllowedRequest|array $request, array $headers = []): SetBotToolAllowedResponse
    {
        return $this->callUnary('SetBotToolAllowed', $request, SetBotToolAllowedRequest::class, SetBotToolAllowedResponse::class, $headers);
    }
}
