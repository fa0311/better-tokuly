// This is a generated file - do not edit.
//
// Generated from tokuly/admin/v1/admin.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

class CaseStatus extends $pb.ProtobufEnum {
  static const CaseStatus CASE_STATUS_UNSPECIFIED =
      CaseStatus._(0, _omitEnumNames ? '' : 'CASE_STATUS_UNSPECIFIED');

  /// Waiting for a moderator.
  static const CaseStatus CASE_STATUS_OPEN =
      CaseStatus._(1, _omitEnumNames ? '' : 'CASE_STATUS_OPEN');
  static const CaseStatus CASE_STATUS_RESOLVED =
      CaseStatus._(2, _omitEnumNames ? '' : 'CASE_STATUS_RESOLVED');

  static const $core.List<CaseStatus> values = <CaseStatus>[
    CASE_STATUS_UNSPECIFIED,
    CASE_STATUS_OPEN,
    CASE_STATUS_RESOLVED,
  ];

  static final $core.List<CaseStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static CaseStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CaseStatus._(super.value, super.name);
}

/// Why something was reported. Mirrors the categories of the engagement domain.
class ReportCategory extends $pb.ProtobufEnum {
  static const ReportCategory REPORT_CATEGORY_UNSPECIFIED =
      ReportCategory._(0, _omitEnumNames ? '' : 'REPORT_CATEGORY_UNSPECIFIED');
  static const ReportCategory REPORT_CATEGORY_SPAM =
      ReportCategory._(1, _omitEnumNames ? '' : 'REPORT_CATEGORY_SPAM');
  static const ReportCategory REPORT_CATEGORY_HARASSMENT =
      ReportCategory._(2, _omitEnumNames ? '' : 'REPORT_CATEGORY_HARASSMENT');
  static const ReportCategory REPORT_CATEGORY_HATE =
      ReportCategory._(3, _omitEnumNames ? '' : 'REPORT_CATEGORY_HATE');
  static const ReportCategory REPORT_CATEGORY_SEXUAL =
      ReportCategory._(4, _omitEnumNames ? '' : 'REPORT_CATEGORY_SEXUAL');
  static const ReportCategory REPORT_CATEGORY_VIOLENCE =
      ReportCategory._(5, _omitEnumNames ? '' : 'REPORT_CATEGORY_VIOLENCE');
  static const ReportCategory REPORT_CATEGORY_SELF_HARM =
      ReportCategory._(6, _omitEnumNames ? '' : 'REPORT_CATEGORY_SELF_HARM');
  static const ReportCategory REPORT_CATEGORY_ILLEGAL =
      ReportCategory._(7, _omitEnumNames ? '' : 'REPORT_CATEGORY_ILLEGAL');
  static const ReportCategory REPORT_CATEGORY_IMPERSONATION = ReportCategory._(
      8, _omitEnumNames ? '' : 'REPORT_CATEGORY_IMPERSONATION');
  static const ReportCategory REPORT_CATEGORY_COPYRIGHT =
      ReportCategory._(9, _omitEnumNames ? '' : 'REPORT_CATEGORY_COPYRIGHT');
  static const ReportCategory REPORT_CATEGORY_OTHER =
      ReportCategory._(10, _omitEnumNames ? '' : 'REPORT_CATEGORY_OTHER');

  static const $core.List<ReportCategory> values = <ReportCategory>[
    REPORT_CATEGORY_UNSPECIFIED,
    REPORT_CATEGORY_SPAM,
    REPORT_CATEGORY_HARASSMENT,
    REPORT_CATEGORY_HATE,
    REPORT_CATEGORY_SEXUAL,
    REPORT_CATEGORY_VIOLENCE,
    REPORT_CATEGORY_SELF_HARM,
    REPORT_CATEGORY_ILLEGAL,
    REPORT_CATEGORY_IMPERSONATION,
    REPORT_CATEGORY_COPYRIGHT,
    REPORT_CATEGORY_OTHER,
  ];

  static final $core.List<ReportCategory?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 10);
  static ReportCategory? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ReportCategory._(super.value, super.name);
}

/// What a moderator (or the system) did.
class ModerationActionKind extends $pb.ProtobufEnum {
  static const ModerationActionKind MODERATION_ACTION_KIND_UNSPECIFIED =
      ModerationActionKind._(
          0, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_UNSPECIFIED');

  /// The reports were reviewed and nothing was done.
  static const ModerationActionKind MODERATION_ACTION_KIND_DISMISS =
      ModerationActionKind._(
          1, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_DISMISS');

  /// The content was taken down.
  static const ModerationActionKind MODERATION_ACTION_KIND_REMOVE_CONTENT =
      ModerationActionKind._(
          2, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_REMOVE_CONTENT');

  /// The owner received a warning.
  static const ModerationActionKind MODERATION_ACTION_KIND_WARN =
      ModerationActionKind._(
          3, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_WARN');

  /// The account was suspended for a limited time.
  static const ModerationActionKind MODERATION_ACTION_KIND_SUSPEND =
      ModerationActionKind._(
          4, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_SUSPEND');

  /// The account was suspended permanently.
  static const ModerationActionKind MODERATION_ACTION_KIND_BAN =
      ModerationActionKind._(
          5, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_BAN');

  /// A suspension or ban was lifted, by staff or automatically at its expiry.
  static const ModerationActionKind MODERATION_ACTION_KIND_UNSUSPEND =
      ModerationActionKind._(
          6, _omitEnumNames ? '' : 'MODERATION_ACTION_KIND_UNSUSPEND');

  static const $core.List<ModerationActionKind> values = <ModerationActionKind>[
    MODERATION_ACTION_KIND_UNSPECIFIED,
    MODERATION_ACTION_KIND_DISMISS,
    MODERATION_ACTION_KIND_REMOVE_CONTENT,
    MODERATION_ACTION_KIND_WARN,
    MODERATION_ACTION_KIND_SUSPEND,
    MODERATION_ACTION_KIND_BAN,
    MODERATION_ACTION_KIND_UNSUSPEND,
  ];

  static final $core.List<ModerationActionKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static ModerationActionKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ModerationActionKind._(super.value, super.name);
}

/// Which assignments ListCases returns.
class AssigneeFilter extends $pb.ProtobufEnum {
  /// Every case, assigned or not.
  static const AssigneeFilter ASSIGNEE_FILTER_UNSPECIFIED =
      AssigneeFilter._(0, _omitEnumNames ? '' : 'ASSIGNEE_FILTER_UNSPECIFIED');

  /// Cases assigned to the caller.
  static const AssigneeFilter ASSIGNEE_FILTER_MINE =
      AssigneeFilter._(1, _omitEnumNames ? '' : 'ASSIGNEE_FILTER_MINE');

  /// Cases nobody has taken yet.
  static const AssigneeFilter ASSIGNEE_FILTER_UNASSIGNED =
      AssigneeFilter._(2, _omitEnumNames ? '' : 'ASSIGNEE_FILTER_UNASSIGNED');

  static const $core.List<AssigneeFilter> values = <AssigneeFilter>[
    ASSIGNEE_FILTER_UNSPECIFIED,
    ASSIGNEE_FILTER_MINE,
    ASSIGNEE_FILTER_UNASSIGNED,
  ];

  static final $core.List<AssigneeFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AssigneeFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AssigneeFilter._(super.value, super.name);
}

class CaseSort extends $pb.ProtobufEnum {
  /// Most recently reported first.
  static const CaseSort CASE_SORT_UNSPECIFIED =
      CaseSort._(0, _omitEnumNames ? '' : 'CASE_SORT_UNSPECIFIED');

  /// Longest waiting first.
  static const CaseSort CASE_SORT_OLDEST =
      CaseSort._(1, _omitEnumNames ? '' : 'CASE_SORT_OLDEST');

  /// Most reports first.
  static const CaseSort CASE_SORT_MOST_REPORTED =
      CaseSort._(2, _omitEnumNames ? '' : 'CASE_SORT_MOST_REPORTED');

  static const $core.List<CaseSort> values = <CaseSort>[
    CASE_SORT_UNSPECIFIED,
    CASE_SORT_OLDEST,
    CASE_SORT_MOST_REPORTED,
  ];

  static final $core.List<CaseSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static CaseSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CaseSort._(super.value, super.name);
}

class AccountState extends $pb.ProtobufEnum {
  static const AccountState ACCOUNT_STATE_UNSPECIFIED =
      AccountState._(0, _omitEnumNames ? '' : 'ACCOUNT_STATE_UNSPECIFIED');
  static const AccountState ACCOUNT_STATE_ACTIVE =
      AccountState._(1, _omitEnumNames ? '' : 'ACCOUNT_STATE_ACTIVE');

  /// Suspended or banned; cannot sign in.
  static const AccountState ACCOUNT_STATE_SUSPENDED =
      AccountState._(2, _omitEnumNames ? '' : 'ACCOUNT_STATE_SUSPENDED');

  /// The owner asked for deletion; the grace period is running.
  static const AccountState ACCOUNT_STATE_DELETION_SCHEDULED = AccountState._(
      3, _omitEnumNames ? '' : 'ACCOUNT_STATE_DELETION_SCHEDULED');

  /// Erased; only an anonymous tombstone remains.
  static const AccountState ACCOUNT_STATE_DELETED =
      AccountState._(4, _omitEnumNames ? '' : 'ACCOUNT_STATE_DELETED');

  static const $core.List<AccountState> values = <AccountState>[
    ACCOUNT_STATE_UNSPECIFIED,
    ACCOUNT_STATE_ACTIVE,
    ACCOUNT_STATE_SUSPENDED,
    ACCOUNT_STATE_DELETION_SCHEDULED,
    ACCOUNT_STATE_DELETED,
  ];

  static final $core.List<AccountState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static AccountState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AccountState._(super.value, super.name);
}

/// Why a flag is on or off for a user.
class FlagDecision extends $pb.ProtobufEnum {
  static const FlagDecision FLAG_DECISION_UNSPECIFIED =
      FlagDecision._(0, _omitEnumNames ? '' : 'FLAG_DECISION_UNSPECIFIED');

  /// On: the user is on the allow-list.
  static const FlagDecision FLAG_DECISION_ALLOW_LISTED =
      FlagDecision._(1, _omitEnumNames ? '' : 'FLAG_DECISION_ALLOW_LISTED');

  /// Off: the flag is disabled.
  static const FlagDecision FLAG_DECISION_DISABLED =
      FlagDecision._(2, _omitEnumNames ? '' : 'FLAG_DECISION_DISABLED');

  /// On: the flag is enabled for everyone.
  static const FlagDecision FLAG_DECISION_EVERYONE =
      FlagDecision._(3, _omitEnumNames ? '' : 'FLAG_DECISION_EVERYONE');

  /// On: the user falls inside the rollout percentage.
  static const FlagDecision FLAG_DECISION_IN_ROLLOUT =
      FlagDecision._(4, _omitEnumNames ? '' : 'FLAG_DECISION_IN_ROLLOUT');

  /// Off: the user falls outside the rollout percentage.
  static const FlagDecision FLAG_DECISION_OUT_OF_ROLLOUT =
      FlagDecision._(5, _omitEnumNames ? '' : 'FLAG_DECISION_OUT_OF_ROLLOUT');

  static const $core.List<FlagDecision> values = <FlagDecision>[
    FLAG_DECISION_UNSPECIFIED,
    FLAG_DECISION_ALLOW_LISTED,
    FLAG_DECISION_DISABLED,
    FLAG_DECISION_EVERYONE,
    FLAG_DECISION_IN_ROLLOUT,
    FLAG_DECISION_OUT_OF_ROLLOUT,
  ];

  static final $core.List<FlagDecision?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static FlagDecision? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FlagDecision._(super.value, super.name);
}

/// The label an announcement carries in the update log.
class AnnouncementCategory extends $pb.ProtobufEnum {
  static const AnnouncementCategory ANNOUNCEMENT_CATEGORY_UNSPECIFIED =
      AnnouncementCategory._(
          0, _omitEnumNames ? '' : 'ANNOUNCEMENT_CATEGORY_UNSPECIFIED');

  /// New features and improvements.
  static const AnnouncementCategory ANNOUNCEMENT_CATEGORY_UPDATE =
      AnnouncementCategory._(
          1, _omitEnumNames ? '' : 'ANNOUNCEMENT_CATEGORY_UPDATE');

  /// Planned or ongoing maintenance and incidents.
  static const AnnouncementCategory ANNOUNCEMENT_CATEGORY_MAINTENANCE =
      AnnouncementCategory._(
          2, _omitEnumNames ? '' : 'ANNOUNCEMENT_CATEGORY_MAINTENANCE');

  /// Campaigns and events.
  static const AnnouncementCategory ANNOUNCEMENT_CATEGORY_EVENT =
      AnnouncementCategory._(
          3, _omitEnumNames ? '' : 'ANNOUNCEMENT_CATEGORY_EVENT');

  /// Terms, policy and security notices.
  static const AnnouncementCategory ANNOUNCEMENT_CATEGORY_IMPORTANT =
      AnnouncementCategory._(
          4, _omitEnumNames ? '' : 'ANNOUNCEMENT_CATEGORY_IMPORTANT');

  static const $core.List<AnnouncementCategory> values = <AnnouncementCategory>[
    ANNOUNCEMENT_CATEGORY_UNSPECIFIED,
    ANNOUNCEMENT_CATEGORY_UPDATE,
    ANNOUNCEMENT_CATEGORY_MAINTENANCE,
    ANNOUNCEMENT_CATEGORY_EVENT,
    ANNOUNCEMENT_CATEGORY_IMPORTANT,
  ];

  static final $core.List<AnnouncementCategory?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static AnnouncementCategory? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AnnouncementCategory._(super.value, super.name);
}

class AnnouncementStatus extends $pb.ProtobufEnum {
  static const AnnouncementStatus ANNOUNCEMENT_STATUS_UNSPECIFIED =
      AnnouncementStatus._(
          0, _omitEnumNames ? '' : 'ANNOUNCEMENT_STATUS_UNSPECIFIED');
  static const AnnouncementStatus ANNOUNCEMENT_STATUS_DRAFT =
      AnnouncementStatus._(
          1, _omitEnumNames ? '' : 'ANNOUNCEMENT_STATUS_DRAFT');

  /// Has a publish time in the future.
  static const AnnouncementStatus ANNOUNCEMENT_STATUS_SCHEDULED =
      AnnouncementStatus._(
          2, _omitEnumNames ? '' : 'ANNOUNCEMENT_STATUS_SCHEDULED');
  static const AnnouncementStatus ANNOUNCEMENT_STATUS_PUBLISHED =
      AnnouncementStatus._(
          3, _omitEnumNames ? '' : 'ANNOUNCEMENT_STATUS_PUBLISHED');

  static const $core.List<AnnouncementStatus> values = <AnnouncementStatus>[
    ANNOUNCEMENT_STATUS_UNSPECIFIED,
    ANNOUNCEMENT_STATUS_DRAFT,
    ANNOUNCEMENT_STATUS_SCHEDULED,
    ANNOUNCEMENT_STATUS_PUBLISHED,
  ];

  static final $core.List<AnnouncementStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AnnouncementStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AnnouncementStatus._(super.value, super.name);
}

/// Where the value in force comes from.
class ServerSettingSource extends $pb.ProtobufEnum {
  static const ServerSettingSource SERVER_SETTING_SOURCE_UNSPECIFIED =
      ServerSettingSource._(
          0, _omitEnumNames ? '' : 'SERVER_SETTING_SOURCE_UNSPECIFIED');

  /// The setting's default.
  static const ServerSettingSource SERVER_SETTING_SOURCE_DEFAULT =
      ServerSettingSource._(
          1, _omitEnumNames ? '' : 'SERVER_SETTING_SOURCE_DEFAULT');

  /// Saved in this console.
  static const ServerSettingSource SERVER_SETTING_SOURCE_CONSOLE =
      ServerSettingSource._(
          2, _omitEnumNames ? '' : 'SERVER_SETTING_SOURCE_CONSOLE');

  /// `tokuly.toml`.
  static const ServerSettingSource SERVER_SETTING_SOURCE_FILE =
      ServerSettingSource._(
          3, _omitEnumNames ? '' : 'SERVER_SETTING_SOURCE_FILE');

  /// A `TOKULY_*` environment variable.
  static const ServerSettingSource SERVER_SETTING_SOURCE_ENVIRONMENT =
      ServerSettingSource._(
          4, _omitEnumNames ? '' : 'SERVER_SETTING_SOURCE_ENVIRONMENT');

  /// A command-line flag of the process.
  static const ServerSettingSource SERVER_SETTING_SOURCE_COMMAND_LINE =
      ServerSettingSource._(
          5, _omitEnumNames ? '' : 'SERVER_SETTING_SOURCE_COMMAND_LINE');

  static const $core.List<ServerSettingSource> values = <ServerSettingSource>[
    SERVER_SETTING_SOURCE_UNSPECIFIED,
    SERVER_SETTING_SOURCE_DEFAULT,
    SERVER_SETTING_SOURCE_CONSOLE,
    SERVER_SETTING_SOURCE_FILE,
    SERVER_SETTING_SOURCE_ENVIRONMENT,
    SERVER_SETTING_SOURCE_COMMAND_LINE,
  ];

  static final $core.List<ServerSettingSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ServerSettingSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ServerSettingSource._(super.value, super.name);
}

/// The type of a setting's value (its form in `tokuly.toml`).
class ServerSettingKind extends $pb.ProtobufEnum {
  static const ServerSettingKind SERVER_SETTING_KIND_UNSPECIFIED =
      ServerSettingKind._(
          0, _omitEnumNames ? '' : 'SERVER_SETTING_KIND_UNSPECIFIED');

  /// `true` or `false`.
  static const ServerSettingKind SERVER_SETTING_KIND_BOOL =
      ServerSettingKind._(1, _omitEnumNames ? '' : 'SERVER_SETTING_KIND_BOOL');
  static const ServerSettingKind SERVER_SETTING_KIND_INTEGER =
      ServerSettingKind._(
          2, _omitEnumNames ? '' : 'SERVER_SETTING_KIND_INTEGER');

  /// Integer or decimal.
  static const ServerSettingKind SERVER_SETTING_KIND_NUMBER =
      ServerSettingKind._(
          3, _omitEnumNames ? '' : 'SERVER_SETTING_KIND_NUMBER');
  static const ServerSettingKind SERVER_SETTING_KIND_TEXT =
      ServerSettingKind._(4, _omitEnumNames ? '' : 'SERVER_SETTING_KIND_TEXT');

  /// Comma-separated text (a TOML array).
  static const ServerSettingKind SERVER_SETTING_KIND_LIST =
      ServerSettingKind._(5, _omitEnumNames ? '' : 'SERVER_SETTING_KIND_LIST');

  static const $core.List<ServerSettingKind> values = <ServerSettingKind>[
    SERVER_SETTING_KIND_UNSPECIFIED,
    SERVER_SETTING_KIND_BOOL,
    SERVER_SETTING_KIND_INTEGER,
    SERVER_SETTING_KIND_NUMBER,
    SERVER_SETTING_KIND_TEXT,
    SERVER_SETTING_KIND_LIST,
  ];

  static final $core.List<ServerSettingKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ServerSettingKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ServerSettingKind._(super.value, super.name);
}

/// Why a setting cannot be changed here.
class ServerSettingLock extends $pb.ProtobufEnum {
  static const ServerSettingLock SERVER_SETTING_LOCK_UNSPECIFIED =
      ServerSettingLock._(
          0, _omitEnumNames ? '' : 'SERVER_SETTING_LOCK_UNSPECIFIED');

  /// Editable.
  static const ServerSettingLock SERVER_SETTING_LOCK_NONE =
      ServerSettingLock._(1, _omitEnumNames ? '' : 'SERVER_SETTING_LOCK_NONE');

  /// Not a console setting: only `tokuly.toml` or the environment set it.
  static const ServerSettingLock SERVER_SETTING_LOCK_FILE_ONLY =
      ServerSettingLock._(
          2, _omitEnumNames ? '' : 'SERVER_SETTING_LOCK_FILE_ONLY');

  /// The environment, the command line or `tokuly.toml` sets it (`source` says which).
  static const ServerSettingLock SERVER_SETTING_LOCK_OVERRIDDEN =
      ServerSettingLock._(
          3, _omitEnumNames ? '' : 'SERVER_SETTING_LOCK_OVERRIDDEN');

  /// Edited on another screen of the console (`managed_at`).
  static const ServerSettingLock SERVER_SETTING_LOCK_MANAGED_ELSEWHERE =
      ServerSettingLock._(
          4, _omitEnumNames ? '' : 'SERVER_SETTING_LOCK_MANAGED_ELSEWHERE');

  static const $core.List<ServerSettingLock> values = <ServerSettingLock>[
    SERVER_SETTING_LOCK_UNSPECIFIED,
    SERVER_SETTING_LOCK_NONE,
    SERVER_SETTING_LOCK_FILE_ONLY,
    SERVER_SETTING_LOCK_OVERRIDDEN,
    SERVER_SETTING_LOCK_MANAGED_ELSEWHERE,
  ];

  static final $core.List<ServerSettingLock?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ServerSettingLock? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ServerSettingLock._(super.value, super.name);
}

/// A kind of backend process.
class ServerProcess extends $pb.ProtobufEnum {
  static const ServerProcess SERVER_PROCESS_UNSPECIFIED =
      ServerProcess._(0, _omitEnumNames ? '' : 'SERVER_PROCESS_UNSPECIFIED');
  static const ServerProcess SERVER_PROCESS_API =
      ServerProcess._(1, _omitEnumNames ? '' : 'SERVER_PROCESS_API');
  static const ServerProcess SERVER_PROCESS_REALTIME =
      ServerProcess._(2, _omitEnumNames ? '' : 'SERVER_PROCESS_REALTIME');
  static const ServerProcess SERVER_PROCESS_WORKER =
      ServerProcess._(3, _omitEnumNames ? '' : 'SERVER_PROCESS_WORKER');

  static const $core.List<ServerProcess> values = <ServerProcess>[
    SERVER_PROCESS_UNSPECIFIED,
    SERVER_PROCESS_API,
    SERVER_PROCESS_REALTIME,
    SERVER_PROCESS_WORKER,
  ];

  static final $core.List<ServerProcess?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ServerProcess? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ServerProcess._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
