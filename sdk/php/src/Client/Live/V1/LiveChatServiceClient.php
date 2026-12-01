<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Live\V1\AddModeratorRequest;
use Tokuly\Sdk\Generated\Live\V1\AddModeratorResponse;
use Tokuly\Sdk\Generated\Live\V1\DeleteChatMessageRequest;
use Tokuly\Sdk\Generated\Live\V1\DeleteChatMessageResponse;
use Tokuly\Sdk\Generated\Live\V1\GetBannedWordsRequest;
use Tokuly\Sdk\Generated\Live\V1\GetBannedWordsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListChatMessagesRequest;
use Tokuly\Sdk\Generated\Live\V1\ListChatMessagesResponse;
use Tokuly\Sdk\Generated\Live\V1\ListChatReplayRequest;
use Tokuly\Sdk\Generated\Live\V1\ListChatReplayResponse;
use Tokuly\Sdk\Generated\Live\V1\ListChatRestrictionsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListChatRestrictionsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListModeratorsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListModeratorsResponse;
use Tokuly\Sdk\Generated\Live\V1\PinChatMessageRequest;
use Tokuly\Sdk\Generated\Live\V1\PinChatMessageResponse;
use Tokuly\Sdk\Generated\Live\V1\RemoveModeratorRequest;
use Tokuly\Sdk\Generated\Live\V1\RemoveModeratorResponse;
use Tokuly\Sdk\Generated\Live\V1\RestrictChatUserRequest;
use Tokuly\Sdk\Generated\Live\V1\RestrictChatUserResponse;
use Tokuly\Sdk\Generated\Live\V1\SendChatMessageRequest;
use Tokuly\Sdk\Generated\Live\V1\SendChatMessageResponse;
use Tokuly\Sdk\Generated\Live\V1\SetBannedWordsRequest;
use Tokuly\Sdk\Generated\Live\V1\SetBannedWordsResponse;
use Tokuly\Sdk\Generated\Live\V1\UnpinChatMessageRequest;
use Tokuly\Sdk\Generated\Live\V1\UnpinChatMessageResponse;
use Tokuly\Sdk\Generated\Live\V1\UnrestrictChatUserRequest;
use Tokuly\Sdk\Generated\Live\V1\UnrestrictChatUserResponse;
use Tokuly\Sdk\Generated\Live\V1\UpdateChatSettingsRequest;
use Tokuly\Sdk\Generated\Live\V1\UpdateChatSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.live.v1.LiveChatService`.
 */
final class LiveChatServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.live.v1.LiveChatService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SendChatMessage' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/SendChatMessage', 'request' => SendChatMessageRequest::class, 'response' => SendChatMessageResponse::class],
        'ListChatMessages' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/ListChatMessages', 'request' => ListChatMessagesRequest::class, 'response' => ListChatMessagesResponse::class],
        'ListChatReplay' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/ListChatReplay', 'request' => ListChatReplayRequest::class, 'response' => ListChatReplayResponse::class],
        'DeleteChatMessage' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/DeleteChatMessage', 'request' => DeleteChatMessageRequest::class, 'response' => DeleteChatMessageResponse::class],
        'PinChatMessage' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/PinChatMessage', 'request' => PinChatMessageRequest::class, 'response' => PinChatMessageResponse::class],
        'UnpinChatMessage' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/UnpinChatMessage', 'request' => UnpinChatMessageRequest::class, 'response' => UnpinChatMessageResponse::class],
        'UpdateChatSettings' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/UpdateChatSettings', 'request' => UpdateChatSettingsRequest::class, 'response' => UpdateChatSettingsResponse::class],
        'GetBannedWords' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/GetBannedWords', 'request' => GetBannedWordsRequest::class, 'response' => GetBannedWordsResponse::class],
        'SetBannedWords' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/SetBannedWords', 'request' => SetBannedWordsRequest::class, 'response' => SetBannedWordsResponse::class],
        'RestrictChatUser' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/RestrictChatUser', 'request' => RestrictChatUserRequest::class, 'response' => RestrictChatUserResponse::class],
        'UnrestrictChatUser' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/UnrestrictChatUser', 'request' => UnrestrictChatUserRequest::class, 'response' => UnrestrictChatUserResponse::class],
        'ListChatRestrictions' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/ListChatRestrictions', 'request' => ListChatRestrictionsRequest::class, 'response' => ListChatRestrictionsResponse::class],
        'AddModerator' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/AddModerator', 'request' => AddModeratorRequest::class, 'response' => AddModeratorResponse::class],
        'RemoveModerator' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/RemoveModerator', 'request' => RemoveModeratorRequest::class, 'response' => RemoveModeratorResponse::class],
        'ListModerators' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveChatService/ListModerators', 'request' => ListModeratorsRequest::class, 'response' => ListModeratorsResponse::class],
    ];

    /**
     * @param SendChatMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendChatMessage(SendChatMessageRequest|array $request, array $headers = []): SendChatMessageResponse
    {
        return $this->callUnary('SendChatMessage', $request, SendChatMessageRequest::class, SendChatMessageResponse::class, $headers);
    }

    /**
     * @param ListChatMessagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChatMessages(ListChatMessagesRequest|array $request, array $headers = []): ListChatMessagesResponse
    {
        return $this->callUnary('ListChatMessages', $request, ListChatMessagesRequest::class, ListChatMessagesResponse::class, $headers);
    }

    /**
     * @param ListChatReplayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChatReplay(ListChatReplayRequest|array $request, array $headers = []): ListChatReplayResponse
    {
        return $this->callUnary('ListChatReplay', $request, ListChatReplayRequest::class, ListChatReplayResponse::class, $headers);
    }

    /**
     * @param DeleteChatMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteChatMessage(DeleteChatMessageRequest|array $request, array $headers = []): DeleteChatMessageResponse
    {
        return $this->callUnary('DeleteChatMessage', $request, DeleteChatMessageRequest::class, DeleteChatMessageResponse::class, $headers);
    }

    /**
     * @param PinChatMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinChatMessage(PinChatMessageRequest|array $request, array $headers = []): PinChatMessageResponse
    {
        return $this->callUnary('PinChatMessage', $request, PinChatMessageRequest::class, PinChatMessageResponse::class, $headers);
    }

    /**
     * @param UnpinChatMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpinChatMessage(UnpinChatMessageRequest|array $request, array $headers = []): UnpinChatMessageResponse
    {
        return $this->callUnary('UnpinChatMessage', $request, UnpinChatMessageRequest::class, UnpinChatMessageResponse::class, $headers);
    }

    /**
     * @param UpdateChatSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateChatSettings(UpdateChatSettingsRequest|array $request, array $headers = []): UpdateChatSettingsResponse
    {
        return $this->callUnary('UpdateChatSettings', $request, UpdateChatSettingsRequest::class, UpdateChatSettingsResponse::class, $headers);
    }

    /**
     * @param GetBannedWordsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getBannedWords(GetBannedWordsRequest|array $request, array $headers = []): GetBannedWordsResponse
    {
        return $this->callUnary('GetBannedWords', $request, GetBannedWordsRequest::class, GetBannedWordsResponse::class, $headers);
    }

    /**
     * @param SetBannedWordsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setBannedWords(SetBannedWordsRequest|array $request, array $headers = []): SetBannedWordsResponse
    {
        return $this->callUnary('SetBannedWords', $request, SetBannedWordsRequest::class, SetBannedWordsResponse::class, $headers);
    }

    /**
     * @param RestrictChatUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function restrictChatUser(RestrictChatUserRequest|array $request, array $headers = []): RestrictChatUserResponse
    {
        return $this->callUnary('RestrictChatUser', $request, RestrictChatUserRequest::class, RestrictChatUserResponse::class, $headers);
    }

    /**
     * @param UnrestrictChatUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unrestrictChatUser(UnrestrictChatUserRequest|array $request, array $headers = []): UnrestrictChatUserResponse
    {
        return $this->callUnary('UnrestrictChatUser', $request, UnrestrictChatUserRequest::class, UnrestrictChatUserResponse::class, $headers);
    }

    /**
     * @param ListChatRestrictionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChatRestrictions(ListChatRestrictionsRequest|array $request, array $headers = []): ListChatRestrictionsResponse
    {
        return $this->callUnary('ListChatRestrictions', $request, ListChatRestrictionsRequest::class, ListChatRestrictionsResponse::class, $headers);
    }

    /**
     * @param AddModeratorRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addModerator(AddModeratorRequest|array $request, array $headers = []): AddModeratorResponse
    {
        return $this->callUnary('AddModerator', $request, AddModeratorRequest::class, AddModeratorResponse::class, $headers);
    }

    /**
     * @param RemoveModeratorRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeModerator(RemoveModeratorRequest|array $request, array $headers = []): RemoveModeratorResponse
    {
        return $this->callUnary('RemoveModerator', $request, RemoveModeratorRequest::class, RemoveModeratorResponse::class, $headers);
    }

    /**
     * @param ListModeratorsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listModerators(ListModeratorsRequest|array $request, array $headers = []): ListModeratorsResponse
    {
        return $this->callUnary('ListModerators', $request, ListModeratorsRequest::class, ListModeratorsResponse::class, $headers);
    }
}
