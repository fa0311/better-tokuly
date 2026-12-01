// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.feed.v1

import tokuly.feed.v1.Feed
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.feed.v1.ActivityService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ActivityServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.feed.v1.ActivityService"
  }

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/ListMyActivity`. */
  public suspend fun listMyActivity(
    request: Feed.ListMyActivityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListMyActivityResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/ListMyActivity",
    request = request,
    responseDefault = Feed.ListMyActivityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/DeleteActivity`. */
  public suspend fun deleteActivity(
    request: Feed.DeleteActivityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.DeleteActivityResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/DeleteActivity",
    request = request,
    responseDefault = Feed.DeleteActivityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/ClearActivity`. */
  public suspend fun clearActivity(
    request: Feed.ClearActivityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ClearActivityResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/ClearActivity",
    request = request,
    responseDefault = Feed.ClearActivityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/ListUserActivity`. */
  public suspend fun listUserActivity(
    request: Feed.ListUserActivityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListUserActivityResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/ListUserActivity",
    request = request,
    responseDefault = Feed.ListUserActivityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/ListFriendsActivity`. */
  public suspend fun listFriendsActivity(
    request: Feed.ListFriendsActivityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.ListFriendsActivityResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/ListFriendsActivity",
    request = request,
    responseDefault = Feed.ListFriendsActivityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/GetActivityPreferences`. */
  public suspend fun getActivityPreferences(
    request: Feed.GetActivityPreferencesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.GetActivityPreferencesResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/GetActivityPreferences",
    request = request,
    responseDefault = Feed.GetActivityPreferencesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.feed.v1.ActivityService/SetActivityKindVisibility`. */
  public suspend fun setActivityKindVisibility(
    request: Feed.SetActivityKindVisibilityRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Feed.SetActivityKindVisibilityResponse = transport.unary(
    path = "/tokuly.feed.v1.ActivityService/SetActivityKindVisibility",
    request = request,
    responseDefault = Feed.SetActivityKindVisibilityResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
