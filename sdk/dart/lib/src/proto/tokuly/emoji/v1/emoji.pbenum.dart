// This is a generated file - do not edit.
//
// Generated from tokuly/emoji/v1/emoji.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Where an emoji is in its lifecycle.
class EmojiState extends $pb.ProtobufEnum {
  static const EmojiState EMOJI_STATE_UNSPECIFIED =
      EmojiState._(0, _omitEnumNames ? '' : 'EMOJI_STATE_UNSPECIFIED');

  /// Submitted and waiting for a moderator. Visible to its author and to moderators.
  static const EmojiState EMOJI_STATE_PENDING =
      EmojiState._(1, _omitEnumNames ? '' : 'EMOJI_STATE_PENDING');

  /// In the catalogue: everyone can use it.
  static const EmojiState EMOJI_STATE_APPROVED =
      EmojiState._(2, _omitEnumNames ? '' : 'EMOJI_STATE_APPROVED');

  /// A moderator declined it; `EmojiDetail.review_note` says why. It no
  /// longer holds its name. The author can change and resubmit it.
  static const EmojiState EMOJI_STATE_REJECTED =
      EmojiState._(3, _omitEnumNames ? '' : 'EMOJI_STATE_REJECTED');

  /// Taken out of the catalogue by a moderator. It keeps its name, so text
  /// that mentions it does not start showing somebody else's picture.
  static const EmojiState EMOJI_STATE_DISABLED =
      EmojiState._(4, _omitEnumNames ? '' : 'EMOJI_STATE_DISABLED');

  static const $core.List<EmojiState> values = <EmojiState>[
    EMOJI_STATE_UNSPECIFIED,
    EMOJI_STATE_PENDING,
    EMOJI_STATE_APPROVED,
    EMOJI_STATE_REJECTED,
    EMOJI_STATE_DISABLED,
  ];

  static final $core.List<EmojiState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static EmojiState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const EmojiState._(super.value, super.name);
}

/// What happened to an emoji, for moderators.
class ReviewAction extends $pb.ProtobufEnum {
  static const ReviewAction REVIEW_ACTION_UNSPECIFIED =
      ReviewAction._(0, _omitEnumNames ? '' : 'REVIEW_ACTION_UNSPECIFIED');

  /// The author submitted it, or resubmitted it after a rejection.
  static const ReviewAction REVIEW_ACTION_SUBMITTED =
      ReviewAction._(1, _omitEnumNames ? '' : 'REVIEW_ACTION_SUBMITTED');
  static const ReviewAction REVIEW_ACTION_APPROVED =
      ReviewAction._(2, _omitEnumNames ? '' : 'REVIEW_ACTION_APPROVED');
  static const ReviewAction REVIEW_ACTION_REJECTED =
      ReviewAction._(3, _omitEnumNames ? '' : 'REVIEW_ACTION_REJECTED');

  /// A moderator took it out of the catalogue.
  static const ReviewAction REVIEW_ACTION_DISABLED =
      ReviewAction._(4, _omitEnumNames ? '' : 'REVIEW_ACTION_DISABLED');

  /// A moderator put it back.
  static const ReviewAction REVIEW_ACTION_ENABLED =
      ReviewAction._(5, _omitEnumNames ? '' : 'REVIEW_ACTION_ENABLED');

  /// A moderator added it directly.
  static const ReviewAction REVIEW_ACTION_ADDED =
      ReviewAction._(6, _omitEnumNames ? '' : 'REVIEW_ACTION_ADDED');

  /// It came in with an imported pack.
  static const ReviewAction REVIEW_ACTION_IMPORTED =
      ReviewAction._(7, _omitEnumNames ? '' : 'REVIEW_ACTION_IMPORTED');

  /// A moderator changed it; the note lists the changed fields.
  static const ReviewAction REVIEW_ACTION_EDITED =
      ReviewAction._(8, _omitEnumNames ? '' : 'REVIEW_ACTION_EDITED');

  /// Disabled because a report against it was upheld.
  static const ReviewAction REVIEW_ACTION_TAKEN_DOWN =
      ReviewAction._(9, _omitEnumNames ? '' : 'REVIEW_ACTION_TAKEN_DOWN');

  static const $core.List<ReviewAction> values = <ReviewAction>[
    REVIEW_ACTION_UNSPECIFIED,
    REVIEW_ACTION_SUBMITTED,
    REVIEW_ACTION_APPROVED,
    REVIEW_ACTION_REJECTED,
    REVIEW_ACTION_DISABLED,
    REVIEW_ACTION_ENABLED,
    REVIEW_ACTION_ADDED,
    REVIEW_ACTION_IMPORTED,
    REVIEW_ACTION_EDITED,
    REVIEW_ACTION_TAKEN_DOWN,
  ];

  static final $core.List<ReviewAction?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 9);
  static ReviewAction? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ReviewAction._(super.value, super.name);
}

/// What an import does with an entry whose name is already taken.
class ImportConflictPolicy extends $pb.ProtobufEnum {
  /// Same as SKIP.
  static const ImportConflictPolicy IMPORT_CONFLICT_POLICY_UNSPECIFIED =
      ImportConflictPolicy._(
          0, _omitEnumNames ? '' : 'IMPORT_CONFLICT_POLICY_UNSPECIFIED');

  /// Leaves the existing emoji alone and reports the entry as SKIPPED.
  static const ImportConflictPolicy IMPORT_CONFLICT_POLICY_SKIP =
      ImportConflictPolicy._(
          1, _omitEnumNames ? '' : 'IMPORT_CONFLICT_POLICY_SKIP');

  /// Imports the entry under the next free name (`name_2`, `name_3`, …).
  static const ImportConflictPolicy IMPORT_CONFLICT_POLICY_RENAME =
      ImportConflictPolicy._(
          2, _omitEnumNames ? '' : 'IMPORT_CONFLICT_POLICY_RENAME');

  static const $core.List<ImportConflictPolicy> values = <ImportConflictPolicy>[
    IMPORT_CONFLICT_POLICY_UNSPECIFIED,
    IMPORT_CONFLICT_POLICY_SKIP,
    IMPORT_CONFLICT_POLICY_RENAME,
  ];

  static final $core.List<ImportConflictPolicy?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static ImportConflictPolicy? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ImportConflictPolicy._(super.value, super.name);
}

class ImportStatus extends $pb.ProtobufEnum {
  static const ImportStatus IMPORT_STATUS_UNSPECIFIED =
      ImportStatus._(0, _omitEnumNames ? '' : 'IMPORT_STATUS_UNSPECIFIED');

  /// Waiting for a worker.
  static const ImportStatus IMPORT_STATUS_QUEUED =
      ImportStatus._(1, _omitEnumNames ? '' : 'IMPORT_STATUS_QUEUED');

  /// Reading the pack, or waiting for its pictures to be processed.
  static const ImportStatus IMPORT_STATUS_RUNNING =
      ImportStatus._(2, _omitEnumNames ? '' : 'IMPORT_STATUS_RUNNING');

  /// Every entry has an outcome.
  static const ImportStatus IMPORT_STATUS_COMPLETED =
      ImportStatus._(3, _omitEnumNames ? '' : 'IMPORT_STATUS_COMPLETED');

  /// The pack itself could not be read; `Import.error` says why.
  static const ImportStatus IMPORT_STATUS_FAILED =
      ImportStatus._(4, _omitEnumNames ? '' : 'IMPORT_STATUS_FAILED');

  static const $core.List<ImportStatus> values = <ImportStatus>[
    IMPORT_STATUS_UNSPECIFIED,
    IMPORT_STATUS_QUEUED,
    IMPORT_STATUS_RUNNING,
    IMPORT_STATUS_COMPLETED,
    IMPORT_STATUS_FAILED,
  ];

  static final $core.List<ImportStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ImportStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ImportStatus._(super.value, super.name);
}

class ImportEntryStatus extends $pb.ProtobufEnum {
  static const ImportEntryStatus IMPORT_ENTRY_STATUS_UNSPECIFIED =
      ImportEntryStatus._(
          0, _omitEnumNames ? '' : 'IMPORT_ENTRY_STATUS_UNSPECIFIED');

  /// Accepted; its picture is being processed.
  static const ImportEntryStatus IMPORT_ENTRY_STATUS_PROCESSING =
      ImportEntryStatus._(
          1, _omitEnumNames ? '' : 'IMPORT_ENTRY_STATUS_PROCESSING');

  /// In the catalogue under its own name.
  static const ImportEntryStatus IMPORT_ENTRY_STATUS_IMPORTED =
      ImportEntryStatus._(
          2, _omitEnumNames ? '' : 'IMPORT_ENTRY_STATUS_IMPORTED');

  /// In the catalogue under another name (`ImportEntry.name`), because its
  /// own was taken.
  static const ImportEntryStatus IMPORT_ENTRY_STATUS_RENAMED =
      ImportEntryStatus._(
          3, _omitEnumNames ? '' : 'IMPORT_ENTRY_STATUS_RENAMED');

  /// Left out because its name was taken.
  static const ImportEntryStatus IMPORT_ENTRY_STATUS_SKIPPED =
      ImportEntryStatus._(
          4, _omitEnumNames ? '' : 'IMPORT_ENTRY_STATUS_SKIPPED');

  /// Could not be imported; `ImportEntry.reason` says why.
  static const ImportEntryStatus IMPORT_ENTRY_STATUS_FAILED =
      ImportEntryStatus._(
          5, _omitEnumNames ? '' : 'IMPORT_ENTRY_STATUS_FAILED');

  static const $core.List<ImportEntryStatus> values = <ImportEntryStatus>[
    IMPORT_ENTRY_STATUS_UNSPECIFIED,
    IMPORT_ENTRY_STATUS_PROCESSING,
    IMPORT_ENTRY_STATUS_IMPORTED,
    IMPORT_ENTRY_STATUS_RENAMED,
    IMPORT_ENTRY_STATUS_SKIPPED,
    IMPORT_ENTRY_STATUS_FAILED,
  ];

  static final $core.List<ImportEntryStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ImportEntryStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ImportEntryStatus._(super.value, super.name);
}

class ExportStatus extends $pb.ProtobufEnum {
  static const ExportStatus EXPORT_STATUS_UNSPECIFIED =
      ExportStatus._(0, _omitEnumNames ? '' : 'EXPORT_STATUS_UNSPECIFIED');

  /// Waiting for a worker.
  static const ExportStatus EXPORT_STATUS_QUEUED =
      ExportStatus._(1, _omitEnumNames ? '' : 'EXPORT_STATUS_QUEUED');
  static const ExportStatus EXPORT_STATUS_RUNNING =
      ExportStatus._(2, _omitEnumNames ? '' : 'EXPORT_STATUS_RUNNING');

  /// The file can be downloaded.
  static const ExportStatus EXPORT_STATUS_READY =
      ExportStatus._(3, _omitEnumNames ? '' : 'EXPORT_STATUS_READY');

  /// `Export.error` says why.
  static const ExportStatus EXPORT_STATUS_FAILED =
      ExportStatus._(4, _omitEnumNames ? '' : 'EXPORT_STATUS_FAILED');

  /// The file was deleted after its retention time.
  static const ExportStatus EXPORT_STATUS_EXPIRED =
      ExportStatus._(5, _omitEnumNames ? '' : 'EXPORT_STATUS_EXPIRED');

  static const $core.List<ExportStatus> values = <ExportStatus>[
    EXPORT_STATUS_UNSPECIFIED,
    EXPORT_STATUS_QUEUED,
    EXPORT_STATUS_RUNNING,
    EXPORT_STATUS_READY,
    EXPORT_STATUS_FAILED,
    EXPORT_STATUS_EXPIRED,
  ];

  static final $core.List<ExportStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static ExportStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ExportStatus._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
