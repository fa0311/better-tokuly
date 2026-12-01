// This is a generated file - do not edit.
//
// Generated from tokuly/school/v1/school.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'school.pb.dart' as $2;
import 'school.pbjson.dart';

export 'school.pb.dart';

abstract class SchoolServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetSchoolSettingsResponse> getSchoolSettings(
      $pb.ServerContext ctx, $2.GetSchoolSettingsRequest request);
  $async.Future<$2.UpdateSchoolSettingsResponse> updateSchoolSettings(
      $pb.ServerContext ctx, $2.UpdateSchoolSettingsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetSchoolSettings':
        return $2.GetSchoolSettingsRequest();
      case 'UpdateSchoolSettings':
        return $2.UpdateSchoolSettingsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetSchoolSettings':
        return getSchoolSettings(ctx, request as $2.GetSchoolSettingsRequest);
      case 'UpdateSchoolSettings':
        return updateSchoolSettings(
            ctx, request as $2.UpdateSchoolSettingsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => SchoolServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => SchoolServiceBase$messageJson;
}

abstract class TimetableServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListLayoutPresetsResponse> listLayoutPresets(
      $pb.ServerContext ctx, $2.ListLayoutPresetsRequest request);
  $async.Future<$2.ListSubjectsResponse> listSubjects(
      $pb.ServerContext ctx, $2.ListSubjectsRequest request);
  $async.Future<$2.CreateSubjectResponse> createSubject(
      $pb.ServerContext ctx, $2.CreateSubjectRequest request);
  $async.Future<$2.UpdateSubjectResponse> updateSubject(
      $pb.ServerContext ctx, $2.UpdateSubjectRequest request);
  $async.Future<$2.DeleteSubjectResponse> deleteSubject(
      $pb.ServerContext ctx, $2.DeleteSubjectRequest request);
  $async.Future<$2.ListTermsResponse> listTerms(
      $pb.ServerContext ctx, $2.ListTermsRequest request);
  $async.Future<$2.GetTermResponse> getTerm(
      $pb.ServerContext ctx, $2.GetTermRequest request);
  $async.Future<$2.CreateTermResponse> createTerm(
      $pb.ServerContext ctx, $2.CreateTermRequest request);
  $async.Future<$2.UpdateTermResponse> updateTerm(
      $pb.ServerContext ctx, $2.UpdateTermRequest request);
  $async.Future<$2.DeleteTermResponse> deleteTerm(
      $pb.ServerContext ctx, $2.DeleteTermRequest request);
  $async.Future<$2.PutTimetableEntriesResponse> putTimetableEntries(
      $pb.ServerContext ctx, $2.PutTimetableEntriesRequest request);
  $async.Future<$2.DeleteTimetableEntriesResponse> deleteTimetableEntries(
      $pb.ServerContext ctx, $2.DeleteTimetableEntriesRequest request);
  $async.Future<$2.CreateTimetableChangeResponse> createTimetableChange(
      $pb.ServerContext ctx, $2.CreateTimetableChangeRequest request);
  $async.Future<$2.DeleteTimetableChangeResponse> deleteTimetableChange(
      $pb.ServerContext ctx, $2.DeleteTimetableChangeRequest request);
  $async.Future<$2.CreateDayOverrideResponse> createDayOverride(
      $pb.ServerContext ctx, $2.CreateDayOverrideRequest request);
  $async.Future<$2.DeleteDayOverrideResponse> deleteDayOverride(
      $pb.ServerContext ctx, $2.DeleteDayOverrideRequest request);
  $async.Future<$2.GetDayResponse> getDay(
      $pb.ServerContext ctx, $2.GetDayRequest request);
  $async.Future<$2.ListDaysResponse> listDays(
      $pb.ServerContext ctx, $2.ListDaysRequest request);
  $async.Future<$2.GetNowResponse> getNow(
      $pb.ServerContext ctx, $2.GetNowRequest request);
  $async.Future<$2.ListFriendTimetablesResponse> listFriendTimetables(
      $pb.ServerContext ctx, $2.ListFriendTimetablesRequest request);
  $async.Future<$2.GetFriendTimetableResponse> getFriendTimetable(
      $pb.ServerContext ctx, $2.GetFriendTimetableRequest request);
  $async.Future<$2.CopyFriendTimetableResponse> copyFriendTimetable(
      $pb.ServerContext ctx, $2.CopyFriendTimetableRequest request);
  $async.Future<$2.FindCommonFreePeriodsResponse> findCommonFreePeriods(
      $pb.ServerContext ctx, $2.FindCommonFreePeriodsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListLayoutPresets':
        return $2.ListLayoutPresetsRequest();
      case 'ListSubjects':
        return $2.ListSubjectsRequest();
      case 'CreateSubject':
        return $2.CreateSubjectRequest();
      case 'UpdateSubject':
        return $2.UpdateSubjectRequest();
      case 'DeleteSubject':
        return $2.DeleteSubjectRequest();
      case 'ListTerms':
        return $2.ListTermsRequest();
      case 'GetTerm':
        return $2.GetTermRequest();
      case 'CreateTerm':
        return $2.CreateTermRequest();
      case 'UpdateTerm':
        return $2.UpdateTermRequest();
      case 'DeleteTerm':
        return $2.DeleteTermRequest();
      case 'PutTimetableEntries':
        return $2.PutTimetableEntriesRequest();
      case 'DeleteTimetableEntries':
        return $2.DeleteTimetableEntriesRequest();
      case 'CreateTimetableChange':
        return $2.CreateTimetableChangeRequest();
      case 'DeleteTimetableChange':
        return $2.DeleteTimetableChangeRequest();
      case 'CreateDayOverride':
        return $2.CreateDayOverrideRequest();
      case 'DeleteDayOverride':
        return $2.DeleteDayOverrideRequest();
      case 'GetDay':
        return $2.GetDayRequest();
      case 'ListDays':
        return $2.ListDaysRequest();
      case 'GetNow':
        return $2.GetNowRequest();
      case 'ListFriendTimetables':
        return $2.ListFriendTimetablesRequest();
      case 'GetFriendTimetable':
        return $2.GetFriendTimetableRequest();
      case 'CopyFriendTimetable':
        return $2.CopyFriendTimetableRequest();
      case 'FindCommonFreePeriods':
        return $2.FindCommonFreePeriodsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListLayoutPresets':
        return listLayoutPresets(ctx, request as $2.ListLayoutPresetsRequest);
      case 'ListSubjects':
        return listSubjects(ctx, request as $2.ListSubjectsRequest);
      case 'CreateSubject':
        return createSubject(ctx, request as $2.CreateSubjectRequest);
      case 'UpdateSubject':
        return updateSubject(ctx, request as $2.UpdateSubjectRequest);
      case 'DeleteSubject':
        return deleteSubject(ctx, request as $2.DeleteSubjectRequest);
      case 'ListTerms':
        return listTerms(ctx, request as $2.ListTermsRequest);
      case 'GetTerm':
        return getTerm(ctx, request as $2.GetTermRequest);
      case 'CreateTerm':
        return createTerm(ctx, request as $2.CreateTermRequest);
      case 'UpdateTerm':
        return updateTerm(ctx, request as $2.UpdateTermRequest);
      case 'DeleteTerm':
        return deleteTerm(ctx, request as $2.DeleteTermRequest);
      case 'PutTimetableEntries':
        return putTimetableEntries(
            ctx, request as $2.PutTimetableEntriesRequest);
      case 'DeleteTimetableEntries':
        return deleteTimetableEntries(
            ctx, request as $2.DeleteTimetableEntriesRequest);
      case 'CreateTimetableChange':
        return createTimetableChange(
            ctx, request as $2.CreateTimetableChangeRequest);
      case 'DeleteTimetableChange':
        return deleteTimetableChange(
            ctx, request as $2.DeleteTimetableChangeRequest);
      case 'CreateDayOverride':
        return createDayOverride(ctx, request as $2.CreateDayOverrideRequest);
      case 'DeleteDayOverride':
        return deleteDayOverride(ctx, request as $2.DeleteDayOverrideRequest);
      case 'GetDay':
        return getDay(ctx, request as $2.GetDayRequest);
      case 'ListDays':
        return listDays(ctx, request as $2.ListDaysRequest);
      case 'GetNow':
        return getNow(ctx, request as $2.GetNowRequest);
      case 'ListFriendTimetables':
        return listFriendTimetables(
            ctx, request as $2.ListFriendTimetablesRequest);
      case 'GetFriendTimetable':
        return getFriendTimetable(ctx, request as $2.GetFriendTimetableRequest);
      case 'CopyFriendTimetable':
        return copyFriendTimetable(
            ctx, request as $2.CopyFriendTimetableRequest);
      case 'FindCommonFreePeriods':
        return findCommonFreePeriods(
            ctx, request as $2.FindCommonFreePeriodsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => TimetableServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => TimetableServiceBase$messageJson;
}

abstract class StudyServiceBase extends $pb.GeneratedService {
  $async.Future<$2.StartStudySessionResponse> startStudySession(
      $pb.ServerContext ctx, $2.StartStudySessionRequest request);
  $async.Future<$2.PauseStudySessionResponse> pauseStudySession(
      $pb.ServerContext ctx, $2.PauseStudySessionRequest request);
  $async.Future<$2.ResumeStudySessionResponse> resumeStudySession(
      $pb.ServerContext ctx, $2.ResumeStudySessionRequest request);
  $async.Future<$2.StopStudySessionResponse> stopStudySession(
      $pb.ServerContext ctx, $2.StopStudySessionRequest request);
  $async.Future<$2.HeartbeatStudySessionResponse> heartbeatStudySession(
      $pb.ServerContext ctx, $2.HeartbeatStudySessionRequest request);
  $async.Future<$2.SkipStudyPhaseResponse> skipStudyPhase(
      $pb.ServerContext ctx, $2.SkipStudyPhaseRequest request);
  $async.Future<$2.GetCurrentStudySessionResponse> getCurrentStudySession(
      $pb.ServerContext ctx, $2.GetCurrentStudySessionRequest request);
  $async.Future<$2.LogStudySessionResponse> logStudySession(
      $pb.ServerContext ctx, $2.LogStudySessionRequest request);
  $async.Future<$2.UpdateStudySessionResponse> updateStudySession(
      $pb.ServerContext ctx, $2.UpdateStudySessionRequest request);
  $async.Future<$2.DeleteStudySessionResponse> deleteStudySession(
      $pb.ServerContext ctx, $2.DeleteStudySessionRequest request);
  $async.Future<$2.ListStudySessionsResponse> listStudySessions(
      $pb.ServerContext ctx, $2.ListStudySessionsRequest request);
  $async.Future<$2.GetStudySummaryResponse> getStudySummary(
      $pb.ServerContext ctx, $2.GetStudySummaryRequest request);
  $async.Future<$2.GetStudyProgressResponse> getStudyProgress(
      $pb.ServerContext ctx, $2.GetStudyProgressRequest request);
  $async.Future<$2.GetStudyHeatmapResponse> getStudyHeatmap(
      $pb.ServerContext ctx, $2.GetStudyHeatmapRequest request);
  $async.Future<$2.ListStudyingFriendsResponse> listStudyingFriends(
      $pb.ServerContext ctx, $2.ListStudyingFriendsRequest request);
  $async.Future<$2.GetStudyRankingResponse> getStudyRanking(
      $pb.ServerContext ctx, $2.GetStudyRankingRequest request);
  $async.Future<$2.CheerStudyResponse> cheerStudy(
      $pb.ServerContext ctx, $2.CheerStudyRequest request);
  $async.Future<$2.ListStudyCheersResponse> listStudyCheers(
      $pb.ServerContext ctx, $2.ListStudyCheersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'StartStudySession':
        return $2.StartStudySessionRequest();
      case 'PauseStudySession':
        return $2.PauseStudySessionRequest();
      case 'ResumeStudySession':
        return $2.ResumeStudySessionRequest();
      case 'StopStudySession':
        return $2.StopStudySessionRequest();
      case 'HeartbeatStudySession':
        return $2.HeartbeatStudySessionRequest();
      case 'SkipStudyPhase':
        return $2.SkipStudyPhaseRequest();
      case 'GetCurrentStudySession':
        return $2.GetCurrentStudySessionRequest();
      case 'LogStudySession':
        return $2.LogStudySessionRequest();
      case 'UpdateStudySession':
        return $2.UpdateStudySessionRequest();
      case 'DeleteStudySession':
        return $2.DeleteStudySessionRequest();
      case 'ListStudySessions':
        return $2.ListStudySessionsRequest();
      case 'GetStudySummary':
        return $2.GetStudySummaryRequest();
      case 'GetStudyProgress':
        return $2.GetStudyProgressRequest();
      case 'GetStudyHeatmap':
        return $2.GetStudyHeatmapRequest();
      case 'ListStudyingFriends':
        return $2.ListStudyingFriendsRequest();
      case 'GetStudyRanking':
        return $2.GetStudyRankingRequest();
      case 'CheerStudy':
        return $2.CheerStudyRequest();
      case 'ListStudyCheers':
        return $2.ListStudyCheersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'StartStudySession':
        return startStudySession(ctx, request as $2.StartStudySessionRequest);
      case 'PauseStudySession':
        return pauseStudySession(ctx, request as $2.PauseStudySessionRequest);
      case 'ResumeStudySession':
        return resumeStudySession(ctx, request as $2.ResumeStudySessionRequest);
      case 'StopStudySession':
        return stopStudySession(ctx, request as $2.StopStudySessionRequest);
      case 'HeartbeatStudySession':
        return heartbeatStudySession(
            ctx, request as $2.HeartbeatStudySessionRequest);
      case 'SkipStudyPhase':
        return skipStudyPhase(ctx, request as $2.SkipStudyPhaseRequest);
      case 'GetCurrentStudySession':
        return getCurrentStudySession(
            ctx, request as $2.GetCurrentStudySessionRequest);
      case 'LogStudySession':
        return logStudySession(ctx, request as $2.LogStudySessionRequest);
      case 'UpdateStudySession':
        return updateStudySession(ctx, request as $2.UpdateStudySessionRequest);
      case 'DeleteStudySession':
        return deleteStudySession(ctx, request as $2.DeleteStudySessionRequest);
      case 'ListStudySessions':
        return listStudySessions(ctx, request as $2.ListStudySessionsRequest);
      case 'GetStudySummary':
        return getStudySummary(ctx, request as $2.GetStudySummaryRequest);
      case 'GetStudyProgress':
        return getStudyProgress(ctx, request as $2.GetStudyProgressRequest);
      case 'GetStudyHeatmap':
        return getStudyHeatmap(ctx, request as $2.GetStudyHeatmapRequest);
      case 'ListStudyingFriends':
        return listStudyingFriends(
            ctx, request as $2.ListStudyingFriendsRequest);
      case 'GetStudyRanking':
        return getStudyRanking(ctx, request as $2.GetStudyRankingRequest);
      case 'CheerStudy':
        return cheerStudy(ctx, request as $2.CheerStudyRequest);
      case 'ListStudyCheers':
        return listStudyCheers(ctx, request as $2.ListStudyCheersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => StudyServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StudyServiceBase$messageJson;
}

abstract class StudyRoomServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateStudyRoomResponse> createStudyRoom(
      $pb.ServerContext ctx, $2.CreateStudyRoomRequest request);
  $async.Future<$2.GetStudyRoomResponse> getStudyRoom(
      $pb.ServerContext ctx, $2.GetStudyRoomRequest request);
  $async.Future<$2.UpdateStudyRoomResponse> updateStudyRoom(
      $pb.ServerContext ctx, $2.UpdateStudyRoomRequest request);
  $async.Future<$2.CloseStudyRoomResponse> closeStudyRoom(
      $pb.ServerContext ctx, $2.CloseStudyRoomRequest request);
  $async.Future<$2.ListStudyRoomsResponse> listStudyRooms(
      $pb.ServerContext ctx, $2.ListStudyRoomsRequest request);
  $async.Future<$2.JoinStudyRoomResponse> joinStudyRoom(
      $pb.ServerContext ctx, $2.JoinStudyRoomRequest request);
  $async.Future<$2.LeaveStudyRoomResponse> leaveStudyRoom(
      $pb.ServerContext ctx, $2.LeaveStudyRoomRequest request);
  $async.Future<$2.SetStudyRoomSubjectResponse> setStudyRoomSubject(
      $pb.ServerContext ctx, $2.SetStudyRoomSubjectRequest request);
  $async.Future<$2.ControlStudyRoomTimerResponse> controlStudyRoomTimer(
      $pb.ServerContext ctx, $2.ControlStudyRoomTimerRequest request);
  $async.Future<$2.SendStudyRoomReactionResponse> sendStudyRoomReaction(
      $pb.ServerContext ctx, $2.SendStudyRoomReactionRequest request);
  $async.Future<$2.InviteToStudyRoomResponse> inviteToStudyRoom(
      $pb.ServerContext ctx, $2.InviteToStudyRoomRequest request);
  $async.Future<$2.UninviteFromStudyRoomResponse> uninviteFromStudyRoom(
      $pb.ServerContext ctx, $2.UninviteFromStudyRoomRequest request);
  $async.Future<$2.RemoveStudyRoomMemberResponse> removeStudyRoomMember(
      $pb.ServerContext ctx, $2.RemoveStudyRoomMemberRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateStudyRoom':
        return $2.CreateStudyRoomRequest();
      case 'GetStudyRoom':
        return $2.GetStudyRoomRequest();
      case 'UpdateStudyRoom':
        return $2.UpdateStudyRoomRequest();
      case 'CloseStudyRoom':
        return $2.CloseStudyRoomRequest();
      case 'ListStudyRooms':
        return $2.ListStudyRoomsRequest();
      case 'JoinStudyRoom':
        return $2.JoinStudyRoomRequest();
      case 'LeaveStudyRoom':
        return $2.LeaveStudyRoomRequest();
      case 'SetStudyRoomSubject':
        return $2.SetStudyRoomSubjectRequest();
      case 'ControlStudyRoomTimer':
        return $2.ControlStudyRoomTimerRequest();
      case 'SendStudyRoomReaction':
        return $2.SendStudyRoomReactionRequest();
      case 'InviteToStudyRoom':
        return $2.InviteToStudyRoomRequest();
      case 'UninviteFromStudyRoom':
        return $2.UninviteFromStudyRoomRequest();
      case 'RemoveStudyRoomMember':
        return $2.RemoveStudyRoomMemberRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateStudyRoom':
        return createStudyRoom(ctx, request as $2.CreateStudyRoomRequest);
      case 'GetStudyRoom':
        return getStudyRoom(ctx, request as $2.GetStudyRoomRequest);
      case 'UpdateStudyRoom':
        return updateStudyRoom(ctx, request as $2.UpdateStudyRoomRequest);
      case 'CloseStudyRoom':
        return closeStudyRoom(ctx, request as $2.CloseStudyRoomRequest);
      case 'ListStudyRooms':
        return listStudyRooms(ctx, request as $2.ListStudyRoomsRequest);
      case 'JoinStudyRoom':
        return joinStudyRoom(ctx, request as $2.JoinStudyRoomRequest);
      case 'LeaveStudyRoom':
        return leaveStudyRoom(ctx, request as $2.LeaveStudyRoomRequest);
      case 'SetStudyRoomSubject':
        return setStudyRoomSubject(
            ctx, request as $2.SetStudyRoomSubjectRequest);
      case 'ControlStudyRoomTimer':
        return controlStudyRoomTimer(
            ctx, request as $2.ControlStudyRoomTimerRequest);
      case 'SendStudyRoomReaction':
        return sendStudyRoomReaction(
            ctx, request as $2.SendStudyRoomReactionRequest);
      case 'InviteToStudyRoom':
        return inviteToStudyRoom(ctx, request as $2.InviteToStudyRoomRequest);
      case 'UninviteFromStudyRoom':
        return uninviteFromStudyRoom(
            ctx, request as $2.UninviteFromStudyRoomRequest);
      case 'RemoveStudyRoomMember':
        return removeStudyRoomMember(
            ctx, request as $2.RemoveStudyRoomMemberRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => StudyRoomServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => StudyRoomServiceBase$messageJson;
}

abstract class ExamServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListExamsResponse> listExams(
      $pb.ServerContext ctx, $2.ListExamsRequest request);
  $async.Future<$2.GetExamResponse> getExam(
      $pb.ServerContext ctx, $2.GetExamRequest request);
  $async.Future<$2.CreateExamResponse> createExam(
      $pb.ServerContext ctx, $2.CreateExamRequest request);
  $async.Future<$2.UpdateExamResponse> updateExam(
      $pb.ServerContext ctx, $2.UpdateExamRequest request);
  $async.Future<$2.DeleteExamResponse> deleteExam(
      $pb.ServerContext ctx, $2.DeleteExamRequest request);
  $async.Future<$2.PutExamSubjectResponse> putExamSubject(
      $pb.ServerContext ctx, $2.PutExamSubjectRequest request);
  $async.Future<$2.DeleteExamSubjectResponse> deleteExamSubject(
      $pb.ServerContext ctx, $2.DeleteExamSubjectRequest request);
  $async.Future<$2.SetExamResultResponse> setExamResult(
      $pb.ServerContext ctx, $2.SetExamResultRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListExams':
        return $2.ListExamsRequest();
      case 'GetExam':
        return $2.GetExamRequest();
      case 'CreateExam':
        return $2.CreateExamRequest();
      case 'UpdateExam':
        return $2.UpdateExamRequest();
      case 'DeleteExam':
        return $2.DeleteExamRequest();
      case 'PutExamSubject':
        return $2.PutExamSubjectRequest();
      case 'DeleteExamSubject':
        return $2.DeleteExamSubjectRequest();
      case 'SetExamResult':
        return $2.SetExamResultRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListExams':
        return listExams(ctx, request as $2.ListExamsRequest);
      case 'GetExam':
        return getExam(ctx, request as $2.GetExamRequest);
      case 'CreateExam':
        return createExam(ctx, request as $2.CreateExamRequest);
      case 'UpdateExam':
        return updateExam(ctx, request as $2.UpdateExamRequest);
      case 'DeleteExam':
        return deleteExam(ctx, request as $2.DeleteExamRequest);
      case 'PutExamSubject':
        return putExamSubject(ctx, request as $2.PutExamSubjectRequest);
      case 'DeleteExamSubject':
        return deleteExamSubject(ctx, request as $2.DeleteExamSubjectRequest);
      case 'SetExamResult':
        return setExamResult(ctx, request as $2.SetExamResultRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ExamServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ExamServiceBase$messageJson;
}

abstract class AssignmentServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListAssignmentsResponse> listAssignments(
      $pb.ServerContext ctx, $2.ListAssignmentsRequest request);
  $async.Future<$2.CreateAssignmentResponse> createAssignment(
      $pb.ServerContext ctx, $2.CreateAssignmentRequest request);
  $async.Future<$2.UpdateAssignmentResponse> updateAssignment(
      $pb.ServerContext ctx, $2.UpdateAssignmentRequest request);
  $async.Future<$2.DeleteAssignmentResponse> deleteAssignment(
      $pb.ServerContext ctx, $2.DeleteAssignmentRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListAssignments':
        return $2.ListAssignmentsRequest();
      case 'CreateAssignment':
        return $2.CreateAssignmentRequest();
      case 'UpdateAssignment':
        return $2.UpdateAssignmentRequest();
      case 'DeleteAssignment':
        return $2.DeleteAssignmentRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListAssignments':
        return listAssignments(ctx, request as $2.ListAssignmentsRequest);
      case 'CreateAssignment':
        return createAssignment(ctx, request as $2.CreateAssignmentRequest);
      case 'UpdateAssignment':
        return updateAssignment(ctx, request as $2.UpdateAssignmentRequest);
      case 'DeleteAssignment':
        return deleteAssignment(ctx, request as $2.DeleteAssignmentRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      AssignmentServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AssignmentServiceBase$messageJson;
}
