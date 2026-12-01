// This is a generated file - do not edit.
//
// Generated from tokuly/ask/v1/ask.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Who may put questions into a box.
class AskerAudience extends $pb.ProtobufEnum {
  static const AskerAudience ASKER_AUDIENCE_UNSPECIFIED =
      AskerAudience._(0, _omitEnumNames ? '' : 'ASKER_AUDIENCE_UNSPECIFIED');

  /// Any signed-in user.
  static const AskerAudience ASKER_AUDIENCE_SIGNED_IN =
      AskerAudience._(1, _omitEnumNames ? '' : 'ASKER_AUDIENCE_SIGNED_IN');

  /// Friends of the owner only (the default).
  static const AskerAudience ASKER_AUDIENCE_FRIENDS =
      AskerAudience._(2, _omitEnumNames ? '' : 'ASKER_AUDIENCE_FRIENDS');

  static const $core.List<AskerAudience> values = <AskerAudience>[
    ASKER_AUDIENCE_UNSPECIFIED,
    ASKER_AUDIENCE_SIGNED_IN,
    ASKER_AUDIENCE_FRIENDS,
  ];

  static final $core.List<AskerAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AskerAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AskerAudience._(super.value, super.name);
}

/// Where a question sits in its owner's inbox.
class QuestionFolder extends $pb.ProtobufEnum {
  static const QuestionFolder QUESTION_FOLDER_UNSPECIFIED =
      QuestionFolder._(0, _omitEnumNames ? '' : 'QUESTION_FOLDER_UNSPECIFIED');

  /// New questions waiting for an answer.
  static const QuestionFolder QUESTION_FOLDER_INBOX =
      QuestionFolder._(1, _omitEnumNames ? '' : 'QUESTION_FOLDER_INBOX');
  static const QuestionFolder QUESTION_FOLDER_ANSWERED =
      QuestionFolder._(2, _omitEnumNames ? '' : 'QUESTION_FOLDER_ANSWERED');

  /// Set aside without answering.
  static const QuestionFolder QUESTION_FOLDER_ARCHIVED =
      QuestionFolder._(3, _omitEnumNames ? '' : 'QUESTION_FOLDER_ARCHIVED');

  /// Held by the word filter; the owner can release, answer or delete it.
  static const QuestionFolder QUESTION_FOLDER_FILTERED =
      QuestionFolder._(4, _omitEnumNames ? '' : 'QUESTION_FOLDER_FILTERED');

  static const $core.List<QuestionFolder> values = <QuestionFolder>[
    QUESTION_FOLDER_UNSPECIFIED,
    QUESTION_FOLDER_INBOX,
    QUESTION_FOLDER_ANSWERED,
    QUESTION_FOLDER_ARCHIVED,
    QUESTION_FOLDER_FILTERED,
  ];

  static final $core.List<QuestionFolder?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static QuestionFolder? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const QuestionFolder._(super.value, super.name);
}

/// Who may read an answer.
class AnswerAudience extends $pb.ProtobufEnum {
  static const AnswerAudience ANSWER_AUDIENCE_UNSPECIFIED =
      AnswerAudience._(0, _omitEnumNames ? '' : 'ANSWER_AUDIENCE_UNSPECIFIED');

  /// Everyone; on the Q&A page, in search and in feeds.
  static const AnswerAudience ANSWER_AUDIENCE_PUBLIC =
      AnswerAudience._(1, _omitEnumNames ? '' : 'ANSWER_AUDIENCE_PUBLIC');

  /// Friends of the box owner; on the Q&A page for them.
  static const AnswerAudience ANSWER_AUDIENCE_FRIENDS =
      AnswerAudience._(2, _omitEnumNames ? '' : 'ANSWER_AUDIENCE_FRIENDS');

  /// Only the asker and the box owner.
  static const AnswerAudience ANSWER_AUDIENCE_PRIVATE =
      AnswerAudience._(3, _omitEnumNames ? '' : 'ANSWER_AUDIENCE_PRIVATE');

  static const $core.List<AnswerAudience> values = <AnswerAudience>[
    ANSWER_AUDIENCE_UNSPECIFIED,
    ANSWER_AUDIENCE_PUBLIC,
    ANSWER_AUDIENCE_FRIENDS,
    ANSWER_AUDIENCE_PRIVATE,
  ];

  static final $core.List<AnswerAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static AnswerAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AnswerAudience._(super.value, super.name);
}

/// What the sender sees of something they sent.
class SentState extends $pb.ProtobufEnum {
  static const SentState SENT_STATE_UNSPECIFIED =
      SentState._(0, _omitEnumNames ? '' : 'SENT_STATE_UNSPECIFIED');

  /// Not answered (yet). Also what a deleted, archived, filtered or dropped
  /// question looks like.
  static const SentState SENT_STATE_WAITING =
      SentState._(1, _omitEnumNames ? '' : 'SENT_STATE_WAITING');
  static const SentState SENT_STATE_ANSWERED =
      SentState._(2, _omitEnumNames ? '' : 'SENT_STATE_ANSWERED');

  static const $core.List<SentState> values = <SentState>[
    SENT_STATE_UNSPECIFIED,
    SENT_STATE_WAITING,
    SENT_STATE_ANSWERED,
  ];

  static final $core.List<SentState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static SentState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SentState._(super.value, super.name);
}

/// What a sender block was made from.
class BlockSource extends $pb.ProtobufEnum {
  static const BlockSource BLOCK_SOURCE_UNSPECIFIED =
      BlockSource._(0, _omitEnumNames ? '' : 'BLOCK_SOURCE_UNSPECIFIED');
  static const BlockSource BLOCK_SOURCE_QUESTION =
      BlockSource._(1, _omitEnumNames ? '' : 'BLOCK_SOURCE_QUESTION');
  static const BlockSource BLOCK_SOURCE_PROMPT_RESPONSE =
      BlockSource._(2, _omitEnumNames ? '' : 'BLOCK_SOURCE_PROMPT_RESPONSE');
  static const BlockSource BLOCK_SOURCE_FLAME =
      BlockSource._(3, _omitEnumNames ? '' : 'BLOCK_SOURCE_FLAME');

  static const $core.List<BlockSource> values = <BlockSource>[
    BLOCK_SOURCE_UNSPECIFIED,
    BLOCK_SOURCE_QUESTION,
    BLOCK_SOURCE_PROMPT_RESPONSE,
    BLOCK_SOURCE_FLAME,
  ];

  static final $core.List<BlockSource?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static BlockSource? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const BlockSource._(super.value, super.name);
}

/// Which responses of a prompt its owner wants to list.
class ResponseFilter extends $pb.ProtobufEnum {
  static const ResponseFilter RESPONSE_FILTER_UNSPECIFIED =
      ResponseFilter._(0, _omitEnumNames ? '' : 'RESPONSE_FILTER_UNSPECIFIED');

  /// Everything delivered (not held).
  static const ResponseFilter RESPONSE_FILTER_RECEIVED =
      ResponseFilter._(1, _omitEnumNames ? '' : 'RESPONSE_FILTER_RECEIVED');
  static const ResponseFilter RESPONSE_FILTER_PUBLISHED =
      ResponseFilter._(2, _omitEnumNames ? '' : 'RESPONSE_FILTER_PUBLISHED');

  /// Held by the word filter.
  static const ResponseFilter RESPONSE_FILTER_HELD =
      ResponseFilter._(3, _omitEnumNames ? '' : 'RESPONSE_FILTER_HELD');

  static const $core.List<ResponseFilter> values = <ResponseFilter>[
    RESPONSE_FILTER_UNSPECIFIED,
    RESPONSE_FILTER_RECEIVED,
    RESPONSE_FILTER_PUBLISHED,
    RESPONSE_FILTER_HELD,
  ];

  static final $core.List<ResponseFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ResponseFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ResponseFilter._(super.value, super.name);
}

class RoundState extends $pb.ProtobufEnum {
  static const RoundState ROUND_STATE_UNSPECIFIED =
      RoundState._(0, _omitEnumNames ? '' : 'ROUND_STATE_UNSPECIFIED');

  /// Polls are waiting; `poll` is the next one.
  static const RoundState ROUND_STATE_ACTIVE =
      RoundState._(1, _omitEnumNames ? '' : 'ROUND_STATE_ACTIVE');

  /// The last round is finished and the next opens at `next_round_at`.
  static const RoundState ROUND_STATE_COOLDOWN =
      RoundState._(2, _omitEnumNames ? '' : 'ROUND_STATE_COOLDOWN');

  static const $core.List<RoundState> values = <RoundState>[
    ROUND_STATE_UNSPECIFIED,
    ROUND_STATE_ACTIVE,
    ROUND_STATE_COOLDOWN,
  ];

  static final $core.List<RoundState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static RoundState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RoundState._(super.value, super.name);
}

/// What a hint tells about the sender of a flame.
class HintKind extends $pb.ProtobufEnum {
  static const HintKind HINT_KIND_UNSPECIFIED =
      HintKind._(0, _omitEnumNames ? '' : 'HINT_KIND_UNSPECIFIED');

  /// The first letter of their display name (of their handle when the
  /// display name is a single character).
  static const HintKind HINT_KIND_INITIAL =
      HintKind._(1, _omitEnumNames ? '' : 'HINT_KIND_INITIAL');

  /// The school they set on their profile.
  static const HintKind HINT_KIND_SCHOOL =
      HintKind._(2, _omitEnumNames ? '' : 'HINT_KIND_SCHOOL');

  /// How many months the two have been friends.
  static const HintKind HINT_KIND_FRIEND_MONTHS =
      HintKind._(3, _omitEnumNames ? '' : 'HINT_KIND_FRIEND_MONTHS');

  static const $core.List<HintKind> values = <HintKind>[
    HINT_KIND_UNSPECIFIED,
    HINT_KIND_INITIAL,
    HINT_KIND_SCHOOL,
    HINT_KIND_FRIEND_MONTHS,
  ];

  static final $core.List<HintKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static HintKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const HintKind._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
