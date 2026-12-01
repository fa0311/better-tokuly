// This is a generated file - do not edit.
//
// Generated from tokuly/admin/v1/admin.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $1;

import '../../common/v1/common.pb.dart' as $0;
import '../../identity/v1/identity.pb.dart' as $2;
import 'admin.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'admin.pbenum.dart';

/// Reports about one subject, handled together.
class ModerationCase extends $pb.GeneratedMessage {
  factory ModerationCase({
    $core.String? id,
    $0.SubjectRef? subject,
    $core.String? subjectTitle,
    $core.String? subjectPath,
    $0.UserSummary? subjectOwner,
    CaseStatus? status,
    $core.int? reportCount,
    $core.Iterable<ReportCategory>? categories,
    $0.UserSummary? assignee,
    $1.Timestamp? assignedAt,
    $1.Timestamp? createdAt,
    $1.Timestamp? lastReportedAt,
    ModerationActionKind? resolution,
    $core.bool? contentRemoved,
    $core.String? resolutionReason,
    $0.UserSummary? resolvedBy,
    $1.Timestamp? resolvedAt,
    $core.bool? ownerWithheld,
    $core.bool? conflictOfInterest,
    $core.bool? aboutYou,
    $core.String? reportedContent,
    CaseSubject? currentSubject,
  }) {
    final result = ModerationCase._();
    if (id != null) result.id = id;
    if (subject != null) result.subject = subject;
    if (subjectTitle != null) result.subjectTitle = subjectTitle;
    if (subjectPath != null) result.subjectPath = subjectPath;
    if (subjectOwner != null) result.subjectOwner = subjectOwner;
    if (status != null) result.status = status;
    if (reportCount != null) result.reportCount = reportCount;
    if (categories != null) result.categories.addAll(categories);
    if (assignee != null) result.assignee = assignee;
    if (assignedAt != null) result.assignedAt = assignedAt;
    if (createdAt != null) result.createdAt = createdAt;
    if (lastReportedAt != null) result.lastReportedAt = lastReportedAt;
    if (resolution != null) result.resolution = resolution;
    if (contentRemoved != null) result.contentRemoved = contentRemoved;
    if (resolutionReason != null) result.resolutionReason = resolutionReason;
    if (resolvedBy != null) result.resolvedBy = resolvedBy;
    if (resolvedAt != null) result.resolvedAt = resolvedAt;
    if (ownerWithheld != null) result.ownerWithheld = ownerWithheld;
    if (conflictOfInterest != null)
      result.conflictOfInterest = conflictOfInterest;
    if (aboutYou != null) result.aboutYou = aboutYou;
    if (reportedContent != null) result.reportedContent = reportedContent;
    if (currentSubject != null) result.currentSubject = currentSubject;
    return result;
  }

  ModerationCase._();

  factory ModerationCase.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationCase()..mergeFromBuffer(data, registry);
  factory ModerationCase.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationCase()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ModerationCase',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ModerationCase.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.SubjectRef>(2, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'subjectTitle')
    ..aOS(4, _omitFieldNames ? '' : 'subjectPath')
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'subjectOwner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<CaseStatus>(6, _omitFieldNames ? '' : 'status',
        enumValues: CaseStatus.values)
    ..aI(7, _omitFieldNames ? '' : 'reportCount')
    ..pc<ReportCategory>(
        8, _omitFieldNames ? '' : 'categories', $pb.PbFieldType.KE,
        valueOf: ReportCategory.valueOf,
        enumValues: ReportCategory.values,
        defaultEnumValue: ReportCategory.REPORT_CATEGORY_UNSPECIFIED)
    ..aOM<$0.UserSummary>(9, _omitFieldNames ? '' : 'assignee',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'assignedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'lastReportedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<ModerationActionKind>(13, _omitFieldNames ? '' : 'resolution',
        enumValues: ModerationActionKind.values)
    ..aOB(14, _omitFieldNames ? '' : 'contentRemoved')
    ..aOS(15, _omitFieldNames ? '' : 'resolutionReason')
    ..aOM<$0.UserSummary>(16, _omitFieldNames ? '' : 'resolvedBy',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(17, _omitFieldNames ? '' : 'resolvedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(18, _omitFieldNames ? '' : 'ownerWithheld')
    ..aOB(19, _omitFieldNames ? '' : 'conflictOfInterest')
    ..aOB(20, _omitFieldNames ? '' : 'aboutYou')
    ..aOS(21, _omitFieldNames ? '' : 'reportedContent')
    ..aOM<CaseSubject>(22, _omitFieldNames ? '' : 'currentSubject',
        subBuilder: CaseSubject.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationCase clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationCase copyWith(void Function(ModerationCase) updates) =>
      super.copyWith((message) => updates(message as ModerationCase))
          as ModerationCase;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ModerationCase() / ModerationCase.new instead')
  static ModerationCase create() => ModerationCase._();
  static $pb.GeneratedMessage $_createMessage() => ModerationCase._();
  @$core.override
  ModerationCase createEmptyInstance() => ModerationCase._();
  @$core.pragma('dart2js:noInline')
  static ModerationCase getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ModerationCase>(
          ModerationCase.$_createMessage);
  static ModerationCase? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.SubjectRef get subject => $_getN(1);
  @$pb.TagNumber(2)
  set subject($0.SubjectRef value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSubject() => $_has(1);
  @$pb.TagNumber(2)
  void clearSubject() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.SubjectRef ensureSubject() => $_ensure(1);

  /// Title or excerpt of the subject, captured with the latest report.
  @$pb.TagNumber(3)
  $core.String get subjectTitle => $_getSZ(2);
  @$pb.TagNumber(3)
  set subjectTitle($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubjectTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubjectTitle() => $_clearField(3);

  /// Path of the subject in the app, e.g. `/watch/dQw4w9WgXcQ`.
  @$pb.TagNumber(4)
  $core.String get subjectPath => $_getSZ(3);
  @$pb.TagNumber(4)
  set subjectPath($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSubjectPath() => $_has(3);
  @$pb.TagNumber(4)
  void clearSubjectPath() => $_clearField(4);

  /// Owner of the reported content. Unset once their account is deleted, and
  /// while `owner_withheld` is set.
  @$pb.TagNumber(5)
  $0.UserSummary get subjectOwner => $_getN(4);
  @$pb.TagNumber(5)
  set subjectOwner($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSubjectOwner() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubjectOwner() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureSubjectOwner() => $_ensure(4);

  @$pb.TagNumber(6)
  CaseStatus get status => $_getN(5);
  @$pb.TagNumber(6)
  set status(CaseStatus value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasStatus() => $_has(5);
  @$pb.TagNumber(6)
  void clearStatus() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get reportCount => $_getIZ(6);
  @$pb.TagNumber(7)
  set reportCount($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasReportCount() => $_has(6);
  @$pb.TagNumber(7)
  void clearReportCount() => $_clearField(7);

  /// Distinct categories the reporters chose, in the order first seen.
  @$pb.TagNumber(8)
  $pb.PbList<ReportCategory> get categories => $_getList(7);

  /// Moderator working on the case, if any.
  @$pb.TagNumber(9)
  $0.UserSummary get assignee => $_getN(8);
  @$pb.TagNumber(9)
  set assignee($0.UserSummary value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasAssignee() => $_has(8);
  @$pb.TagNumber(9)
  void clearAssignee() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.UserSummary ensureAssignee() => $_ensure(8);

  @$pb.TagNumber(10)
  $1.Timestamp get assignedAt => $_getN(9);
  @$pb.TagNumber(10)
  set assignedAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasAssignedAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearAssignedAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureAssignedAt() => $_ensure(9);

  /// When the first report arrived.
  @$pb.TagNumber(11)
  $1.Timestamp get createdAt => $_getN(10);
  @$pb.TagNumber(11)
  set createdAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCreatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearCreatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureCreatedAt() => $_ensure(10);

  @$pb.TagNumber(12)
  $1.Timestamp get lastReportedAt => $_getN(11);
  @$pb.TagNumber(12)
  set lastReportedAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasLastReportedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearLastReportedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureLastReportedAt() => $_ensure(11);

  /// The fields below are set once the case is resolved. `resolution` stays
  /// UNSPECIFIED for a case that was closed automatically because the owner's
  /// account was deleted (`resolution_reason` then says so).
  @$pb.TagNumber(13)
  ModerationActionKind get resolution => $_getN(12);
  @$pb.TagNumber(13)
  set resolution(ModerationActionKind value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasResolution() => $_has(12);
  @$pb.TagNumber(13)
  void clearResolution() => $_clearField(13);

  /// Whether the content was taken down as part of the resolution.
  @$pb.TagNumber(14)
  $core.bool get contentRemoved => $_getBF(13);
  @$pb.TagNumber(14)
  set contentRemoved($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasContentRemoved() => $_has(13);
  @$pb.TagNumber(14)
  void clearContentRemoved() => $_clearField(14);

  /// Reason given to the owner (empty for dismissals).
  @$pb.TagNumber(15)
  $core.String get resolutionReason => $_getSZ(14);
  @$pb.TagNumber(15)
  set resolutionReason($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasResolutionReason() => $_has(14);
  @$pb.TagNumber(15)
  void clearResolutionReason() => $_clearField(15);

  @$pb.TagNumber(16)
  $0.UserSummary get resolvedBy => $_getN(15);
  @$pb.TagNumber(16)
  set resolvedBy($0.UserSummary value) => $_setField(16, value);
  @$pb.TagNumber(16)
  $core.bool hasResolvedBy() => $_has(15);
  @$pb.TagNumber(16)
  void clearResolvedBy() => $_clearField(16);
  @$pb.TagNumber(16)
  $0.UserSummary ensureResolvedBy() => $_ensure(15);

  @$pb.TagNumber(17)
  $1.Timestamp get resolvedAt => $_getN(16);
  @$pb.TagNumber(17)
  set resolvedAt($1.Timestamp value) => $_setField(17, value);
  @$pb.TagNumber(17)
  $core.bool hasResolvedAt() => $_has(16);
  @$pb.TagNumber(17)
  void clearResolvedAt() => $_clearField(17);
  @$pb.TagNumber(17)
  $1.Timestamp ensureResolvedAt() => $_ensure(16);

  /// The content hides its author (a post in an anonymous channel) and this
  /// message does not name them. Lists never do; `GetCase` names the author
  /// to a moderator who is not involved, and records that in the audit log.
  /// While it is set, `resolution_reason` is empty and `resolved_at` is cut
  /// to the day (UTC), so neither lines up with the account sanctioned.
  @$pb.TagNumber(18)
  $core.bool get ownerWithheld => $_getBF(17);
  @$pb.TagNumber(18)
  set ownerWithheld($core.bool value) => $_setBool(17, value);
  @$pb.TagNumber(18)
  $core.bool hasOwnerWithheld() => $_has(17);
  @$pb.TagNumber(18)
  void clearOwnerWithheld() => $_clearField(18);

  /// Only in `GetCase`: another moderator has to handle the case, and
  /// resolving it answers CONFLICT_OF_INTEREST. Either the case is about the
  /// caller's own content or account (then `GetCase` has no reports, notes or
  /// owner record), or, with `owner_withheld`, the caller is involved in the
  /// reported post (reported it, wrote in its thread, is mentioned or
  /// answered by its author there), so the author stays hidden from them.
  @$pb.TagNumber(19)
  $core.bool get conflictOfInterest => $_getBF(18);
  @$pb.TagNumber(19)
  set conflictOfInterest($core.bool value) => $_setBool(18, value);
  @$pb.TagNumber(19)
  $core.bool hasConflictOfInterest() => $_has(18);
  @$pb.TagNumber(19)
  void clearConflictOfInterest() => $_clearField(19);

  /// Only in `GetCase`, with `conflict_of_interest`: the case is about the
  /// caller's own content or account (rather than an anonymous post they are
  /// involved in).
  @$pb.TagNumber(20)
  $core.bool get aboutYou => $_getBF(19);
  @$pb.TagNumber(20)
  set aboutYou($core.bool value) => $_setBool(19, value);
  @$pb.TagNumber(20)
  $core.bool hasAboutYou() => $_has(19);
  @$pb.TagNumber(20)
  void clearAboutYou() => $_clearField(20);

  /// What the reporters received, as the domain that keeps the content kept
  /// it for moderation, captured with the latest report that carried it: for
  /// content edited or withdrawn since (a comment, a chat message), every
  /// version (`[2版] before → after`). `subject_title` is what the reporter
  /// could still see then, e.g. only 「コメント」 for a deleted comment. Empty
  /// when the report carried nothing; cleared with `subject_title`. Shown like
  /// the reports: only in `GetCase`, and not in a case about the caller
  /// (`about_you`).
  @$pb.TagNumber(21)
  $core.String get reportedContent => $_getSZ(20);
  @$pb.TagNumber(21)
  set reportedContent($core.String value) => $_setString(20, value);
  @$pb.TagNumber(21)
  $core.bool hasReportedContent() => $_has(20);
  @$pb.TagNumber(21)
  void clearReportedContent() => $_clearField(21);

  /// Only in `GetCase`: the subject as the people who reported it can still
  /// see it now, also after its owner hid it from everyone else (a video made
  /// private, a comment hidden after the report). Unset when it resolves for
  /// none of them, in a case about the caller, for a moderator involved in a
  /// hidden author's post (`conflict_of_interest`), and for a moderator who
  /// owns or reported the subject.
  @$pb.TagNumber(22)
  CaseSubject get currentSubject => $_getN(21);
  @$pb.TagNumber(22)
  set currentSubject(CaseSubject value) => $_setField(22, value);
  @$pb.TagNumber(22)
  $core.bool hasCurrentSubject() => $_has(21);
  @$pb.TagNumber(22)
  void clearCurrentSubject() => $_clearField(22);
  @$pb.TagNumber(22)
  CaseSubject ensureCurrentSubject() => $_ensure(21);
}

/// A case's subject as the moderation team may look at it. Names no owner.
class CaseSubject extends $pb.GeneratedMessage {
  factory CaseSubject({
    $core.String? title,
    $core.String? path,
  }) {
    final result = CaseSubject._();
    if (title != null) result.title = title;
    if (path != null) result.path = path;
    return result;
  }

  CaseSubject._();

  factory CaseSubject.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CaseSubject()..mergeFromBuffer(data, registry);
  factory CaseSubject.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CaseSubject()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CaseSubject',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CaseSubject.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'title')
    ..aOS(2, _omitFieldNames ? '' : 'path')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CaseSubject clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CaseSubject copyWith(void Function(CaseSubject) updates) =>
      super.copyWith((message) => updates(message as CaseSubject))
          as CaseSubject;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CaseSubject() / CaseSubject.new instead')
  static CaseSubject create() => CaseSubject._();
  static $pb.GeneratedMessage $_createMessage() => CaseSubject._();
  @$core.override
  CaseSubject createEmptyInstance() => CaseSubject._();
  @$core.pragma('dart2js:noInline')
  static CaseSubject getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CaseSubject>(
          CaseSubject.$_createMessage);
  static CaseSubject? _defaultInstance;

  /// For content edited or withdrawn since it was reported, every version.
  @$pb.TagNumber(1)
  $core.String get title => $_getSZ(0);
  @$pb.TagNumber(1)
  set title($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTitle() => $_has(0);
  @$pb.TagNumber(1)
  void clearTitle() => $_clearField(1);

  /// Where it is in the app.
  @$pb.TagNumber(2)
  $core.String get path => $_getSZ(1);
  @$pb.TagNumber(2)
  set path($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPath() => $_has(1);
  @$pb.TagNumber(2)
  void clearPath() => $_clearField(2);
}

/// One user's report inside a case.
class CaseReport extends $pb.GeneratedMessage {
  factory CaseReport({
    $core.String? id,
    $0.UserSummary? reporter,
    ReportCategory? category,
    $core.String? text,
    $1.Timestamp? createdAt,
  }) {
    final result = CaseReport._();
    if (id != null) result.id = id;
    if (reporter != null) result.reporter = reporter;
    if (category != null) result.category = category;
    if (text != null) result.text = text;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  CaseReport._();

  factory CaseReport.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CaseReport()..mergeFromBuffer(data, registry);
  factory CaseReport.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CaseReport()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CaseReport',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CaseReport.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'reporter',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<ReportCategory>(3, _omitFieldNames ? '' : 'category',
        enumValues: ReportCategory.values)
    ..aOS(4, _omitFieldNames ? '' : 'text')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CaseReport clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CaseReport copyWith(void Function(CaseReport) updates) =>
      super.copyWith((message) => updates(message as CaseReport)) as CaseReport;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CaseReport() / CaseReport.new instead')
  static CaseReport create() => CaseReport._();
  static $pb.GeneratedMessage $_createMessage() => CaseReport._();
  @$core.override
  CaseReport createEmptyInstance() => CaseReport._();
  @$core.pragma('dart2js:noInline')
  static CaseReport getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CaseReport>(CaseReport.$_createMessage);
  static CaseReport? _defaultInstance;

  /// The report ID assigned by the engagement domain.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Unset when the reporter's account was deleted.
  @$pb.TagNumber(2)
  $0.UserSummary get reporter => $_getN(1);
  @$pb.TagNumber(2)
  set reporter($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasReporter() => $_has(1);
  @$pb.TagNumber(2)
  void clearReporter() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureReporter() => $_ensure(1);

  @$pb.TagNumber(3)
  ReportCategory get category => $_getN(2);
  @$pb.TagNumber(3)
  set category(ReportCategory value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);

  /// What the reporter wrote.
  @$pb.TagNumber(4)
  $core.String get text => $_getSZ(3);
  @$pb.TagNumber(4)
  set text($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasText() => $_has(3);
  @$pb.TagNumber(4)
  void clearText() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get createdAt => $_getN(4);
  @$pb.TagNumber(5)
  set createdAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasCreatedAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearCreatedAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureCreatedAt() => $_ensure(4);
}

/// Internal remark on a case.
class CaseNote extends $pb.GeneratedMessage {
  factory CaseNote({
    $core.String? id,
    $0.UserSummary? author,
    $core.String? body,
    $1.Timestamp? createdAt,
  }) {
    final result = CaseNote._();
    if (id != null) result.id = id;
    if (author != null) result.author = author;
    if (body != null) result.body = body;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  CaseNote._();

  factory CaseNote.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CaseNote()..mergeFromBuffer(data, registry);
  factory CaseNote.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CaseNote()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CaseNote',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CaseNote.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'body')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CaseNote clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CaseNote copyWith(void Function(CaseNote) updates) =>
      super.copyWith((message) => updates(message as CaseNote)) as CaseNote;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CaseNote() / CaseNote.new instead')
  static CaseNote create() => CaseNote._();
  static $pb.GeneratedMessage $_createMessage() => CaseNote._();
  @$core.override
  CaseNote createEmptyInstance() => CaseNote._();
  @$core.pragma('dart2js:noInline')
  static CaseNote getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CaseNote>(CaseNote.$_createMessage);
  static CaseNote? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get author => $_getN(1);
  @$pb.TagNumber(2)
  set author($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAuthor() => $_has(1);
  @$pb.TagNumber(2)
  void clearAuthor() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureAuthor() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get body => $_getSZ(2);
  @$pb.TagNumber(3)
  set body($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBody() => $_has(2);
  @$pb.TagNumber(3)
  void clearBody() => $_clearField(3);

  @$pb.TagNumber(4)
  $1.Timestamp get createdAt => $_getN(3);
  @$pb.TagNumber(4)
  set createdAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasCreatedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearCreatedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureCreatedAt() => $_ensure(3);
}

/// An entry of the moderation log.
class ModerationAction extends $pb.GeneratedMessage {
  factory ModerationAction({
    $core.String? id,
    ModerationActionKind? kind,
    $0.UserSummary? moderator,
    $0.UserSummary? targetUser,
    $0.SubjectRef? subject,
    $core.String? subjectTitle,
    $core.String? caseId,
    $core.String? reason,
    $core.String? note,
    $1.Timestamp? expiresAt,
    $1.Timestamp? createdAt,
    $core.bool? targetWithheld,
  }) {
    final result = ModerationAction._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (moderator != null) result.moderator = moderator;
    if (targetUser != null) result.targetUser = targetUser;
    if (subject != null) result.subject = subject;
    if (subjectTitle != null) result.subjectTitle = subjectTitle;
    if (caseId != null) result.caseId = caseId;
    if (reason != null) result.reason = reason;
    if (note != null) result.note = note;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (createdAt != null) result.createdAt = createdAt;
    if (targetWithheld != null) result.targetWithheld = targetWithheld;
    return result;
  }

  ModerationAction._();

  factory ModerationAction.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationAction()..mergeFromBuffer(data, registry);
  factory ModerationAction.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationAction()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ModerationAction',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ModerationAction.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<ModerationActionKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: ModerationActionKind.values)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'moderator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(4, _omitFieldNames ? '' : 'targetUser',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.SubjectRef>(5, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(6, _omitFieldNames ? '' : 'subjectTitle')
    ..aOS(7, _omitFieldNames ? '' : 'caseId')
    ..aOS(8, _omitFieldNames ? '' : 'reason')
    ..aOS(9, _omitFieldNames ? '' : 'note')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'targetWithheld')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationAction clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationAction copyWith(void Function(ModerationAction) updates) =>
      super.copyWith((message) => updates(message as ModerationAction))
          as ModerationAction;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ModerationAction() / ModerationAction.new instead')
  static ModerationAction create() => ModerationAction._();
  static $pb.GeneratedMessage $_createMessage() => ModerationAction._();
  @$core.override
  ModerationAction createEmptyInstance() => ModerationAction._();
  @$core.pragma('dart2js:noInline')
  static ModerationAction getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ModerationAction>(
          ModerationAction.$_createMessage);
  static ModerationAction? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  ModerationActionKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(ModerationActionKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// Staff member who acted. Unset for automatic actions (an expired
  /// suspension) and for deleted staff accounts.
  @$pb.TagNumber(3)
  $0.UserSummary get moderator => $_getN(2);
  @$pb.TagNumber(3)
  set moderator($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasModerator() => $_has(2);
  @$pb.TagNumber(3)
  void clearModerator() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureModerator() => $_ensure(2);

  /// The account the action was taken against, when there is one. Unset
  /// while `target_withheld` is set.
  @$pb.TagNumber(4)
  $0.UserSummary get targetUser => $_getN(3);
  @$pb.TagNumber(4)
  set targetUser($0.UserSummary value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasTargetUser() => $_has(3);
  @$pb.TagNumber(4)
  void clearTargetUser() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.UserSummary ensureTargetUser() => $_ensure(3);

  /// The content concerned, when there is one.
  @$pb.TagNumber(5)
  $0.SubjectRef get subject => $_getN(4);
  @$pb.TagNumber(5)
  set subject($0.SubjectRef value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSubject() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubject() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.SubjectRef ensureSubject() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.String get subjectTitle => $_getSZ(5);
  @$pb.TagNumber(6)
  set subjectTitle($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSubjectTitle() => $_has(5);
  @$pb.TagNumber(6)
  void clearSubjectTitle() => $_clearField(6);

  /// The case this action belongs to; empty for direct actions.
  @$pb.TagNumber(7)
  $core.String get caseId => $_getSZ(6);
  @$pb.TagNumber(7)
  set caseId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCaseId() => $_has(6);
  @$pb.TagNumber(7)
  void clearCaseId() => $_clearField(7);

  /// Reason shown to the affected user.
  @$pb.TagNumber(8)
  $core.String get reason => $_getSZ(7);
  @$pb.TagNumber(8)
  set reason($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasReason() => $_has(7);
  @$pb.TagNumber(8)
  void clearReason() => $_clearField(8);

  /// Internal note, only visible to staff, and empty to the staff member the
  /// action was taken against.
  @$pb.TagNumber(9)
  $core.String get note => $_getSZ(8);
  @$pb.TagNumber(9)
  set note($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasNote() => $_has(8);
  @$pb.TagNumber(9)
  void clearNote() => $_clearField(9);

  /// SUSPEND only: when the suspension ends on its own.
  @$pb.TagNumber(10)
  $1.Timestamp get expiresAt => $_getN(9);
  @$pb.TagNumber(10)
  set expiresAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasExpiresAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearExpiresAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureExpiresAt() => $_ensure(9);

  @$pb.TagNumber(11)
  $1.Timestamp get createdAt => $_getN(10);
  @$pb.TagNumber(11)
  set createdAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCreatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearCreatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureCreatedAt() => $_ensure(10);

  /// The action is about an anonymous post and this message does not name
  /// its author. Only `GetCase` names one (to a moderator who is not involved,
  /// counted and on record); the answers to changes and the moderation log
  /// never do, and an account's history leaves such actions out. Such an
  /// action also comes without `expires_at`, `reason` and `note`, and with
  /// `created_at` cut to the day (UTC): an exact value would line up with the
  /// one account sanctioned for it. A dismissal of such a post records no
  /// target at all.
  @$pb.TagNumber(12)
  $core.bool get targetWithheld => $_getBF(11);
  @$pb.TagNumber(12)
  set targetWithheld($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasTargetWithheld() => $_has(11);
  @$pb.TagNumber(12)
  void clearTargetWithheld() => $_clearField(12);
}

/// An account's moderation record in numbers. The account's anonymous posts
/// are not counted, except, in `GetCase`, the one whose author it names.
class UserModerationSummary extends $pb.GeneratedMessage {
  factory UserModerationSummary({
    $core.int? reportsReceived,
    $core.int? reportsFiled,
    $core.int? openCases,
    $core.int? warnings,
    $core.int? contentRemovals,
    $core.int? suspensions,
  }) {
    final result = UserModerationSummary._();
    if (reportsReceived != null) result.reportsReceived = reportsReceived;
    if (reportsFiled != null) result.reportsFiled = reportsFiled;
    if (openCases != null) result.openCases = openCases;
    if (warnings != null) result.warnings = warnings;
    if (contentRemovals != null) result.contentRemovals = contentRemovals;
    if (suspensions != null) result.suspensions = suspensions;
    return result;
  }

  UserModerationSummary._();

  factory UserModerationSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserModerationSummary()..mergeFromBuffer(data, registry);
  factory UserModerationSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserModerationSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UserModerationSummary',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UserModerationSummary.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'reportsReceived')
    ..aI(2, _omitFieldNames ? '' : 'reportsFiled')
    ..aI(3, _omitFieldNames ? '' : 'openCases')
    ..aI(4, _omitFieldNames ? '' : 'warnings')
    ..aI(5, _omitFieldNames ? '' : 'contentRemovals')
    ..aI(6, _omitFieldNames ? '' : 'suspensions')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserModerationSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserModerationSummary copyWith(
          void Function(UserModerationSummary) updates) =>
      super.copyWith((message) => updates(message as UserModerationSummary))
          as UserModerationSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UserModerationSummary() / UserModerationSummary.new instead')
  static UserModerationSummary create() => UserModerationSummary._();
  static $pb.GeneratedMessage $_createMessage() => UserModerationSummary._();
  @$core.override
  UserModerationSummary createEmptyInstance() => UserModerationSummary._();
  @$core.pragma('dart2js:noInline')
  static UserModerationSummary getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UserModerationSummary>(
          UserModerationSummary.$_createMessage);
  static UserModerationSummary? _defaultInstance;

  /// Reports filed against this account or its content.
  @$pb.TagNumber(1)
  $core.int get reportsReceived => $_getIZ(0);
  @$pb.TagNumber(1)
  set reportsReceived($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReportsReceived() => $_has(0);
  @$pb.TagNumber(1)
  void clearReportsReceived() => $_clearField(1);

  /// Reports this account filed against others.
  @$pb.TagNumber(2)
  $core.int get reportsFiled => $_getIZ(1);
  @$pb.TagNumber(2)
  set reportsFiled($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReportsFiled() => $_has(1);
  @$pb.TagNumber(2)
  void clearReportsFiled() => $_clearField(2);

  /// Open cases about this account or its content.
  @$pb.TagNumber(3)
  $core.int get openCases => $_getIZ(2);
  @$pb.TagNumber(3)
  set openCases($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasOpenCases() => $_has(2);
  @$pb.TagNumber(3)
  void clearOpenCases() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get warnings => $_getIZ(3);
  @$pb.TagNumber(4)
  set warnings($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasWarnings() => $_has(3);
  @$pb.TagNumber(4)
  void clearWarnings() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get contentRemovals => $_getIZ(4);
  @$pb.TagNumber(5)
  set contentRemovals($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasContentRemovals() => $_has(4);
  @$pb.TagNumber(5)
  void clearContentRemovals() => $_clearField(5);

  /// Suspensions and bans, including lifted ones.
  @$pb.TagNumber(6)
  $core.int get suspensions => $_getIZ(5);
  @$pb.TagNumber(6)
  set suspensions($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSuspensions() => $_has(5);
  @$pb.TagNumber(6)
  void clearSuspensions() => $_clearField(6);
}

class ListCasesRequest extends $pb.GeneratedMessage {
  factory ListCasesRequest({
    $0.PageRequest? page,
    CaseStatus? status,
    AssigneeFilter? assignee,
    $core.String? assigneeId,
    $0.SubjectType? subjectType,
    ReportCategory? category,
    $core.String? ownerId,
    CaseSort? sort,
  }) {
    final result = ListCasesRequest._();
    if (page != null) result.page = page;
    if (status != null) result.status = status;
    if (assignee != null) result.assignee = assignee;
    if (assigneeId != null) result.assigneeId = assigneeId;
    if (subjectType != null) result.subjectType = subjectType;
    if (category != null) result.category = category;
    if (ownerId != null) result.ownerId = ownerId;
    if (sort != null) result.sort = sort;
    return result;
  }

  ListCasesRequest._();

  factory ListCasesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCasesRequest()..mergeFromBuffer(data, registry);
  factory ListCasesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCasesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCasesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListCasesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aE<CaseStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: CaseStatus.values)
    ..aE<AssigneeFilter>(3, _omitFieldNames ? '' : 'assignee',
        enumValues: AssigneeFilter.values)
    ..aOS(4, _omitFieldNames ? '' : 'assigneeId')
    ..aE<$0.SubjectType>(5, _omitFieldNames ? '' : 'subjectType',
        enumValues: $0.SubjectType.values)
    ..aE<ReportCategory>(6, _omitFieldNames ? '' : 'category',
        enumValues: ReportCategory.values)
    ..aOS(7, _omitFieldNames ? '' : 'ownerId')
    ..aE<CaseSort>(8, _omitFieldNames ? '' : 'sort',
        enumValues: CaseSort.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCasesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCasesRequest copyWith(void Function(ListCasesRequest) updates) =>
      super.copyWith((message) => updates(message as ListCasesRequest))
          as ListCasesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListCasesRequest() / ListCasesRequest.new instead')
  static ListCasesRequest create() => ListCasesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCasesRequest._();
  @$core.override
  ListCasesRequest createEmptyInstance() => ListCasesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCasesRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListCasesRequest>(
          ListCasesRequest.$_createMessage);
  static ListCasesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// UNSPECIFIED lists open cases.
  @$pb.TagNumber(2)
  CaseStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(CaseStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  AssigneeFilter get assignee => $_getN(2);
  @$pb.TagNumber(3)
  set assignee(AssigneeFilter value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAssignee() => $_has(2);
  @$pb.TagNumber(3)
  void clearAssignee() => $_clearField(3);

  /// Cases assigned to this moderator (overrides `assignee`).
  @$pb.TagNumber(4)
  $core.String get assigneeId => $_getSZ(3);
  @$pb.TagNumber(4)
  set assigneeId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAssigneeId() => $_has(3);
  @$pb.TagNumber(4)
  void clearAssigneeId() => $_clearField(4);

  /// Only cases about this kind of subject.
  @$pb.TagNumber(5)
  $0.SubjectType get subjectType => $_getN(4);
  @$pb.TagNumber(5)
  set subjectType($0.SubjectType value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSubjectType() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubjectType() => $_clearField(5);

  /// Only cases with at least one report in this category.
  @$pb.TagNumber(6)
  ReportCategory get category => $_getN(5);
  @$pb.TagNumber(6)
  set category(ReportCategory value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCategory() => $_has(5);
  @$pb.TagNumber(6)
  void clearCategory() => $_clearField(6);

  /// Only cases about content owned by this account.
  @$pb.TagNumber(7)
  $core.String get ownerId => $_getSZ(6);
  @$pb.TagNumber(7)
  set ownerId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasOwnerId() => $_has(6);
  @$pb.TagNumber(7)
  void clearOwnerId() => $_clearField(7);

  @$pb.TagNumber(8)
  CaseSort get sort => $_getN(7);
  @$pb.TagNumber(8)
  set sort(CaseSort value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasSort() => $_has(7);
  @$pb.TagNumber(8)
  void clearSort() => $_clearField(8);
}

class ListCasesResponse extends $pb.GeneratedMessage {
  factory ListCasesResponse({
    $core.Iterable<ModerationCase>? cases,
    $0.PageInfo? page,
  }) {
    final result = ListCasesResponse._();
    if (cases != null) result.cases.addAll(cases);
    if (page != null) result.page = page;
    return result;
  }

  ListCasesResponse._();

  factory ListCasesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCasesResponse()..mergeFromBuffer(data, registry);
  factory ListCasesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCasesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCasesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListCasesResponse.$_createMessage)
    ..pPM<ModerationCase>(1, _omitFieldNames ? '' : 'cases',
        subBuilder: ModerationCase.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCasesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCasesResponse copyWith(void Function(ListCasesResponse) updates) =>
      super.copyWith((message) => updates(message as ListCasesResponse))
          as ListCasesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListCasesResponse() / ListCasesResponse.new instead')
  static ListCasesResponse create() => ListCasesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCasesResponse._();
  @$core.override
  ListCasesResponse createEmptyInstance() => ListCasesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCasesResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListCasesResponse>(
          ListCasesResponse.$_createMessage);
  static ListCasesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ModerationCase> get cases => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class GetCaseRequest extends $pb.GeneratedMessage {
  factory GetCaseRequest({
    $core.String? caseId,
  }) {
    final result = GetCaseRequest._();
    if (caseId != null) result.caseId = caseId;
    return result;
  }

  GetCaseRequest._();

  factory GetCaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCaseRequest()..mergeFromBuffer(data, registry);
  factory GetCaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetCaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCaseRequest copyWith(void Function(GetCaseRequest) updates) =>
      super.copyWith((message) => updates(message as GetCaseRequest))
          as GetCaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCaseRequest() / GetCaseRequest.new instead')
  static GetCaseRequest create() => GetCaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetCaseRequest._();
  @$core.override
  GetCaseRequest createEmptyInstance() => GetCaseRequest._();
  @$core.pragma('dart2js:noInline')
  static GetCaseRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCaseRequest>(
          GetCaseRequest.$_createMessage);
  static GetCaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);
}

class GetCaseResponse extends $pb.GeneratedMessage {
  factory GetCaseResponse({
    ModerationCase? moderationCase,
    $core.Iterable<CaseReport>? reports,
    $core.Iterable<CaseNote>? notes,
    $core.Iterable<ModerationAction>? actions,
    UserModerationSummary? ownerRecord,
  }) {
    final result = GetCaseResponse._();
    if (moderationCase != null) result.moderationCase = moderationCase;
    if (reports != null) result.reports.addAll(reports);
    if (notes != null) result.notes.addAll(notes);
    if (actions != null) result.actions.addAll(actions);
    if (ownerRecord != null) result.ownerRecord = ownerRecord;
    return result;
  }

  GetCaseResponse._();

  factory GetCaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCaseResponse()..mergeFromBuffer(data, registry);
  factory GetCaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetCaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetCaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetCaseResponse.$_createMessage)
    ..aOM<ModerationCase>(1, _omitFieldNames ? '' : 'moderationCase',
        subBuilder: ModerationCase.$_createMessage)
    ..pPM<CaseReport>(2, _omitFieldNames ? '' : 'reports',
        subBuilder: CaseReport.$_createMessage)
    ..pPM<CaseNote>(3, _omitFieldNames ? '' : 'notes',
        subBuilder: CaseNote.$_createMessage)
    ..pPM<ModerationAction>(4, _omitFieldNames ? '' : 'actions',
        subBuilder: ModerationAction.$_createMessage)
    ..aOM<UserModerationSummary>(5, _omitFieldNames ? '' : 'ownerRecord',
        subBuilder: UserModerationSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetCaseResponse copyWith(void Function(GetCaseResponse) updates) =>
      super.copyWith((message) => updates(message as GetCaseResponse))
          as GetCaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetCaseResponse() / GetCaseResponse.new instead')
  static GetCaseResponse create() => GetCaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetCaseResponse._();
  @$core.override
  GetCaseResponse createEmptyInstance() => GetCaseResponse._();
  @$core.pragma('dart2js:noInline')
  static GetCaseResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetCaseResponse>(
          GetCaseResponse.$_createMessage);
  static GetCaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationCase get moderationCase => $_getN(0);
  @$pb.TagNumber(1)
  set moderationCase(ModerationCase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasModerationCase() => $_has(0);
  @$pb.TagNumber(1)
  void clearModerationCase() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationCase ensureModerationCase() => $_ensure(0);

  /// The 20 most recent reports; page through ListCaseReports for the rest.
  @$pb.TagNumber(2)
  $pb.PbList<CaseReport> get reports => $_getList(1);

  /// Internal notes, oldest first.
  @$pb.TagNumber(3)
  $pb.PbList<CaseNote> get notes => $_getList(2);

  /// Actions taken on this case, newest first.
  @$pb.TagNumber(4)
  $pb.PbList<ModerationAction> get actions => $_getList(3);

  /// Moderation record of the content owner; unset when the owner is gone or
  /// withheld (`moderation_case.owner_withheld`).
  @$pb.TagNumber(5)
  UserModerationSummary get ownerRecord => $_getN(4);
  @$pb.TagNumber(5)
  set ownerRecord(UserModerationSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasOwnerRecord() => $_has(4);
  @$pb.TagNumber(5)
  void clearOwnerRecord() => $_clearField(5);
  @$pb.TagNumber(5)
  UserModerationSummary ensureOwnerRecord() => $_ensure(4);
}

class GetReportedProfileRequest extends $pb.GeneratedMessage {
  factory GetReportedProfileRequest({
    $core.String? caseId,
  }) {
    final result = GetReportedProfileRequest._();
    if (caseId != null) result.caseId = caseId;
    return result;
  }

  GetReportedProfileRequest._();

  factory GetReportedProfileRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReportedProfileRequest()..mergeFromBuffer(data, registry);
  factory GetReportedProfileRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReportedProfileRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetReportedProfileRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetReportedProfileRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReportedProfileRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReportedProfileRequest copyWith(
          void Function(GetReportedProfileRequest) updates) =>
      super.copyWith((message) => updates(message as GetReportedProfileRequest))
          as GetReportedProfileRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetReportedProfileRequest() / GetReportedProfileRequest.new instead')
  static GetReportedProfileRequest create() => GetReportedProfileRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetReportedProfileRequest._();
  @$core.override
  GetReportedProfileRequest createEmptyInstance() =>
      GetReportedProfileRequest._();
  @$core.pragma('dart2js:noInline')
  static GetReportedProfileRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetReportedProfileRequest>(
          GetReportedProfileRequest.$_createMessage);
  static GetReportedProfileRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);
}

class GetReportedProfileResponse extends $pb.GeneratedMessage {
  factory GetReportedProfileResponse({
    $0.UserSummary? user,
    $2.ProfileExtras? extras,
  }) {
    final result = GetReportedProfileResponse._();
    if (user != null) result.user = user;
    if (extras != null) result.extras = extras;
    return result;
  }

  GetReportedProfileResponse._();

  factory GetReportedProfileResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReportedProfileResponse()..mergeFromBuffer(data, registry);
  factory GetReportedProfileResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetReportedProfileResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetReportedProfileResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetReportedProfileResponse.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$2.ProfileExtras>(2, _omitFieldNames ? '' : 'extras',
        subBuilder: $2.ProfileExtras.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReportedProfileResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetReportedProfileResponse copyWith(
          void Function(GetReportedProfileResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetReportedProfileResponse))
          as GetReportedProfileResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetReportedProfileResponse() / GetReportedProfileResponse.new instead')
  static GetReportedProfileResponse create() => GetReportedProfileResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetReportedProfileResponse._();
  @$core.override
  GetReportedProfileResponse createEmptyInstance() =>
      GetReportedProfileResponse._();
  @$core.pragma('dart2js:noInline')
  static GetReportedProfileResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetReportedProfileResponse>(
          GetReportedProfileResponse.$_createMessage);
  static GetReportedProfileResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $2.ProfileExtras get extras => $_getN(1);
  @$pb.TagNumber(2)
  set extras($2.ProfileExtras value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasExtras() => $_has(1);
  @$pb.TagNumber(2)
  void clearExtras() => $_clearField(2);
  @$pb.TagNumber(2)
  $2.ProfileExtras ensureExtras() => $_ensure(1);
}

class ListCaseReportsRequest extends $pb.GeneratedMessage {
  factory ListCaseReportsRequest({
    $core.String? caseId,
    $0.PageRequest? page,
  }) {
    final result = ListCaseReportsRequest._();
    if (caseId != null) result.caseId = caseId;
    if (page != null) result.page = page;
    return result;
  }

  ListCaseReportsRequest._();

  factory ListCaseReportsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCaseReportsRequest()..mergeFromBuffer(data, registry);
  factory ListCaseReportsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCaseReportsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCaseReportsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListCaseReportsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCaseReportsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCaseReportsRequest copyWith(
          void Function(ListCaseReportsRequest) updates) =>
      super.copyWith((message) => updates(message as ListCaseReportsRequest))
          as ListCaseReportsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCaseReportsRequest() / ListCaseReportsRequest.new instead')
  static ListCaseReportsRequest create() => ListCaseReportsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCaseReportsRequest._();
  @$core.override
  ListCaseReportsRequest createEmptyInstance() => ListCaseReportsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCaseReportsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCaseReportsRequest>(
          ListCaseReportsRequest.$_createMessage);
  static ListCaseReportsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.PageRequest get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageRequest value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageRequest ensurePage() => $_ensure(1);
}

class ListCaseReportsResponse extends $pb.GeneratedMessage {
  factory ListCaseReportsResponse({
    $core.Iterable<CaseReport>? reports,
    $0.PageInfo? page,
  }) {
    final result = ListCaseReportsResponse._();
    if (reports != null) result.reports.addAll(reports);
    if (page != null) result.page = page;
    return result;
  }

  ListCaseReportsResponse._();

  factory ListCaseReportsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCaseReportsResponse()..mergeFromBuffer(data, registry);
  factory ListCaseReportsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCaseReportsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCaseReportsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListCaseReportsResponse.$_createMessage)
    ..pPM<CaseReport>(1, _omitFieldNames ? '' : 'reports',
        subBuilder: CaseReport.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCaseReportsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCaseReportsResponse copyWith(
          void Function(ListCaseReportsResponse) updates) =>
      super.copyWith((message) => updates(message as ListCaseReportsResponse))
          as ListCaseReportsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCaseReportsResponse() / ListCaseReportsResponse.new instead')
  static ListCaseReportsResponse create() => ListCaseReportsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCaseReportsResponse._();
  @$core.override
  ListCaseReportsResponse createEmptyInstance() => ListCaseReportsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCaseReportsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCaseReportsResponse>(
          ListCaseReportsResponse.$_createMessage);
  static ListCaseReportsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<CaseReport> get reports => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class AssignCaseRequest extends $pb.GeneratedMessage {
  factory AssignCaseRequest({
    $core.String? caseId,
    $core.String? assigneeId,
    $core.bool? unassign,
  }) {
    final result = AssignCaseRequest._();
    if (caseId != null) result.caseId = caseId;
    if (assigneeId != null) result.assigneeId = assigneeId;
    if (unassign != null) result.unassign = unassign;
    return result;
  }

  AssignCaseRequest._();

  factory AssignCaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignCaseRequest()..mergeFromBuffer(data, registry);
  factory AssignCaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignCaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssignCaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: AssignCaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..aOS(2, _omitFieldNames ? '' : 'assigneeId')
    ..aOB(3, _omitFieldNames ? '' : 'unassign')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignCaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignCaseRequest copyWith(void Function(AssignCaseRequest) updates) =>
      super.copyWith((message) => updates(message as AssignCaseRequest))
          as AssignCaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AssignCaseRequest() / AssignCaseRequest.new instead')
  static AssignCaseRequest create() => AssignCaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => AssignCaseRequest._();
  @$core.override
  AssignCaseRequest createEmptyInstance() => AssignCaseRequest._();
  @$core.pragma('dart2js:noInline')
  static AssignCaseRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<AssignCaseRequest>(
          AssignCaseRequest.$_createMessage);
  static AssignCaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);

  /// Moderator to assign. Empty assigns the caller ("take this case").
  @$pb.TagNumber(2)
  $core.String get assigneeId => $_getSZ(1);
  @$pb.TagNumber(2)
  set assigneeId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAssigneeId() => $_has(1);
  @$pb.TagNumber(2)
  void clearAssigneeId() => $_clearField(2);

  /// Clears the assignment instead; `assignee_id` is ignored.
  @$pb.TagNumber(3)
  $core.bool get unassign => $_getBF(2);
  @$pb.TagNumber(3)
  set unassign($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasUnassign() => $_has(2);
  @$pb.TagNumber(3)
  void clearUnassign() => $_clearField(3);
}

class AssignCaseResponse extends $pb.GeneratedMessage {
  factory AssignCaseResponse({
    ModerationCase? moderationCase,
  }) {
    final result = AssignCaseResponse._();
    if (moderationCase != null) result.moderationCase = moderationCase;
    return result;
  }

  AssignCaseResponse._();

  factory AssignCaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignCaseResponse()..mergeFromBuffer(data, registry);
  factory AssignCaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AssignCaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AssignCaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: AssignCaseResponse.$_createMessage)
    ..aOM<ModerationCase>(1, _omitFieldNames ? '' : 'moderationCase',
        subBuilder: ModerationCase.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignCaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AssignCaseResponse copyWith(void Function(AssignCaseResponse) updates) =>
      super.copyWith((message) => updates(message as AssignCaseResponse))
          as AssignCaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AssignCaseResponse() / AssignCaseResponse.new instead')
  static AssignCaseResponse create() => AssignCaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => AssignCaseResponse._();
  @$core.override
  AssignCaseResponse createEmptyInstance() => AssignCaseResponse._();
  @$core.pragma('dart2js:noInline')
  static AssignCaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AssignCaseResponse>(
          AssignCaseResponse.$_createMessage);
  static AssignCaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationCase get moderationCase => $_getN(0);
  @$pb.TagNumber(1)
  set moderationCase(ModerationCase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasModerationCase() => $_has(0);
  @$pb.TagNumber(1)
  void clearModerationCase() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationCase ensureModerationCase() => $_ensure(0);
}

class AddCaseNoteRequest extends $pb.GeneratedMessage {
  factory AddCaseNoteRequest({
    $core.String? caseId,
    $core.String? body,
  }) {
    final result = AddCaseNoteRequest._();
    if (caseId != null) result.caseId = caseId;
    if (body != null) result.body = body;
    return result;
  }

  AddCaseNoteRequest._();

  factory AddCaseNoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCaseNoteRequest()..mergeFromBuffer(data, registry);
  factory AddCaseNoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCaseNoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddCaseNoteRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: AddCaseNoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..aOS(2, _omitFieldNames ? '' : 'body')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCaseNoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCaseNoteRequest copyWith(void Function(AddCaseNoteRequest) updates) =>
      super.copyWith((message) => updates(message as AddCaseNoteRequest))
          as AddCaseNoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AddCaseNoteRequest() / AddCaseNoteRequest.new instead')
  static AddCaseNoteRequest create() => AddCaseNoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddCaseNoteRequest._();
  @$core.override
  AddCaseNoteRequest createEmptyInstance() => AddCaseNoteRequest._();
  @$core.pragma('dart2js:noInline')
  static AddCaseNoteRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddCaseNoteRequest>(
          AddCaseNoteRequest.$_createMessage);
  static AddCaseNoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);

  /// 1-2000 characters.
  @$pb.TagNumber(2)
  $core.String get body => $_getSZ(1);
  @$pb.TagNumber(2)
  set body($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasBody() => $_has(1);
  @$pb.TagNumber(2)
  void clearBody() => $_clearField(2);
}

class AddCaseNoteResponse extends $pb.GeneratedMessage {
  factory AddCaseNoteResponse({
    CaseNote? note,
  }) {
    final result = AddCaseNoteResponse._();
    if (note != null) result.note = note;
    return result;
  }

  AddCaseNoteResponse._();

  factory AddCaseNoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCaseNoteResponse()..mergeFromBuffer(data, registry);
  factory AddCaseNoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddCaseNoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddCaseNoteResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: AddCaseNoteResponse.$_createMessage)
    ..aOM<CaseNote>(1, _omitFieldNames ? '' : 'note',
        subBuilder: CaseNote.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCaseNoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddCaseNoteResponse copyWith(void Function(AddCaseNoteResponse) updates) =>
      super.copyWith((message) => updates(message as AddCaseNoteResponse))
          as AddCaseNoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AddCaseNoteResponse() / AddCaseNoteResponse.new instead')
  static AddCaseNoteResponse create() => AddCaseNoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddCaseNoteResponse._();
  @$core.override
  AddCaseNoteResponse createEmptyInstance() => AddCaseNoteResponse._();
  @$core.pragma('dart2js:noInline')
  static AddCaseNoteResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddCaseNoteResponse>(
          AddCaseNoteResponse.$_createMessage);
  static AddCaseNoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CaseNote get note => $_getN(0);
  @$pb.TagNumber(1)
  set note(CaseNote value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasNote() => $_has(0);
  @$pb.TagNumber(1)
  void clearNote() => $_clearField(1);
  @$pb.TagNumber(1)
  CaseNote ensureNote() => $_ensure(0);
}

class ResolveCaseRequest extends $pb.GeneratedMessage {
  factory ResolveCaseRequest({
    $core.String? caseId,
    ModerationActionKind? action,
    $core.bool? removeContent,
    $core.String? reason,
    $core.String? note,
    $fixnum.Int64? suspensionSeconds,
  }) {
    final result = ResolveCaseRequest._();
    if (caseId != null) result.caseId = caseId;
    if (action != null) result.action = action;
    if (removeContent != null) result.removeContent = removeContent;
    if (reason != null) result.reason = reason;
    if (note != null) result.note = note;
    if (suspensionSeconds != null) result.suspensionSeconds = suspensionSeconds;
    return result;
  }

  ResolveCaseRequest._();

  factory ResolveCaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveCaseRequest()..mergeFromBuffer(data, registry);
  factory ResolveCaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveCaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResolveCaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ResolveCaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..aE<ModerationActionKind>(2, _omitFieldNames ? '' : 'action',
        enumValues: ModerationActionKind.values)
    ..aOB(3, _omitFieldNames ? '' : 'removeContent')
    ..aOS(4, _omitFieldNames ? '' : 'reason')
    ..aOS(5, _omitFieldNames ? '' : 'note')
    ..aInt64(6, _omitFieldNames ? '' : 'suspensionSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveCaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveCaseRequest copyWith(void Function(ResolveCaseRequest) updates) =>
      super.copyWith((message) => updates(message as ResolveCaseRequest))
          as ResolveCaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ResolveCaseRequest() / ResolveCaseRequest.new instead')
  static ResolveCaseRequest create() => ResolveCaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => ResolveCaseRequest._();
  @$core.override
  ResolveCaseRequest createEmptyInstance() => ResolveCaseRequest._();
  @$core.pragma('dart2js:noInline')
  static ResolveCaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResolveCaseRequest>(
          ResolveCaseRequest.$_createMessage);
  static ResolveCaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);

  /// DISMISS, REMOVE_CONTENT, WARN, SUSPEND or BAN.
  @$pb.TagNumber(2)
  ModerationActionKind get action => $_getN(1);
  @$pb.TagNumber(2)
  set action(ModerationActionKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAction() => $_has(1);
  @$pb.TagNumber(2)
  void clearAction() => $_clearField(2);

  /// Also take the content down when `action` is WARN, SUSPEND or BAN.
  @$pb.TagNumber(3)
  $core.bool get removeContent => $_getBF(2);
  @$pb.TagNumber(3)
  set removeContent($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRemoveContent() => $_has(2);
  @$pb.TagNumber(3)
  void clearRemoveContent() => $_clearField(3);

  /// Shown to the content owner (warning text, takedown or suspension
  /// reason). Required for every action except DISMISS; at most 500 characters.
  @$pb.TagNumber(4)
  $core.String get reason => $_getSZ(3);
  @$pb.TagNumber(4)
  set reason($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReason() => $_has(3);
  @$pb.TagNumber(4)
  void clearReason() => $_clearField(4);

  /// Internal note for the moderation log; at most 2000 characters.
  @$pb.TagNumber(5)
  $core.String get note => $_getSZ(4);
  @$pb.TagNumber(5)
  set note($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasNote() => $_has(4);
  @$pb.TagNumber(5)
  void clearNote() => $_clearField(5);

  /// SUSPEND only: length of the suspension, from 1 hour to 365 days.
  @$pb.TagNumber(6)
  $fixnum.Int64 get suspensionSeconds => $_getI64(5);
  @$pb.TagNumber(6)
  set suspensionSeconds($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSuspensionSeconds() => $_has(5);
  @$pb.TagNumber(6)
  void clearSuspensionSeconds() => $_clearField(6);
}

class ResolveCaseResponse extends $pb.GeneratedMessage {
  factory ResolveCaseResponse({
    ModerationCase? moderationCase,
    $core.Iterable<ModerationAction>? actions,
  }) {
    final result = ResolveCaseResponse._();
    if (moderationCase != null) result.moderationCase = moderationCase;
    if (actions != null) result.actions.addAll(actions);
    return result;
  }

  ResolveCaseResponse._();

  factory ResolveCaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveCaseResponse()..mergeFromBuffer(data, registry);
  factory ResolveCaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ResolveCaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ResolveCaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ResolveCaseResponse.$_createMessage)
    ..aOM<ModerationCase>(1, _omitFieldNames ? '' : 'moderationCase',
        subBuilder: ModerationCase.$_createMessage)
    ..pPM<ModerationAction>(2, _omitFieldNames ? '' : 'actions',
        subBuilder: ModerationAction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveCaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ResolveCaseResponse copyWith(void Function(ResolveCaseResponse) updates) =>
      super.copyWith((message) => updates(message as ResolveCaseResponse))
          as ResolveCaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ResolveCaseResponse() / ResolveCaseResponse.new instead')
  static ResolveCaseResponse create() => ResolveCaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => ResolveCaseResponse._();
  @$core.override
  ResolveCaseResponse createEmptyInstance() => ResolveCaseResponse._();
  @$core.pragma('dart2js:noInline')
  static ResolveCaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ResolveCaseResponse>(
          ResolveCaseResponse.$_createMessage);
  static ResolveCaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationCase get moderationCase => $_getN(0);
  @$pb.TagNumber(1)
  set moderationCase(ModerationCase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasModerationCase() => $_has(0);
  @$pb.TagNumber(1)
  void clearModerationCase() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationCase ensureModerationCase() => $_ensure(0);

  /// The log entries written for this resolution.
  @$pb.TagNumber(2)
  $pb.PbList<ModerationAction> get actions => $_getList(1);
}

class ReopenCaseRequest extends $pb.GeneratedMessage {
  factory ReopenCaseRequest({
    $core.String? caseId,
    $core.String? note,
  }) {
    final result = ReopenCaseRequest._();
    if (caseId != null) result.caseId = caseId;
    if (note != null) result.note = note;
    return result;
  }

  ReopenCaseRequest._();

  factory ReopenCaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenCaseRequest()..mergeFromBuffer(data, registry);
  factory ReopenCaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenCaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReopenCaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ReopenCaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'caseId')
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenCaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenCaseRequest copyWith(void Function(ReopenCaseRequest) updates) =>
      super.copyWith((message) => updates(message as ReopenCaseRequest))
          as ReopenCaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReopenCaseRequest() / ReopenCaseRequest.new instead')
  static ReopenCaseRequest create() => ReopenCaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReopenCaseRequest._();
  @$core.override
  ReopenCaseRequest createEmptyInstance() => ReopenCaseRequest._();
  @$core.pragma('dart2js:noInline')
  static ReopenCaseRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ReopenCaseRequest>(
          ReopenCaseRequest.$_createMessage);
  static ReopenCaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get caseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set caseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearCaseId() => $_clearField(1);

  /// Why the case is reopened; kept as an internal note. At most 2000 characters.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
}

class ReopenCaseResponse extends $pb.GeneratedMessage {
  factory ReopenCaseResponse({
    ModerationCase? moderationCase,
  }) {
    final result = ReopenCaseResponse._();
    if (moderationCase != null) result.moderationCase = moderationCase;
    return result;
  }

  ReopenCaseResponse._();

  factory ReopenCaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenCaseResponse()..mergeFromBuffer(data, registry);
  factory ReopenCaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReopenCaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReopenCaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ReopenCaseResponse.$_createMessage)
    ..aOM<ModerationCase>(1, _omitFieldNames ? '' : 'moderationCase',
        subBuilder: ModerationCase.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenCaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReopenCaseResponse copyWith(void Function(ReopenCaseResponse) updates) =>
      super.copyWith((message) => updates(message as ReopenCaseResponse))
          as ReopenCaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ReopenCaseResponse() / ReopenCaseResponse.new instead')
  static ReopenCaseResponse create() => ReopenCaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReopenCaseResponse._();
  @$core.override
  ReopenCaseResponse createEmptyInstance() => ReopenCaseResponse._();
  @$core.pragma('dart2js:noInline')
  static ReopenCaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReopenCaseResponse>(
          ReopenCaseResponse.$_createMessage);
  static ReopenCaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationCase get moderationCase => $_getN(0);
  @$pb.TagNumber(1)
  set moderationCase(ModerationCase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasModerationCase() => $_has(0);
  @$pb.TagNumber(1)
  void clearModerationCase() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationCase ensureModerationCase() => $_ensure(0);
}

class TakedownContentRequest extends $pb.GeneratedMessage {
  factory TakedownContentRequest({
    $0.SubjectRef? subject,
    $core.String? reason,
    $core.String? note,
  }) {
    final result = TakedownContentRequest._();
    if (subject != null) result.subject = subject;
    if (reason != null) result.reason = reason;
    if (note != null) result.note = note;
    return result;
  }

  TakedownContentRequest._();

  factory TakedownContentRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TakedownContentRequest()..mergeFromBuffer(data, registry);
  factory TakedownContentRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TakedownContentRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TakedownContentRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: TakedownContentRequest.$_createMessage)
    ..aOM<$0.SubjectRef>(1, _omitFieldNames ? '' : 'subject',
        subBuilder: $0.SubjectRef.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aOS(3, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TakedownContentRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TakedownContentRequest copyWith(
          void Function(TakedownContentRequest) updates) =>
      super.copyWith((message) => updates(message as TakedownContentRequest))
          as TakedownContentRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TakedownContentRequest() / TakedownContentRequest.new instead')
  static TakedownContentRequest create() => TakedownContentRequest._();
  static $pb.GeneratedMessage $_createMessage() => TakedownContentRequest._();
  @$core.override
  TakedownContentRequest createEmptyInstance() => TakedownContentRequest._();
  @$core.pragma('dart2js:noInline')
  static TakedownContentRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TakedownContentRequest>(
          TakedownContentRequest.$_createMessage);
  static TakedownContentRequest? _defaultInstance;

  /// The content to remove. `id` is its UUID or, for shareable content, its
  /// short ID. `SUBJECT_TYPE_USER` is rejected: suspend the account instead.
  @$pb.TagNumber(1)
  $0.SubjectRef get subject => $_getN(0);
  @$pb.TagNumber(1)
  set subject($0.SubjectRef value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSubject() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubject() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.SubjectRef ensureSubject() => $_ensure(0);

  /// Shown to the owner; 1-500 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// Internal note; at most 2000 characters.
  @$pb.TagNumber(3)
  $core.String get note => $_getSZ(2);
  @$pb.TagNumber(3)
  set note($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNote() => $_has(2);
  @$pb.TagNumber(3)
  void clearNote() => $_clearField(3);
}

class TakedownContentResponse extends $pb.GeneratedMessage {
  factory TakedownContentResponse({
    ModerationAction? action,
    ModerationCase? resolvedCase,
  }) {
    final result = TakedownContentResponse._();
    if (action != null) result.action = action;
    if (resolvedCase != null) result.resolvedCase = resolvedCase;
    return result;
  }

  TakedownContentResponse._();

  factory TakedownContentResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TakedownContentResponse()..mergeFromBuffer(data, registry);
  factory TakedownContentResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TakedownContentResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TakedownContentResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: TakedownContentResponse.$_createMessage)
    ..aOM<ModerationAction>(1, _omitFieldNames ? '' : 'action',
        subBuilder: ModerationAction.$_createMessage)
    ..aOM<ModerationCase>(2, _omitFieldNames ? '' : 'resolvedCase',
        subBuilder: ModerationCase.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TakedownContentResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TakedownContentResponse copyWith(
          void Function(TakedownContentResponse) updates) =>
      super.copyWith((message) => updates(message as TakedownContentResponse))
          as TakedownContentResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use TakedownContentResponse() / TakedownContentResponse.new instead')
  static TakedownContentResponse create() => TakedownContentResponse._();
  static $pb.GeneratedMessage $_createMessage() => TakedownContentResponse._();
  @$core.override
  TakedownContentResponse createEmptyInstance() => TakedownContentResponse._();
  @$core.pragma('dart2js:noInline')
  static TakedownContentResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TakedownContentResponse>(
          TakedownContentResponse.$_createMessage);
  static TakedownContentResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationAction get action => $_getN(0);
  @$pb.TagNumber(1)
  set action(ModerationAction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAction() => $_has(0);
  @$pb.TagNumber(1)
  void clearAction() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationAction ensureAction() => $_ensure(0);

  /// The open case about this subject that the takedown resolved, if there was one.
  @$pb.TagNumber(2)
  ModerationCase get resolvedCase => $_getN(1);
  @$pb.TagNumber(2)
  set resolvedCase(ModerationCase value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasResolvedCase() => $_has(1);
  @$pb.TagNumber(2)
  void clearResolvedCase() => $_clearField(2);
  @$pb.TagNumber(2)
  ModerationCase ensureResolvedCase() => $_ensure(1);
}

class ListModerationActionsRequest extends $pb.GeneratedMessage {
  factory ListModerationActionsRequest({
    $0.PageRequest? page,
    $core.String? userId,
    $core.String? moderatorId,
    ModerationActionKind? kind,
    $core.String? caseId,
  }) {
    final result = ListModerationActionsRequest._();
    if (page != null) result.page = page;
    if (userId != null) result.userId = userId;
    if (moderatorId != null) result.moderatorId = moderatorId;
    if (kind != null) result.kind = kind;
    if (caseId != null) result.caseId = caseId;
    return result;
  }

  ListModerationActionsRequest._();

  factory ListModerationActionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationActionsRequest()..mergeFromBuffer(data, registry);
  factory ListModerationActionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationActionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListModerationActionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListModerationActionsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOS(3, _omitFieldNames ? '' : 'moderatorId')
    ..aE<ModerationActionKind>(4, _omitFieldNames ? '' : 'kind',
        enumValues: ModerationActionKind.values)
    ..aOS(5, _omitFieldNames ? '' : 'caseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationActionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationActionsRequest copyWith(
          void Function(ListModerationActionsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListModerationActionsRequest))
          as ListModerationActionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListModerationActionsRequest() / ListModerationActionsRequest.new instead')
  static ListModerationActionsRequest create() =>
      ListModerationActionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListModerationActionsRequest._();
  @$core.override
  ListModerationActionsRequest createEmptyInstance() =>
      ListModerationActionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListModerationActionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListModerationActionsRequest>(
          ListModerationActionsRequest.$_createMessage);
  static ListModerationActionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// Only actions against this account (its moderation history).
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  /// Only actions taken by this staff member.
  @$pb.TagNumber(3)
  $core.String get moderatorId => $_getSZ(2);
  @$pb.TagNumber(3)
  set moderatorId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasModeratorId() => $_has(2);
  @$pb.TagNumber(3)
  void clearModeratorId() => $_clearField(3);

  /// Only actions of this kind.
  @$pb.TagNumber(4)
  ModerationActionKind get kind => $_getN(3);
  @$pb.TagNumber(4)
  set kind(ModerationActionKind value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasKind() => $_has(3);
  @$pb.TagNumber(4)
  void clearKind() => $_clearField(4);

  /// Only actions belonging to this case.
  @$pb.TagNumber(5)
  $core.String get caseId => $_getSZ(4);
  @$pb.TagNumber(5)
  set caseId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCaseId() => $_has(4);
  @$pb.TagNumber(5)
  void clearCaseId() => $_clearField(5);
}

class ListModerationActionsResponse extends $pb.GeneratedMessage {
  factory ListModerationActionsResponse({
    $core.Iterable<ModerationAction>? actions,
    $0.PageInfo? page,
  }) {
    final result = ListModerationActionsResponse._();
    if (actions != null) result.actions.addAll(actions);
    if (page != null) result.page = page;
    return result;
  }

  ListModerationActionsResponse._();

  factory ListModerationActionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationActionsResponse()..mergeFromBuffer(data, registry);
  factory ListModerationActionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListModerationActionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListModerationActionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListModerationActionsResponse.$_createMessage)
    ..pPM<ModerationAction>(1, _omitFieldNames ? '' : 'actions',
        subBuilder: ModerationAction.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationActionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListModerationActionsResponse copyWith(
          void Function(ListModerationActionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListModerationActionsResponse))
          as ListModerationActionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListModerationActionsResponse() / ListModerationActionsResponse.new instead')
  static ListModerationActionsResponse create() =>
      ListModerationActionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListModerationActionsResponse._();
  @$core.override
  ListModerationActionsResponse createEmptyInstance() =>
      ListModerationActionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListModerationActionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListModerationActionsResponse>(
          ListModerationActionsResponse.$_createMessage);
  static ListModerationActionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ModerationAction> get actions => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

/// A suspension or ban currently in force.
class Suspension extends $pb.GeneratedMessage {
  factory Suspension({
    $core.String? id,
    $core.String? reason,
    $0.UserSummary? moderator,
    $1.Timestamp? startedAt,
    $1.Timestamp? expiresAt,
    $core.bool? permanent,
    $core.String? caseId,
  }) {
    final result = Suspension._();
    if (id != null) result.id = id;
    if (reason != null) result.reason = reason;
    if (moderator != null) result.moderator = moderator;
    if (startedAt != null) result.startedAt = startedAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    if (permanent != null) result.permanent = permanent;
    if (caseId != null) result.caseId = caseId;
    return result;
  }

  Suspension._();

  factory Suspension.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Suspension()..mergeFromBuffer(data, registry);
  factory Suspension.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Suspension()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Suspension',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: Suspension.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'moderator',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'startedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'permanent')
    ..aOS(7, _omitFieldNames ? '' : 'caseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Suspension clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Suspension copyWith(void Function(Suspension) updates) =>
      super.copyWith((message) => updates(message as Suspension)) as Suspension;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Suspension() / Suspension.new instead')
  static Suspension create() => Suspension._();
  static $pb.GeneratedMessage $_createMessage() => Suspension._();
  @$core.override
  Suspension createEmptyInstance() => Suspension._();
  @$core.pragma('dart2js:noInline')
  static Suspension getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Suspension>(Suspension.$_createMessage);
  static Suspension? _defaultInstance;

  /// Empty when the account was suspended outside the admin console.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Reason given to the user.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// Staff member who imposed it; unset when unknown or deleted.
  @$pb.TagNumber(3)
  $0.UserSummary get moderator => $_getN(2);
  @$pb.TagNumber(3)
  set moderator($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasModerator() => $_has(2);
  @$pb.TagNumber(3)
  void clearModerator() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureModerator() => $_ensure(2);

  @$pb.TagNumber(4)
  $1.Timestamp get startedAt => $_getN(3);
  @$pb.TagNumber(4)
  set startedAt($1.Timestamp value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasStartedAt() => $_has(3);
  @$pb.TagNumber(4)
  void clearStartedAt() => $_clearField(4);
  @$pb.TagNumber(4)
  $1.Timestamp ensureStartedAt() => $_ensure(3);

  /// When it is lifted automatically. Unset for a permanent ban.
  @$pb.TagNumber(5)
  $1.Timestamp get expiresAt => $_getN(4);
  @$pb.TagNumber(5)
  set expiresAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasExpiresAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearExpiresAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureExpiresAt() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.bool get permanent => $_getBF(5);
  @$pb.TagNumber(6)
  set permanent($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPermanent() => $_has(5);
  @$pb.TagNumber(6)
  void clearPermanent() => $_clearField(6);

  /// The case that led to it; empty for direct suspensions, and for a case
  /// about an anonymous post (it would say who wrote it).
  @$pb.TagNumber(7)
  $core.String get caseId => $_getSZ(6);
  @$pb.TagNumber(7)
  set caseId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCaseId() => $_has(6);
  @$pb.TagNumber(7)
  void clearCaseId() => $_clearField(7);
}

/// An account as staff see it.
class AdminUser extends $pb.GeneratedMessage {
  factory AdminUser({
    $0.UserSummary? user,
    $core.String? email,
    $core.bool? emailVerified,
    $core.Iterable<$core.String>? roles,
    AccountState? state,
    Suspension? suspension,
    $1.Timestamp? createdAt,
    $1.Timestamp? deletionScheduledAt,
    $1.Timestamp? deletedAt,
    $1.Timestamp? lastActiveAt,
    $core.int? activeSessionCount,
    $core.String? locale,
  }) {
    final result = AdminUser._();
    if (user != null) result.user = user;
    if (email != null) result.email = email;
    if (emailVerified != null) result.emailVerified = emailVerified;
    if (roles != null) result.roles.addAll(roles);
    if (state != null) result.state = state;
    if (suspension != null) result.suspension = suspension;
    if (createdAt != null) result.createdAt = createdAt;
    if (deletionScheduledAt != null)
      result.deletionScheduledAt = deletionScheduledAt;
    if (deletedAt != null) result.deletedAt = deletedAt;
    if (lastActiveAt != null) result.lastActiveAt = lastActiveAt;
    if (activeSessionCount != null)
      result.activeSessionCount = activeSessionCount;
    if (locale != null) result.locale = locale;
    return result;
  }

  AdminUser._();

  factory AdminUser.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AdminUser()..mergeFromBuffer(data, registry);
  factory AdminUser.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AdminUser()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AdminUser',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: AdminUser.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'email')
    ..aOB(3, _omitFieldNames ? '' : 'emailVerified')
    ..pPS(4, _omitFieldNames ? '' : 'roles')
    ..aE<AccountState>(5, _omitFieldNames ? '' : 'state',
        enumValues: AccountState.values)
    ..aOM<Suspension>(6, _omitFieldNames ? '' : 'suspension',
        subBuilder: Suspension.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'deletionScheduledAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'deletedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'lastActiveAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(11, _omitFieldNames ? '' : 'activeSessionCount')
    ..aOS(12, _omitFieldNames ? '' : 'locale')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AdminUser clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AdminUser copyWith(void Function(AdminUser) updates) =>
      super.copyWith((message) => updates(message as AdminUser)) as AdminUser;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AdminUser() / AdminUser.new instead')
  static AdminUser create() => AdminUser._();
  static $pb.GeneratedMessage $_createMessage() => AdminUser._();
  @$core.override
  AdminUser createEmptyInstance() => AdminUser._();
  @$core.pragma('dart2js:noInline')
  static AdminUser getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AdminUser>(AdminUser.$_createMessage);
  static AdminUser? _defaultInstance;

  /// A placeholder with `deleted = true` once the account is erased.
  @$pb.TagNumber(1)
  $0.UserSummary get user => $_getN(0);
  @$pb.TagNumber(1)
  set user($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get email => $_getSZ(1);
  @$pb.TagNumber(2)
  set email($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmail() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmail() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get emailVerified => $_getBF(2);
  @$pb.TagNumber(3)
  set emailVerified($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmailVerified() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmailVerified() => $_clearField(3);

  /// `admin`, `moderator`, `staff`.
  @$pb.TagNumber(4)
  $pb.PbList<$core.String> get roles => $_getList(3);

  @$pb.TagNumber(5)
  AccountState get state => $_getN(4);
  @$pb.TagNumber(5)
  set state(AccountState value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasState() => $_has(4);
  @$pb.TagNumber(5)
  void clearState() => $_clearField(5);

  /// Set while `state` is SUSPENDED.
  @$pb.TagNumber(6)
  Suspension get suspension => $_getN(5);
  @$pb.TagNumber(6)
  set suspension(Suspension value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasSuspension() => $_has(5);
  @$pb.TagNumber(6)
  void clearSuspension() => $_clearField(6);
  @$pb.TagNumber(6)
  Suspension ensureSuspension() => $_ensure(5);

  @$pb.TagNumber(7)
  $1.Timestamp get createdAt => $_getN(6);
  @$pb.TagNumber(7)
  set createdAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasCreatedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearCreatedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureCreatedAt() => $_ensure(6);

  /// When the account will be erased, while deletion is scheduled.
  @$pb.TagNumber(8)
  $1.Timestamp get deletionScheduledAt => $_getN(7);
  @$pb.TagNumber(8)
  set deletionScheduledAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasDeletionScheduledAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearDeletionScheduledAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureDeletionScheduledAt() => $_ensure(7);

  @$pb.TagNumber(9)
  $1.Timestamp get deletedAt => $_getN(8);
  @$pb.TagNumber(9)
  set deletedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasDeletedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearDeletedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensureDeletedAt() => $_ensure(8);

  /// Latest activity of any signed-in device; unset when there is none.
  @$pb.TagNumber(10)
  $1.Timestamp get lastActiveAt => $_getN(9);
  @$pb.TagNumber(10)
  set lastActiveAt($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasLastActiveAt() => $_has(9);
  @$pb.TagNumber(10)
  void clearLastActiveAt() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureLastActiveAt() => $_ensure(9);

  /// Devices currently signed in.
  @$pb.TagNumber(11)
  $core.int get activeSessionCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set activeSessionCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasActiveSessionCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearActiveSessionCount() => $_clearField(11);

  /// Preferred language (BCP 47).
  @$pb.TagNumber(12)
  $core.String get locale => $_getSZ(11);
  @$pb.TagNumber(12)
  set locale($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasLocale() => $_has(11);
  @$pb.TagNumber(12)
  void clearLocale() => $_clearField(12);
}

class SearchUsersRequest extends $pb.GeneratedMessage {
  factory SearchUsersRequest({
    $0.PageRequest? page,
    $core.String? query,
    AccountState? state,
    $core.String? role,
    $core.bool? verifiedOnly,
  }) {
    final result = SearchUsersRequest._();
    if (page != null) result.page = page;
    if (query != null) result.query = query;
    if (state != null) result.state = state;
    if (role != null) result.role = role;
    if (verifiedOnly != null) result.verifiedOnly = verifiedOnly;
    return result;
  }

  SearchUsersRequest._();

  factory SearchUsersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersRequest()..mergeFromBuffer(data, registry);
  factory SearchUsersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchUsersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SearchUsersRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..aE<AccountState>(3, _omitFieldNames ? '' : 'state',
        enumValues: AccountState.values)
    ..aOS(4, _omitFieldNames ? '' : 'role')
    ..aOB(5, _omitFieldNames ? '' : 'verifiedOnly')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersRequest copyWith(void Function(SearchUsersRequest) updates) =>
      super.copyWith((message) => updates(message as SearchUsersRequest))
          as SearchUsersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SearchUsersRequest() / SearchUsersRequest.new instead')
  static SearchUsersRequest create() => SearchUsersRequest._();
  static $pb.GeneratedMessage $_createMessage() => SearchUsersRequest._();
  @$core.override
  SearchUsersRequest createEmptyInstance() => SearchUsersRequest._();
  @$core.pragma('dart2js:noInline')
  static SearchUsersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchUsersRequest>(
          SearchUsersRequest.$_createMessage);
  static SearchUsersRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// A user ID, an email address (or its beginning), or part of a handle or
  /// display name. At most 100 characters; empty lists the newest accounts.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);

  /// Only accounts in this state.
  @$pb.TagNumber(3)
  AccountState get state => $_getN(2);
  @$pb.TagNumber(3)
  set state(AccountState value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasState() => $_has(2);
  @$pb.TagNumber(3)
  void clearState() => $_clearField(3);

  /// Only accounts holding this role (`admin`, `moderator`, `staff`).
  @$pb.TagNumber(4)
  $core.String get role => $_getSZ(3);
  @$pb.TagNumber(4)
  set role($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRole() => $_has(3);
  @$pb.TagNumber(4)
  void clearRole() => $_clearField(4);

  /// Only accounts with the verified badge.
  @$pb.TagNumber(5)
  $core.bool get verifiedOnly => $_getBF(4);
  @$pb.TagNumber(5)
  set verifiedOnly($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasVerifiedOnly() => $_has(4);
  @$pb.TagNumber(5)
  void clearVerifiedOnly() => $_clearField(5);
}

class SearchUsersResponse extends $pb.GeneratedMessage {
  factory SearchUsersResponse({
    $core.Iterable<AdminUser>? users,
    $0.PageInfo? page,
  }) {
    final result = SearchUsersResponse._();
    if (users != null) result.users.addAll(users);
    if (page != null) result.page = page;
    return result;
  }

  SearchUsersResponse._();

  factory SearchUsersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersResponse()..mergeFromBuffer(data, registry);
  factory SearchUsersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SearchUsersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SearchUsersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SearchUsersResponse.$_createMessage)
    ..pPM<AdminUser>(1, _omitFieldNames ? '' : 'users',
        subBuilder: AdminUser.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SearchUsersResponse copyWith(void Function(SearchUsersResponse) updates) =>
      super.copyWith((message) => updates(message as SearchUsersResponse))
          as SearchUsersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SearchUsersResponse() / SearchUsersResponse.new instead')
  static SearchUsersResponse create() => SearchUsersResponse._();
  static $pb.GeneratedMessage $_createMessage() => SearchUsersResponse._();
  @$core.override
  SearchUsersResponse createEmptyInstance() => SearchUsersResponse._();
  @$core.pragma('dart2js:noInline')
  static SearchUsersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SearchUsersResponse>(
          SearchUsersResponse.$_createMessage);
  static SearchUsersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AdminUser> get users => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class GetUserRequest extends $pb.GeneratedMessage {
  factory GetUserRequest({
    $core.String? userId,
  }) {
    final result = GetUserRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetUserRequest._();

  factory GetUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserRequest()..mergeFromBuffer(data, registry);
  factory GetUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserRequest copyWith(void Function(GetUserRequest) updates) =>
      super.copyWith((message) => updates(message as GetUserRequest))
          as GetUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetUserRequest() / GetUserRequest.new instead')
  static GetUserRequest create() => GetUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUserRequest._();
  @$core.override
  GetUserRequest createEmptyInstance() => GetUserRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUserRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetUserRequest>(
          GetUserRequest.$_createMessage);
  static GetUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetUserResponse extends $pb.GeneratedMessage {
  factory GetUserResponse({
    AdminUser? user,
    UserModerationSummary? moderation,
    $core.Iterable<ModerationAction>? recentActions,
  }) {
    final result = GetUserResponse._();
    if (user != null) result.user = user;
    if (moderation != null) result.moderation = moderation;
    if (recentActions != null) result.recentActions.addAll(recentActions);
    return result;
  }

  GetUserResponse._();

  factory GetUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserResponse()..mergeFromBuffer(data, registry);
  factory GetUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetUserResponse.$_createMessage)
    ..aOM<AdminUser>(1, _omitFieldNames ? '' : 'user',
        subBuilder: AdminUser.$_createMessage)
    ..aOM<UserModerationSummary>(2, _omitFieldNames ? '' : 'moderation',
        subBuilder: UserModerationSummary.$_createMessage)
    ..pPM<ModerationAction>(3, _omitFieldNames ? '' : 'recentActions',
        subBuilder: ModerationAction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserResponse copyWith(void Function(GetUserResponse) updates) =>
      super.copyWith((message) => updates(message as GetUserResponse))
          as GetUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetUserResponse() / GetUserResponse.new instead')
  static GetUserResponse create() => GetUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUserResponse._();
  @$core.override
  GetUserResponse createEmptyInstance() => GetUserResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUserResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetUserResponse>(
          GetUserResponse.$_createMessage);
  static GetUserResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AdminUser get user => $_getN(0);
  @$pb.TagNumber(1)
  set user(AdminUser value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  AdminUser ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  UserModerationSummary get moderation => $_getN(1);
  @$pb.TagNumber(2)
  set moderation(UserModerationSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasModeration() => $_has(1);
  @$pb.TagNumber(2)
  void clearModeration() => $_clearField(2);
  @$pb.TagNumber(2)
  UserModerationSummary ensureModeration() => $_ensure(1);

  /// The 10 latest moderation actions against the account; the full history
  /// is ModerationService.ListModerationActions with `user_id`.
  @$pb.TagNumber(3)
  $pb.PbList<ModerationAction> get recentActions => $_getList(2);
}

class WarnUserRequest extends $pb.GeneratedMessage {
  factory WarnUserRequest({
    $core.String? userId,
    $core.String? reason,
    $core.String? note,
  }) {
    final result = WarnUserRequest._();
    if (userId != null) result.userId = userId;
    if (reason != null) result.reason = reason;
    if (note != null) result.note = note;
    return result;
  }

  WarnUserRequest._();

  factory WarnUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WarnUserRequest()..mergeFromBuffer(data, registry);
  factory WarnUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WarnUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WarnUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: WarnUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aOS(3, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WarnUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WarnUserRequest copyWith(void Function(WarnUserRequest) updates) =>
      super.copyWith((message) => updates(message as WarnUserRequest))
          as WarnUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WarnUserRequest() / WarnUserRequest.new instead')
  static WarnUserRequest create() => WarnUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => WarnUserRequest._();
  @$core.override
  WarnUserRequest createEmptyInstance() => WarnUserRequest._();
  @$core.pragma('dart2js:noInline')
  static WarnUserRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<WarnUserRequest>(
          WarnUserRequest.$_createMessage);
  static WarnUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// The warning shown to the user; 1-500 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// Internal note; at most 2000 characters.
  @$pb.TagNumber(3)
  $core.String get note => $_getSZ(2);
  @$pb.TagNumber(3)
  set note($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNote() => $_has(2);
  @$pb.TagNumber(3)
  void clearNote() => $_clearField(3);
}

class WarnUserResponse extends $pb.GeneratedMessage {
  factory WarnUserResponse({
    ModerationAction? action,
  }) {
    final result = WarnUserResponse._();
    if (action != null) result.action = action;
    return result;
  }

  WarnUserResponse._();

  factory WarnUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WarnUserResponse()..mergeFromBuffer(data, registry);
  factory WarnUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WarnUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WarnUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: WarnUserResponse.$_createMessage)
    ..aOM<ModerationAction>(1, _omitFieldNames ? '' : 'action',
        subBuilder: ModerationAction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WarnUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WarnUserResponse copyWith(void Function(WarnUserResponse) updates) =>
      super.copyWith((message) => updates(message as WarnUserResponse))
          as WarnUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WarnUserResponse() / WarnUserResponse.new instead')
  static WarnUserResponse create() => WarnUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => WarnUserResponse._();
  @$core.override
  WarnUserResponse createEmptyInstance() => WarnUserResponse._();
  @$core.pragma('dart2js:noInline')
  static WarnUserResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<WarnUserResponse>(
          WarnUserResponse.$_createMessage);
  static WarnUserResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ModerationAction get action => $_getN(0);
  @$pb.TagNumber(1)
  set action(ModerationAction value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAction() => $_has(0);
  @$pb.TagNumber(1)
  void clearAction() => $_clearField(1);
  @$pb.TagNumber(1)
  ModerationAction ensureAction() => $_ensure(0);
}

class SuspendUserRequest extends $pb.GeneratedMessage {
  factory SuspendUserRequest({
    $core.String? userId,
    $core.String? reason,
    $core.String? note,
    $core.bool? permanent,
    $fixnum.Int64? suspensionSeconds,
  }) {
    final result = SuspendUserRequest._();
    if (userId != null) result.userId = userId;
    if (reason != null) result.reason = reason;
    if (note != null) result.note = note;
    if (permanent != null) result.permanent = permanent;
    if (suspensionSeconds != null) result.suspensionSeconds = suspensionSeconds;
    return result;
  }

  SuspendUserRequest._();

  factory SuspendUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuspendUserRequest()..mergeFromBuffer(data, registry);
  factory SuspendUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuspendUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuspendUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SuspendUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..aOS(3, _omitFieldNames ? '' : 'note')
    ..aOB(4, _omitFieldNames ? '' : 'permanent')
    ..aInt64(5, _omitFieldNames ? '' : 'suspensionSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuspendUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuspendUserRequest copyWith(void Function(SuspendUserRequest) updates) =>
      super.copyWith((message) => updates(message as SuspendUserRequest))
          as SuspendUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SuspendUserRequest() / SuspendUserRequest.new instead')
  static SuspendUserRequest create() => SuspendUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => SuspendUserRequest._();
  @$core.override
  SuspendUserRequest createEmptyInstance() => SuspendUserRequest._();
  @$core.pragma('dart2js:noInline')
  static SuspendUserRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuspendUserRequest>(
          SuspendUserRequest.$_createMessage);
  static SuspendUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Shown to the user; 1-500 characters.
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);

  /// Internal note; at most 2000 characters.
  @$pb.TagNumber(3)
  $core.String get note => $_getSZ(2);
  @$pb.TagNumber(3)
  set note($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNote() => $_has(2);
  @$pb.TagNumber(3)
  void clearNote() => $_clearField(3);

  /// Ban permanently. Exactly one of `permanent` and `suspension_seconds` must be set.
  @$pb.TagNumber(4)
  $core.bool get permanent => $_getBF(3);
  @$pb.TagNumber(4)
  set permanent($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPermanent() => $_has(3);
  @$pb.TagNumber(4)
  void clearPermanent() => $_clearField(4);

  /// Length of a timed suspension, from 1 hour to 365 days.
  @$pb.TagNumber(5)
  $fixnum.Int64 get suspensionSeconds => $_getI64(4);
  @$pb.TagNumber(5)
  set suspensionSeconds($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSuspensionSeconds() => $_has(4);
  @$pb.TagNumber(5)
  void clearSuspensionSeconds() => $_clearField(5);
}

class SuspendUserResponse extends $pb.GeneratedMessage {
  factory SuspendUserResponse({
    AdminUser? user,
    ModerationAction? action,
  }) {
    final result = SuspendUserResponse._();
    if (user != null) result.user = user;
    if (action != null) result.action = action;
    return result;
  }

  SuspendUserResponse._();

  factory SuspendUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuspendUserResponse()..mergeFromBuffer(data, registry);
  factory SuspendUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SuspendUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SuspendUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SuspendUserResponse.$_createMessage)
    ..aOM<AdminUser>(1, _omitFieldNames ? '' : 'user',
        subBuilder: AdminUser.$_createMessage)
    ..aOM<ModerationAction>(2, _omitFieldNames ? '' : 'action',
        subBuilder: ModerationAction.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuspendUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SuspendUserResponse copyWith(void Function(SuspendUserResponse) updates) =>
      super.copyWith((message) => updates(message as SuspendUserResponse))
          as SuspendUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SuspendUserResponse() / SuspendUserResponse.new instead')
  static SuspendUserResponse create() => SuspendUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => SuspendUserResponse._();
  @$core.override
  SuspendUserResponse createEmptyInstance() => SuspendUserResponse._();
  @$core.pragma('dart2js:noInline')
  static SuspendUserResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SuspendUserResponse>(
          SuspendUserResponse.$_createMessage);
  static SuspendUserResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AdminUser get user => $_getN(0);
  @$pb.TagNumber(1)
  set user(AdminUser value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  AdminUser ensureUser() => $_ensure(0);

  @$pb.TagNumber(2)
  ModerationAction get action => $_getN(1);
  @$pb.TagNumber(2)
  set action(ModerationAction value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAction() => $_has(1);
  @$pb.TagNumber(2)
  void clearAction() => $_clearField(2);
  @$pb.TagNumber(2)
  ModerationAction ensureAction() => $_ensure(1);
}

class UnsuspendUserRequest extends $pb.GeneratedMessage {
  factory UnsuspendUserRequest({
    $core.String? userId,
    $core.String? note,
  }) {
    final result = UnsuspendUserRequest._();
    if (userId != null) result.userId = userId;
    if (note != null) result.note = note;
    return result;
  }

  UnsuspendUserRequest._();

  factory UnsuspendUserRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsuspendUserRequest()..mergeFromBuffer(data, registry);
  factory UnsuspendUserRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsuspendUserRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsuspendUserRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UnsuspendUserRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsuspendUserRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsuspendUserRequest copyWith(void Function(UnsuspendUserRequest) updates) =>
      super.copyWith((message) => updates(message as UnsuspendUserRequest))
          as UnsuspendUserRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnsuspendUserRequest() / UnsuspendUserRequest.new instead')
  static UnsuspendUserRequest create() => UnsuspendUserRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnsuspendUserRequest._();
  @$core.override
  UnsuspendUserRequest createEmptyInstance() => UnsuspendUserRequest._();
  @$core.pragma('dart2js:noInline')
  static UnsuspendUserRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsuspendUserRequest>(
          UnsuspendUserRequest.$_createMessage);
  static UnsuspendUserRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Why the suspension is lifted (internal); at most 2000 characters.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
}

class UnsuspendUserResponse extends $pb.GeneratedMessage {
  factory UnsuspendUserResponse({
    AdminUser? user,
  }) {
    final result = UnsuspendUserResponse._();
    if (user != null) result.user = user;
    return result;
  }

  UnsuspendUserResponse._();

  factory UnsuspendUserResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsuspendUserResponse()..mergeFromBuffer(data, registry);
  factory UnsuspendUserResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnsuspendUserResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnsuspendUserResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UnsuspendUserResponse.$_createMessage)
    ..aOM<AdminUser>(1, _omitFieldNames ? '' : 'user',
        subBuilder: AdminUser.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsuspendUserResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnsuspendUserResponse copyWith(
          void Function(UnsuspendUserResponse) updates) =>
      super.copyWith((message) => updates(message as UnsuspendUserResponse))
          as UnsuspendUserResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnsuspendUserResponse() / UnsuspendUserResponse.new instead')
  static UnsuspendUserResponse create() => UnsuspendUserResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnsuspendUserResponse._();
  @$core.override
  UnsuspendUserResponse createEmptyInstance() => UnsuspendUserResponse._();
  @$core.pragma('dart2js:noInline')
  static UnsuspendUserResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnsuspendUserResponse>(
          UnsuspendUserResponse.$_createMessage);
  static UnsuspendUserResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AdminUser get user => $_getN(0);
  @$pb.TagNumber(1)
  set user(AdminUser value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  AdminUser ensureUser() => $_ensure(0);
}

class SetUserVerifiedRequest extends $pb.GeneratedMessage {
  factory SetUserVerifiedRequest({
    $core.String? userId,
    $core.bool? verified,
    $core.String? note,
  }) {
    final result = SetUserVerifiedRequest._();
    if (userId != null) result.userId = userId;
    if (verified != null) result.verified = verified;
    if (note != null) result.note = note;
    return result;
  }

  SetUserVerifiedRequest._();

  factory SetUserVerifiedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserVerifiedRequest()..mergeFromBuffer(data, registry);
  factory SetUserVerifiedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserVerifiedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetUserVerifiedRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SetUserVerifiedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'verified')
    ..aOS(3, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserVerifiedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserVerifiedRequest copyWith(
          void Function(SetUserVerifiedRequest) updates) =>
      super.copyWith((message) => updates(message as SetUserVerifiedRequest))
          as SetUserVerifiedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetUserVerifiedRequest() / SetUserVerifiedRequest.new instead')
  static SetUserVerifiedRequest create() => SetUserVerifiedRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetUserVerifiedRequest._();
  @$core.override
  SetUserVerifiedRequest createEmptyInstance() => SetUserVerifiedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetUserVerifiedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetUserVerifiedRequest>(
          SetUserVerifiedRequest.$_createMessage);
  static SetUserVerifiedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get verified => $_getBF(1);
  @$pb.TagNumber(2)
  set verified($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasVerified() => $_has(1);
  @$pb.TagNumber(2)
  void clearVerified() => $_clearField(2);

  /// Internal note for the audit log; at most 2000 characters.
  @$pb.TagNumber(3)
  $core.String get note => $_getSZ(2);
  @$pb.TagNumber(3)
  set note($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNote() => $_has(2);
  @$pb.TagNumber(3)
  void clearNote() => $_clearField(3);
}

class SetUserVerifiedResponse extends $pb.GeneratedMessage {
  factory SetUserVerifiedResponse({
    AdminUser? user,
  }) {
    final result = SetUserVerifiedResponse._();
    if (user != null) result.user = user;
    return result;
  }

  SetUserVerifiedResponse._();

  factory SetUserVerifiedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserVerifiedResponse()..mergeFromBuffer(data, registry);
  factory SetUserVerifiedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserVerifiedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetUserVerifiedResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SetUserVerifiedResponse.$_createMessage)
    ..aOM<AdminUser>(1, _omitFieldNames ? '' : 'user',
        subBuilder: AdminUser.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserVerifiedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserVerifiedResponse copyWith(
          void Function(SetUserVerifiedResponse) updates) =>
      super.copyWith((message) => updates(message as SetUserVerifiedResponse))
          as SetUserVerifiedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetUserVerifiedResponse() / SetUserVerifiedResponse.new instead')
  static SetUserVerifiedResponse create() => SetUserVerifiedResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetUserVerifiedResponse._();
  @$core.override
  SetUserVerifiedResponse createEmptyInstance() => SetUserVerifiedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetUserVerifiedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetUserVerifiedResponse>(
          SetUserVerifiedResponse.$_createMessage);
  static SetUserVerifiedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AdminUser get user => $_getN(0);
  @$pb.TagNumber(1)
  set user(AdminUser value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  AdminUser ensureUser() => $_ensure(0);
}

class SetUserRolesRequest extends $pb.GeneratedMessage {
  factory SetUserRolesRequest({
    $core.String? userId,
    $core.Iterable<$core.String>? roles,
    $core.String? note,
  }) {
    final result = SetUserRolesRequest._();
    if (userId != null) result.userId = userId;
    if (roles != null) result.roles.addAll(roles);
    if (note != null) result.note = note;
    return result;
  }

  SetUserRolesRequest._();

  factory SetUserRolesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserRolesRequest()..mergeFromBuffer(data, registry);
  factory SetUserRolesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserRolesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetUserRolesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SetUserRolesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..pPS(2, _omitFieldNames ? '' : 'roles')
    ..aOS(3, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserRolesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserRolesRequest copyWith(void Function(SetUserRolesRequest) updates) =>
      super.copyWith((message) => updates(message as SetUserRolesRequest))
          as SetUserRolesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use SetUserRolesRequest() / SetUserRolesRequest.new instead')
  static SetUserRolesRequest create() => SetUserRolesRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetUserRolesRequest._();
  @$core.override
  SetUserRolesRequest createEmptyInstance() => SetUserRolesRequest._();
  @$core.pragma('dart2js:noInline')
  static SetUserRolesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetUserRolesRequest>(
          SetUserRolesRequest.$_createMessage);
  static SetUserRolesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// The complete new set: any of `admin`, `moderator`, `staff`. Empty removes every role.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get roles => $_getList(1);

  /// Internal note for the audit log; at most 2000 characters.
  @$pb.TagNumber(3)
  $core.String get note => $_getSZ(2);
  @$pb.TagNumber(3)
  set note($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNote() => $_has(2);
  @$pb.TagNumber(3)
  void clearNote() => $_clearField(3);
}

class SetUserRolesResponse extends $pb.GeneratedMessage {
  factory SetUserRolesResponse({
    AdminUser? user,
  }) {
    final result = SetUserRolesResponse._();
    if (user != null) result.user = user;
    return result;
  }

  SetUserRolesResponse._();

  factory SetUserRolesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserRolesResponse()..mergeFromBuffer(data, registry);
  factory SetUserRolesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetUserRolesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetUserRolesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: SetUserRolesResponse.$_createMessage)
    ..aOM<AdminUser>(1, _omitFieldNames ? '' : 'user',
        subBuilder: AdminUser.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserRolesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetUserRolesResponse copyWith(void Function(SetUserRolesResponse) updates) =>
      super.copyWith((message) => updates(message as SetUserRolesResponse))
          as SetUserRolesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetUserRolesResponse() / SetUserRolesResponse.new instead')
  static SetUserRolesResponse create() => SetUserRolesResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetUserRolesResponse._();
  @$core.override
  SetUserRolesResponse createEmptyInstance() => SetUserRolesResponse._();
  @$core.pragma('dart2js:noInline')
  static SetUserRolesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetUserRolesResponse>(
          SetUserRolesResponse.$_createMessage);
  static SetUserRolesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  AdminUser get user => $_getN(0);
  @$pb.TagNumber(1)
  set user(AdminUser value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
  @$pb.TagNumber(1)
  AdminUser ensureUser() => $_ensure(0);
}

class RevokeUserSessionsRequest extends $pb.GeneratedMessage {
  factory RevokeUserSessionsRequest({
    $core.String? userId,
    $core.String? note,
  }) {
    final result = RevokeUserSessionsRequest._();
    if (userId != null) result.userId = userId;
    if (note != null) result.note = note;
    return result;
  }

  RevokeUserSessionsRequest._();

  factory RevokeUserSessionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeUserSessionsRequest()..mergeFromBuffer(data, registry);
  factory RevokeUserSessionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeUserSessionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeUserSessionsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: RevokeUserSessionsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOS(2, _omitFieldNames ? '' : 'note')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeUserSessionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeUserSessionsRequest copyWith(
          void Function(RevokeUserSessionsRequest) updates) =>
      super.copyWith((message) => updates(message as RevokeUserSessionsRequest))
          as RevokeUserSessionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeUserSessionsRequest() / RevokeUserSessionsRequest.new instead')
  static RevokeUserSessionsRequest create() => RevokeUserSessionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeUserSessionsRequest._();
  @$core.override
  RevokeUserSessionsRequest createEmptyInstance() =>
      RevokeUserSessionsRequest._();
  @$core.pragma('dart2js:noInline')
  static RevokeUserSessionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeUserSessionsRequest>(
          RevokeUserSessionsRequest.$_createMessage);
  static RevokeUserSessionsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Internal note for the audit log; at most 2000 characters.
  @$pb.TagNumber(2)
  $core.String get note => $_getSZ(1);
  @$pb.TagNumber(2)
  set note($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearNote() => $_clearField(2);
}

class RevokeUserSessionsResponse extends $pb.GeneratedMessage {
  factory RevokeUserSessionsResponse({
    $core.int? revokedCount,
  }) {
    final result = RevokeUserSessionsResponse._();
    if (revokedCount != null) result.revokedCount = revokedCount;
    return result;
  }

  RevokeUserSessionsResponse._();

  factory RevokeUserSessionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeUserSessionsResponse()..mergeFromBuffer(data, registry);
  factory RevokeUserSessionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RevokeUserSessionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RevokeUserSessionsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: RevokeUserSessionsResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'revokedCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeUserSessionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RevokeUserSessionsResponse copyWith(
          void Function(RevokeUserSessionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RevokeUserSessionsResponse))
          as RevokeUserSessionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RevokeUserSessionsResponse() / RevokeUserSessionsResponse.new instead')
  static RevokeUserSessionsResponse create() => RevokeUserSessionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RevokeUserSessionsResponse._();
  @$core.override
  RevokeUserSessionsResponse createEmptyInstance() =>
      RevokeUserSessionsResponse._();
  @$core.pragma('dart2js:noInline')
  static RevokeUserSessionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RevokeUserSessionsResponse>(
          RevokeUserSessionsResponse.$_createMessage);
  static RevokeUserSessionsResponse? _defaultInstance;

  /// Sessions that were signed out.
  @$pb.TagNumber(1)
  $core.int get revokedCount => $_getIZ(0);
  @$pb.TagNumber(1)
  set revokedCount($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasRevokedCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearRevokedCount() => $_clearField(1);
}

class FeatureFlag extends $pb.GeneratedMessage {
  factory FeatureFlag({
    $core.String? name,
    $core.String? description,
    $core.bool? enabled,
    $core.int? rolloutPercent,
    $core.Iterable<$0.UserSummary>? allowUsers,
    $1.Timestamp? updatedAt,
  }) {
    final result = FeatureFlag._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (enabled != null) result.enabled = enabled;
    if (rolloutPercent != null) result.rolloutPercent = rolloutPercent;
    if (allowUsers != null) result.allowUsers.addAll(allowUsers);
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  FeatureFlag._();

  factory FeatureFlag.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FeatureFlag()..mergeFromBuffer(data, registry);
  factory FeatureFlag.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FeatureFlag()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FeatureFlag',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: FeatureFlag.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOB(3, _omitFieldNames ? '' : 'enabled')
    ..aI(4, _omitFieldNames ? '' : 'rolloutPercent')
    ..pPM<$0.UserSummary>(5, _omitFieldNames ? '' : 'allowUsers',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FeatureFlag clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FeatureFlag copyWith(void Function(FeatureFlag) updates) =>
      super.copyWith((message) => updates(message as FeatureFlag))
          as FeatureFlag;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FeatureFlag() / FeatureFlag.new instead')
  static FeatureFlag create() => FeatureFlag._();
  static $pb.GeneratedMessage $_createMessage() => FeatureFlag._();
  @$core.override
  FeatureFlag createEmptyInstance() => FeatureFlag._();
  @$core.pragma('dart2js:noInline')
  static FeatureFlag getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FeatureFlag>(
          FeatureFlag.$_createMessage);
  static FeatureFlag? _defaultInstance;

  /// Unique key: 2-64 characters of `a-z`, `0-9`, `_`, `-`, `.`, starting with a letter.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  /// Master switch. Allow-listed users get the flag even when it is off.
  @$pb.TagNumber(3)
  $core.bool get enabled => $_getBF(2);
  @$pb.TagNumber(3)
  set enabled($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEnabled() => $_has(2);
  @$pb.TagNumber(3)
  void clearEnabled() => $_clearField(3);

  /// 0-100: share of users (stable per user and flag) who get the flag while it is enabled.
  @$pb.TagNumber(4)
  $core.int get rolloutPercent => $_getIZ(3);
  @$pb.TagNumber(4)
  set rolloutPercent($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRolloutPercent() => $_has(3);
  @$pb.TagNumber(4)
  void clearRolloutPercent() => $_clearField(4);

  /// Users who always get the flag.
  @$pb.TagNumber(5)
  $pb.PbList<$0.UserSummary> get allowUsers => $_getList(4);

  @$pb.TagNumber(6)
  $1.Timestamp get updatedAt => $_getN(5);
  @$pb.TagNumber(6)
  set updatedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasUpdatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearUpdatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureUpdatedAt() => $_ensure(5);
}

class ListFlagsRequest extends $pb.GeneratedMessage {
  factory ListFlagsRequest({
    $0.PageRequest? page,
    $core.String? query,
  }) {
    final result = ListFlagsRequest._();
    if (page != null) result.page = page;
    if (query != null) result.query = query;
    return result;
  }

  ListFlagsRequest._();

  factory ListFlagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlagsRequest()..mergeFromBuffer(data, registry);
  factory ListFlagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFlagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListFlagsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'query')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlagsRequest copyWith(void Function(ListFlagsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFlagsRequest))
          as ListFlagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListFlagsRequest() / ListFlagsRequest.new instead')
  static ListFlagsRequest create() => ListFlagsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFlagsRequest._();
  @$core.override
  ListFlagsRequest createEmptyInstance() => ListFlagsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFlagsRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListFlagsRequest>(
          ListFlagsRequest.$_createMessage);
  static ListFlagsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// Only flags whose name contains this text.
  @$pb.TagNumber(2)
  $core.String get query => $_getSZ(1);
  @$pb.TagNumber(2)
  set query($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasQuery() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuery() => $_clearField(2);
}

class ListFlagsResponse extends $pb.GeneratedMessage {
  factory ListFlagsResponse({
    $core.Iterable<FeatureFlag>? flags,
    $0.PageInfo? page,
  }) {
    final result = ListFlagsResponse._();
    if (flags != null) result.flags.addAll(flags);
    if (page != null) result.page = page;
    return result;
  }

  ListFlagsResponse._();

  factory ListFlagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlagsResponse()..mergeFromBuffer(data, registry);
  factory ListFlagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFlagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListFlagsResponse.$_createMessage)
    ..pPM<FeatureFlag>(1, _omitFieldNames ? '' : 'flags',
        subBuilder: FeatureFlag.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlagsResponse copyWith(void Function(ListFlagsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFlagsResponse))
          as ListFlagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListFlagsResponse() / ListFlagsResponse.new instead')
  static ListFlagsResponse create() => ListFlagsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFlagsResponse._();
  @$core.override
  ListFlagsResponse createEmptyInstance() => ListFlagsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFlagsResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListFlagsResponse>(
          ListFlagsResponse.$_createMessage);
  static ListFlagsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<FeatureFlag> get flags => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class CreateFlagRequest extends $pb.GeneratedMessage {
  factory CreateFlagRequest({
    $core.String? name,
    $core.String? description,
    $core.bool? enabled,
    $core.int? rolloutPercent,
    $core.Iterable<$core.String>? allowUserIds,
  }) {
    final result = CreateFlagRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (enabled != null) result.enabled = enabled;
    if (rolloutPercent != null) result.rolloutPercent = rolloutPercent;
    if (allowUserIds != null) result.allowUserIds.addAll(allowUserIds);
    return result;
  }

  CreateFlagRequest._();

  factory CreateFlagRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateFlagRequest()..mergeFromBuffer(data, registry);
  factory CreateFlagRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateFlagRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateFlagRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CreateFlagRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOB(3, _omitFieldNames ? '' : 'enabled')
    ..aI(4, _omitFieldNames ? '' : 'rolloutPercent')
    ..pPS(5, _omitFieldNames ? '' : 'allowUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateFlagRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateFlagRequest copyWith(void Function(CreateFlagRequest) updates) =>
      super.copyWith((message) => updates(message as CreateFlagRequest))
          as CreateFlagRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateFlagRequest() / CreateFlagRequest.new instead')
  static CreateFlagRequest create() => CreateFlagRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreateFlagRequest._();
  @$core.override
  CreateFlagRequest createEmptyInstance() => CreateFlagRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateFlagRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CreateFlagRequest>(
          CreateFlagRequest.$_createMessage);
  static CreateFlagRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// At most 500 characters.
  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get enabled => $_getBF(2);
  @$pb.TagNumber(3)
  set enabled($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEnabled() => $_has(2);
  @$pb.TagNumber(3)
  void clearEnabled() => $_clearField(3);

  /// Defaults to 100 when not set.
  @$pb.TagNumber(4)
  $core.int get rolloutPercent => $_getIZ(3);
  @$pb.TagNumber(4)
  set rolloutPercent($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRolloutPercent() => $_has(3);
  @$pb.TagNumber(4)
  void clearRolloutPercent() => $_clearField(4);

  /// Users who always get the flag.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get allowUserIds => $_getList(4);
}

class CreateFlagResponse extends $pb.GeneratedMessage {
  factory CreateFlagResponse({
    FeatureFlag? flag,
  }) {
    final result = CreateFlagResponse._();
    if (flag != null) result.flag = flag;
    return result;
  }

  CreateFlagResponse._();

  factory CreateFlagResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateFlagResponse()..mergeFromBuffer(data, registry);
  factory CreateFlagResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateFlagResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateFlagResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CreateFlagResponse.$_createMessage)
    ..aOM<FeatureFlag>(1, _omitFieldNames ? '' : 'flag',
        subBuilder: FeatureFlag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateFlagResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateFlagResponse copyWith(void Function(CreateFlagResponse) updates) =>
      super.copyWith((message) => updates(message as CreateFlagResponse))
          as CreateFlagResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CreateFlagResponse() / CreateFlagResponse.new instead')
  static CreateFlagResponse create() => CreateFlagResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreateFlagResponse._();
  @$core.override
  CreateFlagResponse createEmptyInstance() => CreateFlagResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateFlagResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateFlagResponse>(
          CreateFlagResponse.$_createMessage);
  static CreateFlagResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FeatureFlag get flag => $_getN(0);
  @$pb.TagNumber(1)
  set flag(FeatureFlag value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFlag() => $_has(0);
  @$pb.TagNumber(1)
  void clearFlag() => $_clearField(1);
  @$pb.TagNumber(1)
  FeatureFlag ensureFlag() => $_ensure(0);
}

class UpdateFlagRequest extends $pb.GeneratedMessage {
  factory UpdateFlagRequest({
    $core.String? name,
    $core.String? description,
    $core.bool? enabled,
    $core.int? rolloutPercent,
    $core.Iterable<$core.String>? addAllowUserIds,
    $core.Iterable<$core.String>? removeAllowUserIds,
  }) {
    final result = UpdateFlagRequest._();
    if (name != null) result.name = name;
    if (description != null) result.description = description;
    if (enabled != null) result.enabled = enabled;
    if (rolloutPercent != null) result.rolloutPercent = rolloutPercent;
    if (addAllowUserIds != null) result.addAllowUserIds.addAll(addAllowUserIds);
    if (removeAllowUserIds != null)
      result.removeAllowUserIds.addAll(removeAllowUserIds);
    return result;
  }

  UpdateFlagRequest._();

  factory UpdateFlagRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFlagRequest()..mergeFromBuffer(data, registry);
  factory UpdateFlagRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFlagRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFlagRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UpdateFlagRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOS(2, _omitFieldNames ? '' : 'description')
    ..aOB(3, _omitFieldNames ? '' : 'enabled')
    ..aI(4, _omitFieldNames ? '' : 'rolloutPercent')
    ..pPS(5, _omitFieldNames ? '' : 'addAllowUserIds')
    ..pPS(6, _omitFieldNames ? '' : 'removeAllowUserIds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFlagRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFlagRequest copyWith(void Function(UpdateFlagRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateFlagRequest))
          as UpdateFlagRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateFlagRequest() / UpdateFlagRequest.new instead')
  static UpdateFlagRequest create() => UpdateFlagRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateFlagRequest._();
  @$core.override
  UpdateFlagRequest createEmptyInstance() => UpdateFlagRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateFlagRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<UpdateFlagRequest>(
          UpdateFlagRequest.$_createMessage);
  static UpdateFlagRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get description => $_getSZ(1);
  @$pb.TagNumber(2)
  set description($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasDescription() => $_has(1);
  @$pb.TagNumber(2)
  void clearDescription() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.bool get enabled => $_getBF(2);
  @$pb.TagNumber(3)
  set enabled($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEnabled() => $_has(2);
  @$pb.TagNumber(3)
  void clearEnabled() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get rolloutPercent => $_getIZ(3);
  @$pb.TagNumber(4)
  set rolloutPercent($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRolloutPercent() => $_has(3);
  @$pb.TagNumber(4)
  void clearRolloutPercent() => $_clearField(4);

  /// Users to add to the allow-list.
  @$pb.TagNumber(5)
  $pb.PbList<$core.String> get addAllowUserIds => $_getList(4);

  /// Users to remove from the allow-list.
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get removeAllowUserIds => $_getList(5);
}

class UpdateFlagResponse extends $pb.GeneratedMessage {
  factory UpdateFlagResponse({
    FeatureFlag? flag,
  }) {
    final result = UpdateFlagResponse._();
    if (flag != null) result.flag = flag;
    return result;
  }

  UpdateFlagResponse._();

  factory UpdateFlagResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFlagResponse()..mergeFromBuffer(data, registry);
  factory UpdateFlagResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateFlagResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateFlagResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UpdateFlagResponse.$_createMessage)
    ..aOM<FeatureFlag>(1, _omitFieldNames ? '' : 'flag',
        subBuilder: FeatureFlag.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFlagResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateFlagResponse copyWith(void Function(UpdateFlagResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateFlagResponse))
          as UpdateFlagResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UpdateFlagResponse() / UpdateFlagResponse.new instead')
  static UpdateFlagResponse create() => UpdateFlagResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateFlagResponse._();
  @$core.override
  UpdateFlagResponse createEmptyInstance() => UpdateFlagResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateFlagResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateFlagResponse>(
          UpdateFlagResponse.$_createMessage);
  static UpdateFlagResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FeatureFlag get flag => $_getN(0);
  @$pb.TagNumber(1)
  set flag(FeatureFlag value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFlag() => $_has(0);
  @$pb.TagNumber(1)
  void clearFlag() => $_clearField(1);
  @$pb.TagNumber(1)
  FeatureFlag ensureFlag() => $_ensure(0);
}

class DeleteFlagRequest extends $pb.GeneratedMessage {
  factory DeleteFlagRequest({
    $core.String? name,
  }) {
    final result = DeleteFlagRequest._();
    if (name != null) result.name = name;
    return result;
  }

  DeleteFlagRequest._();

  factory DeleteFlagRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteFlagRequest()..mergeFromBuffer(data, registry);
  factory DeleteFlagRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteFlagRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteFlagRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: DeleteFlagRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteFlagRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteFlagRequest copyWith(void Function(DeleteFlagRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteFlagRequest))
          as DeleteFlagRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteFlagRequest() / DeleteFlagRequest.new instead')
  static DeleteFlagRequest create() => DeleteFlagRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteFlagRequest._();
  @$core.override
  DeleteFlagRequest createEmptyInstance() => DeleteFlagRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteFlagRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DeleteFlagRequest>(
          DeleteFlagRequest.$_createMessage);
  static DeleteFlagRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);
}

class DeleteFlagResponse extends $pb.GeneratedMessage {
  factory DeleteFlagResponse() => DeleteFlagResponse._();

  DeleteFlagResponse._();

  factory DeleteFlagResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteFlagResponse()..mergeFromBuffer(data, registry);
  factory DeleteFlagResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteFlagResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteFlagResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: DeleteFlagResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteFlagResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteFlagResponse copyWith(void Function(DeleteFlagResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteFlagResponse))
          as DeleteFlagResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeleteFlagResponse() / DeleteFlagResponse.new instead')
  static DeleteFlagResponse create() => DeleteFlagResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteFlagResponse._();
  @$core.override
  DeleteFlagResponse createEmptyInstance() => DeleteFlagResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteFlagResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteFlagResponse>(
          DeleteFlagResponse.$_createMessage);
  static DeleteFlagResponse? _defaultInstance;
}

class FlagEvaluation extends $pb.GeneratedMessage {
  factory FlagEvaluation({
    $core.String? name,
    $core.bool? on,
    FlagDecision? decision,
  }) {
    final result = FlagEvaluation._();
    if (name != null) result.name = name;
    if (on != null) result.on = on;
    if (decision != null) result.decision = decision;
    return result;
  }

  FlagEvaluation._();

  factory FlagEvaluation.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FlagEvaluation()..mergeFromBuffer(data, registry);
  factory FlagEvaluation.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FlagEvaluation()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FlagEvaluation',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: FlagEvaluation.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOB(2, _omitFieldNames ? '' : 'on')
    ..aE<FlagDecision>(3, _omitFieldNames ? '' : 'decision',
        enumValues: FlagDecision.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FlagEvaluation clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FlagEvaluation copyWith(void Function(FlagEvaluation) updates) =>
      super.copyWith((message) => updates(message as FlagEvaluation))
          as FlagEvaluation;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FlagEvaluation() / FlagEvaluation.new instead')
  static FlagEvaluation create() => FlagEvaluation._();
  static $pb.GeneratedMessage $_createMessage() => FlagEvaluation._();
  @$core.override
  FlagEvaluation createEmptyInstance() => FlagEvaluation._();
  @$core.pragma('dart2js:noInline')
  static FlagEvaluation getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FlagEvaluation>(
          FlagEvaluation.$_createMessage);
  static FlagEvaluation? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get on => $_getBF(1);
  @$pb.TagNumber(2)
  set on($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOn() => $_has(1);
  @$pb.TagNumber(2)
  void clearOn() => $_clearField(2);

  @$pb.TagNumber(3)
  FlagDecision get decision => $_getN(2);
  @$pb.TagNumber(3)
  set decision(FlagDecision value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasDecision() => $_has(2);
  @$pb.TagNumber(3)
  void clearDecision() => $_clearField(3);
}

class EvaluateFlagsRequest extends $pb.GeneratedMessage {
  factory EvaluateFlagsRequest({
    $core.String? userId,
  }) {
    final result = EvaluateFlagsRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  EvaluateFlagsRequest._();

  factory EvaluateFlagsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EvaluateFlagsRequest()..mergeFromBuffer(data, registry);
  factory EvaluateFlagsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EvaluateFlagsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EvaluateFlagsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: EvaluateFlagsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EvaluateFlagsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EvaluateFlagsRequest copyWith(void Function(EvaluateFlagsRequest) updates) =>
      super.copyWith((message) => updates(message as EvaluateFlagsRequest))
          as EvaluateFlagsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use EvaluateFlagsRequest() / EvaluateFlagsRequest.new instead')
  static EvaluateFlagsRequest create() => EvaluateFlagsRequest._();
  static $pb.GeneratedMessage $_createMessage() => EvaluateFlagsRequest._();
  @$core.override
  EvaluateFlagsRequest createEmptyInstance() => EvaluateFlagsRequest._();
  @$core.pragma('dart2js:noInline')
  static EvaluateFlagsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EvaluateFlagsRequest>(
          EvaluateFlagsRequest.$_createMessage);
  static EvaluateFlagsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class EvaluateFlagsResponse extends $pb.GeneratedMessage {
  factory EvaluateFlagsResponse({
    $core.Iterable<FlagEvaluation>? evaluations,
  }) {
    final result = EvaluateFlagsResponse._();
    if (evaluations != null) result.evaluations.addAll(evaluations);
    return result;
  }

  EvaluateFlagsResponse._();

  factory EvaluateFlagsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EvaluateFlagsResponse()..mergeFromBuffer(data, registry);
  factory EvaluateFlagsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EvaluateFlagsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EvaluateFlagsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: EvaluateFlagsResponse.$_createMessage)
    ..pPM<FlagEvaluation>(1, _omitFieldNames ? '' : 'evaluations',
        subBuilder: FlagEvaluation.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EvaluateFlagsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EvaluateFlagsResponse copyWith(
          void Function(EvaluateFlagsResponse) updates) =>
      super.copyWith((message) => updates(message as EvaluateFlagsResponse))
          as EvaluateFlagsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use EvaluateFlagsResponse() / EvaluateFlagsResponse.new instead')
  static EvaluateFlagsResponse create() => EvaluateFlagsResponse._();
  static $pb.GeneratedMessage $_createMessage() => EvaluateFlagsResponse._();
  @$core.override
  EvaluateFlagsResponse createEmptyInstance() => EvaluateFlagsResponse._();
  @$core.pragma('dart2js:noInline')
  static EvaluateFlagsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<EvaluateFlagsResponse>(
          EvaluateFlagsResponse.$_createMessage);
  static EvaluateFlagsResponse? _defaultInstance;

  /// One entry per flag, by name.
  @$pb.TagNumber(1)
  $pb.PbList<FlagEvaluation> get evaluations => $_getList(0);
}

/// An announcement as users see it, in one language.
class Announcement extends $pb.GeneratedMessage {
  factory Announcement({
    $core.String? id,
    AnnouncementCategory? category,
    $core.String? title,
    $core.String? summary,
    $core.String? body,
    $0.Image? image,
    $core.bool? pinned,
    $1.Timestamp? publishedAt,
    $core.String? locale,
  }) {
    final result = Announcement._();
    if (id != null) result.id = id;
    if (category != null) result.category = category;
    if (title != null) result.title = title;
    if (summary != null) result.summary = summary;
    if (body != null) result.body = body;
    if (image != null) result.image = image;
    if (pinned != null) result.pinned = pinned;
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (locale != null) result.locale = locale;
    return result;
  }

  Announcement._();

  factory Announcement.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Announcement()..mergeFromBuffer(data, registry);
  factory Announcement.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Announcement()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Announcement',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: Announcement.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<AnnouncementCategory>(2, _omitFieldNames ? '' : 'category',
        enumValues: AnnouncementCategory.values)
    ..aOS(3, _omitFieldNames ? '' : 'title')
    ..aOS(4, _omitFieldNames ? '' : 'summary')
    ..aOS(5, _omitFieldNames ? '' : 'body')
    ..aOM<$0.Image>(6, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'pinned')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(9, _omitFieldNames ? '' : 'locale')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Announcement clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Announcement copyWith(void Function(Announcement) updates) =>
      super.copyWith((message) => updates(message as Announcement))
          as Announcement;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Announcement() / Announcement.new instead')
  static Announcement create() => Announcement._();
  static $pb.GeneratedMessage $_createMessage() => Announcement._();
  @$core.override
  Announcement createEmptyInstance() => Announcement._();
  @$core.pragma('dart2js:noInline')
  static Announcement getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Announcement>(
          Announcement.$_createMessage);
  static Announcement? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  AnnouncementCategory get category => $_getN(1);
  @$pb.TagNumber(2)
  set category(AnnouncementCategory value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearCategory() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get title => $_getSZ(2);
  @$pb.TagNumber(3)
  set title($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);

  /// One or two plain-text sentences for list rows and notifications.
  @$pb.TagNumber(4)
  $core.String get summary => $_getSZ(3);
  @$pb.TagNumber(4)
  set summary($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSummary() => $_has(3);
  @$pb.TagNumber(4)
  void clearSummary() => $_clearField(4);

  /// Markdown (CommonMark). Clients render it without raw HTML.
  @$pb.TagNumber(5)
  $core.String get body => $_getSZ(4);
  @$pb.TagNumber(5)
  set body($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasBody() => $_has(4);
  @$pb.TagNumber(5)
  void clearBody() => $_clearField(5);

  @$pb.TagNumber(6)
  $0.Image get image => $_getN(5);
  @$pb.TagNumber(6)
  set image($0.Image value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasImage() => $_has(5);
  @$pb.TagNumber(6)
  void clearImage() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Image ensureImage() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get pinned => $_getBF(6);
  @$pb.TagNumber(7)
  set pinned($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPinned() => $_has(6);
  @$pb.TagNumber(7)
  void clearPinned() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get publishedAt => $_getN(7);
  @$pb.TagNumber(8)
  set publishedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPublishedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearPublishedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensurePublishedAt() => $_ensure(7);

  /// Language of the texts returned: `ja` or `en`.
  @$pb.TagNumber(9)
  $core.String get locale => $_getSZ(8);
  @$pb.TagNumber(9)
  set locale($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasLocale() => $_has(8);
  @$pb.TagNumber(9)
  void clearLocale() => $_clearField(9);
}

/// Text in the two supported languages. Japanese is required wherever a text
/// is; English is optional and falls back to Japanese.
class LocalizedText extends $pb.GeneratedMessage {
  factory LocalizedText({
    $core.String? ja,
    $core.String? en,
  }) {
    final result = LocalizedText._();
    if (ja != null) result.ja = ja;
    if (en != null) result.en = en;
    return result;
  }

  LocalizedText._();

  factory LocalizedText.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocalizedText()..mergeFromBuffer(data, registry);
  factory LocalizedText.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LocalizedText()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LocalizedText',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: LocalizedText.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'ja')
    ..aOS(2, _omitFieldNames ? '' : 'en')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocalizedText clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LocalizedText copyWith(void Function(LocalizedText) updates) =>
      super.copyWith((message) => updates(message as LocalizedText))
          as LocalizedText;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LocalizedText() / LocalizedText.new instead')
  static LocalizedText create() => LocalizedText._();
  static $pb.GeneratedMessage $_createMessage() => LocalizedText._();
  @$core.override
  LocalizedText createEmptyInstance() => LocalizedText._();
  @$core.pragma('dart2js:noInline')
  static LocalizedText getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LocalizedText>(
          LocalizedText.$_createMessage);
  static LocalizedText? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get ja => $_getSZ(0);
  @$pb.TagNumber(1)
  set ja($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasJa() => $_has(0);
  @$pb.TagNumber(1)
  void clearJa() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get en => $_getSZ(1);
  @$pb.TagNumber(2)
  set en($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEn() => $_has(1);
  @$pb.TagNumber(2)
  void clearEn() => $_clearField(2);
}

/// An announcement as its editors see it.
class ManagedAnnouncement extends $pb.GeneratedMessage {
  factory ManagedAnnouncement({
    $core.String? id,
    AnnouncementCategory? category,
    LocalizedText? title,
    LocalizedText? summary,
    LocalizedText? body,
    $0.Image? image,
    $core.bool? pinned,
    AnnouncementStatus? status,
    $1.Timestamp? publishedAt,
    $core.bool? notifyUsers,
    $1.Timestamp? notifiedAt,
    $core.int? notifiedCount,
    $0.UserSummary? author,
    $1.Timestamp? createdAt,
    $1.Timestamp? updatedAt,
  }) {
    final result = ManagedAnnouncement._();
    if (id != null) result.id = id;
    if (category != null) result.category = category;
    if (title != null) result.title = title;
    if (summary != null) result.summary = summary;
    if (body != null) result.body = body;
    if (image != null) result.image = image;
    if (pinned != null) result.pinned = pinned;
    if (status != null) result.status = status;
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (notifyUsers != null) result.notifyUsers = notifyUsers;
    if (notifiedAt != null) result.notifiedAt = notifiedAt;
    if (notifiedCount != null) result.notifiedCount = notifiedCount;
    if (author != null) result.author = author;
    if (createdAt != null) result.createdAt = createdAt;
    if (updatedAt != null) result.updatedAt = updatedAt;
    return result;
  }

  ManagedAnnouncement._();

  factory ManagedAnnouncement.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ManagedAnnouncement()..mergeFromBuffer(data, registry);
  factory ManagedAnnouncement.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ManagedAnnouncement()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ManagedAnnouncement',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ManagedAnnouncement.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<AnnouncementCategory>(2, _omitFieldNames ? '' : 'category',
        enumValues: AnnouncementCategory.values)
    ..aOM<LocalizedText>(3, _omitFieldNames ? '' : 'title',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<LocalizedText>(4, _omitFieldNames ? '' : 'summary',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<LocalizedText>(5, _omitFieldNames ? '' : 'body',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<$0.Image>(6, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'pinned')
    ..aE<AnnouncementStatus>(8, _omitFieldNames ? '' : 'status',
        enumValues: AnnouncementStatus.values)
    ..aOM<$1.Timestamp>(9, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'notifyUsers')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'notifiedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(12, _omitFieldNames ? '' : 'notifiedCount')
    ..aOM<$0.UserSummary>(13, _omitFieldNames ? '' : 'author',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'updatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ManagedAnnouncement clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ManagedAnnouncement copyWith(void Function(ManagedAnnouncement) updates) =>
      super.copyWith((message) => updates(message as ManagedAnnouncement))
          as ManagedAnnouncement;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ManagedAnnouncement() / ManagedAnnouncement.new instead')
  static ManagedAnnouncement create() => ManagedAnnouncement._();
  static $pb.GeneratedMessage $_createMessage() => ManagedAnnouncement._();
  @$core.override
  ManagedAnnouncement createEmptyInstance() => ManagedAnnouncement._();
  @$core.pragma('dart2js:noInline')
  static ManagedAnnouncement getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ManagedAnnouncement>(
          ManagedAnnouncement.$_createMessage);
  static ManagedAnnouncement? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  AnnouncementCategory get category => $_getN(1);
  @$pb.TagNumber(2)
  set category(AnnouncementCategory value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearCategory() => $_clearField(2);

  @$pb.TagNumber(3)
  LocalizedText get title => $_getN(2);
  @$pb.TagNumber(3)
  set title(LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);
  @$pb.TagNumber(3)
  LocalizedText ensureTitle() => $_ensure(2);

  @$pb.TagNumber(4)
  LocalizedText get summary => $_getN(3);
  @$pb.TagNumber(4)
  set summary(LocalizedText value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSummary() => $_has(3);
  @$pb.TagNumber(4)
  void clearSummary() => $_clearField(4);
  @$pb.TagNumber(4)
  LocalizedText ensureSummary() => $_ensure(3);

  /// Markdown.
  @$pb.TagNumber(5)
  LocalizedText get body => $_getN(4);
  @$pb.TagNumber(5)
  set body(LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasBody() => $_has(4);
  @$pb.TagNumber(5)
  void clearBody() => $_clearField(5);
  @$pb.TagNumber(5)
  LocalizedText ensureBody() => $_ensure(4);

  @$pb.TagNumber(6)
  $0.Image get image => $_getN(5);
  @$pb.TagNumber(6)
  set image($0.Image value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasImage() => $_has(5);
  @$pb.TagNumber(6)
  void clearImage() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Image ensureImage() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get pinned => $_getBF(6);
  @$pb.TagNumber(7)
  set pinned($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPinned() => $_has(6);
  @$pb.TagNumber(7)
  void clearPinned() => $_clearField(7);

  @$pb.TagNumber(8)
  AnnouncementStatus get status => $_getN(7);
  @$pb.TagNumber(8)
  set status(AnnouncementStatus value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasStatus() => $_has(7);
  @$pb.TagNumber(8)
  void clearStatus() => $_clearField(8);

  /// When it became or will become visible; unset for drafts.
  @$pb.TagNumber(9)
  $1.Timestamp get publishedAt => $_getN(8);
  @$pb.TagNumber(9)
  set publishedAt($1.Timestamp value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasPublishedAt() => $_has(8);
  @$pb.TagNumber(9)
  void clearPublishedAt() => $_clearField(9);
  @$pb.TagNumber(9)
  $1.Timestamp ensurePublishedAt() => $_ensure(8);

  /// Whether publishing notifies every active user.
  @$pb.TagNumber(10)
  $core.bool get notifyUsers => $_getBF(9);
  @$pb.TagNumber(10)
  set notifyUsers($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasNotifyUsers() => $_has(9);
  @$pb.TagNumber(10)
  void clearNotifyUsers() => $_clearField(10);

  /// When the notification broadcast finished; unset until then.
  @$pb.TagNumber(11)
  $1.Timestamp get notifiedAt => $_getN(10);
  @$pb.TagNumber(11)
  set notifiedAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasNotifiedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearNotifiedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureNotifiedAt() => $_ensure(10);

  /// Users notified so far.
  @$pb.TagNumber(12)
  $core.int get notifiedCount => $_getIZ(11);
  @$pb.TagNumber(12)
  set notifiedCount($core.int value) => $_setSignedInt32(11, value);
  @$pb.TagNumber(12)
  $core.bool hasNotifiedCount() => $_has(11);
  @$pb.TagNumber(12)
  void clearNotifiedCount() => $_clearField(12);

  @$pb.TagNumber(13)
  $0.UserSummary get author => $_getN(12);
  @$pb.TagNumber(13)
  set author($0.UserSummary value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasAuthor() => $_has(12);
  @$pb.TagNumber(13)
  void clearAuthor() => $_clearField(13);
  @$pb.TagNumber(13)
  $0.UserSummary ensureAuthor() => $_ensure(12);

  @$pb.TagNumber(14)
  $1.Timestamp get createdAt => $_getN(13);
  @$pb.TagNumber(14)
  set createdAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCreatedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearCreatedAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureCreatedAt() => $_ensure(13);

  @$pb.TagNumber(15)
  $1.Timestamp get updatedAt => $_getN(14);
  @$pb.TagNumber(15)
  set updatedAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasUpdatedAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearUpdatedAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureUpdatedAt() => $_ensure(14);
}

class ListAnnouncementsRequest extends $pb.GeneratedMessage {
  factory ListAnnouncementsRequest({
    $0.PageRequest? page,
    $core.String? locale,
    AnnouncementCategory? category,
  }) {
    final result = ListAnnouncementsRequest._();
    if (page != null) result.page = page;
    if (locale != null) result.locale = locale;
    if (category != null) result.category = category;
    return result;
  }

  ListAnnouncementsRequest._();

  factory ListAnnouncementsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsRequest()..mergeFromBuffer(data, registry);
  factory ListAnnouncementsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnnouncementsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListAnnouncementsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'locale')
    ..aE<AnnouncementCategory>(3, _omitFieldNames ? '' : 'category',
        enumValues: AnnouncementCategory.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsRequest copyWith(
          void Function(ListAnnouncementsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAnnouncementsRequest))
          as ListAnnouncementsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAnnouncementsRequest() / ListAnnouncementsRequest.new instead')
  static ListAnnouncementsRequest create() => ListAnnouncementsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAnnouncementsRequest._();
  @$core.override
  ListAnnouncementsRequest createEmptyInstance() =>
      ListAnnouncementsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAnnouncementsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnnouncementsRequest>(
          ListAnnouncementsRequest.$_createMessage);
  static ListAnnouncementsRequest? _defaultInstance;

  /// Default 20, at most 50 per page.
  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// Preferred language (BCP 47). Empty uses the Accept-Language header, then Japanese.
  @$pb.TagNumber(2)
  $core.String get locale => $_getSZ(1);
  @$pb.TagNumber(2)
  set locale($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLocale() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocale() => $_clearField(2);

  /// Only announcements of this category.
  @$pb.TagNumber(3)
  AnnouncementCategory get category => $_getN(2);
  @$pb.TagNumber(3)
  set category(AnnouncementCategory value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCategory() => $_has(2);
  @$pb.TagNumber(3)
  void clearCategory() => $_clearField(3);
}

class ListAnnouncementsResponse extends $pb.GeneratedMessage {
  factory ListAnnouncementsResponse({
    $core.Iterable<Announcement>? announcements,
    $0.PageInfo? page,
  }) {
    final result = ListAnnouncementsResponse._();
    if (announcements != null) result.announcements.addAll(announcements);
    if (page != null) result.page = page;
    return result;
  }

  ListAnnouncementsResponse._();

  factory ListAnnouncementsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsResponse()..mergeFromBuffer(data, registry);
  factory ListAnnouncementsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnnouncementsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnnouncementsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListAnnouncementsResponse.$_createMessage)
    ..pPM<Announcement>(1, _omitFieldNames ? '' : 'announcements',
        subBuilder: Announcement.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnnouncementsResponse copyWith(
          void Function(ListAnnouncementsResponse) updates) =>
      super.copyWith((message) => updates(message as ListAnnouncementsResponse))
          as ListAnnouncementsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAnnouncementsResponse() / ListAnnouncementsResponse.new instead')
  static ListAnnouncementsResponse create() => ListAnnouncementsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAnnouncementsResponse._();
  @$core.override
  ListAnnouncementsResponse createEmptyInstance() =>
      ListAnnouncementsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAnnouncementsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnnouncementsResponse>(
          ListAnnouncementsResponse.$_createMessage);
  static ListAnnouncementsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Announcement> get announcements => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class GetAnnouncementRequest extends $pb.GeneratedMessage {
  factory GetAnnouncementRequest({
    $core.String? id,
    $core.String? locale,
  }) {
    final result = GetAnnouncementRequest._();
    if (id != null) result.id = id;
    if (locale != null) result.locale = locale;
    return result;
  }

  GetAnnouncementRequest._();

  factory GetAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory GetAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'locale')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAnnouncementRequest copyWith(
          void Function(GetAnnouncementRequest) updates) =>
      super.copyWith((message) => updates(message as GetAnnouncementRequest))
          as GetAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAnnouncementRequest() / GetAnnouncementRequest.new instead')
  static GetAnnouncementRequest create() => GetAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetAnnouncementRequest._();
  @$core.override
  GetAnnouncementRequest createEmptyInstance() => GetAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static GetAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAnnouncementRequest>(
          GetAnnouncementRequest.$_createMessage);
  static GetAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Preferred language (BCP 47). Empty uses the Accept-Language header, then Japanese.
  @$pb.TagNumber(2)
  $core.String get locale => $_getSZ(1);
  @$pb.TagNumber(2)
  set locale($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLocale() => $_has(1);
  @$pb.TagNumber(2)
  void clearLocale() => $_clearField(2);
}

class GetAnnouncementResponse extends $pb.GeneratedMessage {
  factory GetAnnouncementResponse({
    Announcement? announcement,
  }) {
    final result = GetAnnouncementResponse._();
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  GetAnnouncementResponse._();

  factory GetAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory GetAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetAnnouncementResponse.$_createMessage)
    ..aOM<Announcement>(1, _omitFieldNames ? '' : 'announcement',
        subBuilder: Announcement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetAnnouncementResponse copyWith(
          void Function(GetAnnouncementResponse) updates) =>
      super.copyWith((message) => updates(message as GetAnnouncementResponse))
          as GetAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetAnnouncementResponse() / GetAnnouncementResponse.new instead')
  static GetAnnouncementResponse create() => GetAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetAnnouncementResponse._();
  @$core.override
  GetAnnouncementResponse createEmptyInstance() => GetAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static GetAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetAnnouncementResponse>(
          GetAnnouncementResponse.$_createMessage);
  static GetAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Announcement get announcement => $_getN(0);
  @$pb.TagNumber(1)
  set announcement(Announcement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnnouncement() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnnouncement() => $_clearField(1);
  @$pb.TagNumber(1)
  Announcement ensureAnnouncement() => $_ensure(0);
}

class ListManagedAnnouncementsRequest extends $pb.GeneratedMessage {
  factory ListManagedAnnouncementsRequest({
    $0.PageRequest? page,
    AnnouncementStatus? status,
  }) {
    final result = ListManagedAnnouncementsRequest._();
    if (page != null) result.page = page;
    if (status != null) result.status = status;
    return result;
  }

  ListManagedAnnouncementsRequest._();

  factory ListManagedAnnouncementsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedAnnouncementsRequest()..mergeFromBuffer(data, registry);
  factory ListManagedAnnouncementsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedAnnouncementsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListManagedAnnouncementsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListManagedAnnouncementsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aE<AnnouncementStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: AnnouncementStatus.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedAnnouncementsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedAnnouncementsRequest copyWith(
          void Function(ListManagedAnnouncementsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListManagedAnnouncementsRequest))
          as ListManagedAnnouncementsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListManagedAnnouncementsRequest() / ListManagedAnnouncementsRequest.new instead')
  static ListManagedAnnouncementsRequest create() =>
      ListManagedAnnouncementsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListManagedAnnouncementsRequest._();
  @$core.override
  ListManagedAnnouncementsRequest createEmptyInstance() =>
      ListManagedAnnouncementsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListManagedAnnouncementsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListManagedAnnouncementsRequest>(
          ListManagedAnnouncementsRequest.$_createMessage);
  static ListManagedAnnouncementsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// Only announcements in this state.
  @$pb.TagNumber(2)
  AnnouncementStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(AnnouncementStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);
}

class ListManagedAnnouncementsResponse extends $pb.GeneratedMessage {
  factory ListManagedAnnouncementsResponse({
    $core.Iterable<ManagedAnnouncement>? announcements,
    $0.PageInfo? page,
  }) {
    final result = ListManagedAnnouncementsResponse._();
    if (announcements != null) result.announcements.addAll(announcements);
    if (page != null) result.page = page;
    return result;
  }

  ListManagedAnnouncementsResponse._();

  factory ListManagedAnnouncementsResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedAnnouncementsResponse()..mergeFromBuffer(data, registry);
  factory ListManagedAnnouncementsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListManagedAnnouncementsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListManagedAnnouncementsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListManagedAnnouncementsResponse.$_createMessage)
    ..pPM<ManagedAnnouncement>(1, _omitFieldNames ? '' : 'announcements',
        subBuilder: ManagedAnnouncement.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedAnnouncementsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListManagedAnnouncementsResponse copyWith(
          void Function(ListManagedAnnouncementsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListManagedAnnouncementsResponse))
          as ListManagedAnnouncementsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListManagedAnnouncementsResponse() / ListManagedAnnouncementsResponse.new instead')
  static ListManagedAnnouncementsResponse create() =>
      ListManagedAnnouncementsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListManagedAnnouncementsResponse._();
  @$core.override
  ListManagedAnnouncementsResponse createEmptyInstance() =>
      ListManagedAnnouncementsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListManagedAnnouncementsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListManagedAnnouncementsResponse>(
          ListManagedAnnouncementsResponse.$_createMessage);
  static ListManagedAnnouncementsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ManagedAnnouncement> get announcements => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

class GetManagedAnnouncementRequest extends $pb.GeneratedMessage {
  factory GetManagedAnnouncementRequest({
    $core.String? id,
  }) {
    final result = GetManagedAnnouncementRequest._();
    if (id != null) result.id = id;
    return result;
  }

  GetManagedAnnouncementRequest._();

  factory GetManagedAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetManagedAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory GetManagedAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetManagedAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetManagedAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetManagedAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetManagedAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetManagedAnnouncementRequest copyWith(
          void Function(GetManagedAnnouncementRequest) updates) =>
      super.copyWith(
              (message) => updates(message as GetManagedAnnouncementRequest))
          as GetManagedAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetManagedAnnouncementRequest() / GetManagedAnnouncementRequest.new instead')
  static GetManagedAnnouncementRequest create() =>
      GetManagedAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetManagedAnnouncementRequest._();
  @$core.override
  GetManagedAnnouncementRequest createEmptyInstance() =>
      GetManagedAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static GetManagedAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetManagedAnnouncementRequest>(
          GetManagedAnnouncementRequest.$_createMessage);
  static GetManagedAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class GetManagedAnnouncementResponse extends $pb.GeneratedMessage {
  factory GetManagedAnnouncementResponse({
    ManagedAnnouncement? announcement,
  }) {
    final result = GetManagedAnnouncementResponse._();
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  GetManagedAnnouncementResponse._();

  factory GetManagedAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetManagedAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory GetManagedAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetManagedAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetManagedAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetManagedAnnouncementResponse.$_createMessage)
    ..aOM<ManagedAnnouncement>(1, _omitFieldNames ? '' : 'announcement',
        subBuilder: ManagedAnnouncement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetManagedAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetManagedAnnouncementResponse copyWith(
          void Function(GetManagedAnnouncementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetManagedAnnouncementResponse))
          as GetManagedAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetManagedAnnouncementResponse() / GetManagedAnnouncementResponse.new instead')
  static GetManagedAnnouncementResponse create() =>
      GetManagedAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetManagedAnnouncementResponse._();
  @$core.override
  GetManagedAnnouncementResponse createEmptyInstance() =>
      GetManagedAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static GetManagedAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetManagedAnnouncementResponse>(
          GetManagedAnnouncementResponse.$_createMessage);
  static GetManagedAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedAnnouncement get announcement => $_getN(0);
  @$pb.TagNumber(1)
  set announcement(ManagedAnnouncement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnnouncement() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnnouncement() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedAnnouncement ensureAnnouncement() => $_ensure(0);
}

class CreateAnnouncementRequest extends $pb.GeneratedMessage {
  factory CreateAnnouncementRequest({
    AnnouncementCategory? category,
    LocalizedText? title,
    LocalizedText? summary,
    LocalizedText? body,
    $0.Image? image,
    $core.bool? pinned,
  }) {
    final result = CreateAnnouncementRequest._();
    if (category != null) result.category = category;
    if (title != null) result.title = title;
    if (summary != null) result.summary = summary;
    if (body != null) result.body = body;
    if (image != null) result.image = image;
    if (pinned != null) result.pinned = pinned;
    return result;
  }

  CreateAnnouncementRequest._();

  factory CreateAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory CreateAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CreateAnnouncementRequest.$_createMessage)
    ..aE<AnnouncementCategory>(1, _omitFieldNames ? '' : 'category',
        enumValues: AnnouncementCategory.values)
    ..aOM<LocalizedText>(2, _omitFieldNames ? '' : 'title',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<LocalizedText>(3, _omitFieldNames ? '' : 'summary',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<LocalizedText>(4, _omitFieldNames ? '' : 'body',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<$0.Image>(5, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(6, _omitFieldNames ? '' : 'pinned')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAnnouncementRequest copyWith(
          void Function(CreateAnnouncementRequest) updates) =>
      super.copyWith((message) => updates(message as CreateAnnouncementRequest))
          as CreateAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAnnouncementRequest() / CreateAnnouncementRequest.new instead')
  static CreateAnnouncementRequest create() => CreateAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreateAnnouncementRequest._();
  @$core.override
  CreateAnnouncementRequest createEmptyInstance() =>
      CreateAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static CreateAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAnnouncementRequest>(
          CreateAnnouncementRequest.$_createMessage);
  static CreateAnnouncementRequest? _defaultInstance;

  /// Defaults to UPDATE.
  @$pb.TagNumber(1)
  AnnouncementCategory get category => $_getN(0);
  @$pb.TagNumber(1)
  set category(AnnouncementCategory value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCategory() => $_has(0);
  @$pb.TagNumber(1)
  void clearCategory() => $_clearField(1);

  /// 1-120 characters per language.
  @$pb.TagNumber(2)
  LocalizedText get title => $_getN(1);
  @$pb.TagNumber(2)
  set title(LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTitle() => $_has(1);
  @$pb.TagNumber(2)
  void clearTitle() => $_clearField(2);
  @$pb.TagNumber(2)
  LocalizedText ensureTitle() => $_ensure(1);

  /// At most 300 characters per language. When empty, the beginning of the body is used.
  @$pb.TagNumber(3)
  LocalizedText get summary => $_getN(2);
  @$pb.TagNumber(3)
  set summary(LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasSummary() => $_has(2);
  @$pb.TagNumber(3)
  void clearSummary() => $_clearField(3);
  @$pb.TagNumber(3)
  LocalizedText ensureSummary() => $_ensure(2);

  /// Markdown, 1-20000 characters per language.
  @$pb.TagNumber(4)
  LocalizedText get body => $_getN(3);
  @$pb.TagNumber(4)
  set body(LocalizedText value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasBody() => $_has(3);
  @$pb.TagNumber(4)
  void clearBody() => $_clearField(4);
  @$pb.TagNumber(4)
  LocalizedText ensureBody() => $_ensure(3);

  /// Optional header image: pass the `Image` of an upload made through
  /// tokuly.media.v1.MediaService. Its URLs must be http(s).
  @$pb.TagNumber(5)
  $0.Image get image => $_getN(4);
  @$pb.TagNumber(5)
  set image($0.Image value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasImage() => $_has(4);
  @$pb.TagNumber(5)
  void clearImage() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.Image ensureImage() => $_ensure(4);

  @$pb.TagNumber(6)
  $core.bool get pinned => $_getBF(5);
  @$pb.TagNumber(6)
  set pinned($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasPinned() => $_has(5);
  @$pb.TagNumber(6)
  void clearPinned() => $_clearField(6);
}

class CreateAnnouncementResponse extends $pb.GeneratedMessage {
  factory CreateAnnouncementResponse({
    ManagedAnnouncement? announcement,
  }) {
    final result = CreateAnnouncementResponse._();
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  CreateAnnouncementResponse._();

  factory CreateAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory CreateAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreateAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreateAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: CreateAnnouncementResponse.$_createMessage)
    ..aOM<ManagedAnnouncement>(1, _omitFieldNames ? '' : 'announcement',
        subBuilder: ManagedAnnouncement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreateAnnouncementResponse copyWith(
          void Function(CreateAnnouncementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CreateAnnouncementResponse))
          as CreateAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreateAnnouncementResponse() / CreateAnnouncementResponse.new instead')
  static CreateAnnouncementResponse create() => CreateAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CreateAnnouncementResponse._();
  @$core.override
  CreateAnnouncementResponse createEmptyInstance() =>
      CreateAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static CreateAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreateAnnouncementResponse>(
          CreateAnnouncementResponse.$_createMessage);
  static CreateAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedAnnouncement get announcement => $_getN(0);
  @$pb.TagNumber(1)
  set announcement(ManagedAnnouncement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnnouncement() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnnouncement() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedAnnouncement ensureAnnouncement() => $_ensure(0);
}

class UpdateAnnouncementRequest extends $pb.GeneratedMessage {
  factory UpdateAnnouncementRequest({
    $core.String? id,
    AnnouncementCategory? category,
    LocalizedText? title,
    LocalizedText? summary,
    LocalizedText? body,
    $0.Image? image,
    $core.bool? clearImage_7,
    $core.bool? pinned,
  }) {
    final result = UpdateAnnouncementRequest._();
    if (id != null) result.id = id;
    if (category != null) result.category = category;
    if (title != null) result.title = title;
    if (summary != null) result.summary = summary;
    if (body != null) result.body = body;
    if (image != null) result.image = image;
    if (clearImage_7 != null) result.clearImage_7 = clearImage_7;
    if (pinned != null) result.pinned = pinned;
    return result;
  }

  UpdateAnnouncementRequest._();

  factory UpdateAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory UpdateAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UpdateAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<AnnouncementCategory>(2, _omitFieldNames ? '' : 'category',
        enumValues: AnnouncementCategory.values)
    ..aOM<LocalizedText>(3, _omitFieldNames ? '' : 'title',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<LocalizedText>(4, _omitFieldNames ? '' : 'summary',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<LocalizedText>(5, _omitFieldNames ? '' : 'body',
        subBuilder: LocalizedText.$_createMessage)
    ..aOM<$0.Image>(6, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'clearImage')
    ..aOB(8, _omitFieldNames ? '' : 'pinned')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnnouncementRequest copyWith(
          void Function(UpdateAnnouncementRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAnnouncementRequest))
          as UpdateAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAnnouncementRequest() / UpdateAnnouncementRequest.new instead')
  static UpdateAnnouncementRequest create() => UpdateAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAnnouncementRequest._();
  @$core.override
  UpdateAnnouncementRequest createEmptyInstance() =>
      UpdateAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAnnouncementRequest>(
          UpdateAnnouncementRequest.$_createMessage);
  static UpdateAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  AnnouncementCategory get category => $_getN(1);
  @$pb.TagNumber(2)
  set category(AnnouncementCategory value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCategory() => $_has(1);
  @$pb.TagNumber(2)
  void clearCategory() => $_clearField(2);

  /// Each text replaces both languages when set.
  @$pb.TagNumber(3)
  LocalizedText get title => $_getN(2);
  @$pb.TagNumber(3)
  set title(LocalizedText value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTitle() => $_has(2);
  @$pb.TagNumber(3)
  void clearTitle() => $_clearField(3);
  @$pb.TagNumber(3)
  LocalizedText ensureTitle() => $_ensure(2);

  @$pb.TagNumber(4)
  LocalizedText get summary => $_getN(3);
  @$pb.TagNumber(4)
  set summary(LocalizedText value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasSummary() => $_has(3);
  @$pb.TagNumber(4)
  void clearSummary() => $_clearField(4);
  @$pb.TagNumber(4)
  LocalizedText ensureSummary() => $_ensure(3);

  @$pb.TagNumber(5)
  LocalizedText get body => $_getN(4);
  @$pb.TagNumber(5)
  set body(LocalizedText value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasBody() => $_has(4);
  @$pb.TagNumber(5)
  void clearBody() => $_clearField(5);
  @$pb.TagNumber(5)
  LocalizedText ensureBody() => $_ensure(4);

  /// Replaces the image when set.
  @$pb.TagNumber(6)
  $0.Image get image => $_getN(5);
  @$pb.TagNumber(6)
  set image($0.Image value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasImage() => $_has(5);
  @$pb.TagNumber(6)
  void clearImage() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.Image ensureImage() => $_ensure(5);

  /// Removes the image; `image` is ignored.
  @$pb.TagNumber(7)
  $core.bool get clearImage_7 => $_getBF(6);
  @$pb.TagNumber(7)
  set clearImage_7($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasClearImage_7() => $_has(6);
  @$pb.TagNumber(7)
  void clearClearImage_7() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get pinned => $_getBF(7);
  @$pb.TagNumber(8)
  set pinned($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPinned() => $_has(7);
  @$pb.TagNumber(8)
  void clearPinned() => $_clearField(8);
}

class UpdateAnnouncementResponse extends $pb.GeneratedMessage {
  factory UpdateAnnouncementResponse({
    ManagedAnnouncement? announcement,
  }) {
    final result = UpdateAnnouncementResponse._();
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  UpdateAnnouncementResponse._();

  factory UpdateAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory UpdateAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UpdateAnnouncementResponse.$_createMessage)
    ..aOM<ManagedAnnouncement>(1, _omitFieldNames ? '' : 'announcement',
        subBuilder: ManagedAnnouncement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnnouncementResponse copyWith(
          void Function(UpdateAnnouncementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateAnnouncementResponse))
          as UpdateAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAnnouncementResponse() / UpdateAnnouncementResponse.new instead')
  static UpdateAnnouncementResponse create() => UpdateAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateAnnouncementResponse._();
  @$core.override
  UpdateAnnouncementResponse createEmptyInstance() =>
      UpdateAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAnnouncementResponse>(
          UpdateAnnouncementResponse.$_createMessage);
  static UpdateAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedAnnouncement get announcement => $_getN(0);
  @$pb.TagNumber(1)
  set announcement(ManagedAnnouncement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnnouncement() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnnouncement() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedAnnouncement ensureAnnouncement() => $_ensure(0);
}

class PublishAnnouncementRequest extends $pb.GeneratedMessage {
  factory PublishAnnouncementRequest({
    $core.String? id,
    $1.Timestamp? publishAt,
    $core.bool? notifyUsers,
  }) {
    final result = PublishAnnouncementRequest._();
    if (id != null) result.id = id;
    if (publishAt != null) result.publishAt = publishAt;
    if (notifyUsers != null) result.notifyUsers = notifyUsers;
    return result;
  }

  PublishAnnouncementRequest._();

  factory PublishAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory PublishAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublishAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: PublishAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'publishAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'notifyUsers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishAnnouncementRequest copyWith(
          void Function(PublishAnnouncementRequest) updates) =>
      super.copyWith(
              (message) => updates(message as PublishAnnouncementRequest))
          as PublishAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PublishAnnouncementRequest() / PublishAnnouncementRequest.new instead')
  static PublishAnnouncementRequest create() => PublishAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      PublishAnnouncementRequest._();
  @$core.override
  PublishAnnouncementRequest createEmptyInstance() =>
      PublishAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static PublishAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublishAnnouncementRequest>(
          PublishAnnouncementRequest.$_createMessage);
  static PublishAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// When it becomes visible. Unset or in the past publishes immediately; a
  /// scheduled announcement can be rescheduled by publishing it again.
  @$pb.TagNumber(2)
  $1.Timestamp get publishAt => $_getN(1);
  @$pb.TagNumber(2)
  set publishAt($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPublishAt() => $_has(1);
  @$pb.TagNumber(2)
  void clearPublishAt() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensurePublishAt() => $_ensure(1);

  /// Notify every active user when it becomes visible.
  @$pb.TagNumber(3)
  $core.bool get notifyUsers => $_getBF(2);
  @$pb.TagNumber(3)
  set notifyUsers($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNotifyUsers() => $_has(2);
  @$pb.TagNumber(3)
  void clearNotifyUsers() => $_clearField(3);
}

class PublishAnnouncementResponse extends $pb.GeneratedMessage {
  factory PublishAnnouncementResponse({
    ManagedAnnouncement? announcement,
  }) {
    final result = PublishAnnouncementResponse._();
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  PublishAnnouncementResponse._();

  factory PublishAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory PublishAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PublishAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PublishAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: PublishAnnouncementResponse.$_createMessage)
    ..aOM<ManagedAnnouncement>(1, _omitFieldNames ? '' : 'announcement',
        subBuilder: ManagedAnnouncement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PublishAnnouncementResponse copyWith(
          void Function(PublishAnnouncementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as PublishAnnouncementResponse))
          as PublishAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PublishAnnouncementResponse() / PublishAnnouncementResponse.new instead')
  static PublishAnnouncementResponse create() =>
      PublishAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      PublishAnnouncementResponse._();
  @$core.override
  PublishAnnouncementResponse createEmptyInstance() =>
      PublishAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static PublishAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PublishAnnouncementResponse>(
          PublishAnnouncementResponse.$_createMessage);
  static PublishAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedAnnouncement get announcement => $_getN(0);
  @$pb.TagNumber(1)
  set announcement(ManagedAnnouncement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnnouncement() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnnouncement() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedAnnouncement ensureAnnouncement() => $_ensure(0);
}

class UnpublishAnnouncementRequest extends $pb.GeneratedMessage {
  factory UnpublishAnnouncementRequest({
    $core.String? id,
  }) {
    final result = UnpublishAnnouncementRequest._();
    if (id != null) result.id = id;
    return result;
  }

  UnpublishAnnouncementRequest._();

  factory UnpublishAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory UnpublishAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpublishAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UnpublishAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishAnnouncementRequest copyWith(
          void Function(UnpublishAnnouncementRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UnpublishAnnouncementRequest))
          as UnpublishAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpublishAnnouncementRequest() / UnpublishAnnouncementRequest.new instead')
  static UnpublishAnnouncementRequest create() =>
      UnpublishAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnpublishAnnouncementRequest._();
  @$core.override
  UnpublishAnnouncementRequest createEmptyInstance() =>
      UnpublishAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static UnpublishAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpublishAnnouncementRequest>(
          UnpublishAnnouncementRequest.$_createMessage);
  static UnpublishAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class UnpublishAnnouncementResponse extends $pb.GeneratedMessage {
  factory UnpublishAnnouncementResponse({
    ManagedAnnouncement? announcement,
  }) {
    final result = UnpublishAnnouncementResponse._();
    if (announcement != null) result.announcement = announcement;
    return result;
  }

  UnpublishAnnouncementResponse._();

  factory UnpublishAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory UnpublishAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnpublishAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnpublishAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UnpublishAnnouncementResponse.$_createMessage)
    ..aOM<ManagedAnnouncement>(1, _omitFieldNames ? '' : 'announcement',
        subBuilder: ManagedAnnouncement.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnpublishAnnouncementResponse copyWith(
          void Function(UnpublishAnnouncementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UnpublishAnnouncementResponse))
          as UnpublishAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnpublishAnnouncementResponse() / UnpublishAnnouncementResponse.new instead')
  static UnpublishAnnouncementResponse create() =>
      UnpublishAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UnpublishAnnouncementResponse._();
  @$core.override
  UnpublishAnnouncementResponse createEmptyInstance() =>
      UnpublishAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static UnpublishAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnpublishAnnouncementResponse>(
          UnpublishAnnouncementResponse.$_createMessage);
  static UnpublishAnnouncementResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ManagedAnnouncement get announcement => $_getN(0);
  @$pb.TagNumber(1)
  set announcement(ManagedAnnouncement value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAnnouncement() => $_has(0);
  @$pb.TagNumber(1)
  void clearAnnouncement() => $_clearField(1);
  @$pb.TagNumber(1)
  ManagedAnnouncement ensureAnnouncement() => $_ensure(0);
}

class DeleteAnnouncementRequest extends $pb.GeneratedMessage {
  factory DeleteAnnouncementRequest({
    $core.String? id,
  }) {
    final result = DeleteAnnouncementRequest._();
    if (id != null) result.id = id;
    return result;
  }

  DeleteAnnouncementRequest._();

  factory DeleteAnnouncementRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnnouncementRequest()..mergeFromBuffer(data, registry);
  factory DeleteAnnouncementRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnnouncementRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAnnouncementRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: DeleteAnnouncementRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnnouncementRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnnouncementRequest copyWith(
          void Function(DeleteAnnouncementRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAnnouncementRequest))
          as DeleteAnnouncementRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAnnouncementRequest() / DeleteAnnouncementRequest.new instead')
  static DeleteAnnouncementRequest create() => DeleteAnnouncementRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteAnnouncementRequest._();
  @$core.override
  DeleteAnnouncementRequest createEmptyInstance() =>
      DeleteAnnouncementRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAnnouncementRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAnnouncementRequest>(
          DeleteAnnouncementRequest.$_createMessage);
  static DeleteAnnouncementRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);
}

class DeleteAnnouncementResponse extends $pb.GeneratedMessage {
  factory DeleteAnnouncementResponse() => DeleteAnnouncementResponse._();

  DeleteAnnouncementResponse._();

  factory DeleteAnnouncementResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnnouncementResponse()..mergeFromBuffer(data, registry);
  factory DeleteAnnouncementResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnnouncementResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAnnouncementResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: DeleteAnnouncementResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnnouncementResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnnouncementResponse copyWith(
          void Function(DeleteAnnouncementResponse) updates) =>
      super.copyWith(
              (message) => updates(message as DeleteAnnouncementResponse))
          as DeleteAnnouncementResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAnnouncementResponse() / DeleteAnnouncementResponse.new instead')
  static DeleteAnnouncementResponse create() => DeleteAnnouncementResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      DeleteAnnouncementResponse._();
  @$core.override
  DeleteAnnouncementResponse createEmptyInstance() =>
      DeleteAnnouncementResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAnnouncementResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAnnouncementResponse>(
          DeleteAnnouncementResponse.$_createMessage);
  static DeleteAnnouncementResponse? _defaultInstance;
}

class GetServerStatsRequest extends $pb.GeneratedMessage {
  factory GetServerStatsRequest() => GetServerStatsRequest._();

  GetServerStatsRequest._();

  factory GetServerStatsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetServerStatsRequest()..mergeFromBuffer(data, registry);
  factory GetServerStatsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetServerStatsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetServerStatsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetServerStatsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetServerStatsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetServerStatsRequest copyWith(
          void Function(GetServerStatsRequest) updates) =>
      super.copyWith((message) => updates(message as GetServerStatsRequest))
          as GetServerStatsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetServerStatsRequest() / GetServerStatsRequest.new instead')
  static GetServerStatsRequest create() => GetServerStatsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetServerStatsRequest._();
  @$core.override
  GetServerStatsRequest createEmptyInstance() => GetServerStatsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetServerStatsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetServerStatsRequest>(
          GetServerStatsRequest.$_createMessage);
  static GetServerStatsRequest? _defaultInstance;
}

class UserStats extends $pb.GeneratedMessage {
  factory UserStats({
    $fixnum.Int64? total,
    $fixnum.Int64? newToday,
    $fixnum.Int64? new7d,
    $fixnum.Int64? activeSessions,
    $fixnum.Int64? activeToday,
    $fixnum.Int64? active7d,
    $fixnum.Int64? active30d,
    $fixnum.Int64? suspended,
    $fixnum.Int64? deletionScheduled,
    $fixnum.Int64? verified,
  }) {
    final result = UserStats._();
    if (total != null) result.total = total;
    if (newToday != null) result.newToday = newToday;
    if (new7d != null) result.new7d = new7d;
    if (activeSessions != null) result.activeSessions = activeSessions;
    if (activeToday != null) result.activeToday = activeToday;
    if (active7d != null) result.active7d = active7d;
    if (active30d != null) result.active30d = active30d;
    if (suspended != null) result.suspended = suspended;
    if (deletionScheduled != null) result.deletionScheduled = deletionScheduled;
    if (verified != null) result.verified = verified;
    return result;
  }

  UserStats._();

  factory UserStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserStats()..mergeFromBuffer(data, registry);
  factory UserStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UserStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UserStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UserStats.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'total')
    ..aInt64(2, _omitFieldNames ? '' : 'newToday')
    ..aInt64(3, _omitFieldNames ? '' : 'new7d', protoName: 'new_7d')
    ..aInt64(4, _omitFieldNames ? '' : 'activeSessions')
    ..aInt64(5, _omitFieldNames ? '' : 'activeToday')
    ..aInt64(6, _omitFieldNames ? '' : 'active7d', protoName: 'active_7d')
    ..aInt64(7, _omitFieldNames ? '' : 'active30d', protoName: 'active_30d')
    ..aInt64(8, _omitFieldNames ? '' : 'suspended')
    ..aInt64(9, _omitFieldNames ? '' : 'deletionScheduled')
    ..aInt64(10, _omitFieldNames ? '' : 'verified')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UserStats copyWith(void Function(UserStats) updates) =>
      super.copyWith((message) => updates(message as UserStats)) as UserStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use UserStats() / UserStats.new instead')
  static UserStats create() => UserStats._();
  static $pb.GeneratedMessage $_createMessage() => UserStats._();
  @$core.override
  UserStats createEmptyInstance() => UserStats._();
  @$core.pragma('dart2js:noInline')
  static UserStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UserStats>(UserStats.$_createMessage);
  static UserStats? _defaultInstance;

  /// Accounts that are not deleted.
  @$pb.TagNumber(1)
  $fixnum.Int64 get total => $_getI64(0);
  @$pb.TagNumber(1)
  set total($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTotal() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotal() => $_clearField(1);

  /// Accounts created since midnight in the stats time zone.
  @$pb.TagNumber(2)
  $fixnum.Int64 get newToday => $_getI64(1);
  @$pb.TagNumber(2)
  set newToday($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasNewToday() => $_has(1);
  @$pb.TagNumber(2)
  void clearNewToday() => $_clearField(2);

  /// Accounts created in the last 7 days.
  @$pb.TagNumber(3)
  $fixnum.Int64 get new7d => $_getI64(2);
  @$pb.TagNumber(3)
  set new7d($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNew7d() => $_has(2);
  @$pb.TagNumber(3)
  void clearNew7d() => $_clearField(3);

  /// Signed-in devices (sessions that are neither revoked nor expired).
  @$pb.TagNumber(4)
  $fixnum.Int64 get activeSessions => $_getI64(3);
  @$pb.TagNumber(4)
  set activeSessions($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasActiveSessions() => $_has(3);
  @$pb.TagNumber(4)
  void clearActiveSessions() => $_clearField(4);

  /// Distinct accounts active since midnight in the stats time zone (DAU).
  @$pb.TagNumber(5)
  $fixnum.Int64 get activeToday => $_getI64(4);
  @$pb.TagNumber(5)
  set activeToday($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasActiveToday() => $_has(4);
  @$pb.TagNumber(5)
  void clearActiveToday() => $_clearField(5);

  /// Distinct accounts active in the last 7 / 30 days.
  @$pb.TagNumber(6)
  $fixnum.Int64 get active7d => $_getI64(5);
  @$pb.TagNumber(6)
  set active7d($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasActive7d() => $_has(5);
  @$pb.TagNumber(6)
  void clearActive7d() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get active30d => $_getI64(6);
  @$pb.TagNumber(7)
  set active30d($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasActive30d() => $_has(6);
  @$pb.TagNumber(7)
  void clearActive30d() => $_clearField(7);

  @$pb.TagNumber(8)
  $fixnum.Int64 get suspended => $_getI64(7);
  @$pb.TagNumber(8)
  set suspended($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSuspended() => $_has(7);
  @$pb.TagNumber(8)
  void clearSuspended() => $_clearField(8);

  @$pb.TagNumber(9)
  $fixnum.Int64 get deletionScheduled => $_getI64(8);
  @$pb.TagNumber(9)
  set deletionScheduled($fixnum.Int64 value) => $_setInt64(8, value);
  @$pb.TagNumber(9)
  $core.bool hasDeletionScheduled() => $_has(8);
  @$pb.TagNumber(9)
  void clearDeletionScheduled() => $_clearField(9);

  @$pb.TagNumber(10)
  $fixnum.Int64 get verified => $_getI64(9);
  @$pb.TagNumber(10)
  set verified($fixnum.Int64 value) => $_setInt64(9, value);
  @$pb.TagNumber(10)
  $core.bool hasVerified() => $_has(9);
  @$pb.TagNumber(10)
  void clearVerified() => $_clearField(10);
}

/// Row count of one content table.
class ContentCount extends $pb.GeneratedMessage {
  factory ContentCount({
    $core.String? name,
    $fixnum.Int64? count,
    $core.bool? approximate,
  }) {
    final result = ContentCount._();
    if (name != null) result.name = name;
    if (count != null) result.count = count;
    if (approximate != null) result.approximate = approximate;
    return result;
  }

  ContentCount._();

  factory ContentCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContentCount()..mergeFromBuffer(data, registry);
  factory ContentCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ContentCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ContentCount',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ContentCount.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aInt64(2, _omitFieldNames ? '' : 'count')
    ..aOB(3, _omitFieldNames ? '' : 'approximate')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContentCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ContentCount copyWith(void Function(ContentCount) updates) =>
      super.copyWith((message) => updates(message as ContentCount))
          as ContentCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ContentCount() / ContentCount.new instead')
  static ContentCount create() => ContentCount._();
  static $pb.GeneratedMessage $_createMessage() => ContentCount._();
  @$core.override
  ContentCount createEmptyInstance() => ContentCount._();
  @$core.pragma('dart2js:noInline')
  static ContentCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ContentCount>(
          ContentCount.$_createMessage);
  static ContentCount? _defaultInstance;

  /// Stable key, e.g. `notes`, `videos`, `chat_messages`.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get count => $_getI64(1);
  @$pb.TagNumber(2)
  set count($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);

  /// True when the number is the database's estimate (very large tables).
  @$pb.TagNumber(3)
  $core.bool get approximate => $_getBF(2);
  @$pb.TagNumber(3)
  set approximate($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasApproximate() => $_has(2);
  @$pb.TagNumber(3)
  void clearApproximate() => $_clearField(3);
}

class ModerationStats extends $pb.GeneratedMessage {
  factory ModerationStats({
    $fixnum.Int64? openCases,
    $fixnum.Int64? unassignedCases,
    $fixnum.Int64? reports24h,
    $fixnum.Int64? resolved7d,
    $1.Timestamp? oldestOpenCaseAt,
  }) {
    final result = ModerationStats._();
    if (openCases != null) result.openCases = openCases;
    if (unassignedCases != null) result.unassignedCases = unassignedCases;
    if (reports24h != null) result.reports24h = reports24h;
    if (resolved7d != null) result.resolved7d = resolved7d;
    if (oldestOpenCaseAt != null) result.oldestOpenCaseAt = oldestOpenCaseAt;
    return result;
  }

  ModerationStats._();

  factory ModerationStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationStats()..mergeFromBuffer(data, registry);
  factory ModerationStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ModerationStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ModerationStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ModerationStats.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'openCases')
    ..aInt64(2, _omitFieldNames ? '' : 'unassignedCases')
    ..aInt64(3, _omitFieldNames ? '' : 'reports24h', protoName: 'reports_24h')
    ..aInt64(4, _omitFieldNames ? '' : 'resolved7d', protoName: 'resolved_7d')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'oldestOpenCaseAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ModerationStats copyWith(void Function(ModerationStats) updates) =>
      super.copyWith((message) => updates(message as ModerationStats))
          as ModerationStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ModerationStats() / ModerationStats.new instead')
  static ModerationStats create() => ModerationStats._();
  static $pb.GeneratedMessage $_createMessage() => ModerationStats._();
  @$core.override
  ModerationStats createEmptyInstance() => ModerationStats._();
  @$core.pragma('dart2js:noInline')
  static ModerationStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ModerationStats>(
          ModerationStats.$_createMessage);
  static ModerationStats? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get openCases => $_getI64(0);
  @$pb.TagNumber(1)
  set openCases($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOpenCases() => $_has(0);
  @$pb.TagNumber(1)
  void clearOpenCases() => $_clearField(1);

  /// Open cases nobody has taken.
  @$pb.TagNumber(2)
  $fixnum.Int64 get unassignedCases => $_getI64(1);
  @$pb.TagNumber(2)
  set unassignedCases($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnassignedCases() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnassignedCases() => $_clearField(2);

  /// Reports received in the last 24 hours.
  @$pb.TagNumber(3)
  $fixnum.Int64 get reports24h => $_getI64(2);
  @$pb.TagNumber(3)
  set reports24h($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReports24h() => $_has(2);
  @$pb.TagNumber(3)
  void clearReports24h() => $_clearField(3);

  /// Cases resolved in the last 7 days.
  @$pb.TagNumber(4)
  $fixnum.Int64 get resolved7d => $_getI64(3);
  @$pb.TagNumber(4)
  set resolved7d($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasResolved7d() => $_has(3);
  @$pb.TagNumber(4)
  void clearResolved7d() => $_clearField(4);

  /// When the longest-waiting open case was created; unset when the queue is empty.
  @$pb.TagNumber(5)
  $1.Timestamp get oldestOpenCaseAt => $_getN(4);
  @$pb.TagNumber(5)
  set oldestOpenCaseAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasOldestOpenCaseAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearOldestOpenCaseAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureOldestOpenCaseAt() => $_ensure(4);
}

/// A durable consumer of a stream and how far behind it is.
class ConsumerStats extends $pb.GeneratedMessage {
  factory ConsumerStats({
    $core.String? name,
    $fixnum.Int64? pending,
    $fixnum.Int64? ackPending,
    $fixnum.Int64? redelivered,
  }) {
    final result = ConsumerStats._();
    if (name != null) result.name = name;
    if (pending != null) result.pending = pending;
    if (ackPending != null) result.ackPending = ackPending;
    if (redelivered != null) result.redelivered = redelivered;
    return result;
  }

  ConsumerStats._();

  factory ConsumerStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConsumerStats()..mergeFromBuffer(data, registry);
  factory ConsumerStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConsumerStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ConsumerStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ConsumerStats.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aInt64(2, _omitFieldNames ? '' : 'pending')
    ..aInt64(3, _omitFieldNames ? '' : 'ackPending')
    ..aInt64(4, _omitFieldNames ? '' : 'redelivered')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConsumerStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConsumerStats copyWith(void Function(ConsumerStats) updates) =>
      super.copyWith((message) => updates(message as ConsumerStats))
          as ConsumerStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ConsumerStats() / ConsumerStats.new instead')
  static ConsumerStats create() => ConsumerStats._();
  static $pb.GeneratedMessage $_createMessage() => ConsumerStats._();
  @$core.override
  ConsumerStats createEmptyInstance() => ConsumerStats._();
  @$core.pragma('dart2js:noInline')
  static ConsumerStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ConsumerStats>(
          ConsumerStats.$_createMessage);
  static ConsumerStats? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  /// Messages not yet delivered to the consumer (its lag).
  @$pb.TagNumber(2)
  $fixnum.Int64 get pending => $_getI64(1);
  @$pb.TagNumber(2)
  set pending($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPending() => $_has(1);
  @$pb.TagNumber(2)
  void clearPending() => $_clearField(2);

  /// Messages delivered but not yet acknowledged.
  @$pb.TagNumber(3)
  $fixnum.Int64 get ackPending => $_getI64(2);
  @$pb.TagNumber(3)
  set ackPending($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAckPending() => $_has(2);
  @$pb.TagNumber(3)
  void clearAckPending() => $_clearField(3);

  /// Messages being redelivered after a failure or timeout.
  @$pb.TagNumber(4)
  $fixnum.Int64 get redelivered => $_getI64(3);
  @$pb.TagNumber(4)
  set redelivered($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasRedelivered() => $_has(3);
  @$pb.TagNumber(4)
  void clearRedelivered() => $_clearField(4);
}

/// A JetStream stream (`EVENTS`, `JOBS`, `ANALYTICS`, `LOCATIONS`).
class StreamStats extends $pb.GeneratedMessage {
  factory StreamStats({
    $core.String? name,
    $fixnum.Int64? messages,
    $fixnum.Int64? bytes,
    $core.Iterable<ConsumerStats>? consumers,
  }) {
    final result = StreamStats._();
    if (name != null) result.name = name;
    if (messages != null) result.messages = messages;
    if (bytes != null) result.bytes = bytes;
    if (consumers != null) result.consumers.addAll(consumers);
    return result;
  }

  StreamStats._();

  factory StreamStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamStats()..mergeFromBuffer(data, registry);
  factory StreamStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StreamStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StreamStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: StreamStats.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aInt64(2, _omitFieldNames ? '' : 'messages')
    ..aInt64(3, _omitFieldNames ? '' : 'bytes')
    ..pPM<ConsumerStats>(4, _omitFieldNames ? '' : 'consumers',
        subBuilder: ConsumerStats.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StreamStats copyWith(void Function(StreamStats) updates) =>
      super.copyWith((message) => updates(message as StreamStats))
          as StreamStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use StreamStats() / StreamStats.new instead')
  static StreamStats create() => StreamStats._();
  static $pb.GeneratedMessage $_createMessage() => StreamStats._();
  @$core.override
  StreamStats createEmptyInstance() => StreamStats._();
  @$core.pragma('dart2js:noInline')
  static StreamStats getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<StreamStats>(
          StreamStats.$_createMessage);
  static StreamStats? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $fixnum.Int64 get messages => $_getI64(1);
  @$pb.TagNumber(2)
  set messages($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessages() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessages() => $_clearField(2);

  @$pb.TagNumber(3)
  $fixnum.Int64 get bytes => $_getI64(2);
  @$pb.TagNumber(3)
  set bytes($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBytes() => $_has(2);
  @$pb.TagNumber(3)
  void clearBytes() => $_clearField(3);

  @$pb.TagNumber(4)
  $pb.PbList<ConsumerStats> get consumers => $_getList(3);
}

class QueueStats extends $pb.GeneratedMessage {
  factory QueueStats({
    $fixnum.Int64? outboxPending,
    $fixnum.Int64? outboxOldestAgeSeconds,
    $core.Iterable<StreamStats>? streams,
  }) {
    final result = QueueStats._();
    if (outboxPending != null) result.outboxPending = outboxPending;
    if (outboxOldestAgeSeconds != null)
      result.outboxOldestAgeSeconds = outboxOldestAgeSeconds;
    if (streams != null) result.streams.addAll(streams);
    return result;
  }

  QueueStats._();

  factory QueueStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QueueStats()..mergeFromBuffer(data, registry);
  factory QueueStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QueueStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QueueStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: QueueStats.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'outboxPending')
    ..aInt64(2, _omitFieldNames ? '' : 'outboxOldestAgeSeconds')
    ..pPM<StreamStats>(3, _omitFieldNames ? '' : 'streams',
        subBuilder: StreamStats.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QueueStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QueueStats copyWith(void Function(QueueStats) updates) =>
      super.copyWith((message) => updates(message as QueueStats)) as QueueStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QueueStats() / QueueStats.new instead')
  static QueueStats create() => QueueStats._();
  static $pb.GeneratedMessage $_createMessage() => QueueStats._();
  @$core.override
  QueueStats createEmptyInstance() => QueueStats._();
  @$core.pragma('dart2js:noInline')
  static QueueStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<QueueStats>(QueueStats.$_createMessage);
  static QueueStats? _defaultInstance;

  /// Events committed to the database but not yet relayed to the event stream.
  @$pb.TagNumber(1)
  $fixnum.Int64 get outboxPending => $_getI64(0);
  @$pb.TagNumber(1)
  set outboxPending($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasOutboxPending() => $_has(0);
  @$pb.TagNumber(1)
  void clearOutboxPending() => $_clearField(1);

  /// Age of the oldest such event.
  @$pb.TagNumber(2)
  $fixnum.Int64 get outboxOldestAgeSeconds => $_getI64(1);
  @$pb.TagNumber(2)
  set outboxOldestAgeSeconds($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOutboxOldestAgeSeconds() => $_has(1);
  @$pb.TagNumber(2)
  void clearOutboxOldestAgeSeconds() => $_clearField(2);

  @$pb.TagNumber(3)
  $pb.PbList<StreamStats> get streams => $_getList(2);
}

/// Whether a backing service answered a health probe.
class DependencyStatus extends $pb.GeneratedMessage {
  factory DependencyStatus({
    $core.String? name,
    $core.bool? reachable,
    $fixnum.Int64? latencyMs,
    $core.String? detail,
  }) {
    final result = DependencyStatus._();
    if (name != null) result.name = name;
    if (reachable != null) result.reachable = reachable;
    if (latencyMs != null) result.latencyMs = latencyMs;
    if (detail != null) result.detail = detail;
    return result;
  }

  DependencyStatus._();

  factory DependencyStatus.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DependencyStatus()..mergeFromBuffer(data, registry);
  factory DependencyStatus.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DependencyStatus()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DependencyStatus',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: DependencyStatus.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'name')
    ..aOB(2, _omitFieldNames ? '' : 'reachable')
    ..aInt64(3, _omitFieldNames ? '' : 'latencyMs')
    ..aOS(4, _omitFieldNames ? '' : 'detail')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DependencyStatus clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DependencyStatus copyWith(void Function(DependencyStatus) updates) =>
      super.copyWith((message) => updates(message as DependencyStatus))
          as DependencyStatus;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DependencyStatus() / DependencyStatus.new instead')
  static DependencyStatus create() => DependencyStatus._();
  static $pb.GeneratedMessage $_createMessage() => DependencyStatus._();
  @$core.override
  DependencyStatus createEmptyInstance() => DependencyStatus._();
  @$core.pragma('dart2js:noInline')
  static DependencyStatus getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<DependencyStatus>(
          DependencyStatus.$_createMessage);
  static DependencyStatus? _defaultInstance;

  /// `postgres`, `valkey`, `nats`, `clickhouse`, `meilisearch`.
  @$pb.TagNumber(1)
  $core.String get name => $_getSZ(0);
  @$pb.TagNumber(1)
  set name($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasName() => $_has(0);
  @$pb.TagNumber(1)
  void clearName() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get reachable => $_getBF(1);
  @$pb.TagNumber(2)
  set reachable($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReachable() => $_has(1);
  @$pb.TagNumber(2)
  void clearReachable() => $_clearField(2);

  /// How long the probe took.
  @$pb.TagNumber(3)
  $fixnum.Int64 get latencyMs => $_getI64(2);
  @$pb.TagNumber(3)
  set latencyMs($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLatencyMs() => $_has(2);
  @$pb.TagNumber(3)
  void clearLatencyMs() => $_clearField(3);

  /// The error when unreachable.
  @$pb.TagNumber(4)
  $core.String get detail => $_getSZ(3);
  @$pb.TagNumber(4)
  set detail($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDetail() => $_has(3);
  @$pb.TagNumber(4)
  void clearDetail() => $_clearField(4);
}

class GetServerStatsResponse extends $pb.GeneratedMessage {
  factory GetServerStatsResponse({
    UserStats? users,
    $core.Iterable<ContentCount>? content,
    ModerationStats? moderation,
    QueueStats? queues,
    $core.Iterable<DependencyStatus>? dependencies,
    $1.Timestamp? generatedAt,
  }) {
    final result = GetServerStatsResponse._();
    if (users != null) result.users = users;
    if (content != null) result.content.addAll(content);
    if (moderation != null) result.moderation = moderation;
    if (queues != null) result.queues = queues;
    if (dependencies != null) result.dependencies.addAll(dependencies);
    if (generatedAt != null) result.generatedAt = generatedAt;
    return result;
  }

  GetServerStatsResponse._();

  factory GetServerStatsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetServerStatsResponse()..mergeFromBuffer(data, registry);
  factory GetServerStatsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetServerStatsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetServerStatsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: GetServerStatsResponse.$_createMessage)
    ..aOM<UserStats>(1, _omitFieldNames ? '' : 'users',
        subBuilder: UserStats.$_createMessage)
    ..pPM<ContentCount>(2, _omitFieldNames ? '' : 'content',
        subBuilder: ContentCount.$_createMessage)
    ..aOM<ModerationStats>(3, _omitFieldNames ? '' : 'moderation',
        subBuilder: ModerationStats.$_createMessage)
    ..aOM<QueueStats>(4, _omitFieldNames ? '' : 'queues',
        subBuilder: QueueStats.$_createMessage)
    ..pPM<DependencyStatus>(5, _omitFieldNames ? '' : 'dependencies',
        subBuilder: DependencyStatus.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'generatedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetServerStatsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetServerStatsResponse copyWith(
          void Function(GetServerStatsResponse) updates) =>
      super.copyWith((message) => updates(message as GetServerStatsResponse))
          as GetServerStatsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetServerStatsResponse() / GetServerStatsResponse.new instead')
  static GetServerStatsResponse create() => GetServerStatsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetServerStatsResponse._();
  @$core.override
  GetServerStatsResponse createEmptyInstance() => GetServerStatsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetServerStatsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetServerStatsResponse>(
          GetServerStatsResponse.$_createMessage);
  static GetServerStatsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  UserStats get users => $_getN(0);
  @$pb.TagNumber(1)
  set users(UserStats value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasUsers() => $_has(0);
  @$pb.TagNumber(1)
  void clearUsers() => $_clearField(1);
  @$pb.TagNumber(1)
  UserStats ensureUsers() => $_ensure(0);

  /// One entry per content table that exists in this deployment.
  @$pb.TagNumber(2)
  $pb.PbList<ContentCount> get content => $_getList(1);

  @$pb.TagNumber(3)
  ModerationStats get moderation => $_getN(2);
  @$pb.TagNumber(3)
  set moderation(ModerationStats value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasModeration() => $_has(2);
  @$pb.TagNumber(3)
  void clearModeration() => $_clearField(3);
  @$pb.TagNumber(3)
  ModerationStats ensureModeration() => $_ensure(2);

  @$pb.TagNumber(4)
  QueueStats get queues => $_getN(3);
  @$pb.TagNumber(4)
  set queues(QueueStats value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasQueues() => $_has(3);
  @$pb.TagNumber(4)
  void clearQueues() => $_clearField(4);
  @$pb.TagNumber(4)
  QueueStats ensureQueues() => $_ensure(3);

  @$pb.TagNumber(5)
  $pb.PbList<DependencyStatus> get dependencies => $_getList(4);

  @$pb.TagNumber(6)
  $1.Timestamp get generatedAt => $_getN(5);
  @$pb.TagNumber(6)
  set generatedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasGeneratedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearGeneratedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureGeneratedAt() => $_ensure(5);
}

/// One administrative action.
class AuditEntry extends $pb.GeneratedMessage {
  factory AuditEntry({
    $core.String? id,
    $0.UserSummary? actor,
    $core.String? action,
    $core.String? targetType,
    $core.String? targetId,
    $0.UserSummary? targetUser,
    $core.String? reason,
    $core.String? beforeJson,
    $core.String? afterJson,
    $core.String? ip,
    $1.Timestamp? createdAt,
    $core.bool? targetWithheld,
  }) {
    final result = AuditEntry._();
    if (id != null) result.id = id;
    if (actor != null) result.actor = actor;
    if (action != null) result.action = action;
    if (targetType != null) result.targetType = targetType;
    if (targetId != null) result.targetId = targetId;
    if (targetUser != null) result.targetUser = targetUser;
    if (reason != null) result.reason = reason;
    if (beforeJson != null) result.beforeJson = beforeJson;
    if (afterJson != null) result.afterJson = afterJson;
    if (ip != null) result.ip = ip;
    if (createdAt != null) result.createdAt = createdAt;
    if (targetWithheld != null) result.targetWithheld = targetWithheld;
    return result;
  }

  AuditEntry._();

  factory AuditEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuditEntry()..mergeFromBuffer(data, registry);
  factory AuditEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AuditEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AuditEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: AuditEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'action')
    ..aOS(4, _omitFieldNames ? '' : 'targetType')
    ..aOS(5, _omitFieldNames ? '' : 'targetId')
    ..aOM<$0.UserSummary>(6, _omitFieldNames ? '' : 'targetUser',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'reason')
    ..aOS(8, _omitFieldNames ? '' : 'beforeJson')
    ..aOS(9, _omitFieldNames ? '' : 'afterJson')
    ..aOS(10, _omitFieldNames ? '' : 'ip')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(12, _omitFieldNames ? '' : 'targetWithheld')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuditEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AuditEntry copyWith(void Function(AuditEntry) updates) =>
      super.copyWith((message) => updates(message as AuditEntry)) as AuditEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AuditEntry() / AuditEntry.new instead')
  static AuditEntry create() => AuditEntry._();
  static $pb.GeneratedMessage $_createMessage() => AuditEntry._();
  @$core.override
  AuditEntry createEmptyInstance() => AuditEntry._();
  @$core.pragma('dart2js:noInline')
  static AuditEntry getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AuditEntry>(AuditEntry.$_createMessage);
  static AuditEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Who did it. Unset for automatic actions and deleted staff accounts.
  @$pb.TagNumber(2)
  $0.UserSummary get actor => $_getN(1);
  @$pb.TagNumber(2)
  set actor($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasActor() => $_has(1);
  @$pb.TagNumber(2)
  void clearActor() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureActor() => $_ensure(1);

  /// Dotted name, e.g. `case.resolved`, `user.suspended`, `flag.updated`,
  /// `announcement.published`.
  @$pb.TagNumber(3)
  $core.String get action => $_getSZ(2);
  @$pb.TagNumber(3)
  set action($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAction() => $_has(2);
  @$pb.TagNumber(3)
  void clearAction() => $_clearField(3);

  /// Kind of thing acted on: `user`, `case`, `subject`, `flag`, `announcement`,
  /// `setting`, `dead_letters`.
  @$pb.TagNumber(4)
  $core.String get targetType => $_getSZ(3);
  @$pb.TagNumber(4)
  set targetType($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTargetType() => $_has(3);
  @$pb.TagNumber(4)
  void clearTargetType() => $_clearField(4);

  /// Its ID (a flag's name; `<subject type number>:<id>` for subjects).
  @$pb.TagNumber(5)
  $core.String get targetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set targetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTargetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearTargetId() => $_clearField(5);

  /// The account affected, when there is one. Unset while `target_withheld`
  /// is set.
  @$pb.TagNumber(6)
  $0.UserSummary get targetUser => $_getN(5);
  @$pb.TagNumber(6)
  set targetUser($0.UserSummary value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasTargetUser() => $_has(5);
  @$pb.TagNumber(6)
  void clearTargetUser() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.UserSummary ensureTargetUser() => $_ensure(5);

  /// The reason or note the staff member gave.
  @$pb.TagNumber(7)
  $core.String get reason => $_getSZ(6);
  @$pb.TagNumber(7)
  set reason($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasReason() => $_has(6);
  @$pb.TagNumber(7)
  void clearReason() => $_clearField(7);

  /// JSON snapshots of the relevant state before and after; empty when not applicable.
  @$pb.TagNumber(8)
  $core.String get beforeJson => $_getSZ(7);
  @$pb.TagNumber(8)
  set beforeJson($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasBeforeJson() => $_has(7);
  @$pb.TagNumber(8)
  void clearBeforeJson() => $_clearField(8);

  @$pb.TagNumber(9)
  $core.String get afterJson => $_getSZ(8);
  @$pb.TagNumber(9)
  set afterJson($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAfterJson() => $_has(8);
  @$pb.TagNumber(9)
  void clearAfterJson() => $_clearField(9);

  /// Client IP of the request.
  @$pb.TagNumber(10)
  $core.String get ip => $_getSZ(9);
  @$pb.TagNumber(10)
  set ip($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasIp() => $_has(9);
  @$pb.TagNumber(10)
  void clearIp() => $_clearField(10);

  @$pb.TagNumber(11)
  $1.Timestamp get createdAt => $_getN(10);
  @$pb.TagNumber(11)
  set createdAt($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasCreatedAt() => $_has(10);
  @$pb.TagNumber(11)
  void clearCreatedAt() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureCreatedAt() => $_ensure(10);

  /// The entry is about an anonymous post and leaves out its author, for
  /// every reader (`GetCase` is the one place that names one):
  /// `target_user` is unset and so is `target_id` when it names that account;
  /// `reason` is empty, `created_at` is cut to the day (UTC) and the snapshots
  /// lack the suspension's ID, expiry and note. Such entries are left out
  /// altogether when the log is filtered by an account.
  @$pb.TagNumber(12)
  $core.bool get targetWithheld => $_getBF(11);
  @$pb.TagNumber(12)
  set targetWithheld($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasTargetWithheld() => $_has(11);
  @$pb.TagNumber(12)
  void clearTargetWithheld() => $_clearField(12);
}

class ListAuditLogRequest extends $pb.GeneratedMessage {
  factory ListAuditLogRequest({
    $0.PageRequest? page,
    $core.String? actorId,
    $core.String? action,
    $core.String? targetType,
    $core.String? targetId,
    $core.String? targetUserId,
    $1.Timestamp? since,
    $1.Timestamp? until,
  }) {
    final result = ListAuditLogRequest._();
    if (page != null) result.page = page;
    if (actorId != null) result.actorId = actorId;
    if (action != null) result.action = action;
    if (targetType != null) result.targetType = targetType;
    if (targetId != null) result.targetId = targetId;
    if (targetUserId != null) result.targetUserId = targetUserId;
    if (since != null) result.since = since;
    if (until != null) result.until = until;
    return result;
  }

  ListAuditLogRequest._();

  factory ListAuditLogRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuditLogRequest()..mergeFromBuffer(data, registry);
  factory ListAuditLogRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuditLogRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAuditLogRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListAuditLogRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'actorId')
    ..aOS(3, _omitFieldNames ? '' : 'action')
    ..aOS(4, _omitFieldNames ? '' : 'targetType')
    ..aOS(5, _omitFieldNames ? '' : 'targetId')
    ..aOS(6, _omitFieldNames ? '' : 'targetUserId')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'since',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'until',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuditLogRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuditLogRequest copyWith(void Function(ListAuditLogRequest) updates) =>
      super.copyWith((message) => updates(message as ListAuditLogRequest))
          as ListAuditLogRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListAuditLogRequest() / ListAuditLogRequest.new instead')
  static ListAuditLogRequest create() => ListAuditLogRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAuditLogRequest._();
  @$core.override
  ListAuditLogRequest createEmptyInstance() => ListAuditLogRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAuditLogRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAuditLogRequest>(
          ListAuditLogRequest.$_createMessage);
  static ListAuditLogRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// Only actions by this staff member.
  @$pb.TagNumber(2)
  $core.String get actorId => $_getSZ(1);
  @$pb.TagNumber(2)
  set actorId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasActorId() => $_has(1);
  @$pb.TagNumber(2)
  void clearActorId() => $_clearField(2);

  /// An exact action (`user.suspended`) or a prefix ending in a dot (`user.`).
  @$pb.TagNumber(3)
  $core.String get action => $_getSZ(2);
  @$pb.TagNumber(3)
  set action($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAction() => $_has(2);
  @$pb.TagNumber(3)
  void clearAction() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get targetType => $_getSZ(3);
  @$pb.TagNumber(4)
  set targetType($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasTargetType() => $_has(3);
  @$pb.TagNumber(4)
  void clearTargetType() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get targetId => $_getSZ(4);
  @$pb.TagNumber(5)
  set targetId($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTargetId() => $_has(4);
  @$pb.TagNumber(5)
  void clearTargetId() => $_clearField(5);

  /// Only actions affecting this account.
  @$pb.TagNumber(6)
  $core.String get targetUserId => $_getSZ(5);
  @$pb.TagNumber(6)
  set targetUserId($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasTargetUserId() => $_has(5);
  @$pb.TagNumber(6)
  void clearTargetUserId() => $_clearField(6);

  /// Only actions at or after / before these times.
  @$pb.TagNumber(7)
  $1.Timestamp get since => $_getN(6);
  @$pb.TagNumber(7)
  set since($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasSince() => $_has(6);
  @$pb.TagNumber(7)
  void clearSince() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureSince() => $_ensure(6);

  @$pb.TagNumber(8)
  $1.Timestamp get until => $_getN(7);
  @$pb.TagNumber(8)
  set until($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasUntil() => $_has(7);
  @$pb.TagNumber(8)
  void clearUntil() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureUntil() => $_ensure(7);
}

class ListAuditLogResponse extends $pb.GeneratedMessage {
  factory ListAuditLogResponse({
    $core.Iterable<AuditEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = ListAuditLogResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  ListAuditLogResponse._();

  factory ListAuditLogResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuditLogResponse()..mergeFromBuffer(data, registry);
  factory ListAuditLogResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAuditLogResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAuditLogResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListAuditLogResponse.$_createMessage)
    ..pPM<AuditEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: AuditEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuditLogResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAuditLogResponse copyWith(void Function(ListAuditLogResponse) updates) =>
      super.copyWith((message) => updates(message as ListAuditLogResponse))
          as ListAuditLogResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAuditLogResponse() / ListAuditLogResponse.new instead')
  static ListAuditLogResponse create() => ListAuditLogResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAuditLogResponse._();
  @$core.override
  ListAuditLogResponse createEmptyInstance() => ListAuditLogResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAuditLogResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAuditLogResponse>(
          ListAuditLogResponse.$_createMessage);
  static ListAuditLogResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<AuditEntry> get entries => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

/// A message its handler gave up on.
class DeadLetter extends $pb.GeneratedMessage {
  factory DeadLetter({
    $fixnum.Int64? sequence,
    $core.String? consumer,
    $core.String? subject,
    $core.String? error,
    $fixnum.Int64? deliveries,
    $1.Timestamp? diedAt,
    $core.String? eventId,
    $1.Timestamp? occurredAt,
  }) {
    final result = DeadLetter._();
    if (sequence != null) result.sequence = sequence;
    if (consumer != null) result.consumer = consumer;
    if (subject != null) result.subject = subject;
    if (error != null) result.error = error;
    if (deliveries != null) result.deliveries = deliveries;
    if (diedAt != null) result.diedAt = diedAt;
    if (eventId != null) result.eventId = eventId;
    if (occurredAt != null) result.occurredAt = occurredAt;
    return result;
  }

  DeadLetter._();

  factory DeadLetter.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeadLetter()..mergeFromBuffer(data, registry);
  factory DeadLetter.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeadLetter()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeadLetter',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: DeadLetter.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'sequence')
    ..aOS(2, _omitFieldNames ? '' : 'consumer')
    ..aOS(3, _omitFieldNames ? '' : 'subject')
    ..aOS(4, _omitFieldNames ? '' : 'error')
    ..aInt64(5, _omitFieldNames ? '' : 'deliveries')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'diedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOS(7, _omitFieldNames ? '' : 'eventId')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'occurredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeadLetter clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeadLetter copyWith(void Function(DeadLetter) updates) =>
      super.copyWith((message) => updates(message as DeadLetter)) as DeadLetter;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DeadLetter() / DeadLetter.new instead')
  static DeadLetter create() => DeadLetter._();
  static $pb.GeneratedMessage $_createMessage() => DeadLetter._();
  @$core.override
  DeadLetter createEmptyInstance() => DeadLetter._();
  @$core.pragma('dart2js:noInline')
  static DeadLetter getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeadLetter>(DeadLetter.$_createMessage);
  static DeadLetter? _defaultInstance;

  /// Its place on the `DEAD` stream.
  @$pb.TagNumber(1)
  $fixnum.Int64 get sequence => $_getI64(0);
  @$pb.TagNumber(1)
  set sequence($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSequence() => $_has(0);
  @$pb.TagNumber(1)
  void clearSequence() => $_clearField(1);

  /// The durable consumer (`notify-events`) or job queue
  /// (`job-media-transcode`) it failed in.
  @$pb.TagNumber(2)
  $core.String get consumer => $_getSZ(1);
  @$pb.TagNumber(2)
  set consumer($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasConsumer() => $_has(1);
  @$pb.TagNumber(2)
  void clearConsumer() => $_clearField(2);

  /// Where it was published (`evt.identity.user.deleted`, `job.media.transcode`).
  @$pb.TagNumber(3)
  $core.String get subject => $_getSZ(2);
  @$pb.TagNumber(3)
  set subject($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSubject() => $_has(2);
  @$pb.TagNumber(3)
  void clearSubject() => $_clearField(3);

  /// The last error, or why it could not be read.
  @$pb.TagNumber(4)
  $core.String get error => $_getSZ(3);
  @$pb.TagNumber(4)
  set error($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasError() => $_has(3);
  @$pb.TagNumber(4)
  void clearError() => $_clearField(4);

  /// How often it was delivered before the handler gave up.
  @$pb.TagNumber(5)
  $fixnum.Int64 get deliveries => $_getI64(4);
  @$pb.TagNumber(5)
  set deliveries($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDeliveries() => $_has(4);
  @$pb.TagNumber(5)
  void clearDeliveries() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get diedAt => $_getN(5);
  @$pb.TagNumber(6)
  set diedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasDiedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearDiedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureDiedAt() => $_ensure(5);

  /// For an event: its ID and when it happened. Empty for jobs.
  @$pb.TagNumber(7)
  $core.String get eventId => $_getSZ(6);
  @$pb.TagNumber(7)
  set eventId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEventId() => $_has(6);
  @$pb.TagNumber(7)
  void clearEventId() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get occurredAt => $_getN(7);
  @$pb.TagNumber(8)
  set occurredAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasOccurredAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearOccurredAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureOccurredAt() => $_ensure(7);
}

class ListDeadLettersRequest extends $pb.GeneratedMessage {
  factory ListDeadLettersRequest({
    $core.String? consumerPrefix,
    $core.int? limit,
  }) {
    final result = ListDeadLettersRequest._();
    if (consumerPrefix != null) result.consumerPrefix = consumerPrefix;
    if (limit != null) result.limit = limit;
    return result;
  }

  ListDeadLettersRequest._();

  factory ListDeadLettersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeadLettersRequest()..mergeFromBuffer(data, registry);
  factory ListDeadLettersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeadLettersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDeadLettersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListDeadLettersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'consumerPrefix')
    ..aI(2, _omitFieldNames ? '' : 'limit')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeadLettersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeadLettersRequest copyWith(
          void Function(ListDeadLettersRequest) updates) =>
      super.copyWith((message) => updates(message as ListDeadLettersRequest))
          as ListDeadLettersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDeadLettersRequest() / ListDeadLettersRequest.new instead')
  static ListDeadLettersRequest create() => ListDeadLettersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListDeadLettersRequest._();
  @$core.override
  ListDeadLettersRequest createEmptyInstance() => ListDeadLettersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListDeadLettersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDeadLettersRequest>(
          ListDeadLettersRequest.$_createMessage);
  static ListDeadLettersRequest? _defaultInstance;

  /// Only what failed in consumers whose name starts with this.
  @$pb.TagNumber(1)
  $core.String get consumerPrefix => $_getSZ(0);
  @$pb.TagNumber(1)
  set consumerPrefix($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConsumerPrefix() => $_has(0);
  @$pb.TagNumber(1)
  void clearConsumerPrefix() => $_clearField(1);

  /// At most this many (default and maximum 200).
  @$pb.TagNumber(2)
  $core.int get limit => $_getIZ(1);
  @$pb.TagNumber(2)
  set limit($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLimit() => $_has(1);
  @$pb.TagNumber(2)
  void clearLimit() => $_clearField(2);
}

class ListDeadLettersResponse extends $pb.GeneratedMessage {
  factory ListDeadLettersResponse({
    $core.Iterable<DeadLetter>? letters,
    $fixnum.Int64? total,
  }) {
    final result = ListDeadLettersResponse._();
    if (letters != null) result.letters.addAll(letters);
    if (total != null) result.total = total;
    return result;
  }

  ListDeadLettersResponse._();

  factory ListDeadLettersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeadLettersResponse()..mergeFromBuffer(data, registry);
  factory ListDeadLettersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListDeadLettersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListDeadLettersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListDeadLettersResponse.$_createMessage)
    ..pPM<DeadLetter>(1, _omitFieldNames ? '' : 'letters',
        subBuilder: DeadLetter.$_createMessage)
    ..aInt64(2, _omitFieldNames ? '' : 'total')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeadLettersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListDeadLettersResponse copyWith(
          void Function(ListDeadLettersResponse) updates) =>
      super.copyWith((message) => updates(message as ListDeadLettersResponse))
          as ListDeadLettersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListDeadLettersResponse() / ListDeadLettersResponse.new instead')
  static ListDeadLettersResponse create() => ListDeadLettersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListDeadLettersResponse._();
  @$core.override
  ListDeadLettersResponse createEmptyInstance() => ListDeadLettersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListDeadLettersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListDeadLettersResponse>(
          ListDeadLettersResponse.$_createMessage);
  static ListDeadLettersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<DeadLetter> get letters => $_getList(0);

  /// Messages on the `DEAD` stream, whatever the filter.
  @$pb.TagNumber(2)
  $fixnum.Int64 get total => $_getI64(1);
  @$pb.TagNumber(2)
  set total($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTotal() => $_has(1);
  @$pb.TagNumber(2)
  void clearTotal() => $_clearField(2);
}

class RedriveDeadLettersRequest extends $pb.GeneratedMessage {
  factory RedriveDeadLettersRequest({
    $core.String? consumerPrefix,
  }) {
    final result = RedriveDeadLettersRequest._();
    if (consumerPrefix != null) result.consumerPrefix = consumerPrefix;
    return result;
  }

  RedriveDeadLettersRequest._();

  factory RedriveDeadLettersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedriveDeadLettersRequest()..mergeFromBuffer(data, registry);
  factory RedriveDeadLettersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedriveDeadLettersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RedriveDeadLettersRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: RedriveDeadLettersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'consumerPrefix')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedriveDeadLettersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedriveDeadLettersRequest copyWith(
          void Function(RedriveDeadLettersRequest) updates) =>
      super.copyWith((message) => updates(message as RedriveDeadLettersRequest))
          as RedriveDeadLettersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RedriveDeadLettersRequest() / RedriveDeadLettersRequest.new instead')
  static RedriveDeadLettersRequest create() => RedriveDeadLettersRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      RedriveDeadLettersRequest._();
  @$core.override
  RedriveDeadLettersRequest createEmptyInstance() =>
      RedriveDeadLettersRequest._();
  @$core.pragma('dart2js:noInline')
  static RedriveDeadLettersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RedriveDeadLettersRequest>(
          RedriveDeadLettersRequest.$_createMessage);
  static RedriveDeadLettersRequest? _defaultInstance;

  /// Only what failed in consumers whose name starts with this; empty for all.
  @$pb.TagNumber(1)
  $core.String get consumerPrefix => $_getSZ(0);
  @$pb.TagNumber(1)
  set consumerPrefix($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConsumerPrefix() => $_has(0);
  @$pb.TagNumber(1)
  void clearConsumerPrefix() => $_clearField(1);
}

class RedriveDeadLettersResponse extends $pb.GeneratedMessage {
  factory RedriveDeadLettersResponse({
    $fixnum.Int64? sent,
    $fixnum.Int64? failed,
  }) {
    final result = RedriveDeadLettersResponse._();
    if (sent != null) result.sent = sent;
    if (failed != null) result.failed = failed;
    return result;
  }

  RedriveDeadLettersResponse._();

  factory RedriveDeadLettersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedriveDeadLettersResponse()..mergeFromBuffer(data, registry);
  factory RedriveDeadLettersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RedriveDeadLettersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RedriveDeadLettersResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: RedriveDeadLettersResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'sent')
    ..aInt64(2, _omitFieldNames ? '' : 'failed')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedriveDeadLettersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RedriveDeadLettersResponse copyWith(
          void Function(RedriveDeadLettersResponse) updates) =>
      super.copyWith(
              (message) => updates(message as RedriveDeadLettersResponse))
          as RedriveDeadLettersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RedriveDeadLettersResponse() / RedriveDeadLettersResponse.new instead')
  static RedriveDeadLettersResponse create() => RedriveDeadLettersResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      RedriveDeadLettersResponse._();
  @$core.override
  RedriveDeadLettersResponse createEmptyInstance() =>
      RedriveDeadLettersResponse._();
  @$core.pragma('dart2js:noInline')
  static RedriveDeadLettersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RedriveDeadLettersResponse>(
          RedriveDeadLettersResponse.$_createMessage);
  static RedriveDeadLettersResponse? _defaultInstance;

  /// Sent round again and removed from the dead letters.
  @$pb.TagNumber(1)
  $fixnum.Int64 get sent => $_getI64(0);
  @$pb.TagNumber(1)
  set sent($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSent() => $_has(0);
  @$pb.TagNumber(1)
  void clearSent() => $_clearField(1);

  /// Could not be sent; they stay buried.
  @$pb.TagNumber(2)
  $fixnum.Int64 get failed => $_getI64(1);
  @$pb.TagNumber(2)
  set failed($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFailed() => $_has(1);
  @$pb.TagNumber(2)
  void clearFailed() => $_clearField(2);
}

class ServerSetting extends $pb.GeneratedMessage {
  factory ServerSetting({
    $core.String? section,
    $core.String? key,
    $core.String? env,
    $core.String? description,
    ServerSettingKind? kind,
    $core.Iterable<$core.String>? choices,
    $core.String? defaultValue,
    $core.String? value,
    ServerSettingSource? source,
    $core.bool? secret,
    $core.bool? secretSet,
    $core.String? secretLast4,
    ServerSettingLock? lock,
    $core.String? managedAt,
    $core.bool? live,
    $core.Iterable<ServerProcess>? processes,
    $core.bool? restartPending,
    $core.String? consoleValue,
    $core.bool? consoleSecretSet,
    $core.String? consoleRejected,
  }) {
    final result = ServerSetting._();
    if (section != null) result.section = section;
    if (key != null) result.key = key;
    if (env != null) result.env = env;
    if (description != null) result.description = description;
    if (kind != null) result.kind = kind;
    if (choices != null) result.choices.addAll(choices);
    if (defaultValue != null) result.defaultValue = defaultValue;
    if (value != null) result.value = value;
    if (source != null) result.source = source;
    if (secret != null) result.secret = secret;
    if (secretSet != null) result.secretSet = secretSet;
    if (secretLast4 != null) result.secretLast4 = secretLast4;
    if (lock != null) result.lock = lock;
    if (managedAt != null) result.managedAt = managedAt;
    if (live != null) result.live = live;
    if (processes != null) result.processes.addAll(processes);
    if (restartPending != null) result.restartPending = restartPending;
    if (consoleValue != null) result.consoleValue = consoleValue;
    if (consoleSecretSet != null) result.consoleSecretSet = consoleSecretSet;
    if (consoleRejected != null) result.consoleRejected = consoleRejected;
    return result;
  }

  ServerSetting._();

  factory ServerSetting.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ServerSetting()..mergeFromBuffer(data, registry);
  factory ServerSetting.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ServerSetting()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ServerSetting',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ServerSetting.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'section')
    ..aOS(2, _omitFieldNames ? '' : 'key')
    ..aOS(3, _omitFieldNames ? '' : 'env')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aE<ServerSettingKind>(5, _omitFieldNames ? '' : 'kind',
        enumValues: ServerSettingKind.values)
    ..pPS(6, _omitFieldNames ? '' : 'choices')
    ..aOS(7, _omitFieldNames ? '' : 'defaultValue')
    ..aOS(8, _omitFieldNames ? '' : 'value')
    ..aE<ServerSettingSource>(9, _omitFieldNames ? '' : 'source',
        enumValues: ServerSettingSource.values)
    ..aOB(10, _omitFieldNames ? '' : 'secret')
    ..aOB(11, _omitFieldNames ? '' : 'secretSet')
    ..aOS(12, _omitFieldNames ? '' : 'secretLast4')
    ..aE<ServerSettingLock>(13, _omitFieldNames ? '' : 'lock',
        enumValues: ServerSettingLock.values)
    ..aOS(14, _omitFieldNames ? '' : 'managedAt')
    ..aOB(15, _omitFieldNames ? '' : 'live')
    ..pc<ServerProcess>(
        16, _omitFieldNames ? '' : 'processes', $pb.PbFieldType.KE,
        valueOf: ServerProcess.valueOf,
        enumValues: ServerProcess.values,
        defaultEnumValue: ServerProcess.SERVER_PROCESS_UNSPECIFIED)
    ..aOB(17, _omitFieldNames ? '' : 'restartPending')
    ..aOS(18, _omitFieldNames ? '' : 'consoleValue')
    ..aOB(19, _omitFieldNames ? '' : 'consoleSecretSet')
    ..aOS(20, _omitFieldNames ? '' : 'consoleRejected')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ServerSetting clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ServerSetting copyWith(void Function(ServerSetting) updates) =>
      super.copyWith((message) => updates(message as ServerSetting))
          as ServerSetting;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ServerSetting() / ServerSetting.new instead')
  static ServerSetting create() => ServerSetting._();
  static $pb.GeneratedMessage $_createMessage() => ServerSetting._();
  @$core.override
  ServerSetting createEmptyInstance() => ServerSetting._();
  @$core.pragma('dart2js:noInline')
  static ServerSetting getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ServerSetting>(
          ServerSetting.$_createMessage);
  static ServerSetting? _defaultInstance;

  /// `[section]` in `tokuly.toml`, e.g. `media`.
  @$pb.TagNumber(1)
  $core.String get section => $_getSZ(0);
  @$pb.TagNumber(1)
  set section($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSection() => $_has(0);
  @$pb.TagNumber(1)
  void clearSection() => $_clearField(1);

  /// The key inside the section, e.g. `max_video_hours`.
  @$pb.TagNumber(2)
  $core.String get key => $_getSZ(1);
  @$pb.TagNumber(2)
  set key($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearKey() => $_clearField(2);

  /// The environment variable, e.g. `TOKULY_MEDIA_MAX_VIDEO_HOURS`.
  @$pb.TagNumber(3)
  $core.String get env => $_getSZ(2);
  @$pb.TagNumber(3)
  set env($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEnv() => $_has(2);
  @$pb.TagNumber(3)
  void clearEnv() => $_clearField(3);

  /// What the setting does (English, from the backend's documentation).
  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  @$pb.TagNumber(5)
  ServerSettingKind get kind => $_getN(4);
  @$pb.TagNumber(5)
  set kind(ServerSettingKind value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasKind() => $_has(4);
  @$pb.TagNumber(5)
  void clearKind() => $_clearField(5);

  /// The values accepted, when there is a fixed list.
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get choices => $_getList(5);

  /// The default as text (lists comma separated); unset when there is none.
  /// Unset for secrets.
  @$pb.TagNumber(7)
  $core.String get defaultValue => $_getSZ(6);
  @$pb.TagNumber(7)
  set defaultValue($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDefaultValue() => $_has(6);
  @$pb.TagNumber(7)
  void clearDefaultValue() => $_clearField(7);

  /// The value in force as text; unset for secrets and when nothing sets it.
  @$pb.TagNumber(8)
  $core.String get value => $_getSZ(7);
  @$pb.TagNumber(8)
  set value($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasValue() => $_has(7);
  @$pb.TagNumber(8)
  void clearValue() => $_clearField(8);

  @$pb.TagNumber(9)
  ServerSettingSource get source => $_getN(8);
  @$pb.TagNumber(9)
  set source(ServerSettingSource value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasSource() => $_has(8);
  @$pb.TagNumber(9)
  void clearSource() => $_clearField(9);

  /// Write-only: neither `value`, `default_value` nor `console_value` is ever returned.
  @$pb.TagNumber(10)
  $core.bool get secret => $_getBF(9);
  @$pb.TagNumber(10)
  set secret($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasSecret() => $_has(9);
  @$pb.TagNumber(10)
  void clearSecret() => $_clearField(10);

  /// A secret has a value in force.
  @$pb.TagNumber(11)
  $core.bool get secretSet => $_getBF(10);
  @$pb.TagNumber(11)
  set secretSet($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasSecretSet() => $_has(10);
  @$pb.TagNumber(11)
  void clearSecretSet() => $_clearField(11);

  /// The last four characters of a secret saved in this console.
  @$pb.TagNumber(12)
  $core.String get secretLast4 => $_getSZ(11);
  @$pb.TagNumber(12)
  set secretLast4($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasSecretLast4() => $_has(11);
  @$pb.TagNumber(12)
  void clearSecretLast4() => $_clearField(12);

  @$pb.TagNumber(13)
  ServerSettingLock get lock => $_getN(12);
  @$pb.TagNumber(13)
  set lock(ServerSettingLock value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasLock() => $_has(12);
  @$pb.TagNumber(13)
  void clearLock() => $_clearField(13);

  /// The console path of the screen that edits it (`/admin/chat-ai`), with
  /// SERVER_SETTING_LOCK_MANAGED_ELSEWHERE.
  @$pb.TagNumber(14)
  $core.String get managedAt => $_getSZ(13);
  @$pb.TagNumber(14)
  set managedAt($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasManagedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearManagedAt() => $_clearField(14);

  /// A change applies at once; otherwise on restart of `processes`.
  @$pb.TagNumber(15)
  $core.bool get live => $_getBF(14);
  @$pb.TagNumber(15)
  set live($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasLive() => $_has(14);
  @$pb.TagNumber(15)
  void clearLive() => $_clearField(15);

  /// The processes that read the setting.
  @$pb.TagNumber(16)
  $pb.PbList<ServerProcess> get processes => $_getList(15);

  /// This API process runs with another value than the one in force now:
  /// the change needs a restart of `processes`.
  @$pb.TagNumber(17)
  $core.bool get restartPending => $_getBF(16);
  @$pb.TagNumber(17)
  set restartPending($core.bool value) => $_setBool(16, value);
  @$pb.TagNumber(17)
  $core.bool hasRestartPending() => $_has(16);
  @$pb.TagNumber(17)
  void clearRestartPending() => $_clearField(17);

  /// What this console saved, also while a higher layer overrides it.
  /// Unset when nothing is saved, and for secrets (see `console_secret_set`).
  @$pb.TagNumber(18)
  $core.String get consoleValue => $_getSZ(17);
  @$pb.TagNumber(18)
  set consoleValue($core.String value) => $_setString(17, value);
  @$pb.TagNumber(18)
  $core.bool hasConsoleValue() => $_has(17);
  @$pb.TagNumber(18)
  void clearConsoleValue() => $_clearField(18);

  /// A secret is saved in this console.
  @$pb.TagNumber(19)
  $core.bool get consoleSecretSet => $_getBF(18);
  @$pb.TagNumber(19)
  set consoleSecretSet($core.bool value) => $_setBool(18, value);
  @$pb.TagNumber(19)
  $core.bool hasConsoleSecretSet() => $_has(18);
  @$pb.TagNumber(19)
  void clearConsoleSecretSet() => $_clearField(19);

  /// Why the value saved in this console is not in force: the section did
  /// not pass its checks with it (all console values of the section are set
  /// aside together, so the server starts without them). Empty when in force.
  @$pb.TagNumber(20)
  $core.String get consoleRejected => $_getSZ(19);
  @$pb.TagNumber(20)
  set consoleRejected($core.String value) => $_setString(19, value);
  @$pb.TagNumber(20)
  $core.bool hasConsoleRejected() => $_has(19);
  @$pb.TagNumber(20)
  void clearConsoleRejected() => $_clearField(20);
}

class ListServerSettingsRequest extends $pb.GeneratedMessage {
  factory ListServerSettingsRequest() => ListServerSettingsRequest._();

  ListServerSettingsRequest._();

  factory ListServerSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingsRequest()..mergeFromBuffer(data, registry);
  factory ListServerSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListServerSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListServerSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingsRequest copyWith(
          void Function(ListServerSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as ListServerSettingsRequest))
          as ListServerSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListServerSettingsRequest() / ListServerSettingsRequest.new instead')
  static ListServerSettingsRequest create() => ListServerSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListServerSettingsRequest._();
  @$core.override
  ListServerSettingsRequest createEmptyInstance() =>
      ListServerSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListServerSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListServerSettingsRequest>(
          ListServerSettingsRequest.$_createMessage);
  static ListServerSettingsRequest? _defaultInstance;
}

class ListServerSettingsResponse extends $pb.GeneratedMessage {
  factory ListServerSettingsResponse({
    $core.Iterable<ServerSetting>? settings,
    $core.String? filePath,
  }) {
    final result = ListServerSettingsResponse._();
    if (settings != null) result.settings.addAll(settings);
    if (filePath != null) result.filePath = filePath;
    return result;
  }

  ListServerSettingsResponse._();

  factory ListServerSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingsResponse()..mergeFromBuffer(data, registry);
  factory ListServerSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListServerSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListServerSettingsResponse.$_createMessage)
    ..pPM<ServerSetting>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: ServerSetting.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'filePath')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingsResponse copyWith(
          void Function(ListServerSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListServerSettingsResponse))
          as ListServerSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListServerSettingsResponse() / ListServerSettingsResponse.new instead')
  static ListServerSettingsResponse create() => ListServerSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListServerSettingsResponse._();
  @$core.override
  ListServerSettingsResponse createEmptyInstance() =>
      ListServerSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListServerSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListServerSettingsResponse>(
          ListServerSettingsResponse.$_createMessage);
  static ListServerSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ServerSetting> get settings => $_getList(0);

  /// The `tokuly.toml` the backend read; empty when none.
  @$pb.TagNumber(2)
  $core.String get filePath => $_getSZ(1);
  @$pb.TagNumber(2)
  set filePath($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFilePath() => $_has(1);
  @$pb.TagNumber(2)
  void clearFilePath() => $_clearField(2);
}

class UpdateServerSettingRequest extends $pb.GeneratedMessage {
  factory UpdateServerSettingRequest({
    $core.String? section,
    $core.String? key,
    $core.String? value,
    $core.bool? reset,
  }) {
    final result = UpdateServerSettingRequest._();
    if (section != null) result.section = section;
    if (key != null) result.key = key;
    if (value != null) result.value = value;
    if (reset != null) result.reset = reset;
    return result;
  }

  UpdateServerSettingRequest._();

  factory UpdateServerSettingRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateServerSettingRequest()..mergeFromBuffer(data, registry);
  factory UpdateServerSettingRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateServerSettingRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateServerSettingRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UpdateServerSettingRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'section')
    ..aOS(2, _omitFieldNames ? '' : 'key')
    ..aOS(3, _omitFieldNames ? '' : 'value')
    ..aOB(4, _omitFieldNames ? '' : 'reset')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateServerSettingRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateServerSettingRequest copyWith(
          void Function(UpdateServerSettingRequest) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateServerSettingRequest))
          as UpdateServerSettingRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateServerSettingRequest() / UpdateServerSettingRequest.new instead')
  static UpdateServerSettingRequest create() => UpdateServerSettingRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateServerSettingRequest._();
  @$core.override
  UpdateServerSettingRequest createEmptyInstance() =>
      UpdateServerSettingRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateServerSettingRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateServerSettingRequest>(
          UpdateServerSettingRequest.$_createMessage);
  static UpdateServerSettingRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get section => $_getSZ(0);
  @$pb.TagNumber(1)
  set section($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSection() => $_has(0);
  @$pb.TagNumber(1)
  void clearSection() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get key => $_getSZ(1);
  @$pb.TagNumber(2)
  set key($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearKey() => $_clearField(2);

  /// The new value as text (lists comma separated). Ignored with `reset`.
  @$pb.TagNumber(3)
  $core.String get value => $_getSZ(2);
  @$pb.TagNumber(3)
  set value($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasValue() => $_has(2);
  @$pb.TagNumber(3)
  void clearValue() => $_clearField(3);

  /// Removes the console value: the default (or a lower layer) applies again.
  @$pb.TagNumber(4)
  $core.bool get reset => $_getBF(3);
  @$pb.TagNumber(4)
  set reset($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReset() => $_has(3);
  @$pb.TagNumber(4)
  void clearReset() => $_clearField(4);
}

class UpdateServerSettingResponse extends $pb.GeneratedMessage {
  factory UpdateServerSettingResponse({
    ServerSetting? setting,
  }) {
    final result = UpdateServerSettingResponse._();
    if (setting != null) result.setting = setting;
    return result;
  }

  UpdateServerSettingResponse._();

  factory UpdateServerSettingResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateServerSettingResponse()..mergeFromBuffer(data, registry);
  factory UpdateServerSettingResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateServerSettingResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateServerSettingResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: UpdateServerSettingResponse.$_createMessage)
    ..aOM<ServerSetting>(1, _omitFieldNames ? '' : 'setting',
        subBuilder: ServerSetting.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateServerSettingResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateServerSettingResponse copyWith(
          void Function(UpdateServerSettingResponse) updates) =>
      super.copyWith(
              (message) => updates(message as UpdateServerSettingResponse))
          as UpdateServerSettingResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateServerSettingResponse() / UpdateServerSettingResponse.new instead')
  static UpdateServerSettingResponse create() =>
      UpdateServerSettingResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      UpdateServerSettingResponse._();
  @$core.override
  UpdateServerSettingResponse createEmptyInstance() =>
      UpdateServerSettingResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateServerSettingResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateServerSettingResponse>(
          UpdateServerSettingResponse.$_createMessage);
  static UpdateServerSettingResponse? _defaultInstance;

  @$pb.TagNumber(1)
  ServerSetting get setting => $_getN(0);
  @$pb.TagNumber(1)
  set setting(ServerSetting value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSetting() => $_has(0);
  @$pb.TagNumber(1)
  void clearSetting() => $_clearField(1);
  @$pb.TagNumber(1)
  ServerSetting ensureSetting() => $_ensure(0);
}

class ExportServerSettingsRequest extends $pb.GeneratedMessage {
  factory ExportServerSettingsRequest() => ExportServerSettingsRequest._();

  ExportServerSettingsRequest._();

  factory ExportServerSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExportServerSettingsRequest()..mergeFromBuffer(data, registry);
  factory ExportServerSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExportServerSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExportServerSettingsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ExportServerSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExportServerSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExportServerSettingsRequest copyWith(
          void Function(ExportServerSettingsRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ExportServerSettingsRequest))
          as ExportServerSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ExportServerSettingsRequest() / ExportServerSettingsRequest.new instead')
  static ExportServerSettingsRequest create() =>
      ExportServerSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ExportServerSettingsRequest._();
  @$core.override
  ExportServerSettingsRequest createEmptyInstance() =>
      ExportServerSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static ExportServerSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ExportServerSettingsRequest>(
          ExportServerSettingsRequest.$_createMessage);
  static ExportServerSettingsRequest? _defaultInstance;
}

class ExportServerSettingsResponse extends $pb.GeneratedMessage {
  factory ExportServerSettingsResponse({
    $core.String? toml,
  }) {
    final result = ExportServerSettingsResponse._();
    if (toml != null) result.toml = toml;
    return result;
  }

  ExportServerSettingsResponse._();

  factory ExportServerSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExportServerSettingsResponse()..mergeFromBuffer(data, registry);
  factory ExportServerSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ExportServerSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ExportServerSettingsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ExportServerSettingsResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'toml')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExportServerSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ExportServerSettingsResponse copyWith(
          void Function(ExportServerSettingsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ExportServerSettingsResponse))
          as ExportServerSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ExportServerSettingsResponse() / ExportServerSettingsResponse.new instead')
  static ExportServerSettingsResponse create() =>
      ExportServerSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ExportServerSettingsResponse._();
  @$core.override
  ExportServerSettingsResponse createEmptyInstance() =>
      ExportServerSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static ExportServerSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ExportServerSettingsResponse>(
          ExportServerSettingsResponse.$_createMessage);
  static ExportServerSettingsResponse? _defaultInstance;

  /// A `tokuly.toml`; each value carries a comment naming where it came from.
  @$pb.TagNumber(1)
  $core.String get toml => $_getSZ(0);
  @$pb.TagNumber(1)
  set toml($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasToml() => $_has(0);
  @$pb.TagNumber(1)
  void clearToml() => $_clearField(1);
}

/// One change made in the console.
class ServerSettingChange extends $pb.GeneratedMessage {
  factory ServerSettingChange({
    $core.String? id,
    $core.String? section,
    $core.String? key,
    $core.String? oldValue,
    $core.String? newValue,
    $core.bool? secret,
    $0.UserSummary? actor,
    $1.Timestamp? changedAt,
  }) {
    final result = ServerSettingChange._();
    if (id != null) result.id = id;
    if (section != null) result.section = section;
    if (key != null) result.key = key;
    if (oldValue != null) result.oldValue = oldValue;
    if (newValue != null) result.newValue = newValue;
    if (secret != null) result.secret = secret;
    if (actor != null) result.actor = actor;
    if (changedAt != null) result.changedAt = changedAt;
    return result;
  }

  ServerSettingChange._();

  factory ServerSettingChange.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ServerSettingChange()..mergeFromBuffer(data, registry);
  factory ServerSettingChange.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ServerSettingChange()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ServerSettingChange',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ServerSettingChange.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'section')
    ..aOS(3, _omitFieldNames ? '' : 'key')
    ..aOS(4, _omitFieldNames ? '' : 'oldValue')
    ..aOS(5, _omitFieldNames ? '' : 'newValue')
    ..aOB(6, _omitFieldNames ? '' : 'secret')
    ..aOM<$0.UserSummary>(7, _omitFieldNames ? '' : 'actor',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'changedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ServerSettingChange clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ServerSettingChange copyWith(void Function(ServerSettingChange) updates) =>
      super.copyWith((message) => updates(message as ServerSettingChange))
          as ServerSettingChange;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ServerSettingChange() / ServerSettingChange.new instead')
  static ServerSettingChange create() => ServerSettingChange._();
  static $pb.GeneratedMessage $_createMessage() => ServerSettingChange._();
  @$core.override
  ServerSettingChange createEmptyInstance() => ServerSettingChange._();
  @$core.pragma('dart2js:noInline')
  static ServerSettingChange getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ServerSettingChange>(
          ServerSettingChange.$_createMessage);
  static ServerSettingChange? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get section => $_getSZ(1);
  @$pb.TagNumber(2)
  set section($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSection() => $_has(1);
  @$pb.TagNumber(2)
  void clearSection() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get key => $_getSZ(2);
  @$pb.TagNumber(3)
  set key($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasKey() => $_has(2);
  @$pb.TagNumber(3)
  void clearKey() => $_clearField(3);

  /// The console value before and after; unset when there was none (the
  /// lower layers applied). Secrets read `••••`.
  @$pb.TagNumber(4)
  $core.String get oldValue => $_getSZ(3);
  @$pb.TagNumber(4)
  set oldValue($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasOldValue() => $_has(3);
  @$pb.TagNumber(4)
  void clearOldValue() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get newValue => $_getSZ(4);
  @$pb.TagNumber(5)
  set newValue($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasNewValue() => $_has(4);
  @$pb.TagNumber(5)
  void clearNewValue() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get secret => $_getBF(5);
  @$pb.TagNumber(6)
  set secret($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasSecret() => $_has(5);
  @$pb.TagNumber(6)
  void clearSecret() => $_clearField(6);

  /// Unset for deleted accounts.
  @$pb.TagNumber(7)
  $0.UserSummary get actor => $_getN(6);
  @$pb.TagNumber(7)
  set actor($0.UserSummary value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasActor() => $_has(6);
  @$pb.TagNumber(7)
  void clearActor() => $_clearField(7);
  @$pb.TagNumber(7)
  $0.UserSummary ensureActor() => $_ensure(6);

  @$pb.TagNumber(8)
  $1.Timestamp get changedAt => $_getN(7);
  @$pb.TagNumber(8)
  set changedAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasChangedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearChangedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureChangedAt() => $_ensure(7);
}

class ListServerSettingChangesRequest extends $pb.GeneratedMessage {
  factory ListServerSettingChangesRequest({
    $0.PageRequest? page,
    $core.String? section,
    $core.String? key,
  }) {
    final result = ListServerSettingChangesRequest._();
    if (page != null) result.page = page;
    if (section != null) result.section = section;
    if (key != null) result.key = key;
    return result;
  }

  ListServerSettingChangesRequest._();

  factory ListServerSettingChangesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingChangesRequest()..mergeFromBuffer(data, registry);
  factory ListServerSettingChangesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingChangesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListServerSettingChangesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListServerSettingChangesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'section')
    ..aOS(3, _omitFieldNames ? '' : 'key')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingChangesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingChangesRequest copyWith(
          void Function(ListServerSettingChangesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListServerSettingChangesRequest))
          as ListServerSettingChangesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListServerSettingChangesRequest() / ListServerSettingChangesRequest.new instead')
  static ListServerSettingChangesRequest create() =>
      ListServerSettingChangesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListServerSettingChangesRequest._();
  @$core.override
  ListServerSettingChangesRequest createEmptyInstance() =>
      ListServerSettingChangesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListServerSettingChangesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListServerSettingChangesRequest>(
          ListServerSettingChangesRequest.$_createMessage);
  static ListServerSettingChangesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $0.PageRequest get page => $_getN(0);
  @$pb.TagNumber(1)
  set page($0.PageRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPage() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.PageRequest ensurePage() => $_ensure(0);

  /// Only this setting (both set), or every setting (both empty).
  @$pb.TagNumber(2)
  $core.String get section => $_getSZ(1);
  @$pb.TagNumber(2)
  set section($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSection() => $_has(1);
  @$pb.TagNumber(2)
  void clearSection() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get key => $_getSZ(2);
  @$pb.TagNumber(3)
  set key($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasKey() => $_has(2);
  @$pb.TagNumber(3)
  void clearKey() => $_clearField(3);
}

class ListServerSettingChangesResponse extends $pb.GeneratedMessage {
  factory ListServerSettingChangesResponse({
    $core.Iterable<ServerSettingChange>? changes,
    $0.PageInfo? page,
  }) {
    final result = ListServerSettingChangesResponse._();
    if (changes != null) result.changes.addAll(changes);
    if (page != null) result.page = page;
    return result;
  }

  ListServerSettingChangesResponse._();

  factory ListServerSettingChangesResponse.fromBuffer(
          $core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingChangesResponse()..mergeFromBuffer(data, registry);
  factory ListServerSettingChangesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListServerSettingChangesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListServerSettingChangesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.admin.v1'),
      createEmptyInstance: ListServerSettingChangesResponse.$_createMessage)
    ..pPM<ServerSettingChange>(1, _omitFieldNames ? '' : 'changes',
        subBuilder: ServerSettingChange.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingChangesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListServerSettingChangesResponse copyWith(
          void Function(ListServerSettingChangesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListServerSettingChangesResponse))
          as ListServerSettingChangesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListServerSettingChangesResponse() / ListServerSettingChangesResponse.new instead')
  static ListServerSettingChangesResponse create() =>
      ListServerSettingChangesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListServerSettingChangesResponse._();
  @$core.override
  ListServerSettingChangesResponse createEmptyInstance() =>
      ListServerSettingChangesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListServerSettingChangesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListServerSettingChangesResponse>(
          ListServerSettingChangesResponse.$_createMessage);
  static ListServerSettingChangesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<ServerSettingChange> get changes => $_getList(0);

  @$pb.TagNumber(2)
  $0.PageInfo get page => $_getN(1);
  @$pb.TagNumber(2)
  set page($0.PageInfo value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPage() => $_has(1);
  @$pb.TagNumber(2)
  void clearPage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.PageInfo ensurePage() => $_ensure(1);
}

/// The reports queue. Reports filed through the engagement domain are grouped
/// into one open case per reported subject; a moderator resolves the case with
/// an action. Every RPC needs the `moderator` role.
class ModerationServiceApi {
  final $pb.RpcClient _client;

  ModerationServiceApi(this._client);

  /// The queue, filtered and sorted. Lists open cases unless `status` says
  /// otherwise. Role: `moderator`.
  /// Errors: INVALID_CURSOR (a cursor from a different sort order).
  $async.Future<ListCasesResponse> listCases(
          $pb.ClientContext? ctx, ListCasesRequest request) =>
      _client.invoke<ListCasesResponse>(
          ctx, 'ModerationService', 'ListCases', request, ListCasesResponse());

  /// One case with its latest reports, internal notes, the actions taken on it
  /// and the moderation record of the content owner. A case about the
  /// caller's own content or account comes with `conflict_of_interest` and
  /// without reports, notes or owner record: nobody learns who reported them.
  /// Role: `moderator`.
  /// Errors: CASE_NOT_FOUND, RATE_LIMITED (the case would name the hidden
  /// author of an anonymous post, and the caller has already been shown as
  /// many of them in the last hour as the limit allows).
  $async.Future<GetCaseResponse> getCase(
          $pb.ClientContext? ctx, GetCaseRequest request) =>
      _client.invoke<GetCaseResponse>(
          ctx, 'ModerationService', 'GetCase', request, GetCaseResponse());

  /// The reported account's プロフ帳 as far as it reaches anybody: every field
  /// and card whatever its audience (friends, close friends, a circle...),
  /// with the audiences, but not what the owner keeps to themself ("only me"
  /// fields, hidden cards). For an open case about an account. Written to the
  /// audit log (`case.profile_viewed`). Role: `moderator`. Errors:
  /// CASE_NOT_FOUND, CASE_CLOSED, NOT_AN_ACCOUNT (the case is about content),
  /// CONFLICT_OF_INTEREST (the case is about the caller, or the caller
  /// reported it).
  $async.Future<GetReportedProfileResponse> getReportedProfile(
          $pb.ClientContext? ctx, GetReportedProfileRequest request) =>
      _client.invoke<GetReportedProfileResponse>(ctx, 'ModerationService',
          'GetReportedProfile', request, GetReportedProfileResponse());

  /// All reports grouped into a case, newest first. Role: `moderator`.
  /// Errors: CASE_NOT_FOUND, CONFLICT_OF_INTEREST (the case is about the
  /// caller's own content or account).
  $async.Future<ListCaseReportsResponse> listCaseReports(
          $pb.ClientContext? ctx, ListCaseReportsRequest request) =>
      _client.invoke<ListCaseReportsResponse>(ctx, 'ModerationService',
          'ListCaseReports', request, ListCaseReportsResponse());

  /// Assigns an open case to a moderator (default: the caller) or clears the
  /// assignment. Assignment is advisory: any moderator may still resolve it.
  /// Role: `moderator`.
  /// Errors: CASE_NOT_FOUND, CASE_ALREADY_RESOLVED, ASSIGNEE_NOT_MODERATOR,
  /// CONFLICT_OF_INTEREST (the case is about the caller's own content or
  /// account).
  $async.Future<AssignCaseResponse> assignCase(
          $pb.ClientContext? ctx, AssignCaseRequest request) =>
      _client.invoke<AssignCaseResponse>(ctx, 'ModerationService', 'AssignCase',
          request, AssignCaseResponse());

  /// Adds an internal note to a case (never shown to users). Role: `moderator`.
  /// Errors: CASE_NOT_FOUND, NOTE_INVALID, CONFLICT_OF_INTEREST (the case is
  /// about the caller's own content or account).
  $async.Future<AddCaseNoteResponse> addCaseNote(
          $pb.ClientContext? ctx, AddCaseNoteRequest request) =>
      _client.invoke<AddCaseNoteResponse>(ctx, 'ModerationService',
          'AddCaseNote', request, AddCaseNoteResponse());

  /// Closes an open case with an action. Depending on the action the content
  /// is taken down, the owner is warned, suspended or banned, and every
  /// reporter is told their report was handled. Role: `moderator`.
  /// Errors: CASE_NOT_FOUND, CASE_ALREADY_RESOLVED, ACTION_INVALID,
  /// ACTION_NOT_APPLICABLE (content removal of an account, or an owner action
  /// when the owner is gone), REASON_REQUIRED, REASON_TOO_LONG, NOTE_INVALID,
  /// SUSPENSION_DURATION_INVALID, CONFLICT_OF_INTEREST (the case is about the
  /// caller's own content or account, or the caller is involved in an
  /// anonymous post), TARGET_IS_STAFF (only admins sanction staff),
  /// RATE_LIMITED, FORBIDDEN and LAST_ADMIN (as SuspendUser).
  $async.Future<ResolveCaseResponse> resolveCase(
          $pb.ClientContext? ctx, ResolveCaseRequest request) =>
      _client.invoke<ResolveCaseResponse>(ctx, 'ModerationService',
          'ResolveCase', request, ResolveCaseResponse());

  /// Puts a resolved case back into the queue (e.g. after a mistaken
  /// dismissal). Actions already taken are not undone. Role: `moderator`.
  /// Errors: CASE_NOT_FOUND, CASE_NOT_RESOLVED, CASE_SUPERSEDED (a newer open
  /// case exists for the same subject), CONFLICT_OF_INTEREST (the case is
  /// about the caller's own content or account).
  $async.Future<ReopenCaseResponse> reopenCase(
          $pb.ClientContext? ctx, ReopenCaseRequest request) =>
      _client.invoke<ReopenCaseResponse>(ctx, 'ModerationService', 'ReopenCase',
          request, ReopenCaseResponse());

  /// Takes content down by reference, without a report. The owning domain
  /// removes it and the owner is notified. An open case about the same subject
  /// is resolved along the way. Role: `moderator`.
  /// Errors: SUBJECT_INVALID, SUBJECT_NOT_FOUND, ACTION_NOT_APPLICABLE (accounts
  /// are suspended, not removed), REASON_REQUIRED, REASON_TOO_LONG,
  /// NOTE_INVALID, CONFLICT_OF_INTEREST, RATE_LIMITED.
  $async.Future<TakedownContentResponse> takedownContent(
          $pb.ClientContext? ctx, TakedownContentRequest request) =>
      _client.invoke<TakedownContentResponse>(ctx, 'ModerationService',
          'TakedownContent', request, TakedownContentResponse());

  /// The moderation log: every action taken, newest first. Filter by
  /// `user_id` for one account's moderation history. Role: `moderator`.
  $async.Future<ListModerationActionsResponse> listModerationActions(
          $pb.ClientContext? ctx, ListModerationActionsRequest request) =>
      _client.invoke<ListModerationActionsResponse>(ctx, 'ModerationService',
          'ListModerationActions', request, ListModerationActionsResponse());
}

/// Account administration. Role: `moderator`, except SetUserRoles (`admin`).
/// Moderators cannot sanction staff accounts (admins and moderators); admins can.
class UserAdminServiceApi {
  final $pb.RpcClient _client;

  UserAdminServiceApi(this._client);

  /// Finds accounts by handle, display name, email address or ID; an empty
  /// query lists the newest accounts. Role: `moderator`.
  /// Errors: QUERY_TOO_LONG, ROLE_INVALID.
  $async.Future<SearchUsersResponse> searchUsers(
          $pb.ClientContext? ctx, SearchUsersRequest request) =>
      _client.invoke<SearchUsersResponse>(ctx, 'UserAdminService',
          'SearchUsers', request, SearchUsersResponse());

  /// The staff view of one account with its moderation record and latest
  /// moderation actions. Role: `moderator`.
  /// Errors: USER_NOT_FOUND.
  $async.Future<GetUserResponse> getUser(
          $pb.ClientContext? ctx, GetUserRequest request) =>
      _client.invoke<GetUserResponse>(
          ctx, 'UserAdminService', 'GetUser', request, GetUserResponse());

  /// Sends the account a warning (notification kind `system.warning`).
  /// Role: `moderator`.
  /// Errors: USER_NOT_FOUND, REASON_REQUIRED, REASON_TOO_LONG, NOTE_INVALID,
  /// CANNOT_SANCTION_SELF, TARGET_IS_STAFF, RATE_LIMITED.
  $async.Future<WarnUserResponse> warnUser(
          $pb.ClientContext? ctx, WarnUserRequest request) =>
      _client.invoke<WarnUserResponse>(
          ctx, 'UserAdminService', 'WarnUser', request, WarnUserResponse());

  /// Suspends the account for a period or bans it permanently. The user is
  /// signed out everywhere and cannot sign in; a timed suspension is lifted
  /// automatically. Suspending an already suspended account replaces the
  /// current suspension. Suspending staff (admins only) takes turns with role
  /// changes and needs the caller to still be an active admin at that
  /// moment, so two admins suspending each other leave one of them in.
  /// Role: `moderator`.
  /// Errors: USER_NOT_FOUND, REASON_REQUIRED, REASON_TOO_LONG, NOTE_INVALID,
  /// SUSPENSION_DURATION_INVALID, CANNOT_SANCTION_SELF, TARGET_IS_STAFF,
  /// RATE_LIMITED, FORBIDDEN (the caller's admin role or account was taken a
  /// moment ago), LAST_ADMIN (the target is the last active admin).
  $async.Future<SuspendUserResponse> suspendUser(
          $pb.ClientContext? ctx, SuspendUserRequest request) =>
      _client.invoke<SuspendUserResponse>(ctx, 'UserAdminService',
          'SuspendUser', request, SuspendUserResponse());

  /// Lifts a suspension or ban. Role: `moderator`.
  /// Errors: USER_NOT_FOUND, USER_NOT_SUSPENDED, NOTE_INVALID, TARGET_IS_STAFF.
  $async.Future<UnsuspendUserResponse> unsuspendUser(
          $pb.ClientContext? ctx, UnsuspendUserRequest request) =>
      _client.invoke<UnsuspendUserResponse>(ctx, 'UserAdminService',
          'UnsuspendUser', request, UnsuspendUserResponse());

  /// Grants or removes the verified badge. Role: `moderator`; the badge of a
  /// staff account (the caller's own included) only an admin changes.
  /// Errors: USER_NOT_FOUND, NOTE_INVALID, TARGET_IS_STAFF.
  $async.Future<SetUserVerifiedResponse> setUserVerified(
          $pb.ClientContext? ctx, SetUserVerifiedRequest request) =>
      _client.invoke<SetUserVerifiedResponse>(ctx, 'UserAdminService',
          'SetUserVerified', request, SetUserVerifiedResponse());

  /// Replaces the account's roles. Granted roles apply when the user's access
  /// token is next refreshed; when a role is removed the user is signed out so
  /// it stops applying at once. Changes take turns, and each needs the caller
  /// to still hold `admin` at that moment, so two admins demoting each other
  /// at once leave one of them admin. Role: `admin`.
  /// Errors: USER_NOT_FOUND, ROLE_INVALID, CANNOT_DEMOTE_SELF (an admin cannot
  /// drop their own admin role), NOTE_INVALID, FORBIDDEN (also when the
  /// caller's own admin role was removed a moment ago).
  $async.Future<SetUserRolesResponse> setUserRoles(
          $pb.ClientContext? ctx, SetUserRolesRequest request) =>
      _client.invoke<SetUserRolesResponse>(ctx, 'UserAdminService',
          'SetUserRoles', request, SetUserRolesResponse());

  /// Signs the account out of every device (e.g. after a compromise).
  /// Role: `moderator`.
  /// Errors: USER_NOT_FOUND, NOTE_INVALID, TARGET_IS_STAFF.
  $async.Future<RevokeUserSessionsResponse> revokeUserSessions(
          $pb.ClientContext? ctx, RevokeUserSessionsRequest request) =>
      _client.invoke<RevokeUserSessionsResponse>(ctx, 'UserAdminService',
          'RevokeUserSessions', request, RevokeUserSessionsResponse());
}

/// Feature flags, evaluated per user by every service and sent to clients with
/// their account (`Me.features`). Every RPC needs the `admin` role.
class FeatureFlagServiceApi {
  final $pb.RpcClient _client;

  FeatureFlagServiceApi(this._client);

  /// All flags by name, optionally filtered by a name fragment. Role: `admin`.
  $async.Future<ListFlagsResponse> listFlags(
          $pb.ClientContext? ctx, ListFlagsRequest request) =>
      _client.invoke<ListFlagsResponse>(
          ctx, 'FeatureFlagService', 'ListFlags', request, ListFlagsResponse());

  /// Creates a flag. Role: `admin`.
  /// Errors: FLAG_NAME_INVALID, FLAG_EXISTS, FLAG_DESCRIPTION_TOO_LONG,
  /// ROLLOUT_INVALID, USER_NOT_FOUND (allow-list entry).
  $async.Future<CreateFlagResponse> createFlag(
          $pb.ClientContext? ctx, CreateFlagRequest request) =>
      _client.invoke<CreateFlagResponse>(ctx, 'FeatureFlagService',
          'CreateFlag', request, CreateFlagResponse());

  /// Changes the given fields of a flag; takes effect within seconds.
  /// Role: `admin`.
  /// Errors: FLAG_NOT_FOUND, FLAG_DESCRIPTION_TOO_LONG, ROLLOUT_INVALID,
  /// ALLOW_LIST_TOO_LONG (the list after the change is too long),
  /// USER_NOT_FOUND (an added allow-list entry).
  $async.Future<UpdateFlagResponse> updateFlag(
          $pb.ClientContext? ctx, UpdateFlagRequest request) =>
      _client.invoke<UpdateFlagResponse>(ctx, 'FeatureFlagService',
          'UpdateFlag', request, UpdateFlagResponse());

  /// Deletes a flag; it is off for everyone from then on. Role: `admin`.
  /// Errors: FLAG_NOT_FOUND.
  $async.Future<DeleteFlagResponse> deleteFlag(
          $pb.ClientContext? ctx, DeleteFlagRequest request) =>
      _client.invoke<DeleteFlagResponse>(ctx, 'FeatureFlagService',
          'DeleteFlag', request, DeleteFlagResponse());

  /// Preview: how every flag evaluates for one user, and why. Role: `admin`.
  /// Errors: USER_NOT_FOUND.
  $async.Future<EvaluateFlagsResponse> evaluateFlags(
          $pb.ClientContext? ctx, EvaluateFlagsRequest request) =>
      _client.invoke<EvaluateFlagsResponse>(ctx, 'FeatureFlagService',
          'EvaluateFlags', request, EvaluateFlagsResponse());
}

/// The product update log ("お知らせ") shown to every user, and its editor.
class AnnouncementServiceApi {
  final $pb.RpcClient _client;

  AnnouncementServiceApi(this._client);

  /// Published announcements: pinned ones first, then newest first. Texts come
  /// in the requested language. Role: none (public, no sign-in needed).
  /// Errors: RATE_LIMITED.
  $async.Future<ListAnnouncementsResponse> listAnnouncements(
          $pb.ClientContext? ctx, ListAnnouncementsRequest request) =>
      _client.invoke<ListAnnouncementsResponse>(ctx, 'AnnouncementService',
          'ListAnnouncements', request, ListAnnouncementsResponse());

  /// One published announcement. Role: none (public, no sign-in needed).
  /// Errors: ANNOUNCEMENT_NOT_FOUND, RATE_LIMITED.
  $async.Future<GetAnnouncementResponse> getAnnouncement(
          $pb.ClientContext? ctx, GetAnnouncementRequest request) =>
      _client.invoke<GetAnnouncementResponse>(ctx, 'AnnouncementService',
          'GetAnnouncement', request, GetAnnouncementResponse());

  /// Every announcement including drafts and scheduled ones, newest first.
  /// Role: `admin`.
  $async.Future<ListManagedAnnouncementsResponse> listManagedAnnouncements(
          $pb.ClientContext? ctx, ListManagedAnnouncementsRequest request) =>
      _client.invoke<ListManagedAnnouncementsResponse>(
          ctx,
          'AnnouncementService',
          'ListManagedAnnouncements',
          request,
          ListManagedAnnouncementsResponse());

  /// One announcement in any state, as its editors see it. Role: `admin`.
  /// Errors: ANNOUNCEMENT_NOT_FOUND.
  $async.Future<GetManagedAnnouncementResponse> getManagedAnnouncement(
          $pb.ClientContext? ctx, GetManagedAnnouncementRequest request) =>
      _client.invoke<GetManagedAnnouncementResponse>(ctx, 'AnnouncementService',
          'GetManagedAnnouncement', request, GetManagedAnnouncementResponse());

  /// Creates a draft. Role: `admin`.
  /// Errors: TITLE_INVALID, BODY_INVALID, SUMMARY_TOO_LONG, IMAGE_INVALID,
  /// CATEGORY_INVALID.
  $async.Future<CreateAnnouncementResponse> createAnnouncement(
          $pb.ClientContext? ctx, CreateAnnouncementRequest request) =>
      _client.invoke<CreateAnnouncementResponse>(ctx, 'AnnouncementService',
          'CreateAnnouncement', request, CreateAnnouncementResponse());

  /// Changes the given fields; allowed in every state. Role: `admin`.
  /// Errors: ANNOUNCEMENT_NOT_FOUND, TITLE_INVALID, BODY_INVALID,
  /// SUMMARY_TOO_LONG, IMAGE_INVALID, CATEGORY_INVALID.
  $async.Future<UpdateAnnouncementResponse> updateAnnouncement(
          $pb.ClientContext? ctx, UpdateAnnouncementRequest request) =>
      _client.invoke<UpdateAnnouncementResponse>(ctx, 'AnnouncementService',
          'UpdateAnnouncement', request, UpdateAnnouncementResponse());

  /// Publishes now or schedules for later, optionally notifying every active
  /// user (kind `announcement.published`) once it is visible. An announcement is
  /// broadcast at most once. Role: `admin`.
  /// Errors: ANNOUNCEMENT_NOT_FOUND, ANNOUNCEMENT_ALREADY_PUBLISHED,
  /// PUBLISH_TIME_INVALID (more than a year ahead).
  $async.Future<PublishAnnouncementResponse> publishAnnouncement(
          $pb.ClientContext? ctx, PublishAnnouncementRequest request) =>
      _client.invoke<PublishAnnouncementResponse>(ctx, 'AnnouncementService',
          'PublishAnnouncement', request, PublishAnnouncementResponse());

  /// Takes a published or scheduled announcement back to draft. Role: `admin`.
  /// Errors: ANNOUNCEMENT_NOT_FOUND, ANNOUNCEMENT_NOT_PUBLISHED.
  $async.Future<UnpublishAnnouncementResponse> unpublishAnnouncement(
          $pb.ClientContext? ctx, UnpublishAnnouncementRequest request) =>
      _client.invoke<UnpublishAnnouncementResponse>(ctx, 'AnnouncementService',
          'UnpublishAnnouncement', request, UnpublishAnnouncementResponse());

  /// Deletes an announcement in any state. Role: `admin`.
  /// Errors: ANNOUNCEMENT_NOT_FOUND.
  $async.Future<DeleteAnnouncementResponse> deleteAnnouncement(
          $pb.ClientContext? ctx, DeleteAnnouncementRequest request) =>
      _client.invoke<DeleteAnnouncementResponse>(ctx, 'AnnouncementService',
          'DeleteAnnouncement', request, DeleteAnnouncementResponse());
}

/// Operations dashboard and the audit trail. Every RPC needs the `admin` role.
class SystemServiceApi {
  final $pb.RpcClient _client;

  SystemServiceApi(this._client);

  /// A snapshot of the deployment: accounts, content volume, the moderation
  /// queue, event/job backlogs and whether the backing services respond.
  /// Role: `admin`.
  /// Errors: RATE_LIMITED.
  $async.Future<GetServerStatsResponse> getServerStats(
          $pb.ClientContext? ctx, GetServerStatsRequest request) =>
      _client.invoke<GetServerStatsResponse>(ctx, 'SystemService',
          'GetServerStats', request, GetServerStatsResponse());

  /// Every administrative action (who, what, on what, why, before/after),
  /// newest first. Role: `admin`.
  /// Errors: TIME_RANGE_INVALID.
  $async.Future<ListAuditLogResponse> listAuditLog(
          $pb.ClientContext? ctx, ListAuditLogRequest request) =>
      _client.invoke<ListAuditLogResponse>(ctx, 'SystemService', 'ListAuditLog',
          request, ListAuditLogResponse());

  /// What the event consumers and job workers gave up on (the `DEAD`
  /// stream), oldest first: where each failed, why, and how often it was
  /// tried. Payloads are left out: they hold people's data. Role: `admin`.
  /// Errors: RATE_LIMITED, BUS_UNAVAILABLE, CONSUMER_PREFIX_TOO_LONG.
  $async.Future<ListDeadLettersResponse> listDeadLetters(
          $pb.ClientContext? ctx, ListDeadLettersRequest request) =>
      _client.invoke<ListDeadLettersResponse>(ctx, 'SystemService',
          'ListDeadLetters', request, ListDeadLettersResponse());

  /// Sends buried messages round again, each to the consumer it failed in
  /// (the others handled it long ago), and removes the ones sent: run it once
  /// the cause is fixed; a message that fails again is buried again. At most
  /// 1000 per call, oldest first. Audited as `dead_letters.redriven`.
  /// Role: `admin`.
  /// Errors: RATE_LIMITED, BUS_UNAVAILABLE, CONSUMER_PREFIX_TOO_LONG.
  $async.Future<RedriveDeadLettersResponse> redriveDeadLetters(
          $pb.ClientContext? ctx, RedriveDeadLettersRequest request) =>
      _client.invoke<RedriveDeadLettersResponse>(ctx, 'SystemService',
          'RedriveDeadLetters', request, RedriveDeadLettersResponse());
}

/// 「サーバー設定」: every setting of the backend with its value and where the
/// value comes from. Highest first: the environment (and command line),
/// `tokuly.toml`, this console, the default. Only settings their domain lets
/// the console change are edited here (limits, quotas, tuning, texts); the
/// rest (addresses, credentials, egress guards, paths, money, privacy floors)
/// are set in `tokuly.toml` or the environment only. A setting the
/// environment or the file sets is locked here, and so are those with a
/// screen of their own. Secrets are write-only:
/// only whether one is set and, for values saved here, its last four
/// characters are returned. Every RPC needs the `admin` role, and answers
/// SETTINGS_UNAVAILABLE (unavailable) in a process that has no settings
/// registry.
class ServerSettingsServiceApi {
  final $pb.RpcClient _client;

  ServerSettingsServiceApi(this._client);

  /// Every setting, grouped by section in the order of `tokuly.example.toml`.
  /// Role: `admin`.
  $async.Future<ListServerSettingsResponse> listServerSettings(
          $pb.ClientContext? ctx, ListServerSettingsRequest request) =>
      _client.invoke<ListServerSettingsResponse>(ctx, 'ServerSettingsService',
          'ListServerSettings', request, ListServerSettingsResponse());

  /// Saves a console value of a setting, or removes it (`reset`, allowed for
  /// every setting: a value stored for one the console may not change is
  /// never applied, and is shown so it can be removed). The change
  /// is checked by the setting's type and by its domain's own rules first,
  /// applied at once for live settings and on the next restart of the
  /// listed processes otherwise, recorded with who made it, and written to
  /// the audit log (`server_setting.updated`). Role: `admin`.
  /// Errors: SETTING_NOT_FOUND, SETTING_LOCKED (set by the environment or
  /// `tokuly.toml`), SETTING_FILE_ONLY (not a console setting), SETTING_MANAGED_ELSEWHERE,
  /// SETTING_INVALID (with the reason), RATE_LIMITED.
  $async.Future<UpdateServerSettingResponse> updateServerSetting(
          $pb.ClientContext? ctx, UpdateServerSettingRequest request) =>
      _client.invoke<UpdateServerSettingResponse>(ctx, 'ServerSettingsService',
          'UpdateServerSetting', request, UpdateServerSettingResponse());

  /// The settings in force that are not secrets and not defaults, as a
  /// `tokuly.toml`, to move from the console to the declarative file.
  /// Role: `admin`.
  $async.Future<ExportServerSettingsResponse> exportServerSettings(
          $pb.ClientContext? ctx, ExportServerSettingsRequest request) =>
      _client.invoke<ExportServerSettingsResponse>(ctx, 'ServerSettingsService',
          'ExportServerSettings', request, ExportServerSettingsResponse());

  /// Changes made in the console, newest first, of one setting or of all.
  /// Role: `admin`.
  /// Errors: SETTING_NOT_FOUND.
  $async.Future<ListServerSettingChangesResponse> listServerSettingChanges(
          $pb.ClientContext? ctx, ListServerSettingChangesRequest request) =>
      _client.invoke<ListServerSettingChangesResponse>(
          ctx,
          'ServerSettingsService',
          'ListServerSettingChanges',
          request,
          ListServerSettingChangesResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
