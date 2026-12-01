<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Emoji\V1\AddEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\AddEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ApproveEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ApproveEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\BulkDeleteEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\BulkDeleteEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\BulkUpdateEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\BulkUpdateEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\CreateCategoryRequest;
use Tokuly\Sdk\Generated\Emoji\V1\CreateCategoryResponse;
use Tokuly\Sdk\Generated\Emoji\V1\DeleteCategoryRequest;
use Tokuly\Sdk\Generated\Emoji\V1\DeleteCategoryResponse;
use Tokuly\Sdk\Generated\Emoji\V1\DeleteEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\DeleteEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\DisableEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\DisableEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\EnableEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\EnableEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetExportRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetExportResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetImportRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetImportResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListExportsRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListExportsResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListImportsRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListImportsResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListReviewQueueRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListReviewQueueResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListTrustedSubmittersRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListTrustedSubmittersResponse;
use Tokuly\Sdk\Generated\Emoji\V1\RejectEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\RejectEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\RenameCategoryRequest;
use Tokuly\Sdk\Generated\Emoji\V1\RenameCategoryResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ReorderCategoriesRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ReorderCategoriesResponse;
use Tokuly\Sdk\Generated\Emoji\V1\SetSubmitterTrustedRequest;
use Tokuly\Sdk\Generated\Emoji\V1\SetSubmitterTrustedResponse;
use Tokuly\Sdk\Generated\Emoji\V1\StartExportRequest;
use Tokuly\Sdk\Generated\Emoji\V1\StartExportResponse;
use Tokuly\Sdk\Generated\Emoji\V1\StartImportRequest;
use Tokuly\Sdk\Generated\Emoji\V1\StartImportResponse;
use Tokuly\Sdk\Generated\Emoji\V1\UpdateEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\UpdateEmojiResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.emoji.v1.EmojiAdminService`.
 */
final class EmojiAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.emoji.v1.EmojiAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListReviewQueue' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ListReviewQueue', 'request' => ListReviewQueueRequest::class, 'response' => ListReviewQueueResponse::class],
        'ApproveEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ApproveEmoji', 'request' => ApproveEmojiRequest::class, 'response' => ApproveEmojiResponse::class],
        'RejectEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/RejectEmoji', 'request' => RejectEmojiRequest::class, 'response' => RejectEmojiResponse::class],
        'ListEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ListEmoji', 'request' => ListEmojiRequest::class, 'response' => ListEmojiResponse::class],
        'AddEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/AddEmoji', 'request' => AddEmojiRequest::class, 'response' => AddEmojiResponse::class],
        'UpdateEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/UpdateEmoji', 'request' => UpdateEmojiRequest::class, 'response' => UpdateEmojiResponse::class],
        'DisableEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/DisableEmoji', 'request' => DisableEmojiRequest::class, 'response' => DisableEmojiResponse::class],
        'EnableEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/EnableEmoji', 'request' => EnableEmojiRequest::class, 'response' => EnableEmojiResponse::class],
        'DeleteEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/DeleteEmoji', 'request' => DeleteEmojiRequest::class, 'response' => DeleteEmojiResponse::class],
        'BulkUpdateEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/BulkUpdateEmoji', 'request' => BulkUpdateEmojiRequest::class, 'response' => BulkUpdateEmojiResponse::class],
        'BulkDeleteEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/BulkDeleteEmoji', 'request' => BulkDeleteEmojiRequest::class, 'response' => BulkDeleteEmojiResponse::class],
        'SetSubmitterTrusted' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/SetSubmitterTrusted', 'request' => SetSubmitterTrustedRequest::class, 'response' => SetSubmitterTrustedResponse::class],
        'ListTrustedSubmitters' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ListTrustedSubmitters', 'request' => ListTrustedSubmittersRequest::class, 'response' => ListTrustedSubmittersResponse::class],
        'CreateCategory' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/CreateCategory', 'request' => CreateCategoryRequest::class, 'response' => CreateCategoryResponse::class],
        'RenameCategory' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/RenameCategory', 'request' => RenameCategoryRequest::class, 'response' => RenameCategoryResponse::class],
        'ReorderCategories' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ReorderCategories', 'request' => ReorderCategoriesRequest::class, 'response' => ReorderCategoriesResponse::class],
        'DeleteCategory' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/DeleteCategory', 'request' => DeleteCategoryRequest::class, 'response' => DeleteCategoryResponse::class],
        'StartImport' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/StartImport', 'request' => StartImportRequest::class, 'response' => StartImportResponse::class],
        'GetImport' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/GetImport', 'request' => GetImportRequest::class, 'response' => GetImportResponse::class],
        'ListImports' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ListImports', 'request' => ListImportsRequest::class, 'response' => ListImportsResponse::class],
        'StartExport' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/StartExport', 'request' => StartExportRequest::class, 'response' => StartExportResponse::class],
        'GetExport' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/GetExport', 'request' => GetExportRequest::class, 'response' => GetExportResponse::class],
        'ListExports' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiAdminService/ListExports', 'request' => ListExportsRequest::class, 'response' => ListExportsResponse::class],
    ];

    /**
     * @param ListReviewQueueRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReviewQueue(ListReviewQueueRequest|array $request, array $headers = []): ListReviewQueueResponse
    {
        return $this->callUnary('ListReviewQueue', $request, ListReviewQueueRequest::class, ListReviewQueueResponse::class, $headers);
    }

    /**
     * @param ApproveEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approveEmoji(ApproveEmojiRequest|array $request, array $headers = []): ApproveEmojiResponse
    {
        return $this->callUnary('ApproveEmoji', $request, ApproveEmojiRequest::class, ApproveEmojiResponse::class, $headers);
    }

    /**
     * @param RejectEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rejectEmoji(RejectEmojiRequest|array $request, array $headers = []): RejectEmojiResponse
    {
        return $this->callUnary('RejectEmoji', $request, RejectEmojiRequest::class, RejectEmojiResponse::class, $headers);
    }

    /**
     * @param ListEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listEmoji(ListEmojiRequest|array $request, array $headers = []): ListEmojiResponse
    {
        return $this->callUnary('ListEmoji', $request, ListEmojiRequest::class, ListEmojiResponse::class, $headers);
    }

    /**
     * @param AddEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addEmoji(AddEmojiRequest|array $request, array $headers = []): AddEmojiResponse
    {
        return $this->callUnary('AddEmoji', $request, AddEmojiRequest::class, AddEmojiResponse::class, $headers);
    }

    /**
     * @param UpdateEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateEmoji(UpdateEmojiRequest|array $request, array $headers = []): UpdateEmojiResponse
    {
        return $this->callUnary('UpdateEmoji', $request, UpdateEmojiRequest::class, UpdateEmojiResponse::class, $headers);
    }

    /**
     * @param DisableEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function disableEmoji(DisableEmojiRequest|array $request, array $headers = []): DisableEmojiResponse
    {
        return $this->callUnary('DisableEmoji', $request, DisableEmojiRequest::class, DisableEmojiResponse::class, $headers);
    }

    /**
     * @param EnableEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function enableEmoji(EnableEmojiRequest|array $request, array $headers = []): EnableEmojiResponse
    {
        return $this->callUnary('EnableEmoji', $request, EnableEmojiRequest::class, EnableEmojiResponse::class, $headers);
    }

    /**
     * @param DeleteEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteEmoji(DeleteEmojiRequest|array $request, array $headers = []): DeleteEmojiResponse
    {
        return $this->callUnary('DeleteEmoji', $request, DeleteEmojiRequest::class, DeleteEmojiResponse::class, $headers);
    }

    /**
     * @param BulkUpdateEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function bulkUpdateEmoji(BulkUpdateEmojiRequest|array $request, array $headers = []): BulkUpdateEmojiResponse
    {
        return $this->callUnary('BulkUpdateEmoji', $request, BulkUpdateEmojiRequest::class, BulkUpdateEmojiResponse::class, $headers);
    }

    /**
     * @param BulkDeleteEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function bulkDeleteEmoji(BulkDeleteEmojiRequest|array $request, array $headers = []): BulkDeleteEmojiResponse
    {
        return $this->callUnary('BulkDeleteEmoji', $request, BulkDeleteEmojiRequest::class, BulkDeleteEmojiResponse::class, $headers);
    }

    /**
     * @param SetSubmitterTrustedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setSubmitterTrusted(SetSubmitterTrustedRequest|array $request, array $headers = []): SetSubmitterTrustedResponse
    {
        return $this->callUnary('SetSubmitterTrusted', $request, SetSubmitterTrustedRequest::class, SetSubmitterTrustedResponse::class, $headers);
    }

    /**
     * @param ListTrustedSubmittersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTrustedSubmitters(ListTrustedSubmittersRequest|array $request, array $headers = []): ListTrustedSubmittersResponse
    {
        return $this->callUnary('ListTrustedSubmitters', $request, ListTrustedSubmittersRequest::class, ListTrustedSubmittersResponse::class, $headers);
    }

    /**
     * @param CreateCategoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createCategory(CreateCategoryRequest|array $request, array $headers = []): CreateCategoryResponse
    {
        return $this->callUnary('CreateCategory', $request, CreateCategoryRequest::class, CreateCategoryResponse::class, $headers);
    }

    /**
     * @param RenameCategoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function renameCategory(RenameCategoryRequest|array $request, array $headers = []): RenameCategoryResponse
    {
        return $this->callUnary('RenameCategory', $request, RenameCategoryRequest::class, RenameCategoryResponse::class, $headers);
    }

    /**
     * @param ReorderCategoriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderCategories(ReorderCategoriesRequest|array $request, array $headers = []): ReorderCategoriesResponse
    {
        return $this->callUnary('ReorderCategories', $request, ReorderCategoriesRequest::class, ReorderCategoriesResponse::class, $headers);
    }

    /**
     * @param DeleteCategoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteCategory(DeleteCategoryRequest|array $request, array $headers = []): DeleteCategoryResponse
    {
        return $this->callUnary('DeleteCategory', $request, DeleteCategoryRequest::class, DeleteCategoryResponse::class, $headers);
    }

    /**
     * @param StartImportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startImport(StartImportRequest|array $request, array $headers = []): StartImportResponse
    {
        return $this->callUnary('StartImport', $request, StartImportRequest::class, StartImportResponse::class, $headers);
    }

    /**
     * @param GetImportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getImport(GetImportRequest|array $request, array $headers = []): GetImportResponse
    {
        return $this->callUnary('GetImport', $request, GetImportRequest::class, GetImportResponse::class, $headers);
    }

    /**
     * @param ListImportsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listImports(ListImportsRequest|array $request, array $headers = []): ListImportsResponse
    {
        return $this->callUnary('ListImports', $request, ListImportsRequest::class, ListImportsResponse::class, $headers);
    }

    /**
     * @param StartExportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startExport(StartExportRequest|array $request, array $headers = []): StartExportResponse
    {
        return $this->callUnary('StartExport', $request, StartExportRequest::class, StartExportResponse::class, $headers);
    }

    /**
     * @param GetExportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getExport(GetExportRequest|array $request, array $headers = []): GetExportResponse
    {
        return $this->callUnary('GetExport', $request, GetExportRequest::class, GetExportResponse::class, $headers);
    }

    /**
     * @param ListExportsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listExports(ListExportsRequest|array $request, array $headers = []): ListExportsResponse
    {
        return $this->callUnary('ListExports', $request, ListExportsRequest::class, ListExportsResponse::class, $headers);
    }
}
