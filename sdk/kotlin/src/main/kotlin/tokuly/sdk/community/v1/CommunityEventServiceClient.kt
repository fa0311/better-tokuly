// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.community.v1

import tokuly.community.v1.CommunityOuterClass
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.community.v1.CommunityEventService`.
 *
 * All 12 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommunityEventServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.community.v1.CommunityEventService"
  }

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/CreateEvent`. */
  public suspend fun createEvent(
    request: CommunityOuterClass.CreateEventRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CreateEventResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/CreateEvent",
    request = request,
    responseDefault = CommunityOuterClass.CreateEventResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/UpdateEvent`. */
  public suspend fun updateEvent(
    request: CommunityOuterClass.UpdateEventRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateEventResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/UpdateEvent",
    request = request,
    responseDefault = CommunityOuterClass.UpdateEventResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/CancelEvent`. */
  public suspend fun cancelEvent(
    request: CommunityOuterClass.CancelEventRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CancelEventResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/CancelEvent",
    request = request,
    responseDefault = CommunityOuterClass.CancelEventResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/DeleteEvent`. */
  public suspend fun deleteEvent(
    request: CommunityOuterClass.DeleteEventRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.DeleteEventResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/DeleteEvent",
    request = request,
    responseDefault = CommunityOuterClass.DeleteEventResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/GetEvent`. */
  public suspend fun getEvent(
    request: CommunityOuterClass.GetEventRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetEventResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/GetEvent",
    request = request,
    responseDefault = CommunityOuterClass.GetEventResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/ListEvents`. */
  public suspend fun listEvents(
    request: CommunityOuterClass.ListEventsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListEventsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/ListEvents",
    request = request,
    responseDefault = CommunityOuterClass.ListEventsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/ListMyEvents`. */
  public suspend fun listMyEvents(
    request: CommunityOuterClass.ListMyEventsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListMyEventsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/ListMyEvents",
    request = request,
    responseDefault = CommunityOuterClass.ListMyEventsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/Rsvp`. */
  public suspend fun rsvp(
    request: CommunityOuterClass.RsvpRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.RsvpResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/Rsvp",
    request = request,
    responseDefault = CommunityOuterClass.RsvpResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/ListAttendees`. */
  public suspend fun listAttendees(
    request: CommunityOuterClass.ListAttendeesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListAttendeesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/ListAttendees",
    request = request,
    responseDefault = CommunityOuterClass.ListAttendeesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/GetCheckInCode`. */
  public suspend fun getCheckInCode(
    request: CommunityOuterClass.GetCheckInCodeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetCheckInCodeResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/GetCheckInCode",
    request = request,
    responseDefault = CommunityOuterClass.GetCheckInCodeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/CheckIn`. */
  public suspend fun checkIn(
    request: CommunityOuterClass.CheckInRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CheckInResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/CheckIn",
    request = request,
    responseDefault = CommunityOuterClass.CheckInResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityEventService/CheckInAttendee`. */
  public suspend fun checkInAttendee(
    request: CommunityOuterClass.CheckInAttendeeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CheckInAttendeeResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityEventService/CheckInAttendee",
    request = request,
    responseDefault = CommunityOuterClass.CheckInAttendeeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
