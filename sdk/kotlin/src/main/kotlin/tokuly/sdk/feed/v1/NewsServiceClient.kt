// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.feed.v1

import tokuly.feed.v1.Feed
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.feed.v1.NewsService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class NewsServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.feed.v1.NewsService"
  }

  /** Connect unary RPC `tokuly.feed.v1.NewsService/ListNews`. */
  public suspend fun listNews(
    request: Feed.ListNewsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListNewsResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/ListNews",
    request = request,
    responseDefault = Feed.ListNewsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/GetNewsArticle`. */
  public suspend fun getNewsArticle(
    request: Feed.GetNewsArticleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.GetNewsArticleResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/GetNewsArticle",
    request = request,
    responseDefault = Feed.GetNewsArticleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/RecordNewsClick`. */
  public suspend fun recordNewsClick(
    request: Feed.RecordNewsClickRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.RecordNewsClickResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/RecordNewsClick",
    request = request,
    responseDefault = Feed.RecordNewsClickResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/SendNewsFeedback`. */
  public suspend fun sendNewsFeedback(
    request: Feed.SendNewsFeedbackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.SendNewsFeedbackResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/SendNewsFeedback",
    request = request,
    responseDefault = Feed.SendNewsFeedbackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/ListNewsTags`. */
  public suspend fun listNewsTags(
    request: Feed.ListNewsTagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListNewsTagsResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/ListNewsTags",
    request = request,
    responseDefault = Feed.ListNewsTagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/ResetNewsInterests`. */
  public suspend fun resetNewsInterests(
    request: Feed.ResetNewsInterestsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ResetNewsInterestsResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/ResetNewsInterests",
    request = request,
    responseDefault = Feed.ResetNewsInterestsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/ListNewsSources`. */
  public suspend fun listNewsSources(
    request: Feed.ListNewsSourcesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListNewsSourcesResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/ListNewsSources",
    request = request,
    responseDefault = Feed.ListNewsSourcesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/GetNewsTrainingConsent`. */
  public suspend fun getNewsTrainingConsent(
    request: Feed.GetNewsTrainingConsentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.GetNewsTrainingConsentResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/GetNewsTrainingConsent",
    request = request,
    responseDefault = Feed.GetNewsTrainingConsentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.NewsService/SetNewsTrainingConsent`. */
  public suspend fun setNewsTrainingConsent(
    request: Feed.SetNewsTrainingConsentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.SetNewsTrainingConsentResponse = transport.unary(
    path = "/tokuly.feed.v1.NewsService/SetNewsTrainingConsent",
    request = request,
    responseDefault = Feed.SetNewsTrainingConsentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
