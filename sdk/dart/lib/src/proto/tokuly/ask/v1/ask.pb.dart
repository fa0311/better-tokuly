// This is a generated file - do not edit.
//
// Generated from tokuly/ask/v1/ask.proto.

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
import 'ask.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'ask.pbenum.dart';

/// The caller's settings for everything in this package.
class Settings extends $pb.GeneratedMessage {
  factory Settings({
    $core.bool? boxOpen,
    AskerAudience? audience,
    $core.String? boxPrompt,
    $core.bool? allowSigned,
    $core.bool? allowImages,
    $core.Iterable<$core.String>? mutedWords,
    $core.bool? inPolls,
    $core.bool? allowHints,
  }) {
    final result = Settings._();
    if (boxOpen != null) result.boxOpen = boxOpen;
    if (audience != null) result.audience = audience;
    if (boxPrompt != null) result.boxPrompt = boxPrompt;
    if (allowSigned != null) result.allowSigned = allowSigned;
    if (allowImages != null) result.allowImages = allowImages;
    if (mutedWords != null) result.mutedWords.addAll(mutedWords);
    if (inPolls != null) result.inPolls = inPolls;
    if (allowHints != null) result.allowHints = allowHints;
    return result;
  }

  Settings._();

  factory Settings.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Settings()..mergeFromBuffer(data, registry);
  factory Settings.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Settings()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Settings',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Settings.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'boxOpen')
    ..aE<AskerAudience>(2, _omitFieldNames ? '' : 'audience',
        enumValues: AskerAudience.values)
    ..aOS(3, _omitFieldNames ? '' : 'boxPrompt')
    ..aOB(4, _omitFieldNames ? '' : 'allowSigned')
    ..aOB(5, _omitFieldNames ? '' : 'allowImages')
    ..pPS(6, _omitFieldNames ? '' : 'mutedWords')
    ..aOB(7, _omitFieldNames ? '' : 'inPolls')
    ..aOB(8, _omitFieldNames ? '' : 'allowHints')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Settings clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Settings copyWith(void Function(Settings) updates) =>
      super.copyWith((message) => updates(message as Settings)) as Settings;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Settings() / Settings.new instead')
  static Settings create() => Settings._();
  static $pb.GeneratedMessage $_createMessage() => Settings._();
  @$core.override
  Settings createEmptyInstance() => Settings._();
  @$core.pragma('dart2js:noInline')
  static Settings getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Settings>(Settings.$_createMessage);
  static Settings? _defaultInstance;

  /// Whether the box accepts questions. A box is closed until its owner opens it.
  @$pb.TagNumber(1)
  $core.bool get boxOpen => $_getBF(0);
  @$pb.TagNumber(1)
  set boxOpen($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBoxOpen() => $_has(0);
  @$pb.TagNumber(1)
  void clearBoxOpen() => $_clearField(1);

  @$pb.TagNumber(2)
  AskerAudience get audience => $_getN(1);
  @$pb.TagNumber(2)
  set audience(AskerAudience value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAudience() => $_has(1);
  @$pb.TagNumber(2)
  void clearAudience() => $_clearField(2);

  /// The line shown above the box.
  @$pb.TagNumber(3)
  $core.String get boxPrompt => $_getSZ(2);
  @$pb.TagNumber(3)
  set boxPrompt($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBoxPrompt() => $_has(2);
  @$pb.TagNumber(3)
  void clearBoxPrompt() => $_clearField(3);

  /// Whether askers may sign their questions.
  @$pb.TagNumber(4)
  $core.bool get allowSigned => $_getBF(3);
  @$pb.TagNumber(4)
  set allowSigned($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAllowSigned() => $_has(3);
  @$pb.TagNumber(4)
  void clearAllowSigned() => $_clearField(4);

  /// Whether questions and prompt responses may carry an image.
  @$pb.TagNumber(5)
  $core.bool get allowImages => $_getBF(4);
  @$pb.TagNumber(5)
  set allowImages($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAllowImages() => $_has(4);
  @$pb.TagNumber(5)
  void clearAllowImages() => $_clearField(5);

  /// Questions and prompt responses containing one of these words are held in
  /// the FILTERED folder instead of the inbox (on top of the server's list).
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get mutedWords => $_getList(5);

  /// Whether the caller appears as a choice in their friends' compliment polls.
  @$pb.TagNumber(7)
  $core.bool get inPolls => $_getBF(6);
  @$pb.TagNumber(7)
  set inPolls($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasInPolls() => $_has(6);
  @$pb.TagNumber(7)
  void clearInPolls() => $_clearField(7);

  /// Whether receivers of the caller's compliment votes may buy hints. It
  /// applies to votes cast from then on: what a vote sells is fixed when it
  /// is cast.
  @$pb.TagNumber(8)
  $core.bool get allowHints => $_getBF(7);
  @$pb.TagNumber(8)
  set allowHints($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAllowHints() => $_has(7);
  @$pb.TagNumber(8)
  void clearAllowHints() => $_clearField(8);
}

class GetSettingsRequest extends $pb.GeneratedMessage {
  factory GetSettingsRequest() => GetSettingsRequest._();

  GetSettingsRequest._();

  factory GetSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsRequest()..mergeFromBuffer(data, registry);
  factory GetSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetSettingsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsRequest copyWith(void Function(GetSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as GetSettingsRequest))
          as GetSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetSettingsRequest() / GetSettingsRequest.new instead')
  static GetSettingsRequest create() => GetSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSettingsRequest._();
  @$core.override
  GetSettingsRequest createEmptyInstance() => GetSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSettingsRequest>(
          GetSettingsRequest.$_createMessage);
  static GetSettingsRequest? _defaultInstance;
}

class GetSettingsResponse extends $pb.GeneratedMessage {
  factory GetSettingsResponse({
    Settings? settings,
  }) {
    final result = GetSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  GetSettingsResponse._();

  factory GetSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsResponse()..mergeFromBuffer(data, registry);
  factory GetSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetSettingsResponse.$_createMessage)
    ..aOM<Settings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: Settings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSettingsResponse copyWith(void Function(GetSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as GetSettingsResponse))
          as GetSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetSettingsResponse() / GetSettingsResponse.new instead')
  static GetSettingsResponse create() => GetSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSettingsResponse._();
  @$core.override
  GetSettingsResponse createEmptyInstance() => GetSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSettingsResponse>(
          GetSettingsResponse.$_createMessage);
  static GetSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Settings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(Settings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  Settings ensureSettings() => $_ensure(0);
}

/// A replacement for the whole list of muted words.
class MutedWords extends $pb.GeneratedMessage {
  factory MutedWords({
    $core.Iterable<$core.String>? words,
  }) {
    final result = MutedWords._();
    if (words != null) result.words.addAll(words);
    return result;
  }

  MutedWords._();

  factory MutedWords.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MutedWords()..mergeFromBuffer(data, registry);
  factory MutedWords.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MutedWords()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MutedWords',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MutedWords.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'words')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MutedWords clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MutedWords copyWith(void Function(MutedWords) updates) =>
      super.copyWith((message) => updates(message as MutedWords)) as MutedWords;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use MutedWords() / MutedWords.new instead')
  static MutedWords create() => MutedWords._();
  static $pb.GeneratedMessage $_createMessage() => MutedWords._();
  @$core.override
  MutedWords createEmptyInstance() => MutedWords._();
  @$core.pragma('dart2js:noInline')
  static MutedWords getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MutedWords>(MutedWords.$_createMessage);
  static MutedWords? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get words => $_getList(0);
}

class UpdateSettingsRequest extends $pb.GeneratedMessage {
  factory UpdateSettingsRequest({
    $core.bool? boxOpen,
    AskerAudience? audience,
    $core.String? boxPrompt,
    $core.bool? allowSigned,
    $core.bool? allowImages,
    MutedWords? mutedWords,
    $core.bool? inPolls,
    $core.bool? allowHints,
  }) {
    final result = UpdateSettingsRequest._();
    if (boxOpen != null) result.boxOpen = boxOpen;
    if (audience != null) result.audience = audience;
    if (boxPrompt != null) result.boxPrompt = boxPrompt;
    if (allowSigned != null) result.allowSigned = allowSigned;
    if (allowImages != null) result.allowImages = allowImages;
    if (mutedWords != null) result.mutedWords = mutedWords;
    if (inPolls != null) result.inPolls = inPolls;
    if (allowHints != null) result.allowHints = allowHints;
    return result;
  }

  UpdateSettingsRequest._();

  factory UpdateSettingsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsRequest()..mergeFromBuffer(data, registry);
  factory UpdateSettingsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSettingsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: UpdateSettingsRequest.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'boxOpen')
    ..aE<AskerAudience>(2, _omitFieldNames ? '' : 'audience',
        enumValues: AskerAudience.values)
    ..aOS(3, _omitFieldNames ? '' : 'boxPrompt')
    ..aOB(4, _omitFieldNames ? '' : 'allowSigned')
    ..aOB(5, _omitFieldNames ? '' : 'allowImages')
    ..aOM<MutedWords>(6, _omitFieldNames ? '' : 'mutedWords',
        subBuilder: MutedWords.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'inPolls')
    ..aOB(8, _omitFieldNames ? '' : 'allowHints')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsRequest copyWith(
          void Function(UpdateSettingsRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateSettingsRequest))
          as UpdateSettingsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSettingsRequest() / UpdateSettingsRequest.new instead')
  static UpdateSettingsRequest create() => UpdateSettingsRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSettingsRequest._();
  @$core.override
  UpdateSettingsRequest createEmptyInstance() => UpdateSettingsRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateSettingsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSettingsRequest>(
          UpdateSettingsRequest.$_createMessage);
  static UpdateSettingsRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get boxOpen => $_getBF(0);
  @$pb.TagNumber(1)
  set boxOpen($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBoxOpen() => $_has(0);
  @$pb.TagNumber(1)
  void clearBoxOpen() => $_clearField(1);

  @$pb.TagNumber(2)
  AskerAudience get audience => $_getN(1);
  @$pb.TagNumber(2)
  set audience(AskerAudience value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAudience() => $_has(1);
  @$pb.TagNumber(2)
  void clearAudience() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get boxPrompt => $_getSZ(2);
  @$pb.TagNumber(3)
  set boxPrompt($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBoxPrompt() => $_has(2);
  @$pb.TagNumber(3)
  void clearBoxPrompt() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.bool get allowSigned => $_getBF(3);
  @$pb.TagNumber(4)
  set allowSigned($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAllowSigned() => $_has(3);
  @$pb.TagNumber(4)
  void clearAllowSigned() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get allowImages => $_getBF(4);
  @$pb.TagNumber(5)
  set allowImages($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAllowImages() => $_has(4);
  @$pb.TagNumber(5)
  void clearAllowImages() => $_clearField(5);

  @$pb.TagNumber(6)
  MutedWords get mutedWords => $_getN(5);
  @$pb.TagNumber(6)
  set mutedWords(MutedWords value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasMutedWords() => $_has(5);
  @$pb.TagNumber(6)
  void clearMutedWords() => $_clearField(6);
  @$pb.TagNumber(6)
  MutedWords ensureMutedWords() => $_ensure(5);

  @$pb.TagNumber(7)
  $core.bool get inPolls => $_getBF(6);
  @$pb.TagNumber(7)
  set inPolls($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasInPolls() => $_has(6);
  @$pb.TagNumber(7)
  void clearInPolls() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.bool get allowHints => $_getBF(7);
  @$pb.TagNumber(8)
  set allowHints($core.bool value) => $_setBool(7, value);
  @$pb.TagNumber(8)
  $core.bool hasAllowHints() => $_has(7);
  @$pb.TagNumber(8)
  void clearAllowHints() => $_clearField(8);
}

class UpdateSettingsResponse extends $pb.GeneratedMessage {
  factory UpdateSettingsResponse({
    Settings? settings,
  }) {
    final result = UpdateSettingsResponse._();
    if (settings != null) result.settings = settings;
    return result;
  }

  UpdateSettingsResponse._();

  factory UpdateSettingsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsResponse()..mergeFromBuffer(data, registry);
  factory UpdateSettingsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateSettingsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateSettingsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: UpdateSettingsResponse.$_createMessage)
    ..aOM<Settings>(1, _omitFieldNames ? '' : 'settings',
        subBuilder: Settings.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateSettingsResponse copyWith(
          void Function(UpdateSettingsResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateSettingsResponse))
          as UpdateSettingsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateSettingsResponse() / UpdateSettingsResponse.new instead')
  static UpdateSettingsResponse create() => UpdateSettingsResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateSettingsResponse._();
  @$core.override
  UpdateSettingsResponse createEmptyInstance() => UpdateSettingsResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateSettingsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateSettingsResponse>(
          UpdateSettingsResponse.$_createMessage);
  static UpdateSettingsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Settings get settings => $_getN(0);
  @$pb.TagNumber(1)
  set settings(Settings value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSettings() => $_has(0);
  @$pb.TagNumber(1)
  void clearSettings() => $_clearField(1);
  @$pb.TagNumber(1)
  Settings ensureSettings() => $_ensure(0);
}

/// A question box as someone other than its owner sees it.
class QuestionBox extends $pb.GeneratedMessage {
  factory QuestionBox({
    $0.UserSummary? owner,
    $core.bool? open,
    $core.String? prompt,
    AskerAudience? audience,
    $core.bool? allowSigned,
    $core.bool? allowImages,
    $core.bool? canAsk,
    $core.String? shareUrl,
    $core.int? answerCount,
    $core.bool? anonymousAvailable,
  }) {
    final result = QuestionBox._();
    if (owner != null) result.owner = owner;
    if (open != null) result.open = open;
    if (prompt != null) result.prompt = prompt;
    if (audience != null) result.audience = audience;
    if (allowSigned != null) result.allowSigned = allowSigned;
    if (allowImages != null) result.allowImages = allowImages;
    if (canAsk != null) result.canAsk = canAsk;
    if (shareUrl != null) result.shareUrl = shareUrl;
    if (answerCount != null) result.answerCount = answerCount;
    if (anonymousAvailable != null)
      result.anonymousAvailable = anonymousAvailable;
    return result;
  }

  QuestionBox._();

  factory QuestionBox.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionBox()..mergeFromBuffer(data, registry);
  factory QuestionBox.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionBox()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuestionBox',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: QuestionBox.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'open')
    ..aOS(3, _omitFieldNames ? '' : 'prompt')
    ..aE<AskerAudience>(4, _omitFieldNames ? '' : 'audience',
        enumValues: AskerAudience.values)
    ..aOB(5, _omitFieldNames ? '' : 'allowSigned')
    ..aOB(6, _omitFieldNames ? '' : 'allowImages')
    ..aOB(7, _omitFieldNames ? '' : 'canAsk')
    ..aOS(8, _omitFieldNames ? '' : 'shareUrl')
    ..aI(9, _omitFieldNames ? '' : 'answerCount')
    ..aOB(10, _omitFieldNames ? '' : 'anonymousAvailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionBox clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionBox copyWith(void Function(QuestionBox) updates) =>
      super.copyWith((message) => updates(message as QuestionBox))
          as QuestionBox;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuestionBox() / QuestionBox.new instead')
  static QuestionBox create() => QuestionBox._();
  static $pb.GeneratedMessage $_createMessage() => QuestionBox._();
  @$core.override
  QuestionBox createEmptyInstance() => QuestionBox._();
  @$core.pragma('dart2js:noInline')
  static QuestionBox getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<QuestionBox>(
          QuestionBox.$_createMessage);
  static QuestionBox? _defaultInstance;

  @$pb.TagNumber(1)
  $0.UserSummary get owner => $_getN(0);
  @$pb.TagNumber(1)
  set owner($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasOwner() => $_has(0);
  @$pb.TagNumber(1)
  void clearOwner() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureOwner() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.bool get open => $_getBF(1);
  @$pb.TagNumber(2)
  set open($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOpen() => $_has(1);
  @$pb.TagNumber(2)
  void clearOpen() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get prompt => $_getSZ(2);
  @$pb.TagNumber(3)
  set prompt($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPrompt() => $_has(2);
  @$pb.TagNumber(3)
  void clearPrompt() => $_clearField(3);

  @$pb.TagNumber(4)
  AskerAudience get audience => $_getN(3);
  @$pb.TagNumber(4)
  set audience(AskerAudience value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAudience() => $_has(3);
  @$pb.TagNumber(4)
  void clearAudience() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get allowSigned => $_getBF(4);
  @$pb.TagNumber(5)
  set allowSigned($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAllowSigned() => $_has(4);
  @$pb.TagNumber(5)
  void clearAllowSigned() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get allowImages => $_getBF(5);
  @$pb.TagNumber(6)
  set allowImages($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasAllowImages() => $_has(5);
  @$pb.TagNumber(6)
  void clearAllowImages() => $_clearField(6);

  /// Whether the caller could ask right now (signed in, not the owner, box
  /// open, inside the audience).
  @$pb.TagNumber(7)
  $core.bool get canAsk => $_getBF(6);
  @$pb.TagNumber(7)
  set canAsk($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasCanAsk() => $_has(6);
  @$pb.TagNumber(7)
  void clearCanAsk() => $_clearField(7);

  /// Link to share: the box page in the web app.
  @$pb.TagNumber(8)
  $core.String get shareUrl => $_getSZ(7);
  @$pb.TagNumber(8)
  set shareUrl($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasShareUrl() => $_has(7);
  @$pb.TagNumber(8)
  void clearShareUrl() => $_clearField(8);

  /// Answers the caller can see on the Q&A page.
  @$pb.TagNumber(9)
  $core.int get answerCount => $_getIZ(8);
  @$pb.TagNumber(9)
  set answerCount($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasAnswerCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearAnswerCount() => $_clearField(9);

  /// Whether an anonymous question would be accepted from the caller: false
  /// when they cannot ask at all, and when the box is for friends only and
  /// its owner has fewer than three of them (a signed question is still
  /// possible then, if the box allows signatures).
  @$pb.TagNumber(10)
  $core.bool get anonymousAvailable => $_getBF(9);
  @$pb.TagNumber(10)
  set anonymousAvailable($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasAnonymousAvailable() => $_has(9);
  @$pb.TagNumber(10)
  void clearAnonymousAvailable() => $_clearField(10);
}

class GetBoxRequest extends $pb.GeneratedMessage {
  factory GetBoxRequest({
    $core.String? user,
  }) {
    final result = GetBoxRequest._();
    if (user != null) result.user = user;
    return result;
  }

  GetBoxRequest._();

  factory GetBoxRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBoxRequest()..mergeFromBuffer(data, registry);
  factory GetBoxRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBoxRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBoxRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetBoxRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'user')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBoxRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBoxRequest copyWith(void Function(GetBoxRequest) updates) =>
      super.copyWith((message) => updates(message as GetBoxRequest))
          as GetBoxRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBoxRequest() / GetBoxRequest.new instead')
  static GetBoxRequest create() => GetBoxRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetBoxRequest._();
  @$core.override
  GetBoxRequest createEmptyInstance() => GetBoxRequest._();
  @$core.pragma('dart2js:noInline')
  static GetBoxRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBoxRequest>(
          GetBoxRequest.$_createMessage);
  static GetBoxRequest? _defaultInstance;

  /// The owner: a user ID or a handle (with or without '@').
  @$pb.TagNumber(1)
  $core.String get user => $_getSZ(0);
  @$pb.TagNumber(1)
  set user($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);
}

class GetBoxResponse extends $pb.GeneratedMessage {
  factory GetBoxResponse({
    QuestionBox? box,
  }) {
    final result = GetBoxResponse._();
    if (box != null) result.box = box;
    return result;
  }

  GetBoxResponse._();

  factory GetBoxResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBoxResponse()..mergeFromBuffer(data, registry);
  factory GetBoxResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBoxResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBoxResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetBoxResponse.$_createMessage)
    ..aOM<QuestionBox>(1, _omitFieldNames ? '' : 'box',
        subBuilder: QuestionBox.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBoxResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBoxResponse copyWith(void Function(GetBoxResponse) updates) =>
      super.copyWith((message) => updates(message as GetBoxResponse))
          as GetBoxResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBoxResponse() / GetBoxResponse.new instead')
  static GetBoxResponse create() => GetBoxResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetBoxResponse._();
  @$core.override
  GetBoxResponse createEmptyInstance() => GetBoxResponse._();
  @$core.pragma('dart2js:noInline')
  static GetBoxResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBoxResponse>(
          GetBoxResponse.$_createMessage);
  static GetBoxResponse? _defaultInstance;

  @$pb.TagNumber(1)
  QuestionBox get box => $_getN(0);
  @$pb.TagNumber(1)
  set box(QuestionBox value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBox() => $_has(0);
  @$pb.TagNumber(1)
  void clearBox() => $_clearField(1);
  @$pb.TagNumber(1)
  QuestionBox ensureBox() => $_ensure(0);
}

class Answer extends $pb.GeneratedMessage {
  factory Answer({
    $core.String? text,
    $0.Image? image,
    $0.StampRef? stamp,
    AnswerAudience? audience,
    $1.Timestamp? answeredAt,
    $1.Timestamp? editedAt,
  }) {
    final result = Answer._();
    if (text != null) result.text = text;
    if (image != null) result.image = image;
    if (stamp != null) result.stamp = stamp;
    if (audience != null) result.audience = audience;
    if (answeredAt != null) result.answeredAt = answeredAt;
    if (editedAt != null) result.editedAt = editedAt;
    return result;
  }

  Answer._();

  factory Answer.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Answer()..mergeFromBuffer(data, registry);
  factory Answer.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Answer()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Answer',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Answer.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOM<$0.Image>(2, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOM<$0.StampRef>(3, _omitFieldNames ? '' : 'stamp',
        subBuilder: $0.StampRef.$_createMessage)
    ..aE<AnswerAudience>(4, _omitFieldNames ? '' : 'audience',
        enumValues: AnswerAudience.values)
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'answeredAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'editedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Answer clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Answer copyWith(void Function(Answer) updates) =>
      super.copyWith((message) => updates(message as Answer)) as Answer;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Answer() / Answer.new instead')
  static Answer create() => Answer._();
  static $pb.GeneratedMessage $_createMessage() => Answer._();
  @$core.override
  Answer createEmptyInstance() => Answer._();
  @$core.pragma('dart2js:noInline')
  static Answer getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Answer>(Answer.$_createMessage);
  static Answer? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.Image get image => $_getN(1);
  @$pb.TagNumber(2)
  set image($0.Image value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasImage() => $_has(1);
  @$pb.TagNumber(2)
  void clearImage() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Image ensureImage() => $_ensure(1);

  @$pb.TagNumber(3)
  $0.StampRef get stamp => $_getN(2);
  @$pb.TagNumber(3)
  set stamp($0.StampRef value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasStamp() => $_has(2);
  @$pb.TagNumber(3)
  void clearStamp() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.StampRef ensureStamp() => $_ensure(2);

  @$pb.TagNumber(4)
  AnswerAudience get audience => $_getN(3);
  @$pb.TagNumber(4)
  set audience(AnswerAudience value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAudience() => $_has(3);
  @$pb.TagNumber(4)
  void clearAudience() => $_clearField(4);

  @$pb.TagNumber(5)
  $1.Timestamp get answeredAt => $_getN(4);
  @$pb.TagNumber(5)
  set answeredAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAnsweredAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearAnsweredAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureAnsweredAt() => $_ensure(4);

  /// Set once the answer was edited.
  @$pb.TagNumber(6)
  $1.Timestamp get editedAt => $_getN(5);
  @$pb.TagNumber(6)
  set editedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasEditedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearEditedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureEditedAt() => $_ensure(5);
}

/// A question, as the caller may see it.
class Question extends $pb.GeneratedMessage {
  factory Question({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? text,
    $0.Image? image,
    $core.bool? anonymous,
    $0.UserSummary? asker,
    $1.Timestamp? createdAt,
    Answer? answer,
    QuestionFolder? folder,
    $core.bool? read,
    $core.bool? sentByMe,
    SentState? sentState,
    $core.int? likeCount,
    $core.int? commentCount,
    $core.String? path,
  }) {
    final result = Question._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (text != null) result.text = text;
    if (image != null) result.image = image;
    if (anonymous != null) result.anonymous = anonymous;
    if (asker != null) result.asker = asker;
    if (createdAt != null) result.createdAt = createdAt;
    if (answer != null) result.answer = answer;
    if (folder != null) result.folder = folder;
    if (read != null) result.read = read;
    if (sentByMe != null) result.sentByMe = sentByMe;
    if (sentState != null) result.sentState = sentState;
    if (likeCount != null) result.likeCount = likeCount;
    if (commentCount != null) result.commentCount = commentCount;
    if (path != null) result.path = path;
    return result;
  }

  Question._();

  factory Question.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Question()..mergeFromBuffer(data, registry);
  factory Question.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Question()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Question',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Question.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOM<$0.Image>(4, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aOB(5, _omitFieldNames ? '' : 'anonymous')
    ..aOM<$0.UserSummary>(6, _omitFieldNames ? '' : 'asker',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<Answer>(8, _omitFieldNames ? '' : 'answer',
        subBuilder: Answer.$_createMessage)
    ..aE<QuestionFolder>(9, _omitFieldNames ? '' : 'folder',
        enumValues: QuestionFolder.values)
    ..aOB(10, _omitFieldNames ? '' : 'read')
    ..aOB(11, _omitFieldNames ? '' : 'sentByMe')
    ..aE<SentState>(12, _omitFieldNames ? '' : 'sentState',
        enumValues: SentState.values)
    ..aI(13, _omitFieldNames ? '' : 'likeCount')
    ..aI(14, _omitFieldNames ? '' : 'commentCount')
    ..aOS(15, _omitFieldNames ? '' : 'path')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Question clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Question copyWith(void Function(Question) updates) =>
      super.copyWith((message) => updates(message as Question)) as Question;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Question() / Question.new instead')
  static Question create() => Question._();
  static $pb.GeneratedMessage $_createMessage() => Question._();
  @$core.override
  Question createEmptyInstance() => Question._();
  @$core.pragma('dart2js:noInline')
  static Question getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Question>(Question.$_createMessage);
  static Question? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Whose box it is in.
  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// Set when the asker attached one.
  @$pb.TagNumber(4)
  $0.Image get image => $_getN(3);
  @$pb.TagNumber(4)
  set image($0.Image value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasImage() => $_has(3);
  @$pb.TagNumber(4)
  void clearImage() => $_clearField(4);
  @$pb.TagNumber(4)
  $0.Image ensureImage() => $_ensure(3);

  /// False when the asker signed.
  @$pb.TagNumber(5)
  $core.bool get anonymous => $_getBF(4);
  @$pb.TagNumber(5)
  set anonymous($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasAnonymous() => $_has(4);
  @$pb.TagNumber(5)
  void clearAnonymous() => $_clearField(5);

  /// The asker, on signed questions only. Also unset when there is a block
  /// between the caller and the asker.
  @$pb.TagNumber(6)
  $0.UserSummary get asker => $_getN(5);
  @$pb.TagNumber(6)
  set asker($0.UserSummary value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasAsker() => $_has(5);
  @$pb.TagNumber(6)
  void clearAsker() => $_clearField(6);
  @$pb.TagNumber(6)
  $0.UserSummary ensureAsker() => $_ensure(5);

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

  /// Unset while unanswered, and for callers outside the answer's audience.
  @$pb.TagNumber(8)
  Answer get answer => $_getN(7);
  @$pb.TagNumber(8)
  set answer(Answer value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasAnswer() => $_has(7);
  @$pb.TagNumber(8)
  void clearAnswer() => $_clearField(8);
  @$pb.TagNumber(8)
  Answer ensureAnswer() => $_ensure(7);

  /// For the box owner only.
  @$pb.TagNumber(9)
  QuestionFolder get folder => $_getN(8);
  @$pb.TagNumber(9)
  set folder(QuestionFolder value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasFolder() => $_has(8);
  @$pb.TagNumber(9)
  void clearFolder() => $_clearField(9);

  /// For the box owner only: whether they opened it.
  @$pb.TagNumber(10)
  $core.bool get read => $_getBF(9);
  @$pb.TagNumber(10)
  set read($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRead() => $_has(9);
  @$pb.TagNumber(10)
  void clearRead() => $_clearField(10);

  /// True when the caller sent this question. Only ever set for the sender.
  @$pb.TagNumber(11)
  $core.bool get sentByMe => $_getBF(10);
  @$pb.TagNumber(11)
  set sentByMe($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasSentByMe() => $_has(10);
  @$pb.TagNumber(11)
  void clearSentByMe() => $_clearField(11);

  /// For the sender only.
  @$pb.TagNumber(12)
  SentState get sentState => $_getN(11);
  @$pb.TagNumber(12)
  set sentState(SentState value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasSentState() => $_has(11);
  @$pb.TagNumber(12)
  void clearSentState() => $_clearField(12);

  /// Likes and comments on the answer (tokuly.engagement.v1).
  @$pb.TagNumber(13)
  $core.int get likeCount => $_getIZ(12);
  @$pb.TagNumber(13)
  set likeCount($core.int value) => $_setSignedInt32(12, value);
  @$pb.TagNumber(13)
  $core.bool hasLikeCount() => $_has(12);
  @$pb.TagNumber(13)
  void clearLikeCount() => $_clearField(13);

  @$pb.TagNumber(14)
  $core.int get commentCount => $_getIZ(13);
  @$pb.TagNumber(14)
  set commentCount($core.int value) => $_setSignedInt32(13, value);
  @$pb.TagNumber(14)
  $core.bool hasCommentCount() => $_has(13);
  @$pb.TagNumber(14)
  void clearCommentCount() => $_clearField(14);

  /// Path of the question in the web app.
  @$pb.TagNumber(15)
  $core.String get path => $_getSZ(14);
  @$pb.TagNumber(15)
  set path($core.String value) => $_setString(14, value);
  @$pb.TagNumber(15)
  $core.bool hasPath() => $_has(14);
  @$pb.TagNumber(15)
  void clearPath() => $_clearField(15);
}

class AskQuestionRequest extends $pb.GeneratedMessage {
  factory AskQuestionRequest({
    $core.String? user,
    $core.String? text,
    $core.bool? signed,
    $core.String? imageAssetId,
  }) {
    final result = AskQuestionRequest._();
    if (user != null) result.user = user;
    if (text != null) result.text = text;
    if (signed != null) result.signed = signed;
    if (imageAssetId != null) result.imageAssetId = imageAssetId;
    return result;
  }

  AskQuestionRequest._();

  factory AskQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AskQuestionRequest()..mergeFromBuffer(data, registry);
  factory AskQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AskQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AskQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AskQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'user')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOB(3, _omitFieldNames ? '' : 'signed')
    ..aOS(4, _omitFieldNames ? '' : 'imageAssetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AskQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AskQuestionRequest copyWith(void Function(AskQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as AskQuestionRequest))
          as AskQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AskQuestionRequest() / AskQuestionRequest.new instead')
  static AskQuestionRequest create() => AskQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => AskQuestionRequest._();
  @$core.override
  AskQuestionRequest createEmptyInstance() => AskQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static AskQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AskQuestionRequest>(
          AskQuestionRequest.$_createMessage);
  static AskQuestionRequest? _defaultInstance;

  /// The box owner: a user ID or a handle.
  @$pb.TagNumber(1)
  $core.String get user => $_getSZ(0);
  @$pb.TagNumber(1)
  set user($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// Show the asker's name to the owner (and to readers of the answer).
  @$pb.TagNumber(3)
  $core.bool get signed => $_getBF(2);
  @$pb.TagNumber(3)
  set signed($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSigned() => $_has(2);
  @$pb.TagNumber(3)
  void clearSigned() => $_clearField(3);

  /// An uploaded image (ASSET_PURPOSE_NOTE_IMAGE or ASSET_PURPOSE_CHAT_IMAGE),
  /// when the box takes images. It must not be in use anywhere else, and
  /// should not be used again elsewhere (upload the file once per question).
  @$pb.TagNumber(4)
  $core.String get imageAssetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set imageAssetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasImageAssetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearImageAssetId() => $_clearField(4);
}

class AskQuestionResponse extends $pb.GeneratedMessage {
  factory AskQuestionResponse({
    Question? question,
  }) {
    final result = AskQuestionResponse._();
    if (question != null) result.question = question;
    return result;
  }

  AskQuestionResponse._();

  factory AskQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AskQuestionResponse()..mergeFromBuffer(data, registry);
  factory AskQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AskQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AskQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AskQuestionResponse.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AskQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AskQuestionResponse copyWith(void Function(AskQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as AskQuestionResponse))
          as AskQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use AskQuestionResponse() / AskQuestionResponse.new instead')
  static AskQuestionResponse create() => AskQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => AskQuestionResponse._();
  @$core.override
  AskQuestionResponse createEmptyInstance() => AskQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static AskQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AskQuestionResponse>(
          AskQuestionResponse.$_createMessage);
  static AskQuestionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

class ListAskedQuestionsRequest extends $pb.GeneratedMessage {
  factory ListAskedQuestionsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListAskedQuestionsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListAskedQuestionsRequest._();

  factory ListAskedQuestionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAskedQuestionsRequest()..mergeFromBuffer(data, registry);
  factory ListAskedQuestionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAskedQuestionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAskedQuestionsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListAskedQuestionsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAskedQuestionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAskedQuestionsRequest copyWith(
          void Function(ListAskedQuestionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAskedQuestionsRequest))
          as ListAskedQuestionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAskedQuestionsRequest() / ListAskedQuestionsRequest.new instead')
  static ListAskedQuestionsRequest create() => ListAskedQuestionsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAskedQuestionsRequest._();
  @$core.override
  ListAskedQuestionsRequest createEmptyInstance() =>
      ListAskedQuestionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAskedQuestionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAskedQuestionsRequest>(
          ListAskedQuestionsRequest.$_createMessage);
  static ListAskedQuestionsRequest? _defaultInstance;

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
}

class ListAskedQuestionsResponse extends $pb.GeneratedMessage {
  factory ListAskedQuestionsResponse({
    $core.Iterable<Question>? questions,
    $0.PageInfo? page,
  }) {
    final result = ListAskedQuestionsResponse._();
    if (questions != null) result.questions.addAll(questions);
    if (page != null) result.page = page;
    return result;
  }

  ListAskedQuestionsResponse._();

  factory ListAskedQuestionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAskedQuestionsResponse()..mergeFromBuffer(data, registry);
  factory ListAskedQuestionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAskedQuestionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAskedQuestionsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListAskedQuestionsResponse.$_createMessage)
    ..pPM<Question>(1, _omitFieldNames ? '' : 'questions',
        subBuilder: Question.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAskedQuestionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAskedQuestionsResponse copyWith(
          void Function(ListAskedQuestionsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListAskedQuestionsResponse))
          as ListAskedQuestionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAskedQuestionsResponse() / ListAskedQuestionsResponse.new instead')
  static ListAskedQuestionsResponse create() => ListAskedQuestionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAskedQuestionsResponse._();
  @$core.override
  ListAskedQuestionsResponse createEmptyInstance() =>
      ListAskedQuestionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAskedQuestionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAskedQuestionsResponse>(
          ListAskedQuestionsResponse.$_createMessage);
  static ListAskedQuestionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Question> get questions => $_getList(0);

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

class WithdrawQuestionRequest extends $pb.GeneratedMessage {
  factory WithdrawQuestionRequest({
    $core.String? questionId,
  }) {
    final result = WithdrawQuestionRequest._();
    if (questionId != null) result.questionId = questionId;
    return result;
  }

  WithdrawQuestionRequest._();

  factory WithdrawQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawQuestionRequest()..mergeFromBuffer(data, registry);
  factory WithdrawQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WithdrawQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: WithdrawQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawQuestionRequest copyWith(
          void Function(WithdrawQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as WithdrawQuestionRequest))
          as WithdrawQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WithdrawQuestionRequest() / WithdrawQuestionRequest.new instead')
  static WithdrawQuestionRequest create() => WithdrawQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => WithdrawQuestionRequest._();
  @$core.override
  WithdrawQuestionRequest createEmptyInstance() => WithdrawQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static WithdrawQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WithdrawQuestionRequest>(
          WithdrawQuestionRequest.$_createMessage);
  static WithdrawQuestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);
}

class WithdrawQuestionResponse extends $pb.GeneratedMessage {
  factory WithdrawQuestionResponse() => WithdrawQuestionResponse._();

  WithdrawQuestionResponse._();

  factory WithdrawQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawQuestionResponse()..mergeFromBuffer(data, registry);
  factory WithdrawQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WithdrawQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WithdrawQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: WithdrawQuestionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WithdrawQuestionResponse copyWith(
          void Function(WithdrawQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as WithdrawQuestionResponse))
          as WithdrawQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use WithdrawQuestionResponse() / WithdrawQuestionResponse.new instead')
  static WithdrawQuestionResponse create() => WithdrawQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => WithdrawQuestionResponse._();
  @$core.override
  WithdrawQuestionResponse createEmptyInstance() =>
      WithdrawQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static WithdrawQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<WithdrawQuestionResponse>(
          WithdrawQuestionResponse.$_createMessage);
  static WithdrawQuestionResponse? _defaultInstance;
}

class ListInboxRequest extends $pb.GeneratedMessage {
  factory ListInboxRequest({
    QuestionFolder? folder,
    $0.PageRequest? page,
  }) {
    final result = ListInboxRequest._();
    if (folder != null) result.folder = folder;
    if (page != null) result.page = page;
    return result;
  }

  ListInboxRequest._();

  factory ListInboxRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInboxRequest()..mergeFromBuffer(data, registry);
  factory ListInboxRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInboxRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInboxRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListInboxRequest.$_createMessage)
    ..aE<QuestionFolder>(1, _omitFieldNames ? '' : 'folder',
        enumValues: QuestionFolder.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInboxRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInboxRequest copyWith(void Function(ListInboxRequest) updates) =>
      super.copyWith((message) => updates(message as ListInboxRequest))
          as ListInboxRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListInboxRequest() / ListInboxRequest.new instead')
  static ListInboxRequest create() => ListInboxRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListInboxRequest._();
  @$core.override
  ListInboxRequest createEmptyInstance() => ListInboxRequest._();
  @$core.pragma('dart2js:noInline')
  static ListInboxRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListInboxRequest>(
          ListInboxRequest.$_createMessage);
  static ListInboxRequest? _defaultInstance;

  /// INBOX when unspecified.
  @$pb.TagNumber(1)
  QuestionFolder get folder => $_getN(0);
  @$pb.TagNumber(1)
  set folder(QuestionFolder value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFolder() => $_has(0);
  @$pb.TagNumber(1)
  void clearFolder() => $_clearField(1);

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

class ListInboxResponse extends $pb.GeneratedMessage {
  factory ListInboxResponse({
    $core.Iterable<Question>? questions,
    $0.PageInfo? page,
  }) {
    final result = ListInboxResponse._();
    if (questions != null) result.questions.addAll(questions);
    if (page != null) result.page = page;
    return result;
  }

  ListInboxResponse._();

  factory ListInboxResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInboxResponse()..mergeFromBuffer(data, registry);
  factory ListInboxResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListInboxResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListInboxResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListInboxResponse.$_createMessage)
    ..pPM<Question>(1, _omitFieldNames ? '' : 'questions',
        subBuilder: Question.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInboxResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListInboxResponse copyWith(void Function(ListInboxResponse) updates) =>
      super.copyWith((message) => updates(message as ListInboxResponse))
          as ListInboxResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListInboxResponse() / ListInboxResponse.new instead')
  static ListInboxResponse create() => ListInboxResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListInboxResponse._();
  @$core.override
  ListInboxResponse createEmptyInstance() => ListInboxResponse._();
  @$core.pragma('dart2js:noInline')
  static ListInboxResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListInboxResponse>(
          ListInboxResponse.$_createMessage);
  static ListInboxResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Question> get questions => $_getList(0);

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

class InboxCounts extends $pb.GeneratedMessage {
  factory InboxCounts({
    $core.int? unread,
    $core.int? inbox,
    $core.int? answered,
    $core.int? archived,
    $core.int? filtered,
  }) {
    final result = InboxCounts._();
    if (unread != null) result.unread = unread;
    if (inbox != null) result.inbox = inbox;
    if (answered != null) result.answered = answered;
    if (archived != null) result.archived = archived;
    if (filtered != null) result.filtered = filtered;
    return result;
  }

  InboxCounts._();

  factory InboxCounts.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InboxCounts()..mergeFromBuffer(data, registry);
  factory InboxCounts.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InboxCounts()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InboxCounts',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InboxCounts.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'unread')
    ..aI(2, _omitFieldNames ? '' : 'inbox')
    ..aI(3, _omitFieldNames ? '' : 'answered')
    ..aI(4, _omitFieldNames ? '' : 'archived')
    ..aI(5, _omitFieldNames ? '' : 'filtered')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InboxCounts clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InboxCounts copyWith(void Function(InboxCounts) updates) =>
      super.copyWith((message) => updates(message as InboxCounts))
          as InboxCounts;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use InboxCounts() / InboxCounts.new instead')
  static InboxCounts create() => InboxCounts._();
  static $pb.GeneratedMessage $_createMessage() => InboxCounts._();
  @$core.override
  InboxCounts createEmptyInstance() => InboxCounts._();
  @$core.pragma('dart2js:noInline')
  static InboxCounts getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<InboxCounts>(
          InboxCounts.$_createMessage);
  static InboxCounts? _defaultInstance;

  /// Unread questions in the inbox: the badge.
  @$pb.TagNumber(1)
  $core.int get unread => $_getIZ(0);
  @$pb.TagNumber(1)
  set unread($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUnread() => $_has(0);
  @$pb.TagNumber(1)
  void clearUnread() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get inbox => $_getIZ(1);
  @$pb.TagNumber(2)
  set inbox($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasInbox() => $_has(1);
  @$pb.TagNumber(2)
  void clearInbox() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get answered => $_getIZ(2);
  @$pb.TagNumber(3)
  set answered($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAnswered() => $_has(2);
  @$pb.TagNumber(3)
  void clearAnswered() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.int get archived => $_getIZ(3);
  @$pb.TagNumber(4)
  set archived($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasArchived() => $_has(3);
  @$pb.TagNumber(4)
  void clearArchived() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.int get filtered => $_getIZ(4);
  @$pb.TagNumber(5)
  set filtered($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasFiltered() => $_has(4);
  @$pb.TagNumber(5)
  void clearFiltered() => $_clearField(5);
}

class GetInboxCountsRequest extends $pb.GeneratedMessage {
  factory GetInboxCountsRequest() => GetInboxCountsRequest._();

  GetInboxCountsRequest._();

  factory GetInboxCountsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetInboxCountsRequest()..mergeFromBuffer(data, registry);
  factory GetInboxCountsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetInboxCountsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetInboxCountsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetInboxCountsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetInboxCountsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetInboxCountsRequest copyWith(
          void Function(GetInboxCountsRequest) updates) =>
      super.copyWith((message) => updates(message as GetInboxCountsRequest))
          as GetInboxCountsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetInboxCountsRequest() / GetInboxCountsRequest.new instead')
  static GetInboxCountsRequest create() => GetInboxCountsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetInboxCountsRequest._();
  @$core.override
  GetInboxCountsRequest createEmptyInstance() => GetInboxCountsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetInboxCountsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetInboxCountsRequest>(
          GetInboxCountsRequest.$_createMessage);
  static GetInboxCountsRequest? _defaultInstance;
}

class GetInboxCountsResponse extends $pb.GeneratedMessage {
  factory GetInboxCountsResponse({
    InboxCounts? counts,
  }) {
    final result = GetInboxCountsResponse._();
    if (counts != null) result.counts = counts;
    return result;
  }

  GetInboxCountsResponse._();

  factory GetInboxCountsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetInboxCountsResponse()..mergeFromBuffer(data, registry);
  factory GetInboxCountsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetInboxCountsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetInboxCountsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetInboxCountsResponse.$_createMessage)
    ..aOM<InboxCounts>(1, _omitFieldNames ? '' : 'counts',
        subBuilder: InboxCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetInboxCountsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetInboxCountsResponse copyWith(
          void Function(GetInboxCountsResponse) updates) =>
      super.copyWith((message) => updates(message as GetInboxCountsResponse))
          as GetInboxCountsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetInboxCountsResponse() / GetInboxCountsResponse.new instead')
  static GetInboxCountsResponse create() => GetInboxCountsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetInboxCountsResponse._();
  @$core.override
  GetInboxCountsResponse createEmptyInstance() => GetInboxCountsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetInboxCountsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetInboxCountsResponse>(
          GetInboxCountsResponse.$_createMessage);
  static GetInboxCountsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  InboxCounts get counts => $_getN(0);
  @$pb.TagNumber(1)
  set counts(InboxCounts value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounts() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounts() => $_clearField(1);
  @$pb.TagNumber(1)
  InboxCounts ensureCounts() => $_ensure(0);
}

class MarkQuestionsReadRequest extends $pb.GeneratedMessage {
  factory MarkQuestionsReadRequest({
    $core.Iterable<$core.String>? questionIds,
    $core.bool? all,
  }) {
    final result = MarkQuestionsReadRequest._();
    if (questionIds != null) result.questionIds.addAll(questionIds);
    if (all != null) result.all = all;
    return result;
  }

  MarkQuestionsReadRequest._();

  factory MarkQuestionsReadRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkQuestionsReadRequest()..mergeFromBuffer(data, registry);
  factory MarkQuestionsReadRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkQuestionsReadRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkQuestionsReadRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MarkQuestionsReadRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'questionIds')
    ..aOB(2, _omitFieldNames ? '' : 'all')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkQuestionsReadRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkQuestionsReadRequest copyWith(
          void Function(MarkQuestionsReadRequest) updates) =>
      super.copyWith((message) => updates(message as MarkQuestionsReadRequest))
          as MarkQuestionsReadRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkQuestionsReadRequest() / MarkQuestionsReadRequest.new instead')
  static MarkQuestionsReadRequest create() => MarkQuestionsReadRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkQuestionsReadRequest._();
  @$core.override
  MarkQuestionsReadRequest createEmptyInstance() =>
      MarkQuestionsReadRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkQuestionsReadRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkQuestionsReadRequest>(
          MarkQuestionsReadRequest.$_createMessage);
  static MarkQuestionsReadRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get questionIds => $_getList(0);

  @$pb.TagNumber(2)
  $core.bool get all => $_getBF(1);
  @$pb.TagNumber(2)
  set all($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAll() => $_has(1);
  @$pb.TagNumber(2)
  void clearAll() => $_clearField(2);
}

class MarkQuestionsReadResponse extends $pb.GeneratedMessage {
  factory MarkQuestionsReadResponse({
    InboxCounts? counts,
  }) {
    final result = MarkQuestionsReadResponse._();
    if (counts != null) result.counts = counts;
    return result;
  }

  MarkQuestionsReadResponse._();

  factory MarkQuestionsReadResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkQuestionsReadResponse()..mergeFromBuffer(data, registry);
  factory MarkQuestionsReadResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkQuestionsReadResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkQuestionsReadResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MarkQuestionsReadResponse.$_createMessage)
    ..aOM<InboxCounts>(1, _omitFieldNames ? '' : 'counts',
        subBuilder: InboxCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkQuestionsReadResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkQuestionsReadResponse copyWith(
          void Function(MarkQuestionsReadResponse) updates) =>
      super.copyWith((message) => updates(message as MarkQuestionsReadResponse))
          as MarkQuestionsReadResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkQuestionsReadResponse() / MarkQuestionsReadResponse.new instead')
  static MarkQuestionsReadResponse create() => MarkQuestionsReadResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      MarkQuestionsReadResponse._();
  @$core.override
  MarkQuestionsReadResponse createEmptyInstance() =>
      MarkQuestionsReadResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkQuestionsReadResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkQuestionsReadResponse>(
          MarkQuestionsReadResponse.$_createMessage);
  static MarkQuestionsReadResponse? _defaultInstance;

  @$pb.TagNumber(1)
  InboxCounts get counts => $_getN(0);
  @$pb.TagNumber(1)
  set counts(InboxCounts value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasCounts() => $_has(0);
  @$pb.TagNumber(1)
  void clearCounts() => $_clearField(1);
  @$pb.TagNumber(1)
  InboxCounts ensureCounts() => $_ensure(0);
}

class MoveQuestionRequest extends $pb.GeneratedMessage {
  factory MoveQuestionRequest({
    $core.String? questionId,
    QuestionFolder? folder,
  }) {
    final result = MoveQuestionRequest._();
    if (questionId != null) result.questionId = questionId;
    if (folder != null) result.folder = folder;
    return result;
  }

  MoveQuestionRequest._();

  factory MoveQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveQuestionRequest()..mergeFromBuffer(data, registry);
  factory MoveQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MoveQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MoveQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..aE<QuestionFolder>(2, _omitFieldNames ? '' : 'folder',
        enumValues: QuestionFolder.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveQuestionRequest copyWith(void Function(MoveQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as MoveQuestionRequest))
          as MoveQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use MoveQuestionRequest() / MoveQuestionRequest.new instead')
  static MoveQuestionRequest create() => MoveQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => MoveQuestionRequest._();
  @$core.override
  MoveQuestionRequest createEmptyInstance() => MoveQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static MoveQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MoveQuestionRequest>(
          MoveQuestionRequest.$_createMessage);
  static MoveQuestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);

  @$pb.TagNumber(2)
  QuestionFolder get folder => $_getN(1);
  @$pb.TagNumber(2)
  set folder(QuestionFolder value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFolder() => $_has(1);
  @$pb.TagNumber(2)
  void clearFolder() => $_clearField(2);
}

class MoveQuestionResponse extends $pb.GeneratedMessage {
  factory MoveQuestionResponse({
    Question? question,
  }) {
    final result = MoveQuestionResponse._();
    if (question != null) result.question = question;
    return result;
  }

  MoveQuestionResponse._();

  factory MoveQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveQuestionResponse()..mergeFromBuffer(data, registry);
  factory MoveQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MoveQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MoveQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MoveQuestionResponse.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MoveQuestionResponse copyWith(void Function(MoveQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as MoveQuestionResponse))
          as MoveQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MoveQuestionResponse() / MoveQuestionResponse.new instead')
  static MoveQuestionResponse create() => MoveQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => MoveQuestionResponse._();
  @$core.override
  MoveQuestionResponse createEmptyInstance() => MoveQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static MoveQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MoveQuestionResponse>(
          MoveQuestionResponse.$_createMessage);
  static MoveQuestionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

class DeleteQuestionRequest extends $pb.GeneratedMessage {
  factory DeleteQuestionRequest({
    $core.String? questionId,
  }) {
    final result = DeleteQuestionRequest._();
    if (questionId != null) result.questionId = questionId;
    return result;
  }

  DeleteQuestionRequest._();

  factory DeleteQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteQuestionRequest()..mergeFromBuffer(data, registry);
  factory DeleteQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeleteQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteQuestionRequest copyWith(
          void Function(DeleteQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteQuestionRequest))
          as DeleteQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteQuestionRequest() / DeleteQuestionRequest.new instead')
  static DeleteQuestionRequest create() => DeleteQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteQuestionRequest._();
  @$core.override
  DeleteQuestionRequest createEmptyInstance() => DeleteQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteQuestionRequest>(
          DeleteQuestionRequest.$_createMessage);
  static DeleteQuestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);
}

class DeleteQuestionResponse extends $pb.GeneratedMessage {
  factory DeleteQuestionResponse() => DeleteQuestionResponse._();

  DeleteQuestionResponse._();

  factory DeleteQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteQuestionResponse()..mergeFromBuffer(data, registry);
  factory DeleteQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeleteQuestionResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteQuestionResponse copyWith(
          void Function(DeleteQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteQuestionResponse))
          as DeleteQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteQuestionResponse() / DeleteQuestionResponse.new instead')
  static DeleteQuestionResponse create() => DeleteQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteQuestionResponse._();
  @$core.override
  DeleteQuestionResponse createEmptyInstance() => DeleteQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteQuestionResponse>(
          DeleteQuestionResponse.$_createMessage);
  static DeleteQuestionResponse? _defaultInstance;
}

class AnswerQuestionRequest extends $pb.GeneratedMessage {
  factory AnswerQuestionRequest({
    $core.String? questionId,
    $core.String? text,
    $core.String? imageAssetId,
    $core.String? stampId,
    AnswerAudience? audience,
  }) {
    final result = AnswerQuestionRequest._();
    if (questionId != null) result.questionId = questionId;
    if (text != null) result.text = text;
    if (imageAssetId != null) result.imageAssetId = imageAssetId;
    if (stampId != null) result.stampId = stampId;
    if (audience != null) result.audience = audience;
    return result;
  }

  AnswerQuestionRequest._();

  factory AnswerQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerQuestionRequest()..mergeFromBuffer(data, registry);
  factory AnswerQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AnswerQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOS(3, _omitFieldNames ? '' : 'imageAssetId')
    ..aOS(4, _omitFieldNames ? '' : 'stampId')
    ..aE<AnswerAudience>(5, _omitFieldNames ? '' : 'audience',
        enumValues: AnswerAudience.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerQuestionRequest copyWith(
          void Function(AnswerQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as AnswerQuestionRequest))
          as AnswerQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AnswerQuestionRequest() / AnswerQuestionRequest.new instead')
  static AnswerQuestionRequest create() => AnswerQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => AnswerQuestionRequest._();
  @$core.override
  AnswerQuestionRequest createEmptyInstance() => AnswerQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static AnswerQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AnswerQuestionRequest>(
          AnswerQuestionRequest.$_createMessage);
  static AnswerQuestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// An uploaded image (ASSET_PURPOSE_NOTE_IMAGE or ASSET_PURPOSE_CHAT_IMAGE).
  @$pb.TagNumber(3)
  $core.String get imageAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set imageAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasImageAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearImageAssetId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearStampId() => $_clearField(4);

  /// PUBLIC when unspecified.
  @$pb.TagNumber(5)
  AnswerAudience get audience => $_getN(4);
  @$pb.TagNumber(5)
  set audience(AnswerAudience value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAudience() => $_has(4);
  @$pb.TagNumber(5)
  void clearAudience() => $_clearField(5);
}

class AnswerQuestionResponse extends $pb.GeneratedMessage {
  factory AnswerQuestionResponse({
    Question? question,
  }) {
    final result = AnswerQuestionResponse._();
    if (question != null) result.question = question;
    return result;
  }

  AnswerQuestionResponse._();

  factory AnswerQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerQuestionResponse()..mergeFromBuffer(data, registry);
  factory AnswerQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AnswerQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AnswerQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AnswerQuestionResponse.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AnswerQuestionResponse copyWith(
          void Function(AnswerQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as AnswerQuestionResponse))
          as AnswerQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AnswerQuestionResponse() / AnswerQuestionResponse.new instead')
  static AnswerQuestionResponse create() => AnswerQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => AnswerQuestionResponse._();
  @$core.override
  AnswerQuestionResponse createEmptyInstance() => AnswerQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static AnswerQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AnswerQuestionResponse>(
          AnswerQuestionResponse.$_createMessage);
  static AnswerQuestionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

class UpdateAnswerRequest extends $pb.GeneratedMessage {
  factory UpdateAnswerRequest({
    $core.String? questionId,
    $core.String? text,
    $core.String? imageAssetId,
    $core.String? stampId,
    AnswerAudience? audience,
  }) {
    final result = UpdateAnswerRequest._();
    if (questionId != null) result.questionId = questionId;
    if (text != null) result.text = text;
    if (imageAssetId != null) result.imageAssetId = imageAssetId;
    if (stampId != null) result.stampId = stampId;
    if (audience != null) result.audience = audience;
    return result;
  }

  UpdateAnswerRequest._();

  factory UpdateAnswerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnswerRequest()..mergeFromBuffer(data, registry);
  factory UpdateAnswerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnswerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAnswerRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: UpdateAnswerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOS(3, _omitFieldNames ? '' : 'imageAssetId')
    ..aOS(4, _omitFieldNames ? '' : 'stampId')
    ..aE<AnswerAudience>(5, _omitFieldNames ? '' : 'audience',
        enumValues: AnswerAudience.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnswerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnswerRequest copyWith(void Function(UpdateAnswerRequest) updates) =>
      super.copyWith((message) => updates(message as UpdateAnswerRequest))
          as UpdateAnswerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use UpdateAnswerRequest() / UpdateAnswerRequest.new instead')
  static UpdateAnswerRequest create() => UpdateAnswerRequest._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAnswerRequest._();
  @$core.override
  UpdateAnswerRequest createEmptyInstance() => UpdateAnswerRequest._();
  @$core.pragma('dart2js:noInline')
  static UpdateAnswerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAnswerRequest>(
          UpdateAnswerRequest.$_createMessage);
  static UpdateAnswerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// Empty removes the image.
  @$pb.TagNumber(3)
  $core.String get imageAssetId => $_getSZ(2);
  @$pb.TagNumber(3)
  set imageAssetId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasImageAssetId() => $_has(2);
  @$pb.TagNumber(3)
  void clearImageAssetId() => $_clearField(3);

  /// Empty removes the stamp.
  @$pb.TagNumber(4)
  $core.String get stampId => $_getSZ(3);
  @$pb.TagNumber(4)
  set stampId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasStampId() => $_has(3);
  @$pb.TagNumber(4)
  void clearStampId() => $_clearField(4);

  @$pb.TagNumber(5)
  AnswerAudience get audience => $_getN(4);
  @$pb.TagNumber(5)
  set audience(AnswerAudience value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAudience() => $_has(4);
  @$pb.TagNumber(5)
  void clearAudience() => $_clearField(5);
}

class UpdateAnswerResponse extends $pb.GeneratedMessage {
  factory UpdateAnswerResponse({
    Question? question,
  }) {
    final result = UpdateAnswerResponse._();
    if (question != null) result.question = question;
    return result;
  }

  UpdateAnswerResponse._();

  factory UpdateAnswerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnswerResponse()..mergeFromBuffer(data, registry);
  factory UpdateAnswerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UpdateAnswerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UpdateAnswerResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: UpdateAnswerResponse.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnswerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UpdateAnswerResponse copyWith(void Function(UpdateAnswerResponse) updates) =>
      super.copyWith((message) => updates(message as UpdateAnswerResponse))
          as UpdateAnswerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UpdateAnswerResponse() / UpdateAnswerResponse.new instead')
  static UpdateAnswerResponse create() => UpdateAnswerResponse._();
  static $pb.GeneratedMessage $_createMessage() => UpdateAnswerResponse._();
  @$core.override
  UpdateAnswerResponse createEmptyInstance() => UpdateAnswerResponse._();
  @$core.pragma('dart2js:noInline')
  static UpdateAnswerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UpdateAnswerResponse>(
          UpdateAnswerResponse.$_createMessage);
  static UpdateAnswerResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

class DeleteAnswerRequest extends $pb.GeneratedMessage {
  factory DeleteAnswerRequest({
    $core.String? questionId,
  }) {
    final result = DeleteAnswerRequest._();
    if (questionId != null) result.questionId = questionId;
    return result;
  }

  DeleteAnswerRequest._();

  factory DeleteAnswerRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnswerRequest()..mergeFromBuffer(data, registry);
  factory DeleteAnswerRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnswerRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAnswerRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeleteAnswerRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnswerRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnswerRequest copyWith(void Function(DeleteAnswerRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteAnswerRequest))
          as DeleteAnswerRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeleteAnswerRequest() / DeleteAnswerRequest.new instead')
  static DeleteAnswerRequest create() => DeleteAnswerRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAnswerRequest._();
  @$core.override
  DeleteAnswerRequest createEmptyInstance() => DeleteAnswerRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteAnswerRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAnswerRequest>(
          DeleteAnswerRequest.$_createMessage);
  static DeleteAnswerRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);
}

class DeleteAnswerResponse extends $pb.GeneratedMessage {
  factory DeleteAnswerResponse({
    Question? question,
  }) {
    final result = DeleteAnswerResponse._();
    if (question != null) result.question = question;
    return result;
  }

  DeleteAnswerResponse._();

  factory DeleteAnswerResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnswerResponse()..mergeFromBuffer(data, registry);
  factory DeleteAnswerResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteAnswerResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteAnswerResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeleteAnswerResponse.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnswerResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteAnswerResponse copyWith(void Function(DeleteAnswerResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteAnswerResponse))
          as DeleteAnswerResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteAnswerResponse() / DeleteAnswerResponse.new instead')
  static DeleteAnswerResponse create() => DeleteAnswerResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteAnswerResponse._();
  @$core.override
  DeleteAnswerResponse createEmptyInstance() => DeleteAnswerResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteAnswerResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteAnswerResponse>(
          DeleteAnswerResponse.$_createMessage);
  static DeleteAnswerResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

class ListAnswersRequest extends $pb.GeneratedMessage {
  factory ListAnswersRequest({
    $core.String? user,
    $0.PageRequest? page,
  }) {
    final result = ListAnswersRequest._();
    if (user != null) result.user = user;
    if (page != null) result.page = page;
    return result;
  }

  ListAnswersRequest._();

  factory ListAnswersRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnswersRequest()..mergeFromBuffer(data, registry);
  factory ListAnswersRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnswersRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnswersRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListAnswersRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'user')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnswersRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnswersRequest copyWith(void Function(ListAnswersRequest) updates) =>
      super.copyWith((message) => updates(message as ListAnswersRequest))
          as ListAnswersRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListAnswersRequest() / ListAnswersRequest.new instead')
  static ListAnswersRequest create() => ListAnswersRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAnswersRequest._();
  @$core.override
  ListAnswersRequest createEmptyInstance() => ListAnswersRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAnswersRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnswersRequest>(
          ListAnswersRequest.$_createMessage);
  static ListAnswersRequest? _defaultInstance;

  /// The box owner: a user ID or a handle.
  @$pb.TagNumber(1)
  $core.String get user => $_getSZ(0);
  @$pb.TagNumber(1)
  set user($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);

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

class ListAnswersResponse extends $pb.GeneratedMessage {
  factory ListAnswersResponse({
    $core.Iterable<Question>? questions,
    $0.PageInfo? page,
  }) {
    final result = ListAnswersResponse._();
    if (questions != null) result.questions.addAll(questions);
    if (page != null) result.page = page;
    return result;
  }

  ListAnswersResponse._();

  factory ListAnswersResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnswersResponse()..mergeFromBuffer(data, registry);
  factory ListAnswersResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAnswersResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAnswersResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListAnswersResponse.$_createMessage)
    ..pPM<Question>(1, _omitFieldNames ? '' : 'questions',
        subBuilder: Question.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnswersResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAnswersResponse copyWith(void Function(ListAnswersResponse) updates) =>
      super.copyWith((message) => updates(message as ListAnswersResponse))
          as ListAnswersResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListAnswersResponse() / ListAnswersResponse.new instead')
  static ListAnswersResponse create() => ListAnswersResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAnswersResponse._();
  @$core.override
  ListAnswersResponse createEmptyInstance() => ListAnswersResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAnswersResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAnswersResponse>(
          ListAnswersResponse.$_createMessage);
  static ListAnswersResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Question> get questions => $_getList(0);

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

class GetQuestionRequest extends $pb.GeneratedMessage {
  factory GetQuestionRequest({
    $core.String? questionId,
  }) {
    final result = GetQuestionRequest._();
    if (questionId != null) result.questionId = questionId;
    return result;
  }

  GetQuestionRequest._();

  factory GetQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetQuestionRequest()..mergeFromBuffer(data, registry);
  factory GetQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetQuestionRequest copyWith(void Function(GetQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as GetQuestionRequest))
          as GetQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetQuestionRequest() / GetQuestionRequest.new instead')
  static GetQuestionRequest create() => GetQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetQuestionRequest._();
  @$core.override
  GetQuestionRequest createEmptyInstance() => GetQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static GetQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetQuestionRequest>(
          GetQuestionRequest.$_createMessage);
  static GetQuestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);
}

class GetQuestionResponse extends $pb.GeneratedMessage {
  factory GetQuestionResponse({
    Question? question,
  }) {
    final result = GetQuestionResponse._();
    if (question != null) result.question = question;
    return result;
  }

  GetQuestionResponse._();

  factory GetQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetQuestionResponse()..mergeFromBuffer(data, registry);
  factory GetQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetQuestionResponse.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetQuestionResponse copyWith(void Function(GetQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as GetQuestionResponse))
          as GetQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetQuestionResponse() / GetQuestionResponse.new instead')
  static GetQuestionResponse create() => GetQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetQuestionResponse._();
  @$core.override
  GetQuestionResponse createEmptyInstance() => GetQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static GetQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetQuestionResponse>(
          GetQuestionResponse.$_createMessage);
  static GetQuestionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

/// One block of an unnamed sender. It says what was blocked, never who.
class SenderBlock extends $pb.GeneratedMessage {
  factory SenderBlock({
    $core.String? id,
    BlockSource? source,
    $core.String? preview,
    $1.Timestamp? createdAt,
  }) {
    final result = SenderBlock._();
    if (id != null) result.id = id;
    if (source != null) result.source = source;
    if (preview != null) result.preview = preview;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  SenderBlock._();

  factory SenderBlock.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SenderBlock()..mergeFromBuffer(data, registry);
  factory SenderBlock.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SenderBlock()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SenderBlock',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SenderBlock.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<BlockSource>(2, _omitFieldNames ? '' : 'source',
        enumValues: BlockSource.values)
    ..aOS(3, _omitFieldNames ? '' : 'preview')
    ..aOM<$1.Timestamp>(4, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SenderBlock clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SenderBlock copyWith(void Function(SenderBlock) updates) =>
      super.copyWith((message) => updates(message as SenderBlock))
          as SenderBlock;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SenderBlock() / SenderBlock.new instead')
  static SenderBlock create() => SenderBlock._();
  static $pb.GeneratedMessage $_createMessage() => SenderBlock._();
  @$core.override
  SenderBlock createEmptyInstance() => SenderBlock._();
  @$core.pragma('dart2js:noInline')
  static SenderBlock getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SenderBlock>(
          SenderBlock.$_createMessage);
  static SenderBlock? _defaultInstance;

  /// Identifies the block itself; unrelated to the blocked sender.
  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  BlockSource get source => $_getN(1);
  @$pb.TagNumber(2)
  set source(BlockSource value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasSource() => $_has(1);
  @$pb.TagNumber(2)
  void clearSource() => $_clearField(2);

  /// The text the block was made from, as a reminder: the question, the
  /// response, or the poll question of the flame.
  @$pb.TagNumber(3)
  $core.String get preview => $_getSZ(2);
  @$pb.TagNumber(3)
  set preview($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPreview() => $_has(2);
  @$pb.TagNumber(3)
  void clearPreview() => $_clearField(3);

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

enum BlockSenderRequest_Target { questionId, promptResponseId, flameId, notSet }

class BlockSenderRequest extends $pb.GeneratedMessage {
  factory BlockSenderRequest({
    $core.String? questionId,
    $core.String? promptResponseId,
    $core.String? flameId,
  }) {
    final result = BlockSenderRequest._();
    if (questionId != null) result.questionId = questionId;
    if (promptResponseId != null) result.promptResponseId = promptResponseId;
    if (flameId != null) result.flameId = flameId;
    return result;
  }

  BlockSenderRequest._();

  factory BlockSenderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockSenderRequest()..mergeFromBuffer(data, registry);
  factory BlockSenderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockSenderRequest()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, BlockSenderRequest_Target>
      _BlockSenderRequest_TargetByTag = {
    1: BlockSenderRequest_Target.questionId,
    2: BlockSenderRequest_Target.promptResponseId,
    3: BlockSenderRequest_Target.flameId,
    0: BlockSenderRequest_Target.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockSenderRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: BlockSenderRequest.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..aOS(2, _omitFieldNames ? '' : 'promptResponseId')
    ..aOS(3, _omitFieldNames ? '' : 'flameId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockSenderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockSenderRequest copyWith(void Function(BlockSenderRequest) updates) =>
      super.copyWith((message) => updates(message as BlockSenderRequest))
          as BlockSenderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BlockSenderRequest() / BlockSenderRequest.new instead')
  static BlockSenderRequest create() => BlockSenderRequest._();
  static $pb.GeneratedMessage $_createMessage() => BlockSenderRequest._();
  @$core.override
  BlockSenderRequest createEmptyInstance() => BlockSenderRequest._();
  @$core.pragma('dart2js:noInline')
  static BlockSenderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BlockSenderRequest>(
          BlockSenderRequest.$_createMessage);
  static BlockSenderRequest? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  BlockSenderRequest_Target whichTarget() =>
      _BlockSenderRequest_TargetByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearTarget() => $_clearField($_whichOneof(0));

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get promptResponseId => $_getSZ(1);
  @$pb.TagNumber(2)
  set promptResponseId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPromptResponseId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPromptResponseId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get flameId => $_getSZ(2);
  @$pb.TagNumber(3)
  set flameId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFlameId() => $_has(2);
  @$pb.TagNumber(3)
  void clearFlameId() => $_clearField(3);
}

class BlockSenderResponse extends $pb.GeneratedMessage {
  factory BlockSenderResponse({
    SenderBlock? block,
  }) {
    final result = BlockSenderResponse._();
    if (block != null) result.block = block;
    return result;
  }

  BlockSenderResponse._();

  factory BlockSenderResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockSenderResponse()..mergeFromBuffer(data, registry);
  factory BlockSenderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BlockSenderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BlockSenderResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: BlockSenderResponse.$_createMessage)
    ..aOM<SenderBlock>(1, _omitFieldNames ? '' : 'block',
        subBuilder: SenderBlock.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockSenderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BlockSenderResponse copyWith(void Function(BlockSenderResponse) updates) =>
      super.copyWith((message) => updates(message as BlockSenderResponse))
          as BlockSenderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use BlockSenderResponse() / BlockSenderResponse.new instead')
  static BlockSenderResponse create() => BlockSenderResponse._();
  static $pb.GeneratedMessage $_createMessage() => BlockSenderResponse._();
  @$core.override
  BlockSenderResponse createEmptyInstance() => BlockSenderResponse._();
  @$core.pragma('dart2js:noInline')
  static BlockSenderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<BlockSenderResponse>(
          BlockSenderResponse.$_createMessage);
  static BlockSenderResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SenderBlock get block => $_getN(0);
  @$pb.TagNumber(1)
  set block(SenderBlock value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBlock() => $_has(0);
  @$pb.TagNumber(1)
  void clearBlock() => $_clearField(1);
  @$pb.TagNumber(1)
  SenderBlock ensureBlock() => $_ensure(0);
}

class ListSenderBlocksRequest extends $pb.GeneratedMessage {
  factory ListSenderBlocksRequest({
    $0.PageRequest? page,
  }) {
    final result = ListSenderBlocksRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListSenderBlocksRequest._();

  factory ListSenderBlocksRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSenderBlocksRequest()..mergeFromBuffer(data, registry);
  factory ListSenderBlocksRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSenderBlocksRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSenderBlocksRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListSenderBlocksRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSenderBlocksRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSenderBlocksRequest copyWith(
          void Function(ListSenderBlocksRequest) updates) =>
      super.copyWith((message) => updates(message as ListSenderBlocksRequest))
          as ListSenderBlocksRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSenderBlocksRequest() / ListSenderBlocksRequest.new instead')
  static ListSenderBlocksRequest create() => ListSenderBlocksRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListSenderBlocksRequest._();
  @$core.override
  ListSenderBlocksRequest createEmptyInstance() => ListSenderBlocksRequest._();
  @$core.pragma('dart2js:noInline')
  static ListSenderBlocksRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSenderBlocksRequest>(
          ListSenderBlocksRequest.$_createMessage);
  static ListSenderBlocksRequest? _defaultInstance;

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
}

class ListSenderBlocksResponse extends $pb.GeneratedMessage {
  factory ListSenderBlocksResponse({
    $core.Iterable<SenderBlock>? blocks,
    $0.PageInfo? page,
  }) {
    final result = ListSenderBlocksResponse._();
    if (blocks != null) result.blocks.addAll(blocks);
    if (page != null) result.page = page;
    return result;
  }

  ListSenderBlocksResponse._();

  factory ListSenderBlocksResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSenderBlocksResponse()..mergeFromBuffer(data, registry);
  factory ListSenderBlocksResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListSenderBlocksResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListSenderBlocksResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListSenderBlocksResponse.$_createMessage)
    ..pPM<SenderBlock>(1, _omitFieldNames ? '' : 'blocks',
        subBuilder: SenderBlock.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSenderBlocksResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListSenderBlocksResponse copyWith(
          void Function(ListSenderBlocksResponse) updates) =>
      super.copyWith((message) => updates(message as ListSenderBlocksResponse))
          as ListSenderBlocksResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListSenderBlocksResponse() / ListSenderBlocksResponse.new instead')
  static ListSenderBlocksResponse create() => ListSenderBlocksResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListSenderBlocksResponse._();
  @$core.override
  ListSenderBlocksResponse createEmptyInstance() =>
      ListSenderBlocksResponse._();
  @$core.pragma('dart2js:noInline')
  static ListSenderBlocksResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListSenderBlocksResponse>(
          ListSenderBlocksResponse.$_createMessage);
  static ListSenderBlocksResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<SenderBlock> get blocks => $_getList(0);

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

class UnblockSenderRequest extends $pb.GeneratedMessage {
  factory UnblockSenderRequest({
    $core.String? blockId,
  }) {
    final result = UnblockSenderRequest._();
    if (blockId != null) result.blockId = blockId;
    return result;
  }

  UnblockSenderRequest._();

  factory UnblockSenderRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockSenderRequest()..mergeFromBuffer(data, registry);
  factory UnblockSenderRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockSenderRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockSenderRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: UnblockSenderRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'blockId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockSenderRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockSenderRequest copyWith(void Function(UnblockSenderRequest) updates) =>
      super.copyWith((message) => updates(message as UnblockSenderRequest))
          as UnblockSenderRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnblockSenderRequest() / UnblockSenderRequest.new instead')
  static UnblockSenderRequest create() => UnblockSenderRequest._();
  static $pb.GeneratedMessage $_createMessage() => UnblockSenderRequest._();
  @$core.override
  UnblockSenderRequest createEmptyInstance() => UnblockSenderRequest._();
  @$core.pragma('dart2js:noInline')
  static UnblockSenderRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockSenderRequest>(
          UnblockSenderRequest.$_createMessage);
  static UnblockSenderRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get blockId => $_getSZ(0);
  @$pb.TagNumber(1)
  set blockId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasBlockId() => $_has(0);
  @$pb.TagNumber(1)
  void clearBlockId() => $_clearField(1);
}

class UnblockSenderResponse extends $pb.GeneratedMessage {
  factory UnblockSenderResponse() => UnblockSenderResponse._();

  UnblockSenderResponse._();

  factory UnblockSenderResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockSenderResponse()..mergeFromBuffer(data, registry);
  factory UnblockSenderResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      UnblockSenderResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'UnblockSenderResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: UnblockSenderResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockSenderResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  UnblockSenderResponse copyWith(
          void Function(UnblockSenderResponse) updates) =>
      super.copyWith((message) => updates(message as UnblockSenderResponse))
          as UnblockSenderResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use UnblockSenderResponse() / UnblockSenderResponse.new instead')
  static UnblockSenderResponse create() => UnblockSenderResponse._();
  static $pb.GeneratedMessage $_createMessage() => UnblockSenderResponse._();
  @$core.override
  UnblockSenderResponse createEmptyInstance() => UnblockSenderResponse._();
  @$core.pragma('dart2js:noInline')
  static UnblockSenderResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<UnblockSenderResponse>(
          UnblockSenderResponse.$_createMessage);
  static UnblockSenderResponse? _defaultInstance;
}

class Prompt extends $pb.GeneratedMessage {
  factory Prompt({
    $core.String? id,
    $0.UserSummary? owner,
    $core.String? text,
    $core.String? emoji,
    $1.Timestamp? createdAt,
    $1.Timestamp? closesAt,
    $core.bool? open,
    $core.int? publishedCount,
    $core.int? responseCount,
    $core.int? unseenCount,
    $core.int? heldCount,
    $core.bool? responded,
    $core.bool? canRespond,
    $core.String? path,
    $core.bool? anonymousAvailable,
  }) {
    final result = Prompt._();
    if (id != null) result.id = id;
    if (owner != null) result.owner = owner;
    if (text != null) result.text = text;
    if (emoji != null) result.emoji = emoji;
    if (createdAt != null) result.createdAt = createdAt;
    if (closesAt != null) result.closesAt = closesAt;
    if (open != null) result.open = open;
    if (publishedCount != null) result.publishedCount = publishedCount;
    if (responseCount != null) result.responseCount = responseCount;
    if (unseenCount != null) result.unseenCount = unseenCount;
    if (heldCount != null) result.heldCount = heldCount;
    if (responded != null) result.responded = responded;
    if (canRespond != null) result.canRespond = canRespond;
    if (path != null) result.path = path;
    if (anonymousAvailable != null)
      result.anonymousAvailable = anonymousAvailable;
    return result;
  }

  Prompt._();

  factory Prompt.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Prompt()..mergeFromBuffer(data, registry);
  factory Prompt.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Prompt()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Prompt',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Prompt.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'owner',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOS(4, _omitFieldNames ? '' : 'emoji')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'closesAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'open')
    ..aI(8, _omitFieldNames ? '' : 'publishedCount')
    ..aI(9, _omitFieldNames ? '' : 'responseCount')
    ..aI(10, _omitFieldNames ? '' : 'unseenCount')
    ..aI(11, _omitFieldNames ? '' : 'heldCount')
    ..aOB(12, _omitFieldNames ? '' : 'responded')
    ..aOB(13, _omitFieldNames ? '' : 'canRespond')
    ..aOS(14, _omitFieldNames ? '' : 'path')
    ..aOB(15, _omitFieldNames ? '' : 'anonymousAvailable')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Prompt clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Prompt copyWith(void Function(Prompt) updates) =>
      super.copyWith((message) => updates(message as Prompt)) as Prompt;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Prompt() / Prompt.new instead')
  static Prompt create() => Prompt._();
  static $pb.GeneratedMessage $_createMessage() => Prompt._();
  @$core.override
  Prompt createEmptyInstance() => Prompt._();
  @$core.pragma('dart2js:noInline')
  static Prompt getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Prompt>(Prompt.$_createMessage);
  static Prompt? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.UserSummary get owner => $_getN(1);
  @$pb.TagNumber(2)
  set owner($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasOwner() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwner() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureOwner() => $_ensure(1);

  /// The question to friends.
  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// A single emoji shown with the prompt; may be empty.
  @$pb.TagNumber(4)
  $core.String get emoji => $_getSZ(3);
  @$pb.TagNumber(4)
  set emoji($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasEmoji() => $_has(3);
  @$pb.TagNumber(4)
  void clearEmoji() => $_clearField(4);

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

  @$pb.TagNumber(6)
  $1.Timestamp get closesAt => $_getN(5);
  @$pb.TagNumber(6)
  set closesAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasClosesAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearClosesAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureClosesAt() => $_ensure(5);

  /// False once the time ran out or the owner closed it.
  @$pb.TagNumber(7)
  $core.bool get open => $_getBF(6);
  @$pb.TagNumber(7)
  set open($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasOpen() => $_has(6);
  @$pb.TagNumber(7)
  void clearOpen() => $_clearField(7);

  /// Responses published on the page.
  @$pb.TagNumber(8)
  $core.int get publishedCount => $_getIZ(7);
  @$pb.TagNumber(8)
  set publishedCount($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasPublishedCount() => $_has(7);
  @$pb.TagNumber(8)
  void clearPublishedCount() => $_clearField(8);

  /// For the owner only: responses received (without held ones) and how many
  /// of them the owner has not seen.
  @$pb.TagNumber(9)
  $core.int get responseCount => $_getIZ(8);
  @$pb.TagNumber(9)
  set responseCount($core.int value) => $_setSignedInt32(8, value);
  @$pb.TagNumber(9)
  $core.bool hasResponseCount() => $_has(8);
  @$pb.TagNumber(9)
  void clearResponseCount() => $_clearField(9);

  @$pb.TagNumber(10)
  $core.int get unseenCount => $_getIZ(9);
  @$pb.TagNumber(10)
  set unseenCount($core.int value) => $_setSignedInt32(9, value);
  @$pb.TagNumber(10)
  $core.bool hasUnseenCount() => $_has(9);
  @$pb.TagNumber(10)
  void clearUnseenCount() => $_clearField(10);

  /// For the owner only: responses held by the word filter.
  @$pb.TagNumber(11)
  $core.int get heldCount => $_getIZ(10);
  @$pb.TagNumber(11)
  set heldCount($core.int value) => $_setSignedInt32(10, value);
  @$pb.TagNumber(11)
  $core.bool hasHeldCount() => $_has(10);
  @$pb.TagNumber(11)
  void clearHeldCount() => $_clearField(11);

  /// Whether the caller responded already. Only ever set for the responder.
  @$pb.TagNumber(12)
  $core.bool get responded => $_getBF(11);
  @$pb.TagNumber(12)
  set responded($core.bool value) => $_setBool(11, value);
  @$pb.TagNumber(12)
  $core.bool hasResponded() => $_has(11);
  @$pb.TagNumber(12)
  void clearResponded() => $_clearField(12);

  /// Whether the caller could respond right now.
  @$pb.TagNumber(13)
  $core.bool get canRespond => $_getBF(12);
  @$pb.TagNumber(13)
  set canRespond($core.bool value) => $_setBool(12, value);
  @$pb.TagNumber(13)
  $core.bool hasCanRespond() => $_has(12);
  @$pb.TagNumber(13)
  void clearCanRespond() => $_clearField(13);

  /// Path of the prompt's page in the web app.
  @$pb.TagNumber(14)
  $core.String get path => $_getSZ(13);
  @$pb.TagNumber(14)
  set path($core.String value) => $_setString(13, value);
  @$pb.TagNumber(14)
  $core.bool hasPath() => $_has(13);
  @$pb.TagNumber(14)
  void clearPath() => $_clearField(14);

  /// Whether an anonymous response would be accepted from the caller: false
  /// when they cannot respond at all, and when the owner has fewer than
  /// three friends (a signed response is still possible then).
  @$pb.TagNumber(15)
  $core.bool get anonymousAvailable => $_getBF(14);
  @$pb.TagNumber(15)
  set anonymousAvailable($core.bool value) => $_setBool(14, value);
  @$pb.TagNumber(15)
  $core.bool hasAnonymousAvailable() => $_has(14);
  @$pb.TagNumber(15)
  void clearAnonymousAvailable() => $_clearField(15);
}

class PromptResponse extends $pb.GeneratedMessage {
  factory PromptResponse({
    $core.String? id,
    $core.String? promptId,
    $core.String? text,
    $core.bool? anonymous,
    $0.UserSummary? responder,
    $1.Timestamp? createdAt,
    $core.bool? published,
    $1.Timestamp? publishedAt,
    $core.bool? held,
    $core.bool? seen,
    $core.bool? sentByMe,
    $0.Image? image,
  }) {
    final result = PromptResponse._();
    if (id != null) result.id = id;
    if (promptId != null) result.promptId = promptId;
    if (text != null) result.text = text;
    if (anonymous != null) result.anonymous = anonymous;
    if (responder != null) result.responder = responder;
    if (createdAt != null) result.createdAt = createdAt;
    if (published != null) result.published = published;
    if (publishedAt != null) result.publishedAt = publishedAt;
    if (held != null) result.held = held;
    if (seen != null) result.seen = seen;
    if (sentByMe != null) result.sentByMe = sentByMe;
    if (image != null) result.image = image;
    return result;
  }

  PromptResponse._();

  factory PromptResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PromptResponse()..mergeFromBuffer(data, registry);
  factory PromptResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PromptResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PromptResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: PromptResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'promptId')
    ..aOS(3, _omitFieldNames ? '' : 'text')
    ..aOB(4, _omitFieldNames ? '' : 'anonymous')
    ..aOM<$0.UserSummary>(5, _omitFieldNames ? '' : 'responder',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(7, _omitFieldNames ? '' : 'published')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'publishedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(9, _omitFieldNames ? '' : 'held')
    ..aOB(10, _omitFieldNames ? '' : 'seen')
    ..aOB(11, _omitFieldNames ? '' : 'sentByMe')
    ..aOM<$0.Image>(12, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PromptResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PromptResponse copyWith(void Function(PromptResponse) updates) =>
      super.copyWith((message) => updates(message as PromptResponse))
          as PromptResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PromptResponse() / PromptResponse.new instead')
  static PromptResponse create() => PromptResponse._();
  static $pb.GeneratedMessage $_createMessage() => PromptResponse._();
  @$core.override
  PromptResponse createEmptyInstance() => PromptResponse._();
  @$core.pragma('dart2js:noInline')
  static PromptResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PromptResponse>(
          PromptResponse.$_createMessage);
  static PromptResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get promptId => $_getSZ(1);
  @$pb.TagNumber(2)
  set promptId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPromptId() => $_has(1);
  @$pb.TagNumber(2)
  void clearPromptId() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get text => $_getSZ(2);
  @$pb.TagNumber(3)
  set text($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasText() => $_has(2);
  @$pb.TagNumber(3)
  void clearText() => $_clearField(3);

  /// False when the responder signed.
  @$pb.TagNumber(4)
  $core.bool get anonymous => $_getBF(3);
  @$pb.TagNumber(4)
  set anonymous($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnonymous() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnonymous() => $_clearField(4);

  /// The responder, on signed responses only. Also unset when there is a
  /// block between the caller and the responder.
  @$pb.TagNumber(5)
  $0.UserSummary get responder => $_getN(4);
  @$pb.TagNumber(5)
  set responder($0.UserSummary value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasResponder() => $_has(4);
  @$pb.TagNumber(5)
  void clearResponder() => $_clearField(5);
  @$pb.TagNumber(5)
  $0.UserSummary ensureResponder() => $_ensure(4);

  @$pb.TagNumber(6)
  $1.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureCreatedAt() => $_ensure(5);

  /// Shown on the prompt's page.
  @$pb.TagNumber(7)
  $core.bool get published => $_getBF(6);
  @$pb.TagNumber(7)
  set published($core.bool value) => $_setBool(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPublished() => $_has(6);
  @$pb.TagNumber(7)
  void clearPublished() => $_clearField(7);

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

  /// For the owner only: held by the word filter.
  @$pb.TagNumber(9)
  $core.bool get held => $_getBF(8);
  @$pb.TagNumber(9)
  set held($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasHeld() => $_has(8);
  @$pb.TagNumber(9)
  void clearHeld() => $_clearField(9);

  /// For the owner only: whether they have seen it.
  @$pb.TagNumber(10)
  $core.bool get seen => $_getBF(9);
  @$pb.TagNumber(10)
  set seen($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasSeen() => $_has(9);
  @$pb.TagNumber(10)
  void clearSeen() => $_clearField(10);

  /// True when the caller wrote this response. Only ever set for the responder.
  @$pb.TagNumber(11)
  $core.bool get sentByMe => $_getBF(10);
  @$pb.TagNumber(11)
  set sentByMe($core.bool value) => $_setBool(10, value);
  @$pb.TagNumber(11)
  $core.bool hasSentByMe() => $_has(10);
  @$pb.TagNumber(11)
  void clearSentByMe() => $_clearField(11);

  /// Set when the responder attached one.
  @$pb.TagNumber(12)
  $0.Image get image => $_getN(11);
  @$pb.TagNumber(12)
  set image($0.Image value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasImage() => $_has(11);
  @$pb.TagNumber(12)
  void clearImage() => $_clearField(12);
  @$pb.TagNumber(12)
  $0.Image ensureImage() => $_ensure(11);
}

class CreatePromptRequest extends $pb.GeneratedMessage {
  factory CreatePromptRequest({
    $core.String? text,
    $core.String? emoji,
    $core.int? durationSeconds,
  }) {
    final result = CreatePromptRequest._();
    if (text != null) result.text = text;
    if (emoji != null) result.emoji = emoji;
    if (durationSeconds != null) result.durationSeconds = durationSeconds;
    return result;
  }

  CreatePromptRequest._();

  factory CreatePromptRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePromptRequest()..mergeFromBuffer(data, registry);
  factory CreatePromptRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePromptRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePromptRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: CreatePromptRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'text')
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..aI(3, _omitFieldNames ? '' : 'durationSeconds')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePromptRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePromptRequest copyWith(void Function(CreatePromptRequest) updates) =>
      super.copyWith((message) => updates(message as CreatePromptRequest))
          as CreatePromptRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use CreatePromptRequest() / CreatePromptRequest.new instead')
  static CreatePromptRequest create() => CreatePromptRequest._();
  static $pb.GeneratedMessage $_createMessage() => CreatePromptRequest._();
  @$core.override
  CreatePromptRequest createEmptyInstance() => CreatePromptRequest._();
  @$core.pragma('dart2js:noInline')
  static CreatePromptRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePromptRequest>(
          CreatePromptRequest.$_createMessage);
  static CreatePromptRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get text => $_getSZ(0);
  @$pb.TagNumber(1)
  set text($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);

  /// How long the prompt stays open; 0 means 24 hours.
  @$pb.TagNumber(3)
  $core.int get durationSeconds => $_getIZ(2);
  @$pb.TagNumber(3)
  set durationSeconds($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDurationSeconds() => $_has(2);
  @$pb.TagNumber(3)
  void clearDurationSeconds() => $_clearField(3);
}

class CreatePromptResponse extends $pb.GeneratedMessage {
  factory CreatePromptResponse({
    Prompt? prompt,
  }) {
    final result = CreatePromptResponse._();
    if (prompt != null) result.prompt = prompt;
    return result;
  }

  CreatePromptResponse._();

  factory CreatePromptResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePromptResponse()..mergeFromBuffer(data, registry);
  factory CreatePromptResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CreatePromptResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CreatePromptResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: CreatePromptResponse.$_createMessage)
    ..aOM<Prompt>(1, _omitFieldNames ? '' : 'prompt',
        subBuilder: Prompt.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePromptResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CreatePromptResponse copyWith(void Function(CreatePromptResponse) updates) =>
      super.copyWith((message) => updates(message as CreatePromptResponse))
          as CreatePromptResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CreatePromptResponse() / CreatePromptResponse.new instead')
  static CreatePromptResponse create() => CreatePromptResponse._();
  static $pb.GeneratedMessage $_createMessage() => CreatePromptResponse._();
  @$core.override
  CreatePromptResponse createEmptyInstance() => CreatePromptResponse._();
  @$core.pragma('dart2js:noInline')
  static CreatePromptResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CreatePromptResponse>(
          CreatePromptResponse.$_createMessage);
  static CreatePromptResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Prompt get prompt => $_getN(0);
  @$pb.TagNumber(1)
  set prompt(Prompt value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrompt() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrompt() => $_clearField(1);
  @$pb.TagNumber(1)
  Prompt ensurePrompt() => $_ensure(0);
}

class ClosePromptRequest extends $pb.GeneratedMessage {
  factory ClosePromptRequest({
    $core.String? promptId,
  }) {
    final result = ClosePromptRequest._();
    if (promptId != null) result.promptId = promptId;
    return result;
  }

  ClosePromptRequest._();

  factory ClosePromptRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePromptRequest()..mergeFromBuffer(data, registry);
  factory ClosePromptRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePromptRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClosePromptRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ClosePromptRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'promptId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePromptRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePromptRequest copyWith(void Function(ClosePromptRequest) updates) =>
      super.copyWith((message) => updates(message as ClosePromptRequest))
          as ClosePromptRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClosePromptRequest() / ClosePromptRequest.new instead')
  static ClosePromptRequest create() => ClosePromptRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClosePromptRequest._();
  @$core.override
  ClosePromptRequest createEmptyInstance() => ClosePromptRequest._();
  @$core.pragma('dart2js:noInline')
  static ClosePromptRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClosePromptRequest>(
          ClosePromptRequest.$_createMessage);
  static ClosePromptRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get promptId => $_getSZ(0);
  @$pb.TagNumber(1)
  set promptId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPromptId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPromptId() => $_clearField(1);
}

class ClosePromptResponse extends $pb.GeneratedMessage {
  factory ClosePromptResponse({
    Prompt? prompt,
  }) {
    final result = ClosePromptResponse._();
    if (prompt != null) result.prompt = prompt;
    return result;
  }

  ClosePromptResponse._();

  factory ClosePromptResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePromptResponse()..mergeFromBuffer(data, registry);
  factory ClosePromptResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClosePromptResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClosePromptResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ClosePromptResponse.$_createMessage)
    ..aOM<Prompt>(1, _omitFieldNames ? '' : 'prompt',
        subBuilder: Prompt.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePromptResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClosePromptResponse copyWith(void Function(ClosePromptResponse) updates) =>
      super.copyWith((message) => updates(message as ClosePromptResponse))
          as ClosePromptResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ClosePromptResponse() / ClosePromptResponse.new instead')
  static ClosePromptResponse create() => ClosePromptResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClosePromptResponse._();
  @$core.override
  ClosePromptResponse createEmptyInstance() => ClosePromptResponse._();
  @$core.pragma('dart2js:noInline')
  static ClosePromptResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClosePromptResponse>(
          ClosePromptResponse.$_createMessage);
  static ClosePromptResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Prompt get prompt => $_getN(0);
  @$pb.TagNumber(1)
  set prompt(Prompt value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrompt() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrompt() => $_clearField(1);
  @$pb.TagNumber(1)
  Prompt ensurePrompt() => $_ensure(0);
}

class DeletePromptRequest extends $pb.GeneratedMessage {
  factory DeletePromptRequest({
    $core.String? promptId,
  }) {
    final result = DeletePromptRequest._();
    if (promptId != null) result.promptId = promptId;
    return result;
  }

  DeletePromptRequest._();

  factory DeletePromptRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePromptRequest()..mergeFromBuffer(data, registry);
  factory DeletePromptRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePromptRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePromptRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeletePromptRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'promptId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePromptRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePromptRequest copyWith(void Function(DeletePromptRequest) updates) =>
      super.copyWith((message) => updates(message as DeletePromptRequest))
          as DeletePromptRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use DeletePromptRequest() / DeletePromptRequest.new instead')
  static DeletePromptRequest create() => DeletePromptRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeletePromptRequest._();
  @$core.override
  DeletePromptRequest createEmptyInstance() => DeletePromptRequest._();
  @$core.pragma('dart2js:noInline')
  static DeletePromptRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePromptRequest>(
          DeletePromptRequest.$_createMessage);
  static DeletePromptRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get promptId => $_getSZ(0);
  @$pb.TagNumber(1)
  set promptId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPromptId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPromptId() => $_clearField(1);
}

class DeletePromptResponse extends $pb.GeneratedMessage {
  factory DeletePromptResponse() => DeletePromptResponse._();

  DeletePromptResponse._();

  factory DeletePromptResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePromptResponse()..mergeFromBuffer(data, registry);
  factory DeletePromptResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeletePromptResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeletePromptResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeletePromptResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePromptResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeletePromptResponse copyWith(void Function(DeletePromptResponse) updates) =>
      super.copyWith((message) => updates(message as DeletePromptResponse))
          as DeletePromptResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeletePromptResponse() / DeletePromptResponse.new instead')
  static DeletePromptResponse create() => DeletePromptResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeletePromptResponse._();
  @$core.override
  DeletePromptResponse createEmptyInstance() => DeletePromptResponse._();
  @$core.pragma('dart2js:noInline')
  static DeletePromptResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeletePromptResponse>(
          DeletePromptResponse.$_createMessage);
  static DeletePromptResponse? _defaultInstance;
}

class GetPromptRequest extends $pb.GeneratedMessage {
  factory GetPromptRequest({
    $core.String? promptId,
  }) {
    final result = GetPromptRequest._();
    if (promptId != null) result.promptId = promptId;
    return result;
  }

  GetPromptRequest._();

  factory GetPromptRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPromptRequest()..mergeFromBuffer(data, registry);
  factory GetPromptRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPromptRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPromptRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetPromptRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'promptId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPromptRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPromptRequest copyWith(void Function(GetPromptRequest) updates) =>
      super.copyWith((message) => updates(message as GetPromptRequest))
          as GetPromptRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPromptRequest() / GetPromptRequest.new instead')
  static GetPromptRequest create() => GetPromptRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPromptRequest._();
  @$core.override
  GetPromptRequest createEmptyInstance() => GetPromptRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPromptRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPromptRequest>(
          GetPromptRequest.$_createMessage);
  static GetPromptRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get promptId => $_getSZ(0);
  @$pb.TagNumber(1)
  set promptId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPromptId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPromptId() => $_clearField(1);
}

class GetPromptResponse extends $pb.GeneratedMessage {
  factory GetPromptResponse({
    Prompt? prompt,
    $core.Iterable<PromptResponse>? responses,
    $0.PageInfo? page,
    PromptResponse? myResponse,
  }) {
    final result = GetPromptResponse._();
    if (prompt != null) result.prompt = prompt;
    if (responses != null) result.responses.addAll(responses);
    if (page != null) result.page = page;
    if (myResponse != null) result.myResponse = myResponse;
    return result;
  }

  GetPromptResponse._();

  factory GetPromptResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPromptResponse()..mergeFromBuffer(data, registry);
  factory GetPromptResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPromptResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPromptResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetPromptResponse.$_createMessage)
    ..aOM<Prompt>(1, _omitFieldNames ? '' : 'prompt',
        subBuilder: Prompt.$_createMessage)
    ..pPM<PromptResponse>(2, _omitFieldNames ? '' : 'responses',
        subBuilder: PromptResponse.$_createMessage)
    ..aOM<$0.PageInfo>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aOM<PromptResponse>(4, _omitFieldNames ? '' : 'myResponse',
        subBuilder: PromptResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPromptResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPromptResponse copyWith(void Function(GetPromptResponse) updates) =>
      super.copyWith((message) => updates(message as GetPromptResponse))
          as GetPromptResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPromptResponse() / GetPromptResponse.new instead')
  static GetPromptResponse create() => GetPromptResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPromptResponse._();
  @$core.override
  GetPromptResponse createEmptyInstance() => GetPromptResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPromptResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetPromptResponse>(
          GetPromptResponse.$_createMessage);
  static GetPromptResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Prompt get prompt => $_getN(0);
  @$pb.TagNumber(1)
  set prompt(Prompt value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPrompt() => $_has(0);
  @$pb.TagNumber(1)
  void clearPrompt() => $_clearField(1);
  @$pb.TagNumber(1)
  Prompt ensurePrompt() => $_ensure(0);

  /// The first published responses, newest publication first.
  @$pb.TagNumber(2)
  $pb.PbList<PromptResponse> get responses => $_getList(1);

  /// Continue with ListPublishedResponses.
  @$pb.TagNumber(3)
  $0.PageInfo get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageInfo value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageInfo ensurePage() => $_ensure(2);

  /// The caller's own response, if they sent one.
  @$pb.TagNumber(4)
  PromptResponse get myResponse => $_getN(3);
  @$pb.TagNumber(4)
  set myResponse(PromptResponse value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasMyResponse() => $_has(3);
  @$pb.TagNumber(4)
  void clearMyResponse() => $_clearField(4);
  @$pb.TagNumber(4)
  PromptResponse ensureMyResponse() => $_ensure(3);
}

class ListPromptsRequest extends $pb.GeneratedMessage {
  factory ListPromptsRequest({
    $core.String? user,
    $0.PageRequest? page,
  }) {
    final result = ListPromptsRequest._();
    if (user != null) result.user = user;
    if (page != null) result.page = page;
    return result;
  }

  ListPromptsRequest._();

  factory ListPromptsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptsRequest()..mergeFromBuffer(data, registry);
  factory ListPromptsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPromptsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPromptsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'user')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptsRequest copyWith(void Function(ListPromptsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPromptsRequest))
          as ListPromptsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListPromptsRequest() / ListPromptsRequest.new instead')
  static ListPromptsRequest create() => ListPromptsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPromptsRequest._();
  @$core.override
  ListPromptsRequest createEmptyInstance() => ListPromptsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPromptsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPromptsRequest>(
          ListPromptsRequest.$_createMessage);
  static ListPromptsRequest? _defaultInstance;

  /// A user ID or handle; empty means the caller.
  @$pb.TagNumber(1)
  $core.String get user => $_getSZ(0);
  @$pb.TagNumber(1)
  set user($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUser() => $_has(0);
  @$pb.TagNumber(1)
  void clearUser() => $_clearField(1);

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

class ListPromptsResponse extends $pb.GeneratedMessage {
  factory ListPromptsResponse({
    $core.Iterable<Prompt>? prompts,
    $0.PageInfo? page,
  }) {
    final result = ListPromptsResponse._();
    if (prompts != null) result.prompts.addAll(prompts);
    if (page != null) result.page = page;
    return result;
  }

  ListPromptsResponse._();

  factory ListPromptsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptsResponse()..mergeFromBuffer(data, registry);
  factory ListPromptsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPromptsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPromptsResponse.$_createMessage)
    ..pPM<Prompt>(1, _omitFieldNames ? '' : 'prompts',
        subBuilder: Prompt.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptsResponse copyWith(void Function(ListPromptsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPromptsResponse))
          as ListPromptsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ListPromptsResponse() / ListPromptsResponse.new instead')
  static ListPromptsResponse create() => ListPromptsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPromptsResponse._();
  @$core.override
  ListPromptsResponse createEmptyInstance() => ListPromptsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPromptsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPromptsResponse>(
          ListPromptsResponse.$_createMessage);
  static ListPromptsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Prompt> get prompts => $_getList(0);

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

class ListFriendPromptsRequest extends $pb.GeneratedMessage {
  factory ListFriendPromptsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFriendPromptsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFriendPromptsRequest._();

  factory ListFriendPromptsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendPromptsRequest()..mergeFromBuffer(data, registry);
  factory ListFriendPromptsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendPromptsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendPromptsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListFriendPromptsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendPromptsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendPromptsRequest copyWith(
          void Function(ListFriendPromptsRequest) updates) =>
      super.copyWith((message) => updates(message as ListFriendPromptsRequest))
          as ListFriendPromptsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendPromptsRequest() / ListFriendPromptsRequest.new instead')
  static ListFriendPromptsRequest create() => ListFriendPromptsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFriendPromptsRequest._();
  @$core.override
  ListFriendPromptsRequest createEmptyInstance() =>
      ListFriendPromptsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFriendPromptsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendPromptsRequest>(
          ListFriendPromptsRequest.$_createMessage);
  static ListFriendPromptsRequest? _defaultInstance;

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
}

class ListFriendPromptsResponse extends $pb.GeneratedMessage {
  factory ListFriendPromptsResponse({
    $core.Iterable<Prompt>? prompts,
    $0.PageInfo? page,
  }) {
    final result = ListFriendPromptsResponse._();
    if (prompts != null) result.prompts.addAll(prompts);
    if (page != null) result.page = page;
    return result;
  }

  ListFriendPromptsResponse._();

  factory ListFriendPromptsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendPromptsResponse()..mergeFromBuffer(data, registry);
  factory ListFriendPromptsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFriendPromptsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFriendPromptsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListFriendPromptsResponse.$_createMessage)
    ..pPM<Prompt>(1, _omitFieldNames ? '' : 'prompts',
        subBuilder: Prompt.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendPromptsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFriendPromptsResponse copyWith(
          void Function(ListFriendPromptsResponse) updates) =>
      super.copyWith((message) => updates(message as ListFriendPromptsResponse))
          as ListFriendPromptsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListFriendPromptsResponse() / ListFriendPromptsResponse.new instead')
  static ListFriendPromptsResponse create() => ListFriendPromptsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListFriendPromptsResponse._();
  @$core.override
  ListFriendPromptsResponse createEmptyInstance() =>
      ListFriendPromptsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFriendPromptsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFriendPromptsResponse>(
          ListFriendPromptsResponse.$_createMessage);
  static ListFriendPromptsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Prompt> get prompts => $_getList(0);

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

class RespondToPromptRequest extends $pb.GeneratedMessage {
  factory RespondToPromptRequest({
    $core.String? promptId,
    $core.String? text,
    $core.bool? signed,
    $core.String? imageAssetId,
  }) {
    final result = RespondToPromptRequest._();
    if (promptId != null) result.promptId = promptId;
    if (text != null) result.text = text;
    if (signed != null) result.signed = signed;
    if (imageAssetId != null) result.imageAssetId = imageAssetId;
    return result;
  }

  RespondToPromptRequest._();

  factory RespondToPromptRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPromptRequest()..mergeFromBuffer(data, registry);
  factory RespondToPromptRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPromptRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToPromptRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: RespondToPromptRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'promptId')
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOB(3, _omitFieldNames ? '' : 'signed')
    ..aOS(4, _omitFieldNames ? '' : 'imageAssetId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPromptRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPromptRequest copyWith(
          void Function(RespondToPromptRequest) updates) =>
      super.copyWith((message) => updates(message as RespondToPromptRequest))
          as RespondToPromptRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToPromptRequest() / RespondToPromptRequest.new instead')
  static RespondToPromptRequest create() => RespondToPromptRequest._();
  static $pb.GeneratedMessage $_createMessage() => RespondToPromptRequest._();
  @$core.override
  RespondToPromptRequest createEmptyInstance() => RespondToPromptRequest._();
  @$core.pragma('dart2js:noInline')
  static RespondToPromptRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToPromptRequest>(
          RespondToPromptRequest.$_createMessage);
  static RespondToPromptRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get promptId => $_getSZ(0);
  @$pb.TagNumber(1)
  set promptId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPromptId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPromptId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// Show the responder's name to the owner (and on the page when published).
  @$pb.TagNumber(3)
  $core.bool get signed => $_getBF(2);
  @$pb.TagNumber(3)
  set signed($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSigned() => $_has(2);
  @$pb.TagNumber(3)
  void clearSigned() => $_clearField(3);

  /// An uploaded image (ASSET_PURPOSE_NOTE_IMAGE or ASSET_PURPOSE_CHAT_IMAGE),
  /// when the prompt's owner takes images: a fresh upload, as for questions.
  @$pb.TagNumber(4)
  $core.String get imageAssetId => $_getSZ(3);
  @$pb.TagNumber(4)
  set imageAssetId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasImageAssetId() => $_has(3);
  @$pb.TagNumber(4)
  void clearImageAssetId() => $_clearField(4);
}

class RespondToPromptResponse extends $pb.GeneratedMessage {
  factory RespondToPromptResponse({
    PromptResponse? response,
  }) {
    final result = RespondToPromptResponse._();
    if (response != null) result.response = response;
    return result;
  }

  RespondToPromptResponse._();

  factory RespondToPromptResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPromptResponse()..mergeFromBuffer(data, registry);
  factory RespondToPromptResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RespondToPromptResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RespondToPromptResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: RespondToPromptResponse.$_createMessage)
    ..aOM<PromptResponse>(1, _omitFieldNames ? '' : 'response',
        subBuilder: PromptResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPromptResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RespondToPromptResponse copyWith(
          void Function(RespondToPromptResponse) updates) =>
      super.copyWith((message) => updates(message as RespondToPromptResponse))
          as RespondToPromptResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RespondToPromptResponse() / RespondToPromptResponse.new instead')
  static RespondToPromptResponse create() => RespondToPromptResponse._();
  static $pb.GeneratedMessage $_createMessage() => RespondToPromptResponse._();
  @$core.override
  RespondToPromptResponse createEmptyInstance() => RespondToPromptResponse._();
  @$core.pragma('dart2js:noInline')
  static RespondToPromptResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RespondToPromptResponse>(
          RespondToPromptResponse.$_createMessage);
  static RespondToPromptResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PromptResponse get response => $_getN(0);
  @$pb.TagNumber(1)
  set response(PromptResponse value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasResponse() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponse() => $_clearField(1);
  @$pb.TagNumber(1)
  PromptResponse ensureResponse() => $_ensure(0);
}

class ListPromptResponsesRequest extends $pb.GeneratedMessage {
  factory ListPromptResponsesRequest({
    $core.String? promptId,
    ResponseFilter? filter,
    $0.PageRequest? page,
  }) {
    final result = ListPromptResponsesRequest._();
    if (promptId != null) result.promptId = promptId;
    if (filter != null) result.filter = filter;
    if (page != null) result.page = page;
    return result;
  }

  ListPromptResponsesRequest._();

  factory ListPromptResponsesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptResponsesRequest()..mergeFromBuffer(data, registry);
  factory ListPromptResponsesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptResponsesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPromptResponsesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPromptResponsesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'promptId')
    ..aE<ResponseFilter>(2, _omitFieldNames ? '' : 'filter',
        enumValues: ResponseFilter.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptResponsesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptResponsesRequest copyWith(
          void Function(ListPromptResponsesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListPromptResponsesRequest))
          as ListPromptResponsesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPromptResponsesRequest() / ListPromptResponsesRequest.new instead')
  static ListPromptResponsesRequest create() => ListPromptResponsesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPromptResponsesRequest._();
  @$core.override
  ListPromptResponsesRequest createEmptyInstance() =>
      ListPromptResponsesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPromptResponsesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPromptResponsesRequest>(
          ListPromptResponsesRequest.$_createMessage);
  static ListPromptResponsesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get promptId => $_getSZ(0);
  @$pb.TagNumber(1)
  set promptId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPromptId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPromptId() => $_clearField(1);

  /// RECEIVED when unspecified.
  @$pb.TagNumber(2)
  ResponseFilter get filter => $_getN(1);
  @$pb.TagNumber(2)
  set filter(ResponseFilter value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasFilter() => $_has(1);
  @$pb.TagNumber(2)
  void clearFilter() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.PageRequest get page => $_getN(2);
  @$pb.TagNumber(3)
  set page($0.PageRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPage() => $_has(2);
  @$pb.TagNumber(3)
  void clearPage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.PageRequest ensurePage() => $_ensure(2);
}

class ListPromptResponsesResponse extends $pb.GeneratedMessage {
  factory ListPromptResponsesResponse({
    $core.Iterable<PromptResponse>? responses,
    $0.PageInfo? page,
  }) {
    final result = ListPromptResponsesResponse._();
    if (responses != null) result.responses.addAll(responses);
    if (page != null) result.page = page;
    return result;
  }

  ListPromptResponsesResponse._();

  factory ListPromptResponsesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptResponsesResponse()..mergeFromBuffer(data, registry);
  factory ListPromptResponsesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPromptResponsesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPromptResponsesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPromptResponsesResponse.$_createMessage)
    ..pPM<PromptResponse>(1, _omitFieldNames ? '' : 'responses',
        subBuilder: PromptResponse.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptResponsesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPromptResponsesResponse copyWith(
          void Function(ListPromptResponsesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPromptResponsesResponse))
          as ListPromptResponsesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPromptResponsesResponse() / ListPromptResponsesResponse.new instead')
  static ListPromptResponsesResponse create() =>
      ListPromptResponsesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPromptResponsesResponse._();
  @$core.override
  ListPromptResponsesResponse createEmptyInstance() =>
      ListPromptResponsesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPromptResponsesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPromptResponsesResponse>(
          ListPromptResponsesResponse.$_createMessage);
  static ListPromptResponsesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PromptResponse> get responses => $_getList(0);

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

class ListPublishedResponsesRequest extends $pb.GeneratedMessage {
  factory ListPublishedResponsesRequest({
    $core.String? promptId,
    $0.PageRequest? page,
  }) {
    final result = ListPublishedResponsesRequest._();
    if (promptId != null) result.promptId = promptId;
    if (page != null) result.page = page;
    return result;
  }

  ListPublishedResponsesRequest._();

  factory ListPublishedResponsesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPublishedResponsesRequest()..mergeFromBuffer(data, registry);
  factory ListPublishedResponsesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPublishedResponsesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPublishedResponsesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPublishedResponsesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'promptId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPublishedResponsesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPublishedResponsesRequest copyWith(
          void Function(ListPublishedResponsesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListPublishedResponsesRequest))
          as ListPublishedResponsesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPublishedResponsesRequest() / ListPublishedResponsesRequest.new instead')
  static ListPublishedResponsesRequest create() =>
      ListPublishedResponsesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPublishedResponsesRequest._();
  @$core.override
  ListPublishedResponsesRequest createEmptyInstance() =>
      ListPublishedResponsesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPublishedResponsesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPublishedResponsesRequest>(
          ListPublishedResponsesRequest.$_createMessage);
  static ListPublishedResponsesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get promptId => $_getSZ(0);
  @$pb.TagNumber(1)
  set promptId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPromptId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPromptId() => $_clearField(1);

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

class ListPublishedResponsesResponse extends $pb.GeneratedMessage {
  factory ListPublishedResponsesResponse({
    $core.Iterable<PromptResponse>? responses,
    $0.PageInfo? page,
  }) {
    final result = ListPublishedResponsesResponse._();
    if (responses != null) result.responses.addAll(responses);
    if (page != null) result.page = page;
    return result;
  }

  ListPublishedResponsesResponse._();

  factory ListPublishedResponsesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPublishedResponsesResponse()..mergeFromBuffer(data, registry);
  factory ListPublishedResponsesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPublishedResponsesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPublishedResponsesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPublishedResponsesResponse.$_createMessage)
    ..pPM<PromptResponse>(1, _omitFieldNames ? '' : 'responses',
        subBuilder: PromptResponse.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPublishedResponsesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPublishedResponsesResponse copyWith(
          void Function(ListPublishedResponsesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPublishedResponsesResponse))
          as ListPublishedResponsesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPublishedResponsesResponse() / ListPublishedResponsesResponse.new instead')
  static ListPublishedResponsesResponse create() =>
      ListPublishedResponsesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPublishedResponsesResponse._();
  @$core.override
  ListPublishedResponsesResponse createEmptyInstance() =>
      ListPublishedResponsesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPublishedResponsesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPublishedResponsesResponse>(
          ListPublishedResponsesResponse.$_createMessage);
  static ListPublishedResponsesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PromptResponse> get responses => $_getList(0);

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

class SetResponsePublishedRequest extends $pb.GeneratedMessage {
  factory SetResponsePublishedRequest({
    $core.String? responseId,
    $core.bool? published,
  }) {
    final result = SetResponsePublishedRequest._();
    if (responseId != null) result.responseId = responseId;
    if (published != null) result.published = published;
    return result;
  }

  SetResponsePublishedRequest._();

  factory SetResponsePublishedRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetResponsePublishedRequest()..mergeFromBuffer(data, registry);
  factory SetResponsePublishedRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetResponsePublishedRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetResponsePublishedRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SetResponsePublishedRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'responseId')
    ..aOB(2, _omitFieldNames ? '' : 'published')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetResponsePublishedRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetResponsePublishedRequest copyWith(
          void Function(SetResponsePublishedRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetResponsePublishedRequest))
          as SetResponsePublishedRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetResponsePublishedRequest() / SetResponsePublishedRequest.new instead')
  static SetResponsePublishedRequest create() =>
      SetResponsePublishedRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetResponsePublishedRequest._();
  @$core.override
  SetResponsePublishedRequest createEmptyInstance() =>
      SetResponsePublishedRequest._();
  @$core.pragma('dart2js:noInline')
  static SetResponsePublishedRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetResponsePublishedRequest>(
          SetResponsePublishedRequest.$_createMessage);
  static SetResponsePublishedRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get responseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set responseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasResponseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponseId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get published => $_getBF(1);
  @$pb.TagNumber(2)
  set published($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPublished() => $_has(1);
  @$pb.TagNumber(2)
  void clearPublished() => $_clearField(2);
}

class SetResponsePublishedResponse extends $pb.GeneratedMessage {
  factory SetResponsePublishedResponse({
    PromptResponse? response,
  }) {
    final result = SetResponsePublishedResponse._();
    if (response != null) result.response = response;
    return result;
  }

  SetResponsePublishedResponse._();

  factory SetResponsePublishedResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetResponsePublishedResponse()..mergeFromBuffer(data, registry);
  factory SetResponsePublishedResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetResponsePublishedResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetResponsePublishedResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SetResponsePublishedResponse.$_createMessage)
    ..aOM<PromptResponse>(1, _omitFieldNames ? '' : 'response',
        subBuilder: PromptResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetResponsePublishedResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetResponsePublishedResponse copyWith(
          void Function(SetResponsePublishedResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetResponsePublishedResponse))
          as SetResponsePublishedResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetResponsePublishedResponse() / SetResponsePublishedResponse.new instead')
  static SetResponsePublishedResponse create() =>
      SetResponsePublishedResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetResponsePublishedResponse._();
  @$core.override
  SetResponsePublishedResponse createEmptyInstance() =>
      SetResponsePublishedResponse._();
  @$core.pragma('dart2js:noInline')
  static SetResponsePublishedResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetResponsePublishedResponse>(
          SetResponsePublishedResponse.$_createMessage);
  static SetResponsePublishedResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PromptResponse get response => $_getN(0);
  @$pb.TagNumber(1)
  set response(PromptResponse value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasResponse() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponse() => $_clearField(1);
  @$pb.TagNumber(1)
  PromptResponse ensureResponse() => $_ensure(0);
}

class ReleaseResponseRequest extends $pb.GeneratedMessage {
  factory ReleaseResponseRequest({
    $core.String? responseId,
  }) {
    final result = ReleaseResponseRequest._();
    if (responseId != null) result.responseId = responseId;
    return result;
  }

  ReleaseResponseRequest._();

  factory ReleaseResponseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReleaseResponseRequest()..mergeFromBuffer(data, registry);
  factory ReleaseResponseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReleaseResponseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReleaseResponseRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ReleaseResponseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'responseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReleaseResponseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReleaseResponseRequest copyWith(
          void Function(ReleaseResponseRequest) updates) =>
      super.copyWith((message) => updates(message as ReleaseResponseRequest))
          as ReleaseResponseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReleaseResponseRequest() / ReleaseResponseRequest.new instead')
  static ReleaseResponseRequest create() => ReleaseResponseRequest._();
  static $pb.GeneratedMessage $_createMessage() => ReleaseResponseRequest._();
  @$core.override
  ReleaseResponseRequest createEmptyInstance() => ReleaseResponseRequest._();
  @$core.pragma('dart2js:noInline')
  static ReleaseResponseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReleaseResponseRequest>(
          ReleaseResponseRequest.$_createMessage);
  static ReleaseResponseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get responseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set responseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasResponseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponseId() => $_clearField(1);
}

class ReleaseResponseResponse extends $pb.GeneratedMessage {
  factory ReleaseResponseResponse({
    PromptResponse? response,
  }) {
    final result = ReleaseResponseResponse._();
    if (response != null) result.response = response;
    return result;
  }

  ReleaseResponseResponse._();

  factory ReleaseResponseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReleaseResponseResponse()..mergeFromBuffer(data, registry);
  factory ReleaseResponseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ReleaseResponseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ReleaseResponseResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ReleaseResponseResponse.$_createMessage)
    ..aOM<PromptResponse>(1, _omitFieldNames ? '' : 'response',
        subBuilder: PromptResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReleaseResponseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ReleaseResponseResponse copyWith(
          void Function(ReleaseResponseResponse) updates) =>
      super.copyWith((message) => updates(message as ReleaseResponseResponse))
          as ReleaseResponseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ReleaseResponseResponse() / ReleaseResponseResponse.new instead')
  static ReleaseResponseResponse create() => ReleaseResponseResponse._();
  static $pb.GeneratedMessage $_createMessage() => ReleaseResponseResponse._();
  @$core.override
  ReleaseResponseResponse createEmptyInstance() => ReleaseResponseResponse._();
  @$core.pragma('dart2js:noInline')
  static ReleaseResponseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ReleaseResponseResponse>(
          ReleaseResponseResponse.$_createMessage);
  static ReleaseResponseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PromptResponse get response => $_getN(0);
  @$pb.TagNumber(1)
  set response(PromptResponse value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasResponse() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponse() => $_clearField(1);
  @$pb.TagNumber(1)
  PromptResponse ensureResponse() => $_ensure(0);
}

class DeleteResponseRequest extends $pb.GeneratedMessage {
  factory DeleteResponseRequest({
    $core.String? responseId,
  }) {
    final result = DeleteResponseRequest._();
    if (responseId != null) result.responseId = responseId;
    return result;
  }

  DeleteResponseRequest._();

  factory DeleteResponseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteResponseRequest()..mergeFromBuffer(data, registry);
  factory DeleteResponseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteResponseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteResponseRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeleteResponseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'responseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteResponseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteResponseRequest copyWith(
          void Function(DeleteResponseRequest) updates) =>
      super.copyWith((message) => updates(message as DeleteResponseRequest))
          as DeleteResponseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteResponseRequest() / DeleteResponseRequest.new instead')
  static DeleteResponseRequest create() => DeleteResponseRequest._();
  static $pb.GeneratedMessage $_createMessage() => DeleteResponseRequest._();
  @$core.override
  DeleteResponseRequest createEmptyInstance() => DeleteResponseRequest._();
  @$core.pragma('dart2js:noInline')
  static DeleteResponseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteResponseRequest>(
          DeleteResponseRequest.$_createMessage);
  static DeleteResponseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get responseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set responseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasResponseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponseId() => $_clearField(1);
}

class DeleteResponseResponse extends $pb.GeneratedMessage {
  factory DeleteResponseResponse() => DeleteResponseResponse._();

  DeleteResponseResponse._();

  factory DeleteResponseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteResponseResponse()..mergeFromBuffer(data, registry);
  factory DeleteResponseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DeleteResponseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DeleteResponseResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: DeleteResponseResponse.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteResponseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DeleteResponseResponse copyWith(
          void Function(DeleteResponseResponse) updates) =>
      super.copyWith((message) => updates(message as DeleteResponseResponse))
          as DeleteResponseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use DeleteResponseResponse() / DeleteResponseResponse.new instead')
  static DeleteResponseResponse create() => DeleteResponseResponse._();
  static $pb.GeneratedMessage $_createMessage() => DeleteResponseResponse._();
  @$core.override
  DeleteResponseResponse createEmptyInstance() => DeleteResponseResponse._();
  @$core.pragma('dart2js:noInline')
  static DeleteResponseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DeleteResponseResponse>(
          DeleteResponseResponse.$_createMessage);
  static DeleteResponseResponse? _defaultInstance;
}

/// A question from the curated bank, in both languages.
class PollQuestion extends $pb.GeneratedMessage {
  factory PollQuestion({
    $core.String? id,
    $0.LocalizedText? text,
    $core.String? emoji,
  }) {
    final result = PollQuestion._();
    if (id != null) result.id = id;
    if (text != null) result.text = text;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  PollQuestion._();

  factory PollQuestion.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollQuestion()..mergeFromBuffer(data, registry);
  factory PollQuestion.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollQuestion()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollQuestion',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: PollQuestion.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'text',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollQuestion clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollQuestion copyWith(void Function(PollQuestion) updates) =>
      super.copyWith((message) => updates(message as PollQuestion))
          as PollQuestion;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollQuestion() / PollQuestion.new instead')
  static PollQuestion create() => PollQuestion._();
  static $pb.GeneratedMessage $_createMessage() => PollQuestion._();
  @$core.override
  PollQuestion createEmptyInstance() => PollQuestion._();
  @$core.pragma('dart2js:noInline')
  static PollQuestion getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PollQuestion>(
          PollQuestion.$_createMessage);
  static PollQuestion? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.LocalizedText get text => $_getN(1);
  @$pb.TagNumber(2)
  set text($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureText() => $_ensure(1);

  /// A single emoji shown with the question.
  @$pb.TagNumber(3)
  $core.String get emoji => $_getSZ(2);
  @$pb.TagNumber(3)
  set emoji($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasEmoji() => $_has(2);
  @$pb.TagNumber(3)
  void clearEmoji() => $_clearField(3);
}

/// One poll of a round: a question and four friends to pick from.
class Poll extends $pb.GeneratedMessage {
  factory Poll({
    $core.String? id,
    $core.int? position,
    PollQuestion? question,
    $core.Iterable<$0.UserSummary>? choices,
    $core.int? shufflesLeft,
  }) {
    final result = Poll._();
    if (id != null) result.id = id;
    if (position != null) result.position = position;
    if (question != null) result.question = question;
    if (choices != null) result.choices.addAll(choices);
    if (shufflesLeft != null) result.shufflesLeft = shufflesLeft;
    return result;
  }

  Poll._();

  factory Poll.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Poll()..mergeFromBuffer(data, registry);
  factory Poll.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Poll()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Poll',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Poll.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aI(2, _omitFieldNames ? '' : 'position')
    ..aOM<PollQuestion>(3, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestion.$_createMessage)
    ..pPM<$0.UserSummary>(4, _omitFieldNames ? '' : 'choices',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(5, _omitFieldNames ? '' : 'shufflesLeft')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Poll clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Poll copyWith(void Function(Poll) updates) =>
      super.copyWith((message) => updates(message as Poll)) as Poll;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Poll() / Poll.new instead')
  static Poll create() => Poll._();
  static $pb.GeneratedMessage $_createMessage() => Poll._();
  @$core.override
  Poll createEmptyInstance() => Poll._();
  @$core.pragma('dart2js:noInline')
  static Poll getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Poll>(Poll.$_createMessage);
  static Poll? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// 1-based position in the round.
  @$pb.TagNumber(2)
  $core.int get position => $_getIZ(1);
  @$pb.TagNumber(2)
  set position($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPosition() => $_has(1);
  @$pb.TagNumber(2)
  void clearPosition() => $_clearField(2);

  @$pb.TagNumber(3)
  PollQuestion get question => $_getN(2);
  @$pb.TagNumber(3)
  set question(PollQuestion value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasQuestion() => $_has(2);
  @$pb.TagNumber(3)
  void clearQuestion() => $_clearField(3);
  @$pb.TagNumber(3)
  PollQuestion ensureQuestion() => $_ensure(2);

  /// Exactly four friends.
  @$pb.TagNumber(4)
  $pb.PbList<$0.UserSummary> get choices => $_getList(3);

  /// Shuffles still available for this poll.
  @$pb.TagNumber(5)
  $core.int get shufflesLeft => $_getIZ(4);
  @$pb.TagNumber(5)
  set shufflesLeft($core.int value) => $_setSignedInt32(4, value);
  @$pb.TagNumber(5)
  $core.bool hasShufflesLeft() => $_has(4);
  @$pb.TagNumber(5)
  void clearShufflesLeft() => $_clearField(5);
}

class Round extends $pb.GeneratedMessage {
  factory Round({
    $core.String? id,
    RoundState? state,
    $core.int? pollCount,
    $core.int? answeredCount,
    Poll? poll,
    $1.Timestamp? nextRoundAt,
    $fixnum.Int64? rewardCoins,
  }) {
    final result = Round._();
    if (id != null) result.id = id;
    if (state != null) result.state = state;
    if (pollCount != null) result.pollCount = pollCount;
    if (answeredCount != null) result.answeredCount = answeredCount;
    if (poll != null) result.poll = poll;
    if (nextRoundAt != null) result.nextRoundAt = nextRoundAt;
    if (rewardCoins != null) result.rewardCoins = rewardCoins;
    return result;
  }

  Round._();

  factory Round.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Round()..mergeFromBuffer(data, registry);
  factory Round.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Round()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Round',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Round.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<RoundState>(2, _omitFieldNames ? '' : 'state',
        enumValues: RoundState.values)
    ..aI(3, _omitFieldNames ? '' : 'pollCount')
    ..aI(4, _omitFieldNames ? '' : 'answeredCount')
    ..aOM<Poll>(5, _omitFieldNames ? '' : 'poll',
        subBuilder: Poll.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'nextRoundAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aInt64(7, _omitFieldNames ? '' : 'rewardCoins')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Round clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Round copyWith(void Function(Round) updates) =>
      super.copyWith((message) => updates(message as Round)) as Round;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Round() / Round.new instead')
  static Round create() => Round._();
  static $pb.GeneratedMessage $_createMessage() => Round._();
  @$core.override
  Round createEmptyInstance() => Round._();
  @$core.pragma('dart2js:noInline')
  static Round getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Round>(Round.$_createMessage);
  static Round? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  RoundState get state => $_getN(1);
  @$pb.TagNumber(2)
  set state(RoundState value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasState() => $_has(1);
  @$pb.TagNumber(2)
  void clearState() => $_clearField(2);

  /// Polls in the round.
  @$pb.TagNumber(3)
  $core.int get pollCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set pollCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPollCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPollCount() => $_clearField(3);

  /// Polls voted on or skipped so far.
  @$pb.TagNumber(4)
  $core.int get answeredCount => $_getIZ(3);
  @$pb.TagNumber(4)
  set answeredCount($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasAnsweredCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearAnsweredCount() => $_clearField(4);

  /// The poll to answer; unset during the cooldown.
  @$pb.TagNumber(5)
  Poll get poll => $_getN(4);
  @$pb.TagNumber(5)
  set poll(Poll value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPoll() => $_has(4);
  @$pb.TagNumber(5)
  void clearPoll() => $_clearField(5);
  @$pb.TagNumber(5)
  Poll ensurePoll() => $_ensure(4);

  /// When the next round can start; set during the cooldown.
  @$pb.TagNumber(6)
  $1.Timestamp get nextRoundAt => $_getN(5);
  @$pb.TagNumber(6)
  set nextRoundAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasNextRoundAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearNextRoundAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureNextRoundAt() => $_ensure(5);

  /// Coins paid for completing the round (0 until it is complete, and when
  /// every poll was skipped).
  @$pb.TagNumber(7)
  $fixnum.Int64 get rewardCoins => $_getI64(6);
  @$pb.TagNumber(7)
  set rewardCoins($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasRewardCoins() => $_has(6);
  @$pb.TagNumber(7)
  void clearRewardCoins() => $_clearField(7);
}

class GetRoundRequest extends $pb.GeneratedMessage {
  factory GetRoundRequest() => GetRoundRequest._();

  GetRoundRequest._();

  factory GetRoundRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRoundRequest()..mergeFromBuffer(data, registry);
  factory GetRoundRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRoundRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRoundRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetRoundRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRoundRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRoundRequest copyWith(void Function(GetRoundRequest) updates) =>
      super.copyWith((message) => updates(message as GetRoundRequest))
          as GetRoundRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRoundRequest() / GetRoundRequest.new instead')
  static GetRoundRequest create() => GetRoundRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetRoundRequest._();
  @$core.override
  GetRoundRequest createEmptyInstance() => GetRoundRequest._();
  @$core.pragma('dart2js:noInline')
  static GetRoundRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRoundRequest>(
          GetRoundRequest.$_createMessage);
  static GetRoundRequest? _defaultInstance;
}

class GetRoundResponse extends $pb.GeneratedMessage {
  factory GetRoundResponse({
    Round? round,
  }) {
    final result = GetRoundResponse._();
    if (round != null) result.round = round;
    return result;
  }

  GetRoundResponse._();

  factory GetRoundResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRoundResponse()..mergeFromBuffer(data, registry);
  factory GetRoundResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetRoundResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetRoundResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetRoundResponse.$_createMessage)
    ..aOM<Round>(1, _omitFieldNames ? '' : 'round',
        subBuilder: Round.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRoundResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetRoundResponse copyWith(void Function(GetRoundResponse) updates) =>
      super.copyWith((message) => updates(message as GetRoundResponse))
          as GetRoundResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetRoundResponse() / GetRoundResponse.new instead')
  static GetRoundResponse create() => GetRoundResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetRoundResponse._();
  @$core.override
  GetRoundResponse createEmptyInstance() => GetRoundResponse._();
  @$core.pragma('dart2js:noInline')
  static GetRoundResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetRoundResponse>(
          GetRoundResponse.$_createMessage);
  static GetRoundResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Round get round => $_getN(0);
  @$pb.TagNumber(1)
  set round(Round value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRound() => $_has(0);
  @$pb.TagNumber(1)
  void clearRound() => $_clearField(1);
  @$pb.TagNumber(1)
  Round ensureRound() => $_ensure(0);
}

class VoteRequest extends $pb.GeneratedMessage {
  factory VoteRequest({
    $core.String? pollId,
    $core.String? userId,
  }) {
    final result = VoteRequest._();
    if (pollId != null) result.pollId = pollId;
    if (userId != null) result.userId = userId;
    return result;
  }

  VoteRequest._();

  factory VoteRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VoteRequest()..mergeFromBuffer(data, registry);
  factory VoteRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VoteRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VoteRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: VoteRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VoteRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VoteRequest copyWith(void Function(VoteRequest) updates) =>
      super.copyWith((message) => updates(message as VoteRequest))
          as VoteRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VoteRequest() / VoteRequest.new instead')
  static VoteRequest create() => VoteRequest._();
  static $pb.GeneratedMessage $_createMessage() => VoteRequest._();
  @$core.override
  VoteRequest createEmptyInstance() => VoteRequest._();
  @$core.pragma('dart2js:noInline')
  static VoteRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VoteRequest>(
          VoteRequest.$_createMessage);
  static VoteRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);

  /// The picked friend: one of the poll's four choices.
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);
}

class VoteResponse extends $pb.GeneratedMessage {
  factory VoteResponse({
    Round? round,
  }) {
    final result = VoteResponse._();
    if (round != null) result.round = round;
    return result;
  }

  VoteResponse._();

  factory VoteResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VoteResponse()..mergeFromBuffer(data, registry);
  factory VoteResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      VoteResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'VoteResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: VoteResponse.$_createMessage)
    ..aOM<Round>(1, _omitFieldNames ? '' : 'round',
        subBuilder: Round.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VoteResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  VoteResponse copyWith(void Function(VoteResponse) updates) =>
      super.copyWith((message) => updates(message as VoteResponse))
          as VoteResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use VoteResponse() / VoteResponse.new instead')
  static VoteResponse create() => VoteResponse._();
  static $pb.GeneratedMessage $_createMessage() => VoteResponse._();
  @$core.override
  VoteResponse createEmptyInstance() => VoteResponse._();
  @$core.pragma('dart2js:noInline')
  static VoteResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<VoteResponse>(
          VoteResponse.$_createMessage);
  static VoteResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Round get round => $_getN(0);
  @$pb.TagNumber(1)
  set round(Round value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRound() => $_has(0);
  @$pb.TagNumber(1)
  void clearRound() => $_clearField(1);
  @$pb.TagNumber(1)
  Round ensureRound() => $_ensure(0);
}

class SkipPollRequest extends $pb.GeneratedMessage {
  factory SkipPollRequest({
    $core.String? pollId,
  }) {
    final result = SkipPollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  SkipPollRequest._();

  factory SkipPollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipPollRequest()..mergeFromBuffer(data, registry);
  factory SkipPollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipPollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SkipPollRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SkipPollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipPollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipPollRequest copyWith(void Function(SkipPollRequest) updates) =>
      super.copyWith((message) => updates(message as SkipPollRequest))
          as SkipPollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SkipPollRequest() / SkipPollRequest.new instead')
  static SkipPollRequest create() => SkipPollRequest._();
  static $pb.GeneratedMessage $_createMessage() => SkipPollRequest._();
  @$core.override
  SkipPollRequest createEmptyInstance() => SkipPollRequest._();
  @$core.pragma('dart2js:noInline')
  static SkipPollRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SkipPollRequest>(
          SkipPollRequest.$_createMessage);
  static SkipPollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class SkipPollResponse extends $pb.GeneratedMessage {
  factory SkipPollResponse({
    Round? round,
  }) {
    final result = SkipPollResponse._();
    if (round != null) result.round = round;
    return result;
  }

  SkipPollResponse._();

  factory SkipPollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipPollResponse()..mergeFromBuffer(data, registry);
  factory SkipPollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SkipPollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SkipPollResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SkipPollResponse.$_createMessage)
    ..aOM<Round>(1, _omitFieldNames ? '' : 'round',
        subBuilder: Round.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipPollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SkipPollResponse copyWith(void Function(SkipPollResponse) updates) =>
      super.copyWith((message) => updates(message as SkipPollResponse))
          as SkipPollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SkipPollResponse() / SkipPollResponse.new instead')
  static SkipPollResponse create() => SkipPollResponse._();
  static $pb.GeneratedMessage $_createMessage() => SkipPollResponse._();
  @$core.override
  SkipPollResponse createEmptyInstance() => SkipPollResponse._();
  @$core.pragma('dart2js:noInline')
  static SkipPollResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SkipPollResponse>(
          SkipPollResponse.$_createMessage);
  static SkipPollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Round get round => $_getN(0);
  @$pb.TagNumber(1)
  set round(Round value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRound() => $_has(0);
  @$pb.TagNumber(1)
  void clearRound() => $_clearField(1);
  @$pb.TagNumber(1)
  Round ensureRound() => $_ensure(0);
}

class ShufflePollRequest extends $pb.GeneratedMessage {
  factory ShufflePollRequest({
    $core.String? pollId,
  }) {
    final result = ShufflePollRequest._();
    if (pollId != null) result.pollId = pollId;
    return result;
  }

  ShufflePollRequest._();

  factory ShufflePollRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShufflePollRequest()..mergeFromBuffer(data, registry);
  factory ShufflePollRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShufflePollRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShufflePollRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ShufflePollRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'pollId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShufflePollRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShufflePollRequest copyWith(void Function(ShufflePollRequest) updates) =>
      super.copyWith((message) => updates(message as ShufflePollRequest))
          as ShufflePollRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ShufflePollRequest() / ShufflePollRequest.new instead')
  static ShufflePollRequest create() => ShufflePollRequest._();
  static $pb.GeneratedMessage $_createMessage() => ShufflePollRequest._();
  @$core.override
  ShufflePollRequest createEmptyInstance() => ShufflePollRequest._();
  @$core.pragma('dart2js:noInline')
  static ShufflePollRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShufflePollRequest>(
          ShufflePollRequest.$_createMessage);
  static ShufflePollRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get pollId => $_getSZ(0);
  @$pb.TagNumber(1)
  set pollId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPollId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPollId() => $_clearField(1);
}

class ShufflePollResponse extends $pb.GeneratedMessage {
  factory ShufflePollResponse({
    Round? round,
  }) {
    final result = ShufflePollResponse._();
    if (round != null) result.round = round;
    return result;
  }

  ShufflePollResponse._();

  factory ShufflePollResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShufflePollResponse()..mergeFromBuffer(data, registry);
  factory ShufflePollResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ShufflePollResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ShufflePollResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ShufflePollResponse.$_createMessage)
    ..aOM<Round>(1, _omitFieldNames ? '' : 'round',
        subBuilder: Round.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShufflePollResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ShufflePollResponse copyWith(void Function(ShufflePollResponse) updates) =>
      super.copyWith((message) => updates(message as ShufflePollResponse))
          as ShufflePollResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use ShufflePollResponse() / ShufflePollResponse.new instead')
  static ShufflePollResponse create() => ShufflePollResponse._();
  static $pb.GeneratedMessage $_createMessage() => ShufflePollResponse._();
  @$core.override
  ShufflePollResponse createEmptyInstance() => ShufflePollResponse._();
  @$core.pragma('dart2js:noInline')
  static ShufflePollResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ShufflePollResponse>(
          ShufflePollResponse.$_createMessage);
  static ShufflePollResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Round get round => $_getN(0);
  @$pb.TagNumber(1)
  set round(Round value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRound() => $_has(0);
  @$pb.TagNumber(1)
  void clearRound() => $_clearField(1);
  @$pb.TagNumber(1)
  Round ensureRound() => $_ensure(0);
}

class Hint extends $pb.GeneratedMessage {
  factory Hint({
    HintKind? kind,
    $0.LocalizedText? text,
    $core.String? value,
  }) {
    final result = Hint._();
    if (kind != null) result.kind = kind;
    if (text != null) result.text = text;
    if (value != null) result.value = value;
    return result;
  }

  Hint._();

  factory Hint.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hint()..mergeFromBuffer(data, registry);
  factory Hint.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hint()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Hint',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Hint.$_createMessage)
    ..aE<HintKind>(1, _omitFieldNames ? '' : 'kind',
        enumValues: HintKind.values)
    ..aOM<$0.LocalizedText>(2, _omitFieldNames ? '' : 'text',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(3, _omitFieldNames ? '' : 'value')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hint clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hint copyWith(void Function(Hint) updates) =>
      super.copyWith((message) => updates(message as Hint)) as Hint;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Hint() / Hint.new instead')
  static Hint create() => Hint._();
  static $pb.GeneratedMessage $_createMessage() => Hint._();
  @$core.override
  Hint createEmptyInstance() => Hint._();
  @$core.pragma('dart2js:noInline')
  static Hint getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Hint>(Hint.$_createMessage);
  static Hint? _defaultInstance;

  @$pb.TagNumber(1)
  HintKind get kind => $_getN(0);
  @$pb.TagNumber(1)
  set kind(HintKind value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasKind() => $_has(0);
  @$pb.TagNumber(1)
  void clearKind() => $_clearField(1);

  /// The hint as a sentence, ready to show.
  @$pb.TagNumber(2)
  $0.LocalizedText get text => $_getN(1);
  @$pb.TagNumber(2)
  set text($0.LocalizedText value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.LocalizedText ensureText() => $_ensure(1);

  /// The bare value: the letter, the school name, or the number of months.
  @$pb.TagNumber(3)
  $core.String get value => $_getSZ(2);
  @$pb.TagNumber(3)
  set value($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasValue() => $_has(2);
  @$pb.TagNumber(3)
  void clearValue() => $_clearField(3);
}

/// A compliment the caller received: the question and when, never who.
class Flame extends $pb.GeneratedMessage {
  factory Flame({
    $core.String? id,
    PollQuestion? question,
    $1.Timestamp? createdAt,
    $core.bool? seen,
    $core.Iterable<Hint>? hints,
    $fixnum.Int64? nextHintPrice,
  }) {
    final result = Flame._();
    if (id != null) result.id = id;
    if (question != null) result.question = question;
    if (createdAt != null) result.createdAt = createdAt;
    if (seen != null) result.seen = seen;
    if (hints != null) result.hints.addAll(hints);
    if (nextHintPrice != null) result.nextHintPrice = nextHintPrice;
    return result;
  }

  Flame._();

  factory Flame.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Flame()..mergeFromBuffer(data, registry);
  factory Flame.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Flame()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Flame',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: Flame.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<PollQuestion>(2, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestion.$_createMessage)
    ..aOM<$1.Timestamp>(3, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(4, _omitFieldNames ? '' : 'seen')
    ..pPM<Hint>(5, _omitFieldNames ? '' : 'hints',
        subBuilder: Hint.$_createMessage)
    ..aInt64(6, _omitFieldNames ? '' : 'nextHintPrice')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Flame clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Flame copyWith(void Function(Flame) updates) =>
      super.copyWith((message) => updates(message as Flame)) as Flame;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Flame() / Flame.new instead')
  static Flame create() => Flame._();
  static $pb.GeneratedMessage $_createMessage() => Flame._();
  @$core.override
  Flame createEmptyInstance() => Flame._();
  @$core.pragma('dart2js:noInline')
  static Flame getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Flame>(Flame.$_createMessage);
  static Flame? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  PollQuestion get question => $_getN(1);
  @$pb.TagNumber(2)
  set question(PollQuestion value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuestion() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuestion() => $_clearField(2);
  @$pb.TagNumber(2)
  PollQuestion ensureQuestion() => $_ensure(1);

  @$pb.TagNumber(3)
  $1.Timestamp get createdAt => $_getN(2);
  @$pb.TagNumber(3)
  set createdAt($1.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasCreatedAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearCreatedAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $1.Timestamp ensureCreatedAt() => $_ensure(2);

  @$pb.TagNumber(4)
  $core.bool get seen => $_getBF(3);
  @$pb.TagNumber(4)
  set seen($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSeen() => $_has(3);
  @$pb.TagNumber(4)
  void clearSeen() => $_clearField(4);

  /// Hints bought so far, in order.
  @$pb.TagNumber(5)
  $pb.PbList<Hint> get hints => $_getList(4);

  /// Price of the next hint in coins; 0 when none can be bought: all were,
  /// or this flame sells none.
  @$pb.TagNumber(6)
  $fixnum.Int64 get nextHintPrice => $_getI64(5);
  @$pb.TagNumber(6)
  set nextHintPrice($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasNextHintPrice() => $_has(5);
  @$pb.TagNumber(6)
  void clearNextHintPrice() => $_clearField(6);
}

class ListFlamesRequest extends $pb.GeneratedMessage {
  factory ListFlamesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListFlamesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListFlamesRequest._();

  factory ListFlamesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlamesRequest()..mergeFromBuffer(data, registry);
  factory ListFlamesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlamesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFlamesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListFlamesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlamesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlamesRequest copyWith(void Function(ListFlamesRequest) updates) =>
      super.copyWith((message) => updates(message as ListFlamesRequest))
          as ListFlamesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListFlamesRequest() / ListFlamesRequest.new instead')
  static ListFlamesRequest create() => ListFlamesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListFlamesRequest._();
  @$core.override
  ListFlamesRequest createEmptyInstance() => ListFlamesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListFlamesRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ListFlamesRequest>(
          ListFlamesRequest.$_createMessage);
  static ListFlamesRequest? _defaultInstance;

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
}

class ListFlamesResponse extends $pb.GeneratedMessage {
  factory ListFlamesResponse({
    $core.Iterable<Flame>? flames,
    $0.PageInfo? page,
  }) {
    final result = ListFlamesResponse._();
    if (flames != null) result.flames.addAll(flames);
    if (page != null) result.page = page;
    return result;
  }

  ListFlamesResponse._();

  factory ListFlamesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlamesResponse()..mergeFromBuffer(data, registry);
  factory ListFlamesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListFlamesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListFlamesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListFlamesResponse.$_createMessage)
    ..pPM<Flame>(1, _omitFieldNames ? '' : 'flames',
        subBuilder: Flame.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlamesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListFlamesResponse copyWith(void Function(ListFlamesResponse) updates) =>
      super.copyWith((message) => updates(message as ListFlamesResponse))
          as ListFlamesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ListFlamesResponse() / ListFlamesResponse.new instead')
  static ListFlamesResponse create() => ListFlamesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListFlamesResponse._();
  @$core.override
  ListFlamesResponse createEmptyInstance() => ListFlamesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListFlamesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListFlamesResponse>(
          ListFlamesResponse.$_createMessage);
  static ListFlamesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Flame> get flames => $_getList(0);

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

/// How often the caller was picked for one question.
class QuestionCount extends $pb.GeneratedMessage {
  factory QuestionCount({
    PollQuestion? question,
    $core.int? count,
  }) {
    final result = QuestionCount._();
    if (question != null) result.question = question;
    if (count != null) result.count = count;
    return result;
  }

  QuestionCount._();

  factory QuestionCount.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionCount()..mergeFromBuffer(data, registry);
  factory QuestionCount.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionCount()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuestionCount',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: QuestionCount.$_createMessage)
    ..aOM<PollQuestion>(1, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestion.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionCount clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionCount copyWith(void Function(QuestionCount) updates) =>
      super.copyWith((message) => updates(message as QuestionCount))
          as QuestionCount;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuestionCount() / QuestionCount.new instead')
  static QuestionCount create() => QuestionCount._();
  static $pb.GeneratedMessage $_createMessage() => QuestionCount._();
  @$core.override
  QuestionCount createEmptyInstance() => QuestionCount._();
  @$core.pragma('dart2js:noInline')
  static QuestionCount getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<QuestionCount>(
          QuestionCount.$_createMessage);
  static QuestionCount? _defaultInstance;

  @$pb.TagNumber(1)
  PollQuestion get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(PollQuestion value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  PollQuestion ensureQuestion() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);
}

class FlameSummary extends $pb.GeneratedMessage {
  factory FlameSummary({
    $core.int? total,
    $core.int? unseen,
    $core.int? thisWeek,
    $core.Iterable<QuestionCount>? topQuestions,
  }) {
    final result = FlameSummary._();
    if (total != null) result.total = total;
    if (unseen != null) result.unseen = unseen;
    if (thisWeek != null) result.thisWeek = thisWeek;
    if (topQuestions != null) result.topQuestions.addAll(topQuestions);
    return result;
  }

  FlameSummary._();

  factory FlameSummary.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FlameSummary()..mergeFromBuffer(data, registry);
  factory FlameSummary.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FlameSummary()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FlameSummary',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: FlameSummary.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'total')
    ..aI(2, _omitFieldNames ? '' : 'unseen')
    ..aI(3, _omitFieldNames ? '' : 'thisWeek')
    ..pPM<QuestionCount>(4, _omitFieldNames ? '' : 'topQuestions',
        subBuilder: QuestionCount.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FlameSummary clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FlameSummary copyWith(void Function(FlameSummary) updates) =>
      super.copyWith((message) => updates(message as FlameSummary))
          as FlameSummary;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FlameSummary() / FlameSummary.new instead')
  static FlameSummary create() => FlameSummary._();
  static $pb.GeneratedMessage $_createMessage() => FlameSummary._();
  @$core.override
  FlameSummary createEmptyInstance() => FlameSummary._();
  @$core.pragma('dart2js:noInline')
  static FlameSummary getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FlameSummary>(
          FlameSummary.$_createMessage);
  static FlameSummary? _defaultInstance;

  @$pb.TagNumber(1)
  $core.int get total => $_getIZ(0);
  @$pb.TagNumber(1)
  set total($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTotal() => $_has(0);
  @$pb.TagNumber(1)
  void clearTotal() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.int get unseen => $_getIZ(1);
  @$pb.TagNumber(2)
  set unseen($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnseen() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnseen() => $_clearField(2);

  /// Flames received since Monday 00:00 (Asia/Tokyo).
  @$pb.TagNumber(3)
  $core.int get thisWeek => $_getIZ(2);
  @$pb.TagNumber(3)
  set thisWeek($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasThisWeek() => $_has(2);
  @$pb.TagNumber(3)
  void clearThisWeek() => $_clearField(3);

  /// The questions the caller was picked for most, most first.
  @$pb.TagNumber(4)
  $pb.PbList<QuestionCount> get topQuestions => $_getList(3);
}

class GetFlameSummaryRequest extends $pb.GeneratedMessage {
  factory GetFlameSummaryRequest() => GetFlameSummaryRequest._();

  GetFlameSummaryRequest._();

  factory GetFlameSummaryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFlameSummaryRequest()..mergeFromBuffer(data, registry);
  factory GetFlameSummaryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFlameSummaryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFlameSummaryRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetFlameSummaryRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFlameSummaryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFlameSummaryRequest copyWith(
          void Function(GetFlameSummaryRequest) updates) =>
      super.copyWith((message) => updates(message as GetFlameSummaryRequest))
          as GetFlameSummaryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFlameSummaryRequest() / GetFlameSummaryRequest.new instead')
  static GetFlameSummaryRequest create() => GetFlameSummaryRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetFlameSummaryRequest._();
  @$core.override
  GetFlameSummaryRequest createEmptyInstance() => GetFlameSummaryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetFlameSummaryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFlameSummaryRequest>(
          GetFlameSummaryRequest.$_createMessage);
  static GetFlameSummaryRequest? _defaultInstance;
}

class GetFlameSummaryResponse extends $pb.GeneratedMessage {
  factory GetFlameSummaryResponse({
    FlameSummary? summary,
  }) {
    final result = GetFlameSummaryResponse._();
    if (summary != null) result.summary = summary;
    return result;
  }

  GetFlameSummaryResponse._();

  factory GetFlameSummaryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFlameSummaryResponse()..mergeFromBuffer(data, registry);
  factory GetFlameSummaryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetFlameSummaryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetFlameSummaryResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetFlameSummaryResponse.$_createMessage)
    ..aOM<FlameSummary>(1, _omitFieldNames ? '' : 'summary',
        subBuilder: FlameSummary.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFlameSummaryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetFlameSummaryResponse copyWith(
          void Function(GetFlameSummaryResponse) updates) =>
      super.copyWith((message) => updates(message as GetFlameSummaryResponse))
          as GetFlameSummaryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetFlameSummaryResponse() / GetFlameSummaryResponse.new instead')
  static GetFlameSummaryResponse create() => GetFlameSummaryResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetFlameSummaryResponse._();
  @$core.override
  GetFlameSummaryResponse createEmptyInstance() => GetFlameSummaryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetFlameSummaryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetFlameSummaryResponse>(
          GetFlameSummaryResponse.$_createMessage);
  static GetFlameSummaryResponse? _defaultInstance;

  @$pb.TagNumber(1)
  FlameSummary get summary => $_getN(0);
  @$pb.TagNumber(1)
  set summary(FlameSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSummary() => $_has(0);
  @$pb.TagNumber(1)
  void clearSummary() => $_clearField(1);
  @$pb.TagNumber(1)
  FlameSummary ensureSummary() => $_ensure(0);
}

class MarkFlamesSeenRequest extends $pb.GeneratedMessage {
  factory MarkFlamesSeenRequest({
    $core.Iterable<$core.String>? flameIds,
    $core.bool? all,
  }) {
    final result = MarkFlamesSeenRequest._();
    if (flameIds != null) result.flameIds.addAll(flameIds);
    if (all != null) result.all = all;
    return result;
  }

  MarkFlamesSeenRequest._();

  factory MarkFlamesSeenRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkFlamesSeenRequest()..mergeFromBuffer(data, registry);
  factory MarkFlamesSeenRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkFlamesSeenRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkFlamesSeenRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MarkFlamesSeenRequest.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'flameIds')
    ..aOB(2, _omitFieldNames ? '' : 'all')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkFlamesSeenRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkFlamesSeenRequest copyWith(
          void Function(MarkFlamesSeenRequest) updates) =>
      super.copyWith((message) => updates(message as MarkFlamesSeenRequest))
          as MarkFlamesSeenRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkFlamesSeenRequest() / MarkFlamesSeenRequest.new instead')
  static MarkFlamesSeenRequest create() => MarkFlamesSeenRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkFlamesSeenRequest._();
  @$core.override
  MarkFlamesSeenRequest createEmptyInstance() => MarkFlamesSeenRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkFlamesSeenRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkFlamesSeenRequest>(
          MarkFlamesSeenRequest.$_createMessage);
  static MarkFlamesSeenRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get flameIds => $_getList(0);

  @$pb.TagNumber(2)
  $core.bool get all => $_getBF(1);
  @$pb.TagNumber(2)
  set all($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasAll() => $_has(1);
  @$pb.TagNumber(2)
  void clearAll() => $_clearField(2);
}

class MarkFlamesSeenResponse extends $pb.GeneratedMessage {
  factory MarkFlamesSeenResponse({
    $core.int? unseen,
  }) {
    final result = MarkFlamesSeenResponse._();
    if (unseen != null) result.unseen = unseen;
    return result;
  }

  MarkFlamesSeenResponse._();

  factory MarkFlamesSeenResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkFlamesSeenResponse()..mergeFromBuffer(data, registry);
  factory MarkFlamesSeenResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkFlamesSeenResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkFlamesSeenResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: MarkFlamesSeenResponse.$_createMessage)
    ..aI(1, _omitFieldNames ? '' : 'unseen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkFlamesSeenResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkFlamesSeenResponse copyWith(
          void Function(MarkFlamesSeenResponse) updates) =>
      super.copyWith((message) => updates(message as MarkFlamesSeenResponse))
          as MarkFlamesSeenResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkFlamesSeenResponse() / MarkFlamesSeenResponse.new instead')
  static MarkFlamesSeenResponse create() => MarkFlamesSeenResponse._();
  static $pb.GeneratedMessage $_createMessage() => MarkFlamesSeenResponse._();
  @$core.override
  MarkFlamesSeenResponse createEmptyInstance() => MarkFlamesSeenResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkFlamesSeenResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkFlamesSeenResponse>(
          MarkFlamesSeenResponse.$_createMessage);
  static MarkFlamesSeenResponse? _defaultInstance;

  /// Flames still unseen.
  @$pb.TagNumber(1)
  $core.int get unseen => $_getIZ(0);
  @$pb.TagNumber(1)
  set unseen($core.int value) => $_setSignedInt32(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUnseen() => $_has(0);
  @$pb.TagNumber(1)
  void clearUnseen() => $_clearField(1);
}

class BuyHintRequest extends $pb.GeneratedMessage {
  factory BuyHintRequest({
    $core.String? flameId,
    $core.String? idempotencyKey,
  }) {
    final result = BuyHintRequest._();
    if (flameId != null) result.flameId = flameId;
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    return result;
  }

  BuyHintRequest._();

  factory BuyHintRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuyHintRequest()..mergeFromBuffer(data, registry);
  factory BuyHintRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuyHintRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BuyHintRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: BuyHintRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'flameId')
    ..aOS(2, _omitFieldNames ? '' : 'idempotencyKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuyHintRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuyHintRequest copyWith(void Function(BuyHintRequest) updates) =>
      super.copyWith((message) => updates(message as BuyHintRequest))
          as BuyHintRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BuyHintRequest() / BuyHintRequest.new instead')
  static BuyHintRequest create() => BuyHintRequest._();
  static $pb.GeneratedMessage $_createMessage() => BuyHintRequest._();
  @$core.override
  BuyHintRequest createEmptyInstance() => BuyHintRequest._();
  @$core.pragma('dart2js:noInline')
  static BuyHintRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BuyHintRequest>(
          BuyHintRequest.$_createMessage);
  static BuyHintRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get flameId => $_getSZ(0);
  @$pb.TagNumber(1)
  set flameId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFlameId() => $_has(0);
  @$pb.TagNumber(1)
  void clearFlameId() => $_clearField(1);

  /// Chosen by the client; makes a retried purchase charge once (8-128 chars).
  @$pb.TagNumber(2)
  $core.String get idempotencyKey => $_getSZ(1);
  @$pb.TagNumber(2)
  set idempotencyKey($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasIdempotencyKey() => $_has(1);
  @$pb.TagNumber(2)
  void clearIdempotencyKey() => $_clearField(2);
}

class BuyHintResponse extends $pb.GeneratedMessage {
  factory BuyHintResponse({
    Flame? flame,
    Hint? hint,
    $fixnum.Int64? coinsSpent,
  }) {
    final result = BuyHintResponse._();
    if (flame != null) result.flame = flame;
    if (hint != null) result.hint = hint;
    if (coinsSpent != null) result.coinsSpent = coinsSpent;
    return result;
  }

  BuyHintResponse._();

  factory BuyHintResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuyHintResponse()..mergeFromBuffer(data, registry);
  factory BuyHintResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BuyHintResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BuyHintResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: BuyHintResponse.$_createMessage)
    ..aOM<Flame>(1, _omitFieldNames ? '' : 'flame',
        subBuilder: Flame.$_createMessage)
    ..aOM<Hint>(2, _omitFieldNames ? '' : 'hint',
        subBuilder: Hint.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'coinsSpent')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuyHintResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BuyHintResponse copyWith(void Function(BuyHintResponse) updates) =>
      super.copyWith((message) => updates(message as BuyHintResponse))
          as BuyHintResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BuyHintResponse() / BuyHintResponse.new instead')
  static BuyHintResponse create() => BuyHintResponse._();
  static $pb.GeneratedMessage $_createMessage() => BuyHintResponse._();
  @$core.override
  BuyHintResponse createEmptyInstance() => BuyHintResponse._();
  @$core.pragma('dart2js:noInline')
  static BuyHintResponse getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BuyHintResponse>(
          BuyHintResponse.$_createMessage);
  static BuyHintResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Flame get flame => $_getN(0);
  @$pb.TagNumber(1)
  set flame(Flame value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFlame() => $_has(0);
  @$pb.TagNumber(1)
  void clearFlame() => $_clearField(1);
  @$pb.TagNumber(1)
  Flame ensureFlame() => $_ensure(0);

  /// The hint this call bought (or bought earlier under the same key).
  @$pb.TagNumber(2)
  Hint get hint => $_getN(1);
  @$pb.TagNumber(2)
  set hint(Hint value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasHint() => $_has(1);
  @$pb.TagNumber(2)
  void clearHint() => $_clearField(2);
  @$pb.TagNumber(2)
  Hint ensureHint() => $_ensure(1);

  /// Coins charged by this call; 0 when it repeated an earlier one.
  @$pb.TagNumber(3)
  $fixnum.Int64 get coinsSpent => $_getI64(2);
  @$pb.TagNumber(3)
  set coinsSpent($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCoinsSpent() => $_has(2);
  @$pb.TagNumber(3)
  void clearCoinsSpent() => $_clearField(3);
}

/// One line of the weekly ranking.
class TopFlameEntry extends $pb.GeneratedMessage {
  factory TopFlameEntry({
    $0.UserSummary? user,
    $core.int? count,
    $core.int? rank,
  }) {
    final result = TopFlameEntry._();
    if (user != null) result.user = user;
    if (count != null) result.count = count;
    if (rank != null) result.rank = rank;
    return result;
  }

  TopFlameEntry._();

  factory TopFlameEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TopFlameEntry()..mergeFromBuffer(data, registry);
  factory TopFlameEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TopFlameEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TopFlameEntry',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: TopFlameEntry.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'count')
    ..aI(3, _omitFieldNames ? '' : 'rank')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TopFlameEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TopFlameEntry copyWith(void Function(TopFlameEntry) updates) =>
      super.copyWith((message) => updates(message as TopFlameEntry))
          as TopFlameEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TopFlameEntry() / TopFlameEntry.new instead')
  static TopFlameEntry create() => TopFlameEntry._();
  static $pb.GeneratedMessage $_createMessage() => TopFlameEntry._();
  @$core.override
  TopFlameEntry createEmptyInstance() => TopFlameEntry._();
  @$core.pragma('dart2js:noInline')
  static TopFlameEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<TopFlameEntry>(
          TopFlameEntry.$_createMessage);
  static TopFlameEntry? _defaultInstance;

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

  /// Flames received this week.
  @$pb.TagNumber(2)
  $core.int get count => $_getIZ(1);
  @$pb.TagNumber(2)
  set count($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCount() => $_has(1);
  @$pb.TagNumber(2)
  void clearCount() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.int get rank => $_getIZ(2);
  @$pb.TagNumber(3)
  set rank($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRank() => $_has(2);
  @$pb.TagNumber(3)
  void clearRank() => $_clearField(3);
}

class GetTopFlamesRequest extends $pb.GeneratedMessage {
  factory GetTopFlamesRequest() => GetTopFlamesRequest._();

  GetTopFlamesRequest._();

  factory GetTopFlamesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTopFlamesRequest()..mergeFromBuffer(data, registry);
  factory GetTopFlamesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTopFlamesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTopFlamesRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetTopFlamesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTopFlamesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTopFlamesRequest copyWith(void Function(GetTopFlamesRequest) updates) =>
      super.copyWith((message) => updates(message as GetTopFlamesRequest))
          as GetTopFlamesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetTopFlamesRequest() / GetTopFlamesRequest.new instead')
  static GetTopFlamesRequest create() => GetTopFlamesRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetTopFlamesRequest._();
  @$core.override
  GetTopFlamesRequest createEmptyInstance() => GetTopFlamesRequest._();
  @$core.pragma('dart2js:noInline')
  static GetTopFlamesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetTopFlamesRequest>(
          GetTopFlamesRequest.$_createMessage);
  static GetTopFlamesRequest? _defaultInstance;
}

class GetTopFlamesResponse extends $pb.GeneratedMessage {
  factory GetTopFlamesResponse({
    $core.Iterable<TopFlameEntry>? entries,
    $1.Timestamp? weekStart,
    $core.int? myCount,
  }) {
    final result = GetTopFlamesResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (weekStart != null) result.weekStart = weekStart;
    if (myCount != null) result.myCount = myCount;
    return result;
  }

  GetTopFlamesResponse._();

  factory GetTopFlamesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTopFlamesResponse()..mergeFromBuffer(data, registry);
  factory GetTopFlamesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetTopFlamesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetTopFlamesResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: GetTopFlamesResponse.$_createMessage)
    ..pPM<TopFlameEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: TopFlameEntry.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'weekStart',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'myCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTopFlamesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetTopFlamesResponse copyWith(void Function(GetTopFlamesResponse) updates) =>
      super.copyWith((message) => updates(message as GetTopFlamesResponse))
          as GetTopFlamesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetTopFlamesResponse() / GetTopFlamesResponse.new instead')
  static GetTopFlamesResponse create() => GetTopFlamesResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetTopFlamesResponse._();
  @$core.override
  GetTopFlamesResponse createEmptyInstance() => GetTopFlamesResponse._();
  @$core.pragma('dart2js:noInline')
  static GetTopFlamesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetTopFlamesResponse>(
          GetTopFlamesResponse.$_createMessage);
  static GetTopFlamesResponse? _defaultInstance;

  /// The caller and their friends who received flames this week, most first
  /// (at most 20).
  @$pb.TagNumber(1)
  $pb.PbList<TopFlameEntry> get entries => $_getList(0);

  /// Start of the week being counted: Monday 00:00 (Asia/Tokyo).
  @$pb.TagNumber(2)
  $1.Timestamp get weekStart => $_getN(1);
  @$pb.TagNumber(2)
  set weekStart($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasWeekStart() => $_has(1);
  @$pb.TagNumber(2)
  void clearWeekStart() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureWeekStart() => $_ensure(1);

  /// The caller's own count, also when they are not among `entries`.
  @$pb.TagNumber(3)
  $core.int get myCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set myCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMyCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearMyCount() => $_clearField(3);
}

/// What moderators see of something sent anonymously.
class SenderRecord extends $pb.GeneratedMessage {
  factory SenderRecord({
    $0.UserSummary? sender,
    $0.UserSummary? recipient,
    $core.bool? signed,
    $core.bool? dropped,
    $core.bool? senderBanned,
    $1.Timestamp? createdAt,
  }) {
    final result = SenderRecord._();
    if (sender != null) result.sender = sender;
    if (recipient != null) result.recipient = recipient;
    if (signed != null) result.signed = signed;
    if (dropped != null) result.dropped = dropped;
    if (senderBanned != null) result.senderBanned = senderBanned;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  SenderRecord._();

  factory SenderRecord.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SenderRecord()..mergeFromBuffer(data, registry);
  factory SenderRecord.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SenderRecord()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SenderRecord',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SenderRecord.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'sender',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'recipient',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(3, _omitFieldNames ? '' : 'signed')
    ..aOB(4, _omitFieldNames ? '' : 'dropped')
    ..aOB(5, _omitFieldNames ? '' : 'senderBanned')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SenderRecord clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SenderRecord copyWith(void Function(SenderRecord) updates) =>
      super.copyWith((message) => updates(message as SenderRecord))
          as SenderRecord;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SenderRecord() / SenderRecord.new instead')
  static SenderRecord create() => SenderRecord._();
  static $pb.GeneratedMessage $_createMessage() => SenderRecord._();
  @$core.override
  SenderRecord createEmptyInstance() => SenderRecord._();
  @$core.pragma('dart2js:noInline')
  static SenderRecord getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SenderRecord>(
          SenderRecord.$_createMessage);
  static SenderRecord? _defaultInstance;

  /// The account that sent it; unset once that account was deleted.
  @$pb.TagNumber(1)
  $0.UserSummary get sender => $_getN(0);
  @$pb.TagNumber(1)
  set sender($0.UserSummary value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasSender() => $_has(0);
  @$pb.TagNumber(1)
  void clearSender() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.UserSummary ensureSender() => $_ensure(0);

  /// The account it was sent to.
  @$pb.TagNumber(2)
  $0.UserSummary get recipient => $_getN(1);
  @$pb.TagNumber(2)
  set recipient($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasRecipient() => $_has(1);
  @$pb.TagNumber(2)
  void clearRecipient() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureRecipient() => $_ensure(1);

  /// Whether the sender signed it.
  @$pb.TagNumber(3)
  $core.bool get signed => $_getBF(2);
  @$pb.TagNumber(3)
  set signed($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasSigned() => $_has(2);
  @$pb.TagNumber(3)
  void clearSigned() => $_clearField(3);

  /// Whether it was dropped because the recipient had blocked the sender.
  @$pb.TagNumber(4)
  $core.bool get dropped => $_getBF(3);
  @$pb.TagNumber(4)
  set dropped($core.bool value) => $_setBool(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDropped() => $_has(3);
  @$pb.TagNumber(4)
  void clearDropped() => $_clearField(4);

  /// Whether the sender's account is banned (what they sent is hidden then).
  @$pb.TagNumber(5)
  $core.bool get senderBanned => $_getBF(4);
  @$pb.TagNumber(5)
  set senderBanned($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasSenderBanned() => $_has(4);
  @$pb.TagNumber(5)
  void clearSenderBanned() => $_clearField(5);

  @$pb.TagNumber(6)
  $1.Timestamp get createdAt => $_getN(5);
  @$pb.TagNumber(6)
  set createdAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasCreatedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearCreatedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureCreatedAt() => $_ensure(5);
}

class InspectQuestionRequest extends $pb.GeneratedMessage {
  factory InspectQuestionRequest({
    $core.String? questionId,
  }) {
    final result = InspectQuestionRequest._();
    if (questionId != null) result.questionId = questionId;
    return result;
  }

  InspectQuestionRequest._();

  factory InspectQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectQuestionRequest()..mergeFromBuffer(data, registry);
  factory InspectQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InspectQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InspectQuestionRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectQuestionRequest copyWith(
          void Function(InspectQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as InspectQuestionRequest))
          as InspectQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InspectQuestionRequest() / InspectQuestionRequest.new instead')
  static InspectQuestionRequest create() => InspectQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => InspectQuestionRequest._();
  @$core.override
  InspectQuestionRequest createEmptyInstance() => InspectQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static InspectQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InspectQuestionRequest>(
          InspectQuestionRequest.$_createMessage);
  static InspectQuestionRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);
}

class InspectQuestionResponse extends $pb.GeneratedMessage {
  factory InspectQuestionResponse({
    SenderRecord? record,
    $core.String? text,
    $0.Image? image,
    QuestionFolder? folder,
    Answer? answer,
    $1.Timestamp? removedAt,
  }) {
    final result = InspectQuestionResponse._();
    if (record != null) result.record = record;
    if (text != null) result.text = text;
    if (image != null) result.image = image;
    if (folder != null) result.folder = folder;
    if (answer != null) result.answer = answer;
    if (removedAt != null) result.removedAt = removedAt;
    return result;
  }

  InspectQuestionResponse._();

  factory InspectQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectQuestionResponse()..mergeFromBuffer(data, registry);
  factory InspectQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InspectQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InspectQuestionResponse.$_createMessage)
    ..aOM<SenderRecord>(1, _omitFieldNames ? '' : 'record',
        subBuilder: SenderRecord.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOM<$0.Image>(3, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..aE<QuestionFolder>(4, _omitFieldNames ? '' : 'folder',
        enumValues: QuestionFolder.values)
    ..aOM<Answer>(5, _omitFieldNames ? '' : 'answer',
        subBuilder: Answer.$_createMessage)
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'removedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectQuestionResponse copyWith(
          void Function(InspectQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as InspectQuestionResponse))
          as InspectQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InspectQuestionResponse() / InspectQuestionResponse.new instead')
  static InspectQuestionResponse create() => InspectQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => InspectQuestionResponse._();
  @$core.override
  InspectQuestionResponse createEmptyInstance() => InspectQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static InspectQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InspectQuestionResponse>(
          InspectQuestionResponse.$_createMessage);
  static InspectQuestionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SenderRecord get record => $_getN(0);
  @$pb.TagNumber(1)
  set record(SenderRecord value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRecord() => $_has(0);
  @$pb.TagNumber(1)
  void clearRecord() => $_clearField(1);
  @$pb.TagNumber(1)
  SenderRecord ensureRecord() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Image get image => $_getN(2);
  @$pb.TagNumber(3)
  set image($0.Image value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasImage() => $_has(2);
  @$pb.TagNumber(3)
  void clearImage() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Image ensureImage() => $_ensure(2);

  @$pb.TagNumber(4)
  QuestionFolder get folder => $_getN(3);
  @$pb.TagNumber(4)
  set folder(QuestionFolder value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasFolder() => $_has(3);
  @$pb.TagNumber(4)
  void clearFolder() => $_clearField(4);

  @$pb.TagNumber(5)
  Answer get answer => $_getN(4);
  @$pb.TagNumber(5)
  set answer(Answer value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAnswer() => $_has(4);
  @$pb.TagNumber(5)
  void clearAnswer() => $_clearField(5);
  @$pb.TagNumber(5)
  Answer ensureAnswer() => $_ensure(4);

  /// Set when the question was deleted, withdrawn or taken down.
  @$pb.TagNumber(6)
  $1.Timestamp get removedAt => $_getN(5);
  @$pb.TagNumber(6)
  set removedAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasRemovedAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearRemovedAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureRemovedAt() => $_ensure(5);
}

class InspectPromptResponseRequest extends $pb.GeneratedMessage {
  factory InspectPromptResponseRequest({
    $core.String? responseId,
  }) {
    final result = InspectPromptResponseRequest._();
    if (responseId != null) result.responseId = responseId;
    return result;
  }

  InspectPromptResponseRequest._();

  factory InspectPromptResponseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectPromptResponseRequest()..mergeFromBuffer(data, registry);
  factory InspectPromptResponseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectPromptResponseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InspectPromptResponseRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InspectPromptResponseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'responseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectPromptResponseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectPromptResponseRequest copyWith(
          void Function(InspectPromptResponseRequest) updates) =>
      super.copyWith(
              (message) => updates(message as InspectPromptResponseRequest))
          as InspectPromptResponseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InspectPromptResponseRequest() / InspectPromptResponseRequest.new instead')
  static InspectPromptResponseRequest create() =>
      InspectPromptResponseRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      InspectPromptResponseRequest._();
  @$core.override
  InspectPromptResponseRequest createEmptyInstance() =>
      InspectPromptResponseRequest._();
  @$core.pragma('dart2js:noInline')
  static InspectPromptResponseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InspectPromptResponseRequest>(
          InspectPromptResponseRequest.$_createMessage);
  static InspectPromptResponseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get responseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set responseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasResponseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponseId() => $_clearField(1);
}

class InspectPromptResponseResponse extends $pb.GeneratedMessage {
  factory InspectPromptResponseResponse({
    SenderRecord? record,
    $core.String? text,
    $core.String? promptId,
    $core.String? promptText,
    $core.bool? published,
    $core.bool? held,
    $1.Timestamp? removedAt,
    $0.Image? image,
  }) {
    final result = InspectPromptResponseResponse._();
    if (record != null) result.record = record;
    if (text != null) result.text = text;
    if (promptId != null) result.promptId = promptId;
    if (promptText != null) result.promptText = promptText;
    if (published != null) result.published = published;
    if (held != null) result.held = held;
    if (removedAt != null) result.removedAt = removedAt;
    if (image != null) result.image = image;
    return result;
  }

  InspectPromptResponseResponse._();

  factory InspectPromptResponseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectPromptResponseResponse()..mergeFromBuffer(data, registry);
  factory InspectPromptResponseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectPromptResponseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InspectPromptResponseResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InspectPromptResponseResponse.$_createMessage)
    ..aOM<SenderRecord>(1, _omitFieldNames ? '' : 'record',
        subBuilder: SenderRecord.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'text')
    ..aOS(3, _omitFieldNames ? '' : 'promptId')
    ..aOS(4, _omitFieldNames ? '' : 'promptText')
    ..aOB(5, _omitFieldNames ? '' : 'published')
    ..aOB(6, _omitFieldNames ? '' : 'held')
    ..aOM<$1.Timestamp>(7, _omitFieldNames ? '' : 'removedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.Image>(8, _omitFieldNames ? '' : 'image',
        subBuilder: $0.Image.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectPromptResponseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectPromptResponseResponse copyWith(
          void Function(InspectPromptResponseResponse) updates) =>
      super.copyWith(
              (message) => updates(message as InspectPromptResponseResponse))
          as InspectPromptResponseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InspectPromptResponseResponse() / InspectPromptResponseResponse.new instead')
  static InspectPromptResponseResponse create() =>
      InspectPromptResponseResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      InspectPromptResponseResponse._();
  @$core.override
  InspectPromptResponseResponse createEmptyInstance() =>
      InspectPromptResponseResponse._();
  @$core.pragma('dart2js:noInline')
  static InspectPromptResponseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InspectPromptResponseResponse>(
          InspectPromptResponseResponse.$_createMessage);
  static InspectPromptResponseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SenderRecord get record => $_getN(0);
  @$pb.TagNumber(1)
  set record(SenderRecord value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRecord() => $_has(0);
  @$pb.TagNumber(1)
  void clearRecord() => $_clearField(1);
  @$pb.TagNumber(1)
  SenderRecord ensureRecord() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get text => $_getSZ(1);
  @$pb.TagNumber(2)
  set text($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasText() => $_has(1);
  @$pb.TagNumber(2)
  void clearText() => $_clearField(2);

  /// The prompt it answers.
  @$pb.TagNumber(3)
  $core.String get promptId => $_getSZ(2);
  @$pb.TagNumber(3)
  set promptId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPromptId() => $_has(2);
  @$pb.TagNumber(3)
  void clearPromptId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get promptText => $_getSZ(3);
  @$pb.TagNumber(4)
  set promptText($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPromptText() => $_has(3);
  @$pb.TagNumber(4)
  void clearPromptText() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.bool get published => $_getBF(4);
  @$pb.TagNumber(5)
  set published($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPublished() => $_has(4);
  @$pb.TagNumber(5)
  void clearPublished() => $_clearField(5);

  @$pb.TagNumber(6)
  $core.bool get held => $_getBF(5);
  @$pb.TagNumber(6)
  set held($core.bool value) => $_setBool(5, value);
  @$pb.TagNumber(6)
  $core.bool hasHeld() => $_has(5);
  @$pb.TagNumber(6)
  void clearHeld() => $_clearField(6);

  @$pb.TagNumber(7)
  $1.Timestamp get removedAt => $_getN(6);
  @$pb.TagNumber(7)
  set removedAt($1.Timestamp value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasRemovedAt() => $_has(6);
  @$pb.TagNumber(7)
  void clearRemovedAt() => $_clearField(7);
  @$pb.TagNumber(7)
  $1.Timestamp ensureRemovedAt() => $_ensure(6);

  @$pb.TagNumber(8)
  $0.Image get image => $_getN(7);
  @$pb.TagNumber(8)
  set image($0.Image value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasImage() => $_has(7);
  @$pb.TagNumber(8)
  void clearImage() => $_clearField(8);
  @$pb.TagNumber(8)
  $0.Image ensureImage() => $_ensure(7);
}

class InspectFlameRequest extends $pb.GeneratedMessage {
  factory InspectFlameRequest({
    $core.String? flameId,
  }) {
    final result = InspectFlameRequest._();
    if (flameId != null) result.flameId = flameId;
    return result;
  }

  InspectFlameRequest._();

  factory InspectFlameRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectFlameRequest()..mergeFromBuffer(data, registry);
  factory InspectFlameRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectFlameRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InspectFlameRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InspectFlameRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'flameId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectFlameRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectFlameRequest copyWith(void Function(InspectFlameRequest) updates) =>
      super.copyWith((message) => updates(message as InspectFlameRequest))
          as InspectFlameRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use InspectFlameRequest() / InspectFlameRequest.new instead')
  static InspectFlameRequest create() => InspectFlameRequest._();
  static $pb.GeneratedMessage $_createMessage() => InspectFlameRequest._();
  @$core.override
  InspectFlameRequest createEmptyInstance() => InspectFlameRequest._();
  @$core.pragma('dart2js:noInline')
  static InspectFlameRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InspectFlameRequest>(
          InspectFlameRequest.$_createMessage);
  static InspectFlameRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get flameId => $_getSZ(0);
  @$pb.TagNumber(1)
  set flameId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasFlameId() => $_has(0);
  @$pb.TagNumber(1)
  void clearFlameId() => $_clearField(1);
}

class InspectFlameResponse extends $pb.GeneratedMessage {
  factory InspectFlameResponse({
    SenderRecord? record,
    PollQuestion? question,
    $core.int? hintsBought,
  }) {
    final result = InspectFlameResponse._();
    if (record != null) result.record = record;
    if (question != null) result.question = question;
    if (hintsBought != null) result.hintsBought = hintsBought;
    return result;
  }

  InspectFlameResponse._();

  factory InspectFlameResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectFlameResponse()..mergeFromBuffer(data, registry);
  factory InspectFlameResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      InspectFlameResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'InspectFlameResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: InspectFlameResponse.$_createMessage)
    ..aOM<SenderRecord>(1, _omitFieldNames ? '' : 'record',
        subBuilder: SenderRecord.$_createMessage)
    ..aOM<PollQuestion>(2, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestion.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'hintsBought')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectFlameResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  InspectFlameResponse copyWith(void Function(InspectFlameResponse) updates) =>
      super.copyWith((message) => updates(message as InspectFlameResponse))
          as InspectFlameResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use InspectFlameResponse() / InspectFlameResponse.new instead')
  static InspectFlameResponse create() => InspectFlameResponse._();
  static $pb.GeneratedMessage $_createMessage() => InspectFlameResponse._();
  @$core.override
  InspectFlameResponse createEmptyInstance() => InspectFlameResponse._();
  @$core.pragma('dart2js:noInline')
  static InspectFlameResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<InspectFlameResponse>(
          InspectFlameResponse.$_createMessage);
  static InspectFlameResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SenderRecord get record => $_getN(0);
  @$pb.TagNumber(1)
  set record(SenderRecord value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasRecord() => $_has(0);
  @$pb.TagNumber(1)
  void clearRecord() => $_clearField(1);
  @$pb.TagNumber(1)
  SenderRecord ensureRecord() => $_ensure(0);

  @$pb.TagNumber(2)
  PollQuestion get question => $_getN(1);
  @$pb.TagNumber(2)
  set question(PollQuestion value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuestion() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuestion() => $_clearField(2);
  @$pb.TagNumber(2)
  PollQuestion ensureQuestion() => $_ensure(1);

  /// Hints the recipient bought.
  @$pb.TagNumber(3)
  $core.int get hintsBought => $_getIZ(2);
  @$pb.TagNumber(3)
  set hintsBought($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasHintsBought() => $_has(2);
  @$pb.TagNumber(3)
  void clearHintsBought() => $_clearField(3);
}

/// A bank question as staff see it.
class PollQuestionEntry extends $pb.GeneratedMessage {
  factory PollQuestionEntry({
    PollQuestion? question,
    $core.bool? enabled,
    $core.bool? builtIn,
    $fixnum.Int64? useCount,
    $1.Timestamp? createdAt,
  }) {
    final result = PollQuestionEntry._();
    if (question != null) result.question = question;
    if (enabled != null) result.enabled = enabled;
    if (builtIn != null) result.builtIn = builtIn;
    if (useCount != null) result.useCount = useCount;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  PollQuestionEntry._();

  factory PollQuestionEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollQuestionEntry()..mergeFromBuffer(data, registry);
  factory PollQuestionEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PollQuestionEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PollQuestionEntry',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: PollQuestionEntry.$_createMessage)
    ..aOM<PollQuestion>(1, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestion.$_createMessage)
    ..aOB(2, _omitFieldNames ? '' : 'enabled')
    ..aOB(3, _omitFieldNames ? '' : 'builtIn')
    ..aInt64(4, _omitFieldNames ? '' : 'useCount')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollQuestionEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PollQuestionEntry copyWith(void Function(PollQuestionEntry) updates) =>
      super.copyWith((message) => updates(message as PollQuestionEntry))
          as PollQuestionEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PollQuestionEntry() / PollQuestionEntry.new instead')
  static PollQuestionEntry create() => PollQuestionEntry._();
  static $pb.GeneratedMessage $_createMessage() => PollQuestionEntry._();
  @$core.override
  PollQuestionEntry createEmptyInstance() => PollQuestionEntry._();
  @$core.pragma('dart2js:noInline')
  static PollQuestionEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PollQuestionEntry>(
          PollQuestionEntry.$_createMessage);
  static PollQuestionEntry? _defaultInstance;

  @$pb.TagNumber(1)
  PollQuestion get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(PollQuestion value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  PollQuestion ensureQuestion() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.bool get enabled => $_getBF(1);
  @$pb.TagNumber(2)
  set enabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnabled() => $_clearField(2);

  /// Shipped with the server (true) or added by staff (false).
  @$pb.TagNumber(3)
  $core.bool get builtIn => $_getBF(2);
  @$pb.TagNumber(3)
  set builtIn($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasBuiltIn() => $_has(2);
  @$pb.TagNumber(3)
  void clearBuiltIn() => $_clearField(3);

  /// Flames sent with this question.
  @$pb.TagNumber(4)
  $fixnum.Int64 get useCount => $_getI64(3);
  @$pb.TagNumber(4)
  set useCount($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasUseCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearUseCount() => $_clearField(4);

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

class ListPollQuestionsRequest extends $pb.GeneratedMessage {
  factory ListPollQuestionsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListPollQuestionsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListPollQuestionsRequest._();

  factory ListPollQuestionsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollQuestionsRequest()..mergeFromBuffer(data, registry);
  factory ListPollQuestionsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollQuestionsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPollQuestionsRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPollQuestionsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollQuestionsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollQuestionsRequest copyWith(
          void Function(ListPollQuestionsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPollQuestionsRequest))
          as ListPollQuestionsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPollQuestionsRequest() / ListPollQuestionsRequest.new instead')
  static ListPollQuestionsRequest create() => ListPollQuestionsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPollQuestionsRequest._();
  @$core.override
  ListPollQuestionsRequest createEmptyInstance() =>
      ListPollQuestionsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPollQuestionsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPollQuestionsRequest>(
          ListPollQuestionsRequest.$_createMessage);
  static ListPollQuestionsRequest? _defaultInstance;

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
}

class ListPollQuestionsResponse extends $pb.GeneratedMessage {
  factory ListPollQuestionsResponse({
    $core.Iterable<PollQuestionEntry>? questions,
    $0.PageInfo? page,
  }) {
    final result = ListPollQuestionsResponse._();
    if (questions != null) result.questions.addAll(questions);
    if (page != null) result.page = page;
    return result;
  }

  ListPollQuestionsResponse._();

  factory ListPollQuestionsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollQuestionsResponse()..mergeFromBuffer(data, registry);
  factory ListPollQuestionsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPollQuestionsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPollQuestionsResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: ListPollQuestionsResponse.$_createMessage)
    ..pPM<PollQuestionEntry>(1, _omitFieldNames ? '' : 'questions',
        subBuilder: PollQuestionEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollQuestionsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPollQuestionsResponse copyWith(
          void Function(ListPollQuestionsResponse) updates) =>
      super.copyWith((message) => updates(message as ListPollQuestionsResponse))
          as ListPollQuestionsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPollQuestionsResponse() / ListPollQuestionsResponse.new instead')
  static ListPollQuestionsResponse create() => ListPollQuestionsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPollQuestionsResponse._();
  @$core.override
  ListPollQuestionsResponse createEmptyInstance() =>
      ListPollQuestionsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPollQuestionsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPollQuestionsResponse>(
          ListPollQuestionsResponse.$_createMessage);
  static ListPollQuestionsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PollQuestionEntry> get questions => $_getList(0);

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

class AddPollQuestionRequest extends $pb.GeneratedMessage {
  factory AddPollQuestionRequest({
    $0.LocalizedText? text,
    $core.String? emoji,
  }) {
    final result = AddPollQuestionRequest._();
    if (text != null) result.text = text;
    if (emoji != null) result.emoji = emoji;
    return result;
  }

  AddPollQuestionRequest._();

  factory AddPollQuestionRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPollQuestionRequest()..mergeFromBuffer(data, registry);
  factory AddPollQuestionRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPollQuestionRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddPollQuestionRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AddPollQuestionRequest.$_createMessage)
    ..aOM<$0.LocalizedText>(1, _omitFieldNames ? '' : 'text',
        subBuilder: $0.LocalizedText.$_createMessage)
    ..aOS(2, _omitFieldNames ? '' : 'emoji')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPollQuestionRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPollQuestionRequest copyWith(
          void Function(AddPollQuestionRequest) updates) =>
      super.copyWith((message) => updates(message as AddPollQuestionRequest))
          as AddPollQuestionRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddPollQuestionRequest() / AddPollQuestionRequest.new instead')
  static AddPollQuestionRequest create() => AddPollQuestionRequest._();
  static $pb.GeneratedMessage $_createMessage() => AddPollQuestionRequest._();
  @$core.override
  AddPollQuestionRequest createEmptyInstance() => AddPollQuestionRequest._();
  @$core.pragma('dart2js:noInline')
  static AddPollQuestionRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddPollQuestionRequest>(
          AddPollQuestionRequest.$_createMessage);
  static AddPollQuestionRequest? _defaultInstance;

  /// Both languages are required.
  @$pb.TagNumber(1)
  $0.LocalizedText get text => $_getN(0);
  @$pb.TagNumber(1)
  set text($0.LocalizedText value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasText() => $_has(0);
  @$pb.TagNumber(1)
  void clearText() => $_clearField(1);
  @$pb.TagNumber(1)
  $0.LocalizedText ensureText() => $_ensure(0);

  @$pb.TagNumber(2)
  $core.String get emoji => $_getSZ(1);
  @$pb.TagNumber(2)
  set emoji($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEmoji() => $_has(1);
  @$pb.TagNumber(2)
  void clearEmoji() => $_clearField(2);
}

class AddPollQuestionResponse extends $pb.GeneratedMessage {
  factory AddPollQuestionResponse({
    PollQuestionEntry? question,
  }) {
    final result = AddPollQuestionResponse._();
    if (question != null) result.question = question;
    return result;
  }

  AddPollQuestionResponse._();

  factory AddPollQuestionResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPollQuestionResponse()..mergeFromBuffer(data, registry);
  factory AddPollQuestionResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AddPollQuestionResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AddPollQuestionResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AddPollQuestionResponse.$_createMessage)
    ..aOM<PollQuestionEntry>(1, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestionEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPollQuestionResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AddPollQuestionResponse copyWith(
          void Function(AddPollQuestionResponse) updates) =>
      super.copyWith((message) => updates(message as AddPollQuestionResponse))
          as AddPollQuestionResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AddPollQuestionResponse() / AddPollQuestionResponse.new instead')
  static AddPollQuestionResponse create() => AddPollQuestionResponse._();
  static $pb.GeneratedMessage $_createMessage() => AddPollQuestionResponse._();
  @$core.override
  AddPollQuestionResponse createEmptyInstance() => AddPollQuestionResponse._();
  @$core.pragma('dart2js:noInline')
  static AddPollQuestionResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AddPollQuestionResponse>(
          AddPollQuestionResponse.$_createMessage);
  static AddPollQuestionResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PollQuestionEntry get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(PollQuestionEntry value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  PollQuestionEntry ensureQuestion() => $_ensure(0);
}

class SetPollQuestionEnabledRequest extends $pb.GeneratedMessage {
  factory SetPollQuestionEnabledRequest({
    $core.String? questionId,
    $core.bool? enabled,
  }) {
    final result = SetPollQuestionEnabledRequest._();
    if (questionId != null) result.questionId = questionId;
    if (enabled != null) result.enabled = enabled;
    return result;
  }

  SetPollQuestionEnabledRequest._();

  factory SetPollQuestionEnabledRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPollQuestionEnabledRequest()..mergeFromBuffer(data, registry);
  factory SetPollQuestionEnabledRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPollQuestionEnabledRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPollQuestionEnabledRequest',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SetPollQuestionEnabledRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'questionId')
    ..aOB(2, _omitFieldNames ? '' : 'enabled')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPollQuestionEnabledRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPollQuestionEnabledRequest copyWith(
          void Function(SetPollQuestionEnabledRequest) updates) =>
      super.copyWith(
              (message) => updates(message as SetPollQuestionEnabledRequest))
          as SetPollQuestionEnabledRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPollQuestionEnabledRequest() / SetPollQuestionEnabledRequest.new instead')
  static SetPollQuestionEnabledRequest create() =>
      SetPollQuestionEnabledRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetPollQuestionEnabledRequest._();
  @$core.override
  SetPollQuestionEnabledRequest createEmptyInstance() =>
      SetPollQuestionEnabledRequest._();
  @$core.pragma('dart2js:noInline')
  static SetPollQuestionEnabledRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPollQuestionEnabledRequest>(
          SetPollQuestionEnabledRequest.$_createMessage);
  static SetPollQuestionEnabledRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get questionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set questionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get enabled => $_getBF(1);
  @$pb.TagNumber(2)
  set enabled($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEnabled() => $_has(1);
  @$pb.TagNumber(2)
  void clearEnabled() => $_clearField(2);
}

class SetPollQuestionEnabledResponse extends $pb.GeneratedMessage {
  factory SetPollQuestionEnabledResponse({
    PollQuestionEntry? question,
  }) {
    final result = SetPollQuestionEnabledResponse._();
    if (question != null) result.question = question;
    return result;
  }

  SetPollQuestionEnabledResponse._();

  factory SetPollQuestionEnabledResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPollQuestionEnabledResponse()..mergeFromBuffer(data, registry);
  factory SetPollQuestionEnabledResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetPollQuestionEnabledResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetPollQuestionEnabledResponse',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: SetPollQuestionEnabledResponse.$_createMessage)
    ..aOM<PollQuestionEntry>(1, _omitFieldNames ? '' : 'question',
        subBuilder: PollQuestionEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPollQuestionEnabledResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetPollQuestionEnabledResponse copyWith(
          void Function(SetPollQuestionEnabledResponse) updates) =>
      super.copyWith(
              (message) => updates(message as SetPollQuestionEnabledResponse))
          as SetPollQuestionEnabledResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetPollQuestionEnabledResponse() / SetPollQuestionEnabledResponse.new instead')
  static SetPollQuestionEnabledResponse create() =>
      SetPollQuestionEnabledResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      SetPollQuestionEnabledResponse._();
  @$core.override
  SetPollQuestionEnabledResponse createEmptyInstance() =>
      SetPollQuestionEnabledResponse._();
  @$core.pragma('dart2js:noInline')
  static SetPollQuestionEnabledResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetPollQuestionEnabledResponse>(
          SetPollQuestionEnabledResponse.$_createMessage);
  static SetPollQuestionEnabledResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PollQuestionEntry get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(PollQuestionEntry value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  PollQuestionEntry ensureQuestion() => $_ensure(0);
}

enum AskEvent_Event {
  questionReceived,
  questionAnswered,
  flameReceived,
  promptResponseReceived,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event),
/// always to one user. Nothing here names an anonymous sender.
class AskEvent extends $pb.GeneratedMessage {
  factory AskEvent({
    QuestionReceived? questionReceived,
    QuestionAnswered? questionAnswered,
    FlameReceived? flameReceived,
    PromptResponseReceived? promptResponseReceived,
  }) {
    final result = AskEvent._();
    if (questionReceived != null) result.questionReceived = questionReceived;
    if (questionAnswered != null) result.questionAnswered = questionAnswered;
    if (flameReceived != null) result.flameReceived = flameReceived;
    if (promptResponseReceived != null)
      result.promptResponseReceived = promptResponseReceived;
    return result;
  }

  AskEvent._();

  factory AskEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AskEvent()..mergeFromBuffer(data, registry);
  factory AskEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AskEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, AskEvent_Event> _AskEvent_EventByTag = {
    1: AskEvent_Event.questionReceived,
    2: AskEvent_Event.questionAnswered,
    3: AskEvent_Event.flameReceived,
    4: AskEvent_Event.promptResponseReceived,
    0: AskEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AskEvent',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: AskEvent.$_createMessage)
    ..oo(0, [1, 2, 3, 4])
    ..aOM<QuestionReceived>(1, _omitFieldNames ? '' : 'questionReceived',
        subBuilder: QuestionReceived.$_createMessage)
    ..aOM<QuestionAnswered>(2, _omitFieldNames ? '' : 'questionAnswered',
        subBuilder: QuestionAnswered.$_createMessage)
    ..aOM<FlameReceived>(3, _omitFieldNames ? '' : 'flameReceived',
        subBuilder: FlameReceived.$_createMessage)
    ..aOM<PromptResponseReceived>(
        4, _omitFieldNames ? '' : 'promptResponseReceived',
        subBuilder: PromptResponseReceived.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AskEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AskEvent copyWith(void Function(AskEvent) updates) =>
      super.copyWith((message) => updates(message as AskEvent)) as AskEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AskEvent() / AskEvent.new instead')
  static AskEvent create() => AskEvent._();
  static $pb.GeneratedMessage $_createMessage() => AskEvent._();
  @$core.override
  AskEvent createEmptyInstance() => AskEvent._();
  @$core.pragma('dart2js:noInline')
  static AskEvent getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AskEvent>(AskEvent.$_createMessage);
  static AskEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  AskEvent_Event whichEvent() => _AskEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// A question arrived in the user's inbox.
  @$pb.TagNumber(1)
  QuestionReceived get questionReceived => $_getN(0);
  @$pb.TagNumber(1)
  set questionReceived(QuestionReceived value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestionReceived() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestionReceived() => $_clearField(1);
  @$pb.TagNumber(1)
  QuestionReceived ensureQuestionReceived() => $_ensure(0);

  /// A question the user sent was answered.
  @$pb.TagNumber(2)
  QuestionAnswered get questionAnswered => $_getN(1);
  @$pb.TagNumber(2)
  set questionAnswered(QuestionAnswered value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasQuestionAnswered() => $_has(1);
  @$pb.TagNumber(2)
  void clearQuestionAnswered() => $_clearField(2);
  @$pb.TagNumber(2)
  QuestionAnswered ensureQuestionAnswered() => $_ensure(1);

  /// A friend picked the user in a compliment poll.
  @$pb.TagNumber(3)
  FlameReceived get flameReceived => $_getN(2);
  @$pb.TagNumber(3)
  set flameReceived(FlameReceived value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasFlameReceived() => $_has(2);
  @$pb.TagNumber(3)
  void clearFlameReceived() => $_clearField(3);
  @$pb.TagNumber(3)
  FlameReceived ensureFlameReceived() => $_ensure(2);

  /// Someone responded to one of the user's prompts.
  @$pb.TagNumber(4)
  PromptResponseReceived get promptResponseReceived => $_getN(3);
  @$pb.TagNumber(4)
  set promptResponseReceived(PromptResponseReceived value) =>
      $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPromptResponseReceived() => $_has(3);
  @$pb.TagNumber(4)
  void clearPromptResponseReceived() => $_clearField(4);
  @$pb.TagNumber(4)
  PromptResponseReceived ensurePromptResponseReceived() => $_ensure(3);
}

class QuestionReceived extends $pb.GeneratedMessage {
  factory QuestionReceived({
    Question? question,
    InboxCounts? counts,
  }) {
    final result = QuestionReceived._();
    if (question != null) result.question = question;
    if (counts != null) result.counts = counts;
    return result;
  }

  QuestionReceived._();

  factory QuestionReceived.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionReceived()..mergeFromBuffer(data, registry);
  factory QuestionReceived.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionReceived()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuestionReceived',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: QuestionReceived.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..aOM<InboxCounts>(2, _omitFieldNames ? '' : 'counts',
        subBuilder: InboxCounts.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionReceived clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionReceived copyWith(void Function(QuestionReceived) updates) =>
      super.copyWith((message) => updates(message as QuestionReceived))
          as QuestionReceived;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuestionReceived() / QuestionReceived.new instead')
  static QuestionReceived create() => QuestionReceived._();
  static $pb.GeneratedMessage $_createMessage() => QuestionReceived._();
  @$core.override
  QuestionReceived createEmptyInstance() => QuestionReceived._();
  @$core.pragma('dart2js:noInline')
  static QuestionReceived getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<QuestionReceived>(
          QuestionReceived.$_createMessage);
  static QuestionReceived? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);

  @$pb.TagNumber(2)
  InboxCounts get counts => $_getN(1);
  @$pb.TagNumber(2)
  set counts(InboxCounts value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasCounts() => $_has(1);
  @$pb.TagNumber(2)
  void clearCounts() => $_clearField(2);
  @$pb.TagNumber(2)
  InboxCounts ensureCounts() => $_ensure(1);
}

class QuestionAnswered extends $pb.GeneratedMessage {
  factory QuestionAnswered({
    Question? question,
  }) {
    final result = QuestionAnswered._();
    if (question != null) result.question = question;
    return result;
  }

  QuestionAnswered._();

  factory QuestionAnswered.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionAnswered()..mergeFromBuffer(data, registry);
  factory QuestionAnswered.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      QuestionAnswered()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'QuestionAnswered',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: QuestionAnswered.$_createMessage)
    ..aOM<Question>(1, _omitFieldNames ? '' : 'question',
        subBuilder: Question.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionAnswered clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  QuestionAnswered copyWith(void Function(QuestionAnswered) updates) =>
      super.copyWith((message) => updates(message as QuestionAnswered))
          as QuestionAnswered;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use QuestionAnswered() / QuestionAnswered.new instead')
  static QuestionAnswered create() => QuestionAnswered._();
  static $pb.GeneratedMessage $_createMessage() => QuestionAnswered._();
  @$core.override
  QuestionAnswered createEmptyInstance() => QuestionAnswered._();
  @$core.pragma('dart2js:noInline')
  static QuestionAnswered getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<QuestionAnswered>(
          QuestionAnswered.$_createMessage);
  static QuestionAnswered? _defaultInstance;

  @$pb.TagNumber(1)
  Question get question => $_getN(0);
  @$pb.TagNumber(1)
  set question(Question value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasQuestion() => $_has(0);
  @$pb.TagNumber(1)
  void clearQuestion() => $_clearField(1);
  @$pb.TagNumber(1)
  Question ensureQuestion() => $_ensure(0);
}

class FlameReceived extends $pb.GeneratedMessage {
  factory FlameReceived({
    Flame? flame,
    $core.int? unseen,
  }) {
    final result = FlameReceived._();
    if (flame != null) result.flame = flame;
    if (unseen != null) result.unseen = unseen;
    return result;
  }

  FlameReceived._();

  factory FlameReceived.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FlameReceived()..mergeFromBuffer(data, registry);
  factory FlameReceived.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      FlameReceived()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'FlameReceived',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: FlameReceived.$_createMessage)
    ..aOM<Flame>(1, _omitFieldNames ? '' : 'flame',
        subBuilder: Flame.$_createMessage)
    ..aI(2, _omitFieldNames ? '' : 'unseen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FlameReceived clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  FlameReceived copyWith(void Function(FlameReceived) updates) =>
      super.copyWith((message) => updates(message as FlameReceived))
          as FlameReceived;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use FlameReceived() / FlameReceived.new instead')
  static FlameReceived create() => FlameReceived._();
  static $pb.GeneratedMessage $_createMessage() => FlameReceived._();
  @$core.override
  FlameReceived createEmptyInstance() => FlameReceived._();
  @$core.pragma('dart2js:noInline')
  static FlameReceived getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<FlameReceived>(
          FlameReceived.$_createMessage);
  static FlameReceived? _defaultInstance;

  @$pb.TagNumber(1)
  Flame get flame => $_getN(0);
  @$pb.TagNumber(1)
  set flame(Flame value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFlame() => $_has(0);
  @$pb.TagNumber(1)
  void clearFlame() => $_clearField(1);
  @$pb.TagNumber(1)
  Flame ensureFlame() => $_ensure(0);

  /// Flames still unseen, this one included.
  @$pb.TagNumber(2)
  $core.int get unseen => $_getIZ(1);
  @$pb.TagNumber(2)
  set unseen($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUnseen() => $_has(1);
  @$pb.TagNumber(2)
  void clearUnseen() => $_clearField(2);
}

class PromptResponseReceived extends $pb.GeneratedMessage {
  factory PromptResponseReceived({
    PromptResponse? response,
    Prompt? prompt,
  }) {
    final result = PromptResponseReceived._();
    if (response != null) result.response = response;
    if (prompt != null) result.prompt = prompt;
    return result;
  }

  PromptResponseReceived._();

  factory PromptResponseReceived.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PromptResponseReceived()..mergeFromBuffer(data, registry);
  factory PromptResponseReceived.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PromptResponseReceived()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PromptResponseReceived',
      package: const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.ask.v1'),
      createEmptyInstance: PromptResponseReceived.$_createMessage)
    ..aOM<PromptResponse>(1, _omitFieldNames ? '' : 'response',
        subBuilder: PromptResponse.$_createMessage)
    ..aOM<Prompt>(2, _omitFieldNames ? '' : 'prompt',
        subBuilder: Prompt.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PromptResponseReceived clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PromptResponseReceived copyWith(
          void Function(PromptResponseReceived) updates) =>
      super.copyWith((message) => updates(message as PromptResponseReceived))
          as PromptResponseReceived;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use PromptResponseReceived() / PromptResponseReceived.new instead')
  static PromptResponseReceived create() => PromptResponseReceived._();
  static $pb.GeneratedMessage $_createMessage() => PromptResponseReceived._();
  @$core.override
  PromptResponseReceived createEmptyInstance() => PromptResponseReceived._();
  @$core.pragma('dart2js:noInline')
  static PromptResponseReceived getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<PromptResponseReceived>(
          PromptResponseReceived.$_createMessage);
  static PromptResponseReceived? _defaultInstance;

  @$pb.TagNumber(1)
  PromptResponse get response => $_getN(0);
  @$pb.TagNumber(1)
  set response(PromptResponse value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasResponse() => $_has(0);
  @$pb.TagNumber(1)
  void clearResponse() => $_clearField(1);
  @$pb.TagNumber(1)
  PromptResponse ensureResponse() => $_ensure(0);

  /// The prompt with its updated counters.
  @$pb.TagNumber(2)
  Prompt get prompt => $_getN(1);
  @$pb.TagNumber(2)
  set prompt(Prompt value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPrompt() => $_has(1);
  @$pb.TagNumber(2)
  void clearPrompt() => $_clearField(2);
  @$pb.TagNumber(2)
  Prompt ensurePrompt() => $_ensure(1);
}

/// A user's question box: settings, asking, the owner's inbox, answers and
/// the public Q&A page.
class QuestionBoxServiceApi {
  final $pb.RpcClient _client;

  QuestionBoxServiceApi(this._client);

  /// The caller's settings for the box, the word filter and compliment polls.
  $async.Future<GetSettingsResponse> getSettings(
          $pb.ClientContext? ctx, GetSettingsRequest request) =>
      _client.invoke<GetSettingsResponse>(ctx, 'QuestionBoxService',
          'GetSettings', request, GetSettingsResponse());

  /// Changes the caller's settings; unset fields keep their value.
  /// Errors: BOX_PROMPT_INVALID (over 80 characters), AUDIENCE_INVALID,
  /// MUTED_WORDS_INVALID (over 100 words, or a word that is empty or over 30
  /// characters).
  $async.Future<UpdateSettingsResponse> updateSettings(
          $pb.ClientContext? ctx, UpdateSettingsRequest request) =>
      _client.invoke<UpdateSettingsResponse>(ctx, 'QuestionBoxService',
          'UpdateSettings', request, UpdateSettingsResponse());

  /// A user's box as the caller sees it. Public: guests see it too, but only
  /// signed-in users can ask.
  /// Errors: BOX_NOT_FOUND (no such user, or a block between the two).
  $async.Future<GetBoxResponse> getBox(
          $pb.ClientContext? ctx, GetBoxRequest request) =>
      _client.invoke<GetBoxResponse>(
          ctx, 'QuestionBoxService', 'GetBox', request, GetBoxResponse());

  /// Sends a question to a box. Anonymous unless `signed` is set. The
  /// response is the same whether the question reached the inbox, was held by
  /// the owner's word filter or was dropped because the owner blocked the
  /// sender.
  ///
  /// An image has to be a fresh upload, signed or not: the same upload on
  /// two questions would show that one person sent both.
  /// Errors: BOX_NOT_FOUND, BOX_CLOSED, CANNOT_ASK_SELF, FRIENDS_ONLY,
  /// SIGNED_NOT_ALLOWED, AUDIENCE_TOO_SMALL (an anonymous question to a
  /// friends-only box whose owner has fewer than three friends; a signed one
  /// is accepted), IMAGES_NOT_ALLOWED, IMAGE_ALREADY_USED, QUESTION_TEXT_INVALID
  /// (empty or over 300 characters), ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE,
  /// ASSET_NOT_IMAGE, ASSET_NOT_READY, RATE_LIMITED (the sender asks too
  /// much), BOX_BUSY (the box is receiving too many questions).
  $async.Future<AskQuestionResponse> askQuestion(
          $pb.ClientContext? ctx, AskQuestionRequest request) =>
      _client.invoke<AskQuestionResponse>(ctx, 'QuestionBoxService',
          'AskQuestion', request, AskQuestionResponse());

  /// Questions the caller sent, newest first, each WAITING or ANSWERED.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListAskedQuestionsResponse> listAskedQuestions(
          $pb.ClientContext? ctx, ListAskedQuestionsRequest request) =>
      _client.invoke<ListAskedQuestionsResponse>(ctx, 'QuestionBoxService',
          'ListAskedQuestions', request, ListAskedQuestionsResponse());

  /// Takes back a question the caller sent that has not been answered. It
  /// leaves the box; its recipient can still block whoever sent it and report
  /// it.
  /// Errors: QUESTION_NOT_FOUND, QUESTION_ALREADY_ANSWERED.
  $async.Future<WithdrawQuestionResponse> withdrawQuestion(
          $pb.ClientContext? ctx, WithdrawQuestionRequest request) =>
      _client.invoke<WithdrawQuestionResponse>(ctx, 'QuestionBoxService',
          'WithdrawQuestion', request, WithdrawQuestionResponse());

  /// The caller's inbox, one folder at a time, newest first.
  /// Errors: FOLDER_INVALID, INVALID_CURSOR.
  $async.Future<ListInboxResponse> listInbox(
          $pb.ClientContext? ctx, ListInboxRequest request) =>
      _client.invoke<ListInboxResponse>(
          ctx, 'QuestionBoxService', 'ListInbox', request, ListInboxResponse());

  /// How many questions wait in each folder of the caller's inbox.
  $async.Future<GetInboxCountsResponse> getInboxCounts(
          $pb.ClientContext? ctx, GetInboxCountsRequest request) =>
      _client.invoke<GetInboxCountsResponse>(ctx, 'QuestionBoxService',
          'GetInboxCounts', request, GetInboxCountsResponse());

  /// Marks questions of the caller's inbox as read: the listed ones, or every
  /// unread question when `all` is set.
  $async.Future<MarkQuestionsReadResponse> markQuestionsRead(
          $pb.ClientContext? ctx, MarkQuestionsReadRequest request) =>
      _client.invoke<MarkQuestionsReadResponse>(ctx, 'QuestionBoxService',
          'MarkQuestionsRead', request, MarkQuestionsReadResponse());

  /// Moves an unanswered question between the inbox and the archive, or
  /// releases a filtered one into the inbox.
  /// Errors: QUESTION_NOT_FOUND, FOLDER_INVALID (only INBOX and ARCHIVED can
  /// be chosen), QUESTION_ALREADY_ANSWERED.
  $async.Future<MoveQuestionResponse> moveQuestion(
          $pb.ClientContext? ctx, MoveQuestionRequest request) =>
      _client.invoke<MoveQuestionResponse>(ctx, 'QuestionBoxService',
          'MoveQuestion', request, MoveQuestionResponse());

  /// Deletes a question from the caller's box, with its answer. The sender
  /// keeps seeing it as waiting.
  /// Errors: QUESTION_NOT_FOUND.
  $async.Future<DeleteQuestionResponse> deleteQuestion(
          $pb.ClientContext? ctx, DeleteQuestionRequest request) =>
      _client.invoke<DeleteQuestionResponse>(ctx, 'QuestionBoxService',
          'DeleteQuestion', request, DeleteQuestionResponse());

  /// Answers a question of the caller's box. Needs text, an image or a stamp
  /// (an image and a stamp cannot be combined). PUBLIC and FRIENDS answers
  /// appear on the Q&A page; a PRIVATE one is only shown to the asker.
  /// Errors: QUESTION_NOT_FOUND, QUESTION_ALREADY_ANSWERED, ANSWER_EMPTY,
  /// ANSWER_TEXT_INVALID (over 1000 characters), ANSWER_ATTACHMENT_CONFLICT,
  /// AUDIENCE_INVALID, ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_IMAGE,
  /// ASSET_NOT_READY, STAMP_NOT_USABLE, RATE_LIMITED.
  $async.Future<AnswerQuestionResponse> answerQuestion(
          $pb.ClientContext? ctx, AnswerQuestionRequest request) =>
      _client.invoke<AnswerQuestionResponse>(ctx, 'QuestionBoxService',
          'AnswerQuestion', request, AnswerQuestionResponse());

  /// Edits the answer; unset fields keep their value.
  /// Errors: QUESTION_NOT_FOUND, QUESTION_NOT_ANSWERED, and those of
  /// AnswerQuestion.
  $async.Future<UpdateAnswerResponse> updateAnswer(
          $pb.ClientContext? ctx, UpdateAnswerRequest request) =>
      _client.invoke<UpdateAnswerResponse>(ctx, 'QuestionBoxService',
          'UpdateAnswer', request, UpdateAnswerResponse());

  /// Removes the answer; the question returns to the inbox.
  /// Errors: QUESTION_NOT_FOUND, QUESTION_NOT_ANSWERED.
  $async.Future<DeleteAnswerResponse> deleteAnswer(
          $pb.ClientContext? ctx, DeleteAnswerRequest request) =>
      _client.invoke<DeleteAnswerResponse>(ctx, 'QuestionBoxService',
          'DeleteAnswer', request, DeleteAnswerResponse());

  /// A user's Q&A page: their answered questions the caller may see, newest
  /// answer first. Public.
  /// Errors: BOX_NOT_FOUND, INVALID_CURSOR.
  $async.Future<ListAnswersResponse> listAnswers(
          $pb.ClientContext? ctx, ListAnswersRequest request) =>
      _client.invoke<ListAnswersResponse>(ctx, 'QuestionBoxService',
          'ListAnswers', request, ListAnswersResponse());

  /// One question with its answer: for the box owner, for the asker, and for
  /// anyone the answer's audience includes. Public.
  /// Errors: QUESTION_NOT_FOUND.
  $async.Future<GetQuestionResponse> getQuestion(
          $pb.ClientContext? ctx, GetQuestionRequest request) =>
      _client.invoke<GetQuestionResponse>(ctx, 'QuestionBoxService',
          'GetQuestion', request, GetQuestionResponse());

  /// Blocks whoever sent a question, a prompt response or a flame to the
  /// caller, without revealing who it is. Blocking the same item twice does
  /// nothing; blocking two items is two blocks, even when one person sent
  /// both (the list must not tell).
  /// Errors: BLOCK_TARGET_REQUIRED, BLOCK_TARGET_NOT_FOUND.
  $async.Future<BlockSenderResponse> blockSender(
          $pb.ClientContext? ctx, BlockSenderRequest request) =>
      _client.invoke<BlockSenderResponse>(ctx, 'QuestionBoxService',
          'BlockSender', request, BlockSenderResponse());

  /// The caller's sender blocks, newest first.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListSenderBlocksResponse> listSenderBlocks(
          $pb.ClientContext? ctx, ListSenderBlocksRequest request) =>
      _client.invoke<ListSenderBlocksResponse>(ctx, 'QuestionBoxService',
          'ListSenderBlocks', request, ListSenderBlocksResponse());

  /// Lifts one sender block.
  /// Errors: BLOCK_NOT_FOUND.
  $async.Future<UnblockSenderResponse> unblockSender(
          $pb.ClientContext? ctx, UnblockSenderRequest request) =>
      _client.invoke<UnblockSenderResponse>(ctx, 'QuestionBoxService',
          'UnblockSender', request, UnblockSenderResponse());
}

/// Prompts: the owner asks their friends something and collects anonymous or
/// signed responses, publishing the ones they like on the prompt's page.
class PromptServiceApi {
  final $pb.RpcClient _client;

  PromptServiceApi(this._client);

  /// Posts a prompt to the caller's friends. It closes by itself after
  /// `duration_seconds`.
  /// Errors: PROMPT_TEXT_INVALID (empty, over 100 characters, or an `emoji`
  /// that is not one), PROMPT_DURATION_INVALID (under 10 minutes or over 7
  /// days), TOO_MANY_OPEN_PROMPTS, RATE_LIMITED.
  $async.Future<CreatePromptResponse> createPrompt(
          $pb.ClientContext? ctx, CreatePromptRequest request) =>
      _client.invoke<CreatePromptResponse>(ctx, 'PromptService', 'CreatePrompt',
          request, CreatePromptResponse());

  /// Closes a prompt of the caller's early. Responses stay.
  /// Errors: PROMPT_NOT_FOUND.
  $async.Future<ClosePromptResponse> closePrompt(
          $pb.ClientContext? ctx, ClosePromptRequest request) =>
      _client.invoke<ClosePromptResponse>(
          ctx, 'PromptService', 'ClosePrompt', request, ClosePromptResponse());

  /// Deletes a prompt of the caller's with every response.
  /// Errors: PROMPT_NOT_FOUND.
  $async.Future<DeletePromptResponse> deletePrompt(
          $pb.ClientContext? ctx, DeletePromptRequest request) =>
      _client.invoke<DeletePromptResponse>(ctx, 'PromptService', 'DeletePrompt',
          request, DeletePromptResponse());

  /// A prompt's page: the prompt and its published responses. For the owner
  /// and their friends.
  /// Errors: PROMPT_NOT_FOUND.
  $async.Future<GetPromptResponse> getPrompt(
          $pb.ClientContext? ctx, GetPromptRequest request) =>
      _client.invoke<GetPromptResponse>(
          ctx, 'PromptService', 'GetPrompt', request, GetPromptResponse());

  /// A user's prompts, newest first: the caller's own, or a friend's. For
  /// someone who is not a friend the list is empty.
  /// Errors: USER_NOT_FOUND, INVALID_CURSOR.
  $async.Future<ListPromptsResponse> listPrompts(
          $pb.ClientContext? ctx, ListPromptsRequest request) =>
      _client.invoke<ListPromptsResponse>(
          ctx, 'PromptService', 'ListPrompts', request, ListPromptsResponse());

  /// Open prompts of the caller's friends, newest first.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListFriendPromptsResponse> listFriendPrompts(
          $pb.ClientContext? ctx, ListFriendPromptsRequest request) =>
      _client.invoke<ListFriendPromptsResponse>(ctx, 'PromptService',
          'ListFriendPrompts', request, ListFriendPromptsResponse());

  /// Responds to a friend's open prompt, once. Anonymous unless `signed`.
  /// The response is the same whether it was delivered, held by the owner's
  /// word filter or dropped because the owner blocked the sender. An image
  /// follows the rules of AskQuestion.
  /// Errors: PROMPT_NOT_FOUND, PROMPT_CLOSED, CANNOT_RESPOND_TO_OWN,
  /// ALREADY_RESPONDED, AUDIENCE_TOO_SMALL (an anonymous response to someone
  /// with fewer than three friends; a signed one is accepted),
  /// RESPONSE_TEXT_INVALID (empty or over 300 characters), IMAGES_NOT_ALLOWED,
  /// IMAGE_ALREADY_USED, ASSET_NOT_FOUND, ASSET_WRONG_PURPOSE, ASSET_NOT_IMAGE,
  /// ASSET_NOT_READY, RATE_LIMITED, BOX_BUSY.
  $async.Future<RespondToPromptResponse> respondToPrompt(
          $pb.ClientContext? ctx, RespondToPromptRequest request) =>
      _client.invoke<RespondToPromptResponse>(ctx, 'PromptService',
          'RespondToPrompt', request, RespondToPromptResponse());

  /// Responses to a prompt of the caller's, newest first. Listing RECEIVED
  /// responses marks the listed ones as seen.
  /// Errors: PROMPT_NOT_FOUND, RESPONSE_FILTER_INVALID, INVALID_CURSOR.
  $async.Future<ListPromptResponsesResponse> listPromptResponses(
          $pb.ClientContext? ctx, ListPromptResponsesRequest request) =>
      _client.invoke<ListPromptResponsesResponse>(ctx, 'PromptService',
          'ListPromptResponses', request, ListPromptResponsesResponse());

  /// Published responses of a prompt, as on its page, oldest publication
  /// last. For the owner and their friends.
  /// Errors: PROMPT_NOT_FOUND, INVALID_CURSOR.
  $async.Future<ListPublishedResponsesResponse> listPublishedResponses(
          $pb.ClientContext? ctx, ListPublishedResponsesRequest request) =>
      _client.invoke<ListPublishedResponsesResponse>(ctx, 'PromptService',
          'ListPublishedResponses', request, ListPublishedResponsesResponse());

  /// Publishes a response on the prompt's page, or takes it back. A response
  /// the word filter held has to be released first.
  /// Errors: RESPONSE_NOT_FOUND.
  $async.Future<SetResponsePublishedResponse> setResponsePublished(
          $pb.ClientContext? ctx, SetResponsePublishedRequest request) =>
      _client.invoke<SetResponsePublishedResponse>(ctx, 'PromptService',
          'SetResponsePublished', request, SetResponsePublishedResponse());

  /// Releases a response the word filter held.
  /// Errors: RESPONSE_NOT_FOUND.
  $async.Future<ReleaseResponseResponse> releaseResponse(
          $pb.ClientContext? ctx, ReleaseResponseRequest request) =>
      _client.invoke<ReleaseResponseResponse>(ctx, 'PromptService',
          'ReleaseResponse', request, ReleaseResponseResponse());

  /// Deletes a response to a prompt of the caller's. The responder keeps
  /// seeing it as sent.
  /// Errors: RESPONSE_NOT_FOUND.
  $async.Future<DeleteResponseResponse> deleteResponse(
          $pb.ClientContext? ctx, DeleteResponseRequest request) =>
      _client.invoke<DeleteResponseResponse>(ctx, 'PromptService',
          'DeleteResponse', request, DeleteResponseResponse());
}

/// Compliment polls: rounds of kind questions, each answered by picking one
/// of four friends. The picked friend receives an anonymous "flame".
class ComplimentServiceApi {
  final $pb.RpcClient _client;

  ComplimentServiceApi(this._client);

  /// The caller's current round: the poll to answer next, or when the next
  /// round opens. Starts a round when one is due.
  /// Errors: NOT_ENOUGH_FRIENDS (a poll needs four friends who take part and
  /// have at least three friends of their own, so that a flame does not point
  /// at its sender), POLLS_UNAVAILABLE (every question of the bank is
  /// switched off), RATE_LIMITED.
  $async.Future<GetRoundResponse> getRound(
          $pb.ClientContext? ctx, GetRoundRequest request) =>
      _client.invoke<GetRoundResponse>(
          ctx, 'ComplimentService', 'GetRound', request, GetRoundResponse());

  /// Picks one of the four friends shown: sends them a flame and moves on.
  /// Finishing the last poll completes the round and pays its reward.
  /// Errors: POLL_NOT_CURRENT (not the poll the round is on), CHOICE_INVALID
  /// (not one of the four shown, or no longer someone who can be picked),
  /// ROUND_NOT_ACTIVE, RATE_LIMITED.
  $async.Future<VoteResponse> vote(
          $pb.ClientContext? ctx, VoteRequest request) =>
      _client.invoke<VoteResponse>(
          ctx, 'ComplimentService', 'Vote', request, VoteResponse());

  /// Skips the current poll without picking anyone.
  /// Errors: POLL_NOT_CURRENT, ROUND_NOT_ACTIVE, RATE_LIMITED.
  $async.Future<SkipPollResponse> skipPoll(
          $pb.ClientContext? ctx, SkipPollRequest request) =>
      _client.invoke<SkipPollResponse>(
          ctx, 'ComplimentService', 'SkipPoll', request, SkipPollResponse());

  /// Shows other friends in the current poll: four others when there are
  /// that many, otherwise as many as there are next to some of the four
  /// shown now.
  /// Errors: POLL_NOT_CURRENT, ROUND_NOT_ACTIVE, NO_SHUFFLES_LEFT,
  /// NOT_ENOUGH_FRIENDS (there is nobody else to show), RATE_LIMITED.
  $async.Future<ShufflePollResponse> shufflePoll(
          $pb.ClientContext? ctx, ShufflePollRequest request) =>
      _client.invoke<ShufflePollResponse>(ctx, 'ComplimentService',
          'ShufflePoll', request, ShufflePollResponse());

  /// Flames the caller received, newest first.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListFlamesResponse> listFlames(
          $pb.ClientContext? ctx, ListFlamesRequest request) =>
      _client.invoke<ListFlamesResponse>(ctx, 'ComplimentService', 'ListFlames',
          request, ListFlamesResponse());

  /// The caller's flames in numbers: total, unseen, and the questions they
  /// were picked for most.
  $async.Future<GetFlameSummaryResponse> getFlameSummary(
          $pb.ClientContext? ctx, GetFlameSummaryRequest request) =>
      _client.invoke<GetFlameSummaryResponse>(ctx, 'ComplimentService',
          'GetFlameSummary', request, GetFlameSummaryResponse());

  /// Marks flames as seen: the listed ones, or all when `all` is set.
  $async.Future<MarkFlamesSeenResponse> markFlamesSeen(
          $pb.ClientContext? ctx, MarkFlamesSeenRequest request) =>
      _client.invoke<MarkFlamesSeenResponse>(ctx, 'ComplimentService',
          'MarkFlamesSeen', request, MarkFlamesSeenResponse());

  /// Buys the next hint about who sent a flame. The first hint is the first
  /// letter of their name, the second their school or how long the two have
  /// been friends; there is no third, and never a name (someone whose name
  /// is a single character gives the first letter of their handle instead).
  /// What a flame sells was fixed when the vote was cast and does not follow
  /// the sender's account afterwards. Repeating the call with the same
  /// `idempotency_key` charges once.
  /// Errors: FLAME_NOT_FOUND, HINTS_UNAVAILABLE (this flame sells no hints:
  /// its sender had them switched off when they voted), NO_MORE_HINTS,
  /// INSUFFICIENT_COINS, IDEMPOTENCY_KEY_INVALID, RATE_LIMITED.
  $async.Future<BuyHintResponse> buyHint(
          $pb.ClientContext? ctx, BuyHintRequest request) =>
      _client.invoke<BuyHintResponse>(
          ctx, 'ComplimentService', 'BuyHint', request, BuyHintResponse());

  /// This week's flame counts among the caller and their friends, most first.
  $async.Future<GetTopFlamesResponse> getTopFlames(
          $pb.ClientContext? ctx, GetTopFlamesRequest request) =>
      _client.invoke<GetTopFlamesResponse>(ctx, 'ComplimentService',
          'GetTopFlames', request, GetTopFlamesResponse());
}

/// Staff tools: who sent what, and the poll question bank.
class AskModerationServiceApi {
  final $pb.RpcClient _client;

  AskModerationServiceApi(this._client);

  /// A question with the account that sent it, for acting on a report.
  /// Role: moderator. Staff cannot look up what was sent to or by themselves.
  /// Errors: QUESTION_NOT_FOUND, CONFLICT_OF_INTEREST.
  $async.Future<InspectQuestionResponse> inspectQuestion(
          $pb.ClientContext? ctx, InspectQuestionRequest request) =>
      _client.invoke<InspectQuestionResponse>(ctx, 'AskModerationService',
          'InspectQuestion', request, InspectQuestionResponse());

  /// A prompt response with the account that sent it. Role: moderator.
  /// Errors: RESPONSE_NOT_FOUND, CONFLICT_OF_INTEREST.
  $async.Future<InspectPromptResponseResponse> inspectPromptResponse(
          $pb.ClientContext? ctx, InspectPromptResponseRequest request) =>
      _client.invoke<InspectPromptResponseResponse>(ctx, 'AskModerationService',
          'InspectPromptResponse', request, InspectPromptResponseResponse());

  /// A flame with the account that sent it. Role: moderator.
  /// Errors: FLAME_NOT_FOUND, CONFLICT_OF_INTEREST.
  $async.Future<InspectFlameResponse> inspectFlame(
          $pb.ClientContext? ctx, InspectFlameRequest request) =>
      _client.invoke<InspectFlameResponse>(ctx, 'AskModerationService',
          'InspectFlame', request, InspectFlameResponse());

  /// The whole question bank, disabled questions included. Role: moderator.
  /// Errors: INVALID_CURSOR.
  $async.Future<ListPollQuestionsResponse> listPollQuestions(
          $pb.ClientContext? ctx, ListPollQuestionsRequest request) =>
      _client.invoke<ListPollQuestionsResponse>(ctx, 'AskModerationService',
          'ListPollQuestions', request, ListPollQuestionsResponse());

  /// Adds a question to the bank. Role: admin.
  /// Errors: POLL_QUESTION_INVALID (a text is empty or over 80 characters).
  $async.Future<AddPollQuestionResponse> addPollQuestion(
          $pb.ClientContext? ctx, AddPollQuestionRequest request) =>
      _client.invoke<AddPollQuestionResponse>(ctx, 'AskModerationService',
          'AddPollQuestion', request, AddPollQuestionResponse());

  /// Enables or disables a question; disabled ones are no longer drawn.
  /// Role: admin.
  /// Errors: POLL_QUESTION_NOT_FOUND.
  $async.Future<SetPollQuestionEnabledResponse> setPollQuestionEnabled(
          $pb.ClientContext? ctx, SetPollQuestionEnabledRequest request) =>
      _client.invoke<SetPollQuestionEnabledResponse>(
          ctx,
          'AskModerationService',
          'SetPollQuestionEnabled',
          request,
          SetPollQuestionEnabledResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
