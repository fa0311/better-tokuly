// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.emoji.v1

import tokuly.emoji.v1.Emoji
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.emoji.v1.EmojiService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class EmojiServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.emoji.v1.EmojiService"
  }

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/GetCatalog`. */
  public suspend fun getCatalog(
    request: Emoji.GetCatalogRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetCatalogResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/GetCatalog",
    request = request,
    responseDefault = Emoji.GetCatalogResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/GetCatalogChanges`. */
  public suspend fun getCatalogChanges(
    request: Emoji.GetCatalogChangesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetCatalogChangesResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/GetCatalogChanges",
    request = request,
    responseDefault = Emoji.GetCatalogChangesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/SearchEmoji`. */
  public suspend fun searchEmoji(
    request: Emoji.SearchEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.SearchEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/SearchEmoji",
    request = request,
    responseDefault = Emoji.SearchEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ListPopularEmoji`. */
  public suspend fun listPopularEmoji(
    request: Emoji.ListPopularEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListPopularEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ListPopularEmoji",
    request = request,
    responseDefault = Emoji.ListPopularEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ListNewestEmoji`. */
  public suspend fun listNewestEmoji(
    request: Emoji.ListNewestEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListNewestEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ListNewestEmoji",
    request = request,
    responseDefault = Emoji.ListNewestEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/GetEmoji`. */
  public suspend fun getEmoji(
    request: Emoji.GetEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/GetEmoji",
    request = request,
    responseDefault = Emoji.GetEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ListCategories`. */
  public suspend fun listCategories(
    request: Emoji.ListCategoriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListCategoriesResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ListCategories",
    request = request,
    responseDefault = Emoji.ListCategoriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ListAuthorEmoji`. */
  public suspend fun listAuthorEmoji(
    request: Emoji.ListAuthorEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListAuthorEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ListAuthorEmoji",
    request = request,
    responseDefault = Emoji.ListAuthorEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/GetDeck`. */
  public suspend fun getDeck(
    request: Emoji.GetDeckRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.GetDeckResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/GetDeck",
    request = request,
    responseDefault = Emoji.GetDeckResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/SetDeck`. */
  public suspend fun setDeck(
    request: Emoji.SetDeckRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.SetDeckResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/SetDeck",
    request = request,
    responseDefault = Emoji.SetDeckResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ResetDeck`. */
  public suspend fun resetDeck(
    request: Emoji.ResetDeckRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ResetDeckResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ResetDeck",
    request = request,
    responseDefault = Emoji.ResetDeckResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/RecordUse`. */
  public suspend fun recordUse(
    request: Emoji.RecordUseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.RecordUseResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/RecordUse",
    request = request,
    responseDefault = Emoji.RecordUseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ListRecentEmoji`. */
  public suspend fun listRecentEmoji(
    request: Emoji.ListRecentEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ListRecentEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ListRecentEmoji",
    request = request,
    responseDefault = Emoji.ListRecentEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.emoji.v1.EmojiService/ClearRecentEmoji`. */
  public suspend fun clearRecentEmoji(
    request: Emoji.ClearRecentEmojiRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Emoji.ClearRecentEmojiResponse = transport.unary(
    path = "/tokuly.emoji.v1.EmojiService/ClearRecentEmoji",
    request = request,
    responseDefault = Emoji.ClearRecentEmojiResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
