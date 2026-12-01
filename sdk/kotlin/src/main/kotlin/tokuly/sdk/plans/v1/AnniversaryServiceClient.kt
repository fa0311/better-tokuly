// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.plans.v1

import tokuly.plans.v1.Plans
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.plans.v1.AnniversaryService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AnniversaryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.plans.v1.AnniversaryService"
  }

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/CreateCountdown`. */
  public suspend fun createCountdown(
    request: Plans.CreateCountdownRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.CreateCountdownResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/CreateCountdown",
    request = request,
    responseDefault = Plans.CreateCountdownResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/UpdateCountdown`. */
  public suspend fun updateCountdown(
    request: Plans.UpdateCountdownRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdateCountdownResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/UpdateCountdown",
    request = request,
    responseDefault = Plans.UpdateCountdownResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/DeleteCountdown`. */
  public suspend fun deleteCountdown(
    request: Plans.DeleteCountdownRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.DeleteCountdownResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/DeleteCountdown",
    request = request,
    responseDefault = Plans.DeleteCountdownResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/GetCountdown`. */
  public suspend fun getCountdown(
    request: Plans.GetCountdownRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetCountdownResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/GetCountdown",
    request = request,
    responseDefault = Plans.GetCountdownResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/ListCountdowns`. */
  public suspend fun listCountdowns(
    request: Plans.ListCountdownsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListCountdownsResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/ListCountdowns",
    request = request,
    responseDefault = Plans.ListCountdownsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/StartFriendshipCounter`. */
  public suspend fun startFriendshipCounter(
    request: Plans.StartFriendshipCounterRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.StartFriendshipCounterResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/StartFriendshipCounter",
    request = request,
    responseDefault = Plans.StartFriendshipCounterResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/InviteCouple`. */
  public suspend fun inviteCouple(
    request: Plans.InviteCoupleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.InviteCoupleResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/InviteCouple",
    request = request,
    responseDefault = Plans.InviteCoupleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/RespondCoupleInvite`. */
  public suspend fun respondCoupleInvite(
    request: Plans.RespondCoupleInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.RespondCoupleInviteResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/RespondCoupleInvite",
    request = request,
    responseDefault = Plans.RespondCoupleInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/UpdateAnniversary`. */
  public suspend fun updateAnniversary(
    request: Plans.UpdateAnniversaryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdateAnniversaryResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/UpdateAnniversary",
    request = request,
    responseDefault = Plans.UpdateAnniversaryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/EndAnniversary`. */
  public suspend fun endAnniversary(
    request: Plans.EndAnniversaryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.EndAnniversaryResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/EndAnniversary",
    request = request,
    responseDefault = Plans.EndAnniversaryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/ListAnniversaries`. */
  public suspend fun listAnniversaries(
    request: Plans.ListAnniversariesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListAnniversariesResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/ListAnniversaries",
    request = request,
    responseDefault = Plans.ListAnniversariesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/ListBirthdays`. */
  public suspend fun listBirthdays(
    request: Plans.ListBirthdaysRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListBirthdaysResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/ListBirthdays",
    request = request,
    responseDefault = Plans.ListBirthdaysResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/GetPlansSettings`. */
  public suspend fun getPlansSettings(
    request: Plans.GetPlansSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetPlansSettingsResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/GetPlansSettings",
    request = request,
    responseDefault = Plans.GetPlansSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.AnniversaryService/UpdatePlansSettings`. */
  public suspend fun updatePlansSettings(
    request: Plans.UpdatePlansSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.UpdatePlansSettingsResponse = transport.unary(
    path = "/tokuly.plans.v1.AnniversaryService/UpdatePlansSettings",
    request = request,
    responseDefault = Plans.UpdatePlansSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
