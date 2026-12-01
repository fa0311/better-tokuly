// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.school.v1

import tokuly.school.v1.School
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.school.v1.TimetableService`.
 *
 * All 23 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class TimetableServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.school.v1.TimetableService"
  }

  /** Connect unary RPC `tokuly.school.v1.TimetableService/ListLayoutPresets`. */
  public suspend fun listLayoutPresets(
    request: School.ListLayoutPresetsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListLayoutPresetsResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/ListLayoutPresets",
    request = request,
    responseDefault = School.ListLayoutPresetsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/ListSubjects`. */
  public suspend fun listSubjects(
    request: School.ListSubjectsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListSubjectsResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/ListSubjects",
    request = request,
    responseDefault = School.ListSubjectsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/CreateSubject`. */
  public suspend fun createSubject(
    request: School.CreateSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateSubjectResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/CreateSubject",
    request = request,
    responseDefault = School.CreateSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/UpdateSubject`. */
  public suspend fun updateSubject(
    request: School.UpdateSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateSubjectResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/UpdateSubject",
    request = request,
    responseDefault = School.UpdateSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/DeleteSubject`. */
  public suspend fun deleteSubject(
    request: School.DeleteSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteSubjectResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/DeleteSubject",
    request = request,
    responseDefault = School.DeleteSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/ListTerms`. */
  public suspend fun listTerms(
    request: School.ListTermsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListTermsResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/ListTerms",
    request = request,
    responseDefault = School.ListTermsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/GetTerm`. */
  public suspend fun getTerm(
    request: School.GetTermRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetTermResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/GetTerm",
    request = request,
    responseDefault = School.GetTermResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/CreateTerm`. */
  public suspend fun createTerm(
    request: School.CreateTermRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateTermResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/CreateTerm",
    request = request,
    responseDefault = School.CreateTermResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/UpdateTerm`. */
  public suspend fun updateTerm(
    request: School.UpdateTermRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateTermResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/UpdateTerm",
    request = request,
    responseDefault = School.UpdateTermResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/DeleteTerm`. */
  public suspend fun deleteTerm(
    request: School.DeleteTermRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteTermResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/DeleteTerm",
    request = request,
    responseDefault = School.DeleteTermResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/PutTimetableEntries`. */
  public suspend fun putTimetableEntries(
    request: School.PutTimetableEntriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.PutTimetableEntriesResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/PutTimetableEntries",
    request = request,
    responseDefault = School.PutTimetableEntriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/DeleteTimetableEntries`. */
  public suspend fun deleteTimetableEntries(
    request: School.DeleteTimetableEntriesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteTimetableEntriesResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/DeleteTimetableEntries",
    request = request,
    responseDefault = School.DeleteTimetableEntriesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/CreateTimetableChange`. */
  public suspend fun createTimetableChange(
    request: School.CreateTimetableChangeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateTimetableChangeResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/CreateTimetableChange",
    request = request,
    responseDefault = School.CreateTimetableChangeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/DeleteTimetableChange`. */
  public suspend fun deleteTimetableChange(
    request: School.DeleteTimetableChangeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteTimetableChangeResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/DeleteTimetableChange",
    request = request,
    responseDefault = School.DeleteTimetableChangeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/CreateDayOverride`. */
  public suspend fun createDayOverride(
    request: School.CreateDayOverrideRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateDayOverrideResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/CreateDayOverride",
    request = request,
    responseDefault = School.CreateDayOverrideResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/DeleteDayOverride`. */
  public suspend fun deleteDayOverride(
    request: School.DeleteDayOverrideRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteDayOverrideResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/DeleteDayOverride",
    request = request,
    responseDefault = School.DeleteDayOverrideResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/GetDay`. */
  public suspend fun getDay(
    request: School.GetDayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetDayResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/GetDay",
    request = request,
    responseDefault = School.GetDayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/ListDays`. */
  public suspend fun listDays(
    request: School.ListDaysRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListDaysResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/ListDays",
    request = request,
    responseDefault = School.ListDaysResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/GetNow`. */
  public suspend fun getNow(
    request: School.GetNowRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetNowResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/GetNow",
    request = request,
    responseDefault = School.GetNowResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/ListFriendTimetables`. */
  public suspend fun listFriendTimetables(
    request: School.ListFriendTimetablesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListFriendTimetablesResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/ListFriendTimetables",
    request = request,
    responseDefault = School.ListFriendTimetablesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/GetFriendTimetable`. */
  public suspend fun getFriendTimetable(
    request: School.GetFriendTimetableRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetFriendTimetableResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/GetFriendTimetable",
    request = request,
    responseDefault = School.GetFriendTimetableResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/CopyFriendTimetable`. */
  public suspend fun copyFriendTimetable(
    request: School.CopyFriendTimetableRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CopyFriendTimetableResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/CopyFriendTimetable",
    request = request,
    responseDefault = School.CopyFriendTimetableResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.TimetableService/FindCommonFreePeriods`. */
  public suspend fun findCommonFreePeriods(
    request: School.FindCommonFreePeriodsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.FindCommonFreePeriodsResponse = transport.unary(
    path = "/tokuly.school.v1.TimetableService/FindCommonFreePeriods",
    request = request,
    responseDefault = School.FindCommonFreePeriodsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
