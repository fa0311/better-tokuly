// This is a generated file - do not edit.
//
// Generated from tokuly/engagement/v1/engagement.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Whether a comment is publicly visible.
class CommentStatus extends $pb.ProtobufEnum {
  static const CommentStatus COMMENT_STATUS_UNSPECIFIED =
      CommentStatus._(0, _omitEnumNames ? '' : 'COMMENT_STATUS_UNSPECIFIED');

  /// Visible to everyone who can see the subject.
  static const CommentStatus COMMENT_STATUS_PUBLISHED =
      CommentStatus._(1, _omitEnumNames ? '' : 'COMMENT_STATUS_PUBLISHED');

  /// Waiting for the subject owner's review. Only its author and the subject
  /// owner see it.
  static const CommentStatus COMMENT_STATUS_HELD =
      CommentStatus._(2, _omitEnumNames ? '' : 'COMMENT_STATUS_HELD');

  /// Hidden by the subject owner. Only its author and the subject owner see it.
  ///
  /// One case is never shown as such: a comment hidden because the owner
  /// blocked its author from commenting reads PUBLISHED to that author, who
  /// is not told about the block.
  static const CommentStatus COMMENT_STATUS_HIDDEN =
      CommentStatus._(3, _omitEnumNames ? '' : 'COMMENT_STATUS_HIDDEN');

  static const $core.List<CommentStatus> values = <CommentStatus>[
    COMMENT_STATUS_UNSPECIFIED,
    COMMENT_STATUS_PUBLISHED,
    COMMENT_STATUS_HELD,
    COMMENT_STATUS_HIDDEN,
  ];

  static final $core.List<CommentStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static CommentStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CommentStatus._(super.value, super.name);
}

/// Why a comment is not published. Only the subject owner is told.
class HoldReason extends $pb.ProtobufEnum {
  static const HoldReason HOLD_REASON_UNSPECIFIED =
      HoldReason._(0, _omitEnumNames ? '' : 'HOLD_REASON_UNSPECIFIED');

  /// The owner reviews every comment before it appears.
  static const HoldReason HOLD_REASON_REVIEW_ALL =
      HoldReason._(1, _omitEnumNames ? '' : 'HOLD_REASON_REVIEW_ALL');

  /// The text contains one of the owner's blocked words.
  static const HoldReason HOLD_REASON_BLOCKED_WORD =
      HoldReason._(2, _omitEnumNames ? '' : 'HOLD_REASON_BLOCKED_WORD');

  /// The text contains a link and the owner holds comments with links.
  static const HoldReason HOLD_REASON_LINK =
      HoldReason._(3, _omitEnumNames ? '' : 'HOLD_REASON_LINK');

  /// The owner hid this comment by hand.
  static const HoldReason HOLD_REASON_HIDDEN_BY_OWNER =
      HoldReason._(4, _omitEnumNames ? '' : 'HOLD_REASON_HIDDEN_BY_OWNER');

  /// The owner blocked its author: from commenting (BlockCommenter), or
  /// altogether (a user block).
  static const HoldReason HOLD_REASON_BLOCKED_COMMENTER =
      HoldReason._(5, _omitEnumNames ? '' : 'HOLD_REASON_BLOCKED_COMMENTER');

  static const $core.List<HoldReason> values = <HoldReason>[
    HOLD_REASON_UNSPECIFIED,
    HOLD_REASON_REVIEW_ALL,
    HOLD_REASON_BLOCKED_WORD,
    HOLD_REASON_LINK,
    HOLD_REASON_HIDDEN_BY_OWNER,
    HOLD_REASON_BLOCKED_COMMENTER,
  ];

  static final $core.List<HoldReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static HoldReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const HoldReason._(super.value, super.name);
}

/// Order of top-level comments.
class CommentSort extends $pb.ProtobufEnum {
  /// Same as TOP.
  static const CommentSort COMMENT_SORT_UNSPECIFIED =
      CommentSort._(0, _omitEnumNames ? '' : 'COMMENT_SORT_UNSPECIFIED');

  /// Best first: likes, replies and the creator's heart count, and newer
  /// comments need fewer of them than older ones.
  static const CommentSort COMMENT_SORT_TOP =
      CommentSort._(1, _omitEnumNames ? '' : 'COMMENT_SORT_TOP');

  /// Newest first.
  static const CommentSort COMMENT_SORT_NEWEST =
      CommentSort._(2, _omitEnumNames ? '' : 'COMMENT_SORT_NEWEST');

  static const $core.List<CommentSort> values = <CommentSort>[
    COMMENT_SORT_UNSPECIFIED,
    COMMENT_SORT_TOP,
    COMMENT_SORT_NEWEST,
  ];

  static final $core.List<CommentSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static CommentSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CommentSort._(super.value, super.name);
}

/// Which identity a comment was written with (a filter for owners).
class AuthorKind extends $pb.ProtobufEnum {
  static const AuthorKind AUTHOR_KIND_UNSPECIFIED =
      AuthorKind._(0, _omitEnumNames ? '' : 'AUTHOR_KIND_UNSPECIFIED');

  /// Written as the user.
  static const AuthorKind AUTHOR_KIND_USER =
      AuthorKind._(1, _omitEnumNames ? '' : 'AUTHOR_KIND_USER');

  /// Written as a channel.
  static const AuthorKind AUTHOR_KIND_CHANNEL =
      AuthorKind._(2, _omitEnumNames ? '' : 'AUTHOR_KIND_CHANNEL');

  static const $core.List<AuthorKind> values = <AuthorKind>[
    AUTHOR_KIND_UNSPECIFIED,
    AUTHOR_KIND_USER,
    AUTHOR_KIND_CHANNEL,
  ];

  static final $core.List<AuthorKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AuthorKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AuthorKind._(super.value, super.name);
}

class ReactionKind extends $pb.ProtobufEnum {
  static const ReactionKind REACTION_KIND_UNSPECIFIED =
      ReactionKind._(0, _omitEnumNames ? '' : 'REACTION_KIND_UNSPECIFIED');
  static const ReactionKind REACTION_KIND_LIKE =
      ReactionKind._(1, _omitEnumNames ? '' : 'REACTION_KIND_LIKE');
  static const ReactionKind REACTION_KIND_DISLIKE =
      ReactionKind._(2, _omitEnumNames ? '' : 'REACTION_KIND_DISLIKE');

  /// An emoji, named in `Reaction.emoji`.
  static const ReactionKind REACTION_KIND_EMOJI =
      ReactionKind._(3, _omitEnumNames ? '' : 'REACTION_KIND_EMOJI');

  static const $core.List<ReactionKind> values = <ReactionKind>[
    REACTION_KIND_UNSPECIFIED,
    REACTION_KIND_LIKE,
    REACTION_KIND_DISLIKE,
    REACTION_KIND_EMOJI,
  ];

  static final $core.List<ReactionKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ReactionKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ReactionKind._(super.value, super.name);
}

/// How a subject was shared.
class ShareTarget extends $pb.ProtobufEnum {
  static const ShareTarget SHARE_TARGET_UNSPECIFIED =
      ShareTarget._(0, _omitEnumNames ? '' : 'SHARE_TARGET_UNSPECIFIED');

  /// The link was copied.
  static const ShareTarget SHARE_TARGET_LINK_COPY =
      ShareTarget._(1, _omitEnumNames ? '' : 'SHARE_TARGET_LINK_COPY');

  /// Sent into a Tokuly chat.
  static const ShareTarget SHARE_TARGET_CHAT =
      ShareTarget._(2, _omitEnumNames ? '' : 'SHARE_TARGET_CHAT');

  /// Handed to another app (share sheet, social networks).
  static const ShareTarget SHARE_TARGET_EXTERNAL =
      ShareTarget._(3, _omitEnumNames ? '' : 'SHARE_TARGET_EXTERNAL');

  static const $core.List<ShareTarget> values = <ShareTarget>[
    SHARE_TARGET_UNSPECIFIED,
    SHARE_TARGET_LINK_COPY,
    SHARE_TARGET_CHAT,
    SHARE_TARGET_EXTERNAL,
  ];

  static final $core.List<ShareTarget?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ShareTarget? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ShareTarget._(super.value, super.name);
}

/// What is wrong with the reported subject.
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

/// Where a report stands.
class ReportStatus extends $pb.ProtobufEnum {
  static const ReportStatus REPORT_STATUS_UNSPECIFIED =
      ReportStatus._(0, _omitEnumNames ? '' : 'REPORT_STATUS_UNSPECIFIED');

  /// Received; the moderation team has not decided yet.
  static const ReportStatus REPORT_STATUS_SUBMITTED =
      ReportStatus._(1, _omitEnumNames ? '' : 'REPORT_STATUS_SUBMITTED');

  /// Reviewed, and action was taken (e.g. the content was removed).
  static const ReportStatus REPORT_STATUS_ACTION_TAKEN =
      ReportStatus._(2, _omitEnumNames ? '' : 'REPORT_STATUS_ACTION_TAKEN');

  /// Reviewed; no rule was found to be broken.
  static const ReportStatus REPORT_STATUS_NO_ACTION =
      ReportStatus._(3, _omitEnumNames ? '' : 'REPORT_STATUS_NO_ACTION');

  /// Replaced by a newer report of the same user about the same subject.
  static const ReportStatus REPORT_STATUS_SUPERSEDED =
      ReportStatus._(4, _omitEnumNames ? '' : 'REPORT_STATUS_SUPERSEDED');

  static const $core.List<ReportStatus> values = <ReportStatus>[
    REPORT_STATUS_UNSPECIFIED,
    REPORT_STATUS_SUBMITTED,
    REPORT_STATUS_ACTION_TAKEN,
    REPORT_STATUS_NO_ACTION,
    REPORT_STATUS_SUPERSEDED,
  ];

  static final $core.List<ReportStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static ReportStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ReportStatus._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
