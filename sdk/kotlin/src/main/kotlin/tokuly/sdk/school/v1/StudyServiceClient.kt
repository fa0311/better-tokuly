// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.school.v1

import tokuly.school.v1.School
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.school.v1.StudyService`.
 *
 * All 18 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StudyServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.school.v1.StudyService"
  }

  /** Connect unary RPC `tokuly.school.v1.StudyService/StartStudySession`. */
  public suspend fun startStudySession(
    request: School.StartStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.StartStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/StartStudySession",
    request = request,
    responseDefault = School.StartStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/PauseStudySession`. */
  public suspend fun pauseStudySession(
    request: School.PauseStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.PauseStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/PauseStudySession",
    request = request,
    responseDefault = School.PauseStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/ResumeStudySession`. */
  public suspend fun resumeStudySession(
    request: School.ResumeStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ResumeStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/ResumeStudySession",
    request = request,
    responseDefault = School.ResumeStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/StopStudySession`. */
  public suspend fun stopStudySession(
    request: School.StopStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.StopStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/StopStudySession",
    request = request,
    responseDefault = School.StopStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/HeartbeatStudySession`. */
  public suspend fun heartbeatStudySession(
    request: School.HeartbeatStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.HeartbeatStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/HeartbeatStudySession",
    request = request,
    responseDefault = School.HeartbeatStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/SkipStudyPhase`. */
  public suspend fun skipStudyPhase(
    request: School.SkipStudyPhaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.SkipStudyPhaseResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/SkipStudyPhase",
    request = request,
    responseDefault = School.SkipStudyPhaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/GetCurrentStudySession`. */
  public suspend fun getCurrentStudySession(
    request: School.GetCurrentStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetCurrentStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/GetCurrentStudySession",
    request = request,
    responseDefault = School.GetCurrentStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/LogStudySession`. */
  public suspend fun logStudySession(
    request: School.LogStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.LogStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/LogStudySession",
    request = request,
    responseDefault = School.LogStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/UpdateStudySession`. */
  public suspend fun updateStudySession(
    request: School.UpdateStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/UpdateStudySession",
    request = request,
    responseDefault = School.UpdateStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/DeleteStudySession`. */
  public suspend fun deleteStudySession(
    request: School.DeleteStudySessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteStudySessionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/DeleteStudySession",
    request = request,
    responseDefault = School.DeleteStudySessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/ListStudySessions`. */
  public suspend fun listStudySessions(
    request: School.ListStudySessionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListStudySessionsResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/ListStudySessions",
    request = request,
    responseDefault = School.ListStudySessionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/GetStudySummary`. */
  public suspend fun getStudySummary(
    request: School.GetStudySummaryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetStudySummaryResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/GetStudySummary",
    request = request,
    responseDefault = School.GetStudySummaryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/GetStudyProgress`. */
  public suspend fun getStudyProgress(
    request: School.GetStudyProgressRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetStudyProgressResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/GetStudyProgress",
    request = request,
    responseDefault = School.GetStudyProgressResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/GetStudyHeatmap`. */
  public suspend fun getStudyHeatmap(
    request: School.GetStudyHeatmapRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetStudyHeatmapResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/GetStudyHeatmap",
    request = request,
    responseDefault = School.GetStudyHeatmapResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/ListStudyingFriends`. */
  public suspend fun listStudyingFriends(
    request: School.ListStudyingFriendsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListStudyingFriendsResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/ListStudyingFriends",
    request = request,
    responseDefault = School.ListStudyingFriendsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/GetStudyRanking`. */
  public suspend fun getStudyRanking(
    request: School.GetStudyRankingRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetStudyRankingResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/GetStudyRanking",
    request = request,
    responseDefault = School.GetStudyRankingResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/CheerStudy`. */
  public suspend fun cheerStudy(
    request: School.CheerStudyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CheerStudyResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/CheerStudy",
    request = request,
    responseDefault = School.CheerStudyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyService/ListStudyCheers`. */
  public suspend fun listStudyCheers(
    request: School.ListStudyCheersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListStudyCheersResponse = transport.unary(
    path = "/tokuly.school.v1.StudyService/ListStudyCheers",
    request = request,
    responseDefault = School.ListStudyCheersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
