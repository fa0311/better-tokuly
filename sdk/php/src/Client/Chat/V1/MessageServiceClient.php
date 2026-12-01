<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Chat\V1\AddReactionRequest;
use Tokuly\Sdk\Generated\Chat\V1\AddReactionResponse;
use Tokuly\Sdk\Generated\Chat\V1\DeleteMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\DeleteMessageResponse;
use Tokuly\Sdk\Generated\Chat\V1\EditMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\EditMessageResponse;
use Tokuly\Sdk\Generated\Chat\V1\ForwardMessagesRequest;
use Tokuly\Sdk\Generated\Chat\V1\ForwardMessagesResponse;
use Tokuly\Sdk\Generated\Chat\V1\GetMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetMessageResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListMessagesRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListMessagesResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListPinnedMessagesRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListPinnedMessagesResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListReactionsRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListReactionsResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListReadReceiptsRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListReadReceiptsResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListSharedMediaRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListSharedMediaResponse;
use Tokuly\Sdk\Generated\Chat\V1\PinMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\PinMessageResponse;
use Tokuly\Sdk\Generated\Chat\V1\RemoveReactionRequest;
use Tokuly\Sdk\Generated\Chat\V1\RemoveReactionResponse;
use Tokuly\Sdk\Generated\Chat\V1\SearchMessagesRequest;
use Tokuly\Sdk\Generated\Chat\V1\SearchMessagesResponse;
use Tokuly\Sdk\Generated\Chat\V1\SendHelloRequest;
use Tokuly\Sdk\Generated\Chat\V1\SendHelloResponse;
use Tokuly\Sdk\Generated\Chat\V1\SendMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\SendMessageResponse;
use Tokuly\Sdk\Generated\Chat\V1\UnpinMessageRequest;
use Tokuly\Sdk\Generated\Chat\V1\UnpinMessageResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.chat.v1.MessageService`.
 */
final class MessageServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.chat.v1.MessageService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SendMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/SendMessage', 'request' => SendMessageRequest::class, 'response' => SendMessageResponse::class],
        'SendHello' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/SendHello', 'request' => SendHelloRequest::class, 'response' => SendHelloResponse::class],
        'EditMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/EditMessage', 'request' => EditMessageRequest::class, 'response' => EditMessageResponse::class],
        'DeleteMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/DeleteMessage', 'request' => DeleteMessageRequest::class, 'response' => DeleteMessageResponse::class],
        'GetMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/GetMessage', 'request' => GetMessageRequest::class, 'response' => GetMessageResponse::class],
        'ListMessages' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/ListMessages', 'request' => ListMessagesRequest::class, 'response' => ListMessagesResponse::class],
        'SearchMessages' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/SearchMessages', 'request' => SearchMessagesRequest::class, 'response' => SearchMessagesResponse::class],
        'ForwardMessages' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/ForwardMessages', 'request' => ForwardMessagesRequest::class, 'response' => ForwardMessagesResponse::class],
        'AddReaction' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/AddReaction', 'request' => AddReactionRequest::class, 'response' => AddReactionResponse::class],
        'RemoveReaction' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/RemoveReaction', 'request' => RemoveReactionRequest::class, 'response' => RemoveReactionResponse::class],
        'ListReactions' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/ListReactions', 'request' => ListReactionsRequest::class, 'response' => ListReactionsResponse::class],
        'PinMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/PinMessage', 'request' => PinMessageRequest::class, 'response' => PinMessageResponse::class],
        'UnpinMessage' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/UnpinMessage', 'request' => UnpinMessageRequest::class, 'response' => UnpinMessageResponse::class],
        'ListPinnedMessages' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/ListPinnedMessages', 'request' => ListPinnedMessagesRequest::class, 'response' => ListPinnedMessagesResponse::class],
        'ListReadReceipts' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/ListReadReceipts', 'request' => ListReadReceiptsRequest::class, 'response' => ListReadReceiptsResponse::class],
        'ListSharedMedia' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.MessageService/ListSharedMedia', 'request' => ListSharedMediaRequest::class, 'response' => ListSharedMediaResponse::class],
    ];

    /**
     * @param SendMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendMessage(SendMessageRequest|array $request, array $headers = []): SendMessageResponse
    {
        return $this->callUnary('SendMessage', $request, SendMessageRequest::class, SendMessageResponse::class, $headers);
    }

    /**
     * @param SendHelloRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendHello(SendHelloRequest|array $request, array $headers = []): SendHelloResponse
    {
        return $this->callUnary('SendHello', $request, SendHelloRequest::class, SendHelloResponse::class, $headers);
    }

    /**
     * @param EditMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function editMessage(EditMessageRequest|array $request, array $headers = []): EditMessageResponse
    {
        return $this->callUnary('EditMessage', $request, EditMessageRequest::class, EditMessageResponse::class, $headers);
    }

    /**
     * @param DeleteMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteMessage(DeleteMessageRequest|array $request, array $headers = []): DeleteMessageResponse
    {
        return $this->callUnary('DeleteMessage', $request, DeleteMessageRequest::class, DeleteMessageResponse::class, $headers);
    }

    /**
     * @param GetMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMessage(GetMessageRequest|array $request, array $headers = []): GetMessageResponse
    {
        return $this->callUnary('GetMessage', $request, GetMessageRequest::class, GetMessageResponse::class, $headers);
    }

    /**
     * @param ListMessagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMessages(ListMessagesRequest|array $request, array $headers = []): ListMessagesResponse
    {
        return $this->callUnary('ListMessages', $request, ListMessagesRequest::class, ListMessagesResponse::class, $headers);
    }

    /**
     * @param SearchMessagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchMessages(SearchMessagesRequest|array $request, array $headers = []): SearchMessagesResponse
    {
        return $this->callUnary('SearchMessages', $request, SearchMessagesRequest::class, SearchMessagesResponse::class, $headers);
    }

    /**
     * @param ForwardMessagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function forwardMessages(ForwardMessagesRequest|array $request, array $headers = []): ForwardMessagesResponse
    {
        return $this->callUnary('ForwardMessages', $request, ForwardMessagesRequest::class, ForwardMessagesResponse::class, $headers);
    }

    /**
     * @param AddReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addReaction(AddReactionRequest|array $request, array $headers = []): AddReactionResponse
    {
        return $this->callUnary('AddReaction', $request, AddReactionRequest::class, AddReactionResponse::class, $headers);
    }

    /**
     * @param RemoveReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeReaction(RemoveReactionRequest|array $request, array $headers = []): RemoveReactionResponse
    {
        return $this->callUnary('RemoveReaction', $request, RemoveReactionRequest::class, RemoveReactionResponse::class, $headers);
    }

    /**
     * @param ListReactionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReactions(ListReactionsRequest|array $request, array $headers = []): ListReactionsResponse
    {
        return $this->callUnary('ListReactions', $request, ListReactionsRequest::class, ListReactionsResponse::class, $headers);
    }

    /**
     * @param PinMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinMessage(PinMessageRequest|array $request, array $headers = []): PinMessageResponse
    {
        return $this->callUnary('PinMessage', $request, PinMessageRequest::class, PinMessageResponse::class, $headers);
    }

    /**
     * @param UnpinMessageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpinMessage(UnpinMessageRequest|array $request, array $headers = []): UnpinMessageResponse
    {
        return $this->callUnary('UnpinMessage', $request, UnpinMessageRequest::class, UnpinMessageResponse::class, $headers);
    }

    /**
     * @param ListPinnedMessagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPinnedMessages(ListPinnedMessagesRequest|array $request, array $headers = []): ListPinnedMessagesResponse
    {
        return $this->callUnary('ListPinnedMessages', $request, ListPinnedMessagesRequest::class, ListPinnedMessagesResponse::class, $headers);
    }

    /**
     * @param ListReadReceiptsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReadReceipts(ListReadReceiptsRequest|array $request, array $headers = []): ListReadReceiptsResponse
    {
        return $this->callUnary('ListReadReceipts', $request, ListReadReceiptsRequest::class, ListReadReceiptsResponse::class, $headers);
    }

    /**
     * @param ListSharedMediaRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSharedMedia(ListSharedMediaRequest|array $request, array $headers = []): ListSharedMediaResponse
    {
        return $this->callUnary('ListSharedMedia', $request, ListSharedMediaRequest::class, ListSharedMediaResponse::class, $headers);
    }
}
