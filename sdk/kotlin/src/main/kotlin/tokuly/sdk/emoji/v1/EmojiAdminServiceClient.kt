// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.emoji.v1

import tokuly.emoji.v1.Emoji
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.emoji.v1.EmojiAdminService`.
 *
 * All 23 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class EmojiAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.emoji.v1.EmojiAdminService"
  }

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ListReviewQueue`. */
  public suspend fun listReviewQueue(
    request: Emoji.ListReviewQueueRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListReviewQueueResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ListReviewQueue",
    request = request,
    responseDefault = Emoji.ListReviewQueueResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ApproveEmoji`. */
  public suspend fun approveEmoji(
    request: Emoji.ApproveEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ApproveEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ApproveEmoji",
    request = request,
    responseDefault = Emoji.ApproveEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/RejectEmoji`. */
  public suspend fun rejectEmoji(
    request: Emoji.RejectEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.RejectEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/RejectEmoji",
    request = request,
    responseDefault = Emoji.RejectEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ListEmoji`. */
  public suspend fun listEmoji(
    request: Emoji.ListEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ListEmoji",
    request = request,
    responseDefault = Emoji.ListEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/AddEmoji`. */
  public suspend fun addEmoji(
    request: Emoji.AddEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.AddEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/AddEmoji",
    request = request,
    responseDefault = Emoji.AddEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/UpdateEmoji`. */
  public suspend fun updateEmoji(
    request: Emoji.UpdateEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.UpdateEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/UpdateEmoji",
    request = request,
    responseDefault = Emoji.UpdateEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/DisableEmoji`. */
  public suspend fun disableEmoji(
    request: Emoji.DisableEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.DisableEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/DisableEmoji",
    request = request,
    responseDefault = Emoji.DisableEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/EnableEmoji`. */
  public suspend fun enableEmoji(
    request: Emoji.EnableEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.EnableEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/EnableEmoji",
    request = request,
    responseDefault = Emoji.EnableEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/DeleteEmoji`. */
  public suspend fun deleteEmoji(
    request: Emoji.DeleteEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.DeleteEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/DeleteEmoji",
    request = request,
    responseDefault = Emoji.DeleteEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/BulkUpdateEmoji`. */
  public suspend fun bulkUpdateEmoji(
    request: Emoji.BulkUpdateEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.BulkUpdateEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/BulkUpdateEmoji",
    request = request,
    responseDefault = Emoji.BulkUpdateEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/BulkDeleteEmoji`. */
  public suspend fun bulkDeleteEmoji(
    request: Emoji.BulkDeleteEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.BulkDeleteEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/BulkDeleteEmoji",
    request = request,
    responseDefault = Emoji.BulkDeleteEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/SetSubmitterTrusted`. */
  public suspend fun setSubmitterTrusted(
    request: Emoji.SetSubmitterTrustedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.SetSubmitterTrustedResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/SetSubmitterTrusted",
    request = request,
    responseDefault = Emoji.SetSubmitterTrustedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ListTrustedSubmitters`. */
  public suspend fun listTrustedSubmitters(
    request: Emoji.ListTrustedSubmittersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListTrustedSubmittersResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ListTrustedSubmitters",
    request = request,
    responseDefault = Emoji.ListTrustedSubmittersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/CreateCategory`. */
  public suspend fun createCategory(
    request: Emoji.CreateCategoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.CreateCategoryResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/CreateCategory",
    request = request,
    responseDefault = Emoji.CreateCategoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/RenameCategory`. */
  public suspend fun renameCategory(
    request: Emoji.RenameCategoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.RenameCategoryResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/RenameCategory",
    request = request,
    responseDefault = Emoji.RenameCategoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ReorderCategories`. */
  public suspend fun reorderCategories(
    request: Emoji.ReorderCategoriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ReorderCategoriesResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ReorderCategories",
    request = request,
    responseDefault = Emoji.ReorderCategoriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/DeleteCategory`. */
  public suspend fun deleteCategory(
    request: Emoji.DeleteCategoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.DeleteCategoryResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/DeleteCategory",
    request = request,
    responseDefault = Emoji.DeleteCategoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/StartImport`. */
  public suspend fun startImport(
    request: Emoji.StartImportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.StartImportResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/StartImport",
    request = request,
    responseDefault = Emoji.StartImportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/GetImport`. */
  public suspend fun getImport(
    request: Emoji.GetImportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetImportResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/GetImport",
    request = request,
    responseDefault = Emoji.GetImportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ListImports`. */
  public suspend fun listImports(
    request: Emoji.ListImportsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListImportsResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ListImports",
    request = request,
    responseDefault = Emoji.ListImportsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/StartExport`. */
  public suspend fun startExport(
    request: Emoji.StartExportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.StartExportResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/StartExport",
    request = request,
    responseDefault = Emoji.StartExportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/GetExport`. */
  public suspend fun getExport(
    request: Emoji.GetExportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetExportResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/GetExport",
    request = request,
    responseDefault = Emoji.GetExportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiAdminService/ListExports`. */
  public suspend fun listExports(
    request: Emoji.ListExportsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListExportsResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiAdminService/ListExports",
    request = request,
    responseDefault = Emoji.ListExportsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
