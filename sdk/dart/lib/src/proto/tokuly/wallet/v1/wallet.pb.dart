// This is a generated file - do not edit.
//
// Generated from tokuly/wallet/v1/wallet.proto.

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
import 'wallet.pbenum.dart';

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

export 'wallet.pbenum.dart';

/// A balance snapshot.
class Balance extends $pb.GeneratedMessage {
  factory Balance({
    $fixnum.Int64? coins,
    $fixnum.Int64? earnings,
    $fixnum.Int64? revision,
  }) {
    final result = Balance._();
    if (coins != null) result.coins = coins;
    if (earnings != null) result.earnings = earnings;
    if (revision != null) result.revision = revision;
    return result;
  }

  Balance._();

  factory Balance.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Balance()..mergeFromBuffer(data, registry);
  factory Balance.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Balance()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Balance',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: Balance.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'coins')
    ..aInt64(2, _omitFieldNames ? '' : 'earnings')
    ..aInt64(3, _omitFieldNames ? '' : 'revision')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Balance clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Balance copyWith(void Function(Balance) updates) =>
      super.copyWith((message) => updates(message as Balance)) as Balance;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Balance() / Balance.new instead')
  static Balance create() => Balance._();
  static $pb.GeneratedMessage $_createMessage() => Balance._();
  @$core.override
  Balance createEmptyInstance() => Balance._();
  @$core.pragma('dart2js:noInline')
  static Balance getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Balance>(Balance.$_createMessage);
  static Balance? _defaultInstance;

  /// Spendable coins.
  @$pb.TagNumber(1)
  $fixnum.Int64 get coins => $_getI64(0);
  @$pb.TagNumber(1)
  set coins($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCoins() => $_has(0);
  @$pb.TagNumber(1)
  void clearCoins() => $_clearField(1);

  /// Coins earned from other users; payable out, not spendable.
  @$pb.TagNumber(2)
  $fixnum.Int64 get earnings => $_getI64(1);
  @$pb.TagNumber(2)
  set earnings($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasEarnings() => $_has(1);
  @$pb.TagNumber(2)
  void clearEarnings() => $_clearField(2);

  /// Grows with every movement on the account. Snapshots reach a client over
  /// several paths (RPC responses, realtime pushes) and may arrive out of
  /// order: keep the one with the highest revision.
  @$pb.TagNumber(3)
  $fixnum.Int64 get revision => $_getI64(2);
  @$pb.TagNumber(3)
  set revision($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasRevision() => $_has(2);
  @$pb.TagNumber(3)
  void clearRevision() => $_clearField(3);
}

/// One line of the ledger history, from the point of view of the user whose
/// history it is.
class LedgerEntry extends $pb.GeneratedMessage {
  factory LedgerEntry({
    $core.String? id,
    EntryKind? kind,
    $core.String? reason,
    $core.String? description,
    $fixnum.Int64? coinsDelta,
    $fixnum.Int64? earningsDelta,
    $fixnum.Int64? amount,
    $fixnum.Int64? fee,
    $0.UserSummary? counterpart,
    $core.bool? refunded,
    $core.String? refundOfEntryId,
    $core.String? memoJson,
    $1.Timestamp? createdAt,
    $core.bool? counterpartHidden,
  }) {
    final result = LedgerEntry._();
    if (id != null) result.id = id;
    if (kind != null) result.kind = kind;
    if (reason != null) result.reason = reason;
    if (description != null) result.description = description;
    if (coinsDelta != null) result.coinsDelta = coinsDelta;
    if (earningsDelta != null) result.earningsDelta = earningsDelta;
    if (amount != null) result.amount = amount;
    if (fee != null) result.fee = fee;
    if (counterpart != null) result.counterpart = counterpart;
    if (refunded != null) result.refunded = refunded;
    if (refundOfEntryId != null) result.refundOfEntryId = refundOfEntryId;
    if (memoJson != null) result.memoJson = memoJson;
    if (createdAt != null) result.createdAt = createdAt;
    if (counterpartHidden != null) result.counterpartHidden = counterpartHidden;
    return result;
  }

  LedgerEntry._();

  factory LedgerEntry.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LedgerEntry()..mergeFromBuffer(data, registry);
  factory LedgerEntry.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      LedgerEntry()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'LedgerEntry',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: LedgerEntry.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<EntryKind>(2, _omitFieldNames ? '' : 'kind',
        enumValues: EntryKind.values)
    ..aOS(3, _omitFieldNames ? '' : 'reason')
    ..aOS(4, _omitFieldNames ? '' : 'description')
    ..aInt64(5, _omitFieldNames ? '' : 'coinsDelta')
    ..aInt64(6, _omitFieldNames ? '' : 'earningsDelta')
    ..aInt64(7, _omitFieldNames ? '' : 'amount')
    ..aInt64(8, _omitFieldNames ? '' : 'fee')
    ..aOM<$0.UserSummary>(9, _omitFieldNames ? '' : 'counterpart',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(10, _omitFieldNames ? '' : 'refunded')
    ..aOS(11, _omitFieldNames ? '' : 'refundOfEntryId')
    ..aOS(12, _omitFieldNames ? '' : 'memoJson')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOB(14, _omitFieldNames ? '' : 'counterpartHidden')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LedgerEntry clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  LedgerEntry copyWith(void Function(LedgerEntry) updates) =>
      super.copyWith((message) => updates(message as LedgerEntry))
          as LedgerEntry;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use LedgerEntry() / LedgerEntry.new instead')
  static LedgerEntry create() => LedgerEntry._();
  static $pb.GeneratedMessage $_createMessage() => LedgerEntry._();
  @$core.override
  LedgerEntry createEmptyInstance() => LedgerEntry._();
  @$core.pragma('dart2js:noInline')
  static LedgerEntry getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<LedgerEntry>(
          LedgerEntry.$_createMessage);
  static LedgerEntry? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  EntryKind get kind => $_getN(1);
  @$pb.TagNumber(2)
  set kind(EntryKind value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasKind() => $_has(1);
  @$pb.TagNumber(2)
  void clearKind() => $_clearField(2);

  /// What the movement was for, as named by the domain that made it. Dotted
  /// lowercase: `purchase`, `daily_bonus`, `live.gift`, `stamp.pack`, `payout`,
  /// `payout.rejected`, `payout.cancelled`, `adjustment`, ... New reasons can
  /// appear at any time; fall back to `description`.
  @$pb.TagNumber(3)
  $core.String get reason => $_getSZ(2);
  @$pb.TagNumber(3)
  set reason($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasReason() => $_has(2);
  @$pb.TagNumber(3)
  void clearReason() => $_clearField(3);

  /// Ready-to-show text for the history list in the viewer's language, e.g.
  /// "ライブギフトを送りました".
  @$pb.TagNumber(4)
  $core.String get description => $_getSZ(3);
  @$pb.TagNumber(4)
  set description($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDescription() => $_has(3);
  @$pb.TagNumber(4)
  void clearDescription() => $_clearField(4);

  /// Signed change of this user's spendable coins (0 when untouched).
  @$pb.TagNumber(5)
  $fixnum.Int64 get coinsDelta => $_getI64(4);
  @$pb.TagNumber(5)
  set coinsDelta($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCoinsDelta() => $_has(4);
  @$pb.TagNumber(5)
  void clearCoinsDelta() => $_clearField(5);

  /// Signed change of this user's earnings (0 when untouched).
  @$pb.TagNumber(6)
  $fixnum.Int64 get earningsDelta => $_getI64(5);
  @$pb.TagNumber(6)
  set earningsDelta($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasEarningsDelta() => $_has(5);
  @$pb.TagNumber(6)
  void clearEarningsDelta() => $_clearField(6);

  /// The full amount moved, before any platform fee.
  @$pb.TagNumber(7)
  $fixnum.Int64 get amount => $_getI64(6);
  @$pb.TagNumber(7)
  set amount($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasAmount() => $_has(6);
  @$pb.TagNumber(7)
  void clearAmount() => $_clearField(7);

  /// Platform fee withheld from `amount` on transfers.
  @$pb.TagNumber(8)
  $fixnum.Int64 get fee => $_getI64(7);
  @$pb.TagNumber(8)
  set fee($fixnum.Int64 value) => $_setInt64(7, value);
  @$pb.TagNumber(8)
  $core.bool hasFee() => $_has(7);
  @$pb.TagNumber(8)
  void clearFee() => $_clearField(8);

  /// The other user of a transfer or its refund. Unset for movements between
  /// the user and the platform, and when the other account was deleted.
  @$pb.TagNumber(9)
  $0.UserSummary get counterpart => $_getN(8);
  @$pb.TagNumber(9)
  set counterpart($0.UserSummary value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasCounterpart() => $_has(8);
  @$pb.TagNumber(9)
  void clearCounterpart() => $_clearField(9);
  @$pb.TagNumber(9)
  $0.UserSummary ensureCounterpart() => $_ensure(8);

  /// This entry was reversed later.
  @$pb.TagNumber(10)
  $core.bool get refunded => $_getBF(9);
  @$pb.TagNumber(10)
  set refunded($core.bool value) => $_setBool(9, value);
  @$pb.TagNumber(10)
  $core.bool hasRefunded() => $_has(9);
  @$pb.TagNumber(10)
  void clearRefunded() => $_clearField(10);

  /// For refunds: the entry that was reversed.
  @$pb.TagNumber(11)
  $core.String get refundOfEntryId => $_getSZ(10);
  @$pb.TagNumber(11)
  set refundOfEntryId($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasRefundOfEntryId() => $_has(10);
  @$pb.TagNumber(11)
  void clearRefundOfEntryId() => $_clearField(11);

  /// Context attached by the domain that made the movement, as a JSON object
  /// (IDs for deep links such as the stream of a gift). "{}" when there is none.
  @$pb.TagNumber(12)
  $core.String get memoJson => $_getSZ(11);
  @$pb.TagNumber(12)
  set memoJson($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasMemoJson() => $_has(11);
  @$pb.TagNumber(12)
  void clearMemoJson() => $_clearField(12);

  @$pb.TagNumber(13)
  $1.Timestamp get createdAt => $_getN(12);
  @$pb.TagNumber(13)
  set createdAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasCreatedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearCreatedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureCreatedAt() => $_ensure(12);

  /// The other side of this movement is not shown to this user (`counterpart`
  /// is unset): what was paid is a channel, not an account. `memo_json` says
  /// which (`channel_id`), and clients show that instead. In the staff view
  /// (WalletAdminService.ListUserLedgerEntries) `counterpart` is set all the
  /// same, and this flag says that the account's owner does not see it.
  @$pb.TagNumber(14)
  $core.bool get counterpartHidden => $_getBF(13);
  @$pb.TagNumber(14)
  set counterpartHidden($core.bool value) => $_setBool(13, value);
  @$pb.TagNumber(14)
  $core.bool hasCounterpartHidden() => $_has(13);
  @$pb.TagNumber(14)
  void clearCounterpartHidden() => $_clearField(14);
}

class GetBalanceRequest extends $pb.GeneratedMessage {
  factory GetBalanceRequest() => GetBalanceRequest._();

  GetBalanceRequest._();

  factory GetBalanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBalanceRequest()..mergeFromBuffer(data, registry);
  factory GetBalanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBalanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBalanceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetBalanceRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBalanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBalanceRequest copyWith(void Function(GetBalanceRequest) updates) =>
      super.copyWith((message) => updates(message as GetBalanceRequest))
          as GetBalanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBalanceRequest() / GetBalanceRequest.new instead')
  static GetBalanceRequest create() => GetBalanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetBalanceRequest._();
  @$core.override
  GetBalanceRequest createEmptyInstance() => GetBalanceRequest._();
  @$core.pragma('dart2js:noInline')
  static GetBalanceRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<GetBalanceRequest>(
          GetBalanceRequest.$_createMessage);
  static GetBalanceRequest? _defaultInstance;
}

class GetBalanceResponse extends $pb.GeneratedMessage {
  factory GetBalanceResponse({
    Balance? balance,
  }) {
    final result = GetBalanceResponse._();
    if (balance != null) result.balance = balance;
    return result;
  }

  GetBalanceResponse._();

  factory GetBalanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBalanceResponse()..mergeFromBuffer(data, registry);
  factory GetBalanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetBalanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetBalanceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetBalanceResponse.$_createMessage)
    ..aOM<Balance>(1, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBalanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetBalanceResponse copyWith(void Function(GetBalanceResponse) updates) =>
      super.copyWith((message) => updates(message as GetBalanceResponse))
          as GetBalanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetBalanceResponse() / GetBalanceResponse.new instead')
  static GetBalanceResponse create() => GetBalanceResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetBalanceResponse._();
  @$core.override
  GetBalanceResponse createEmptyInstance() => GetBalanceResponse._();
  @$core.pragma('dart2js:noInline')
  static GetBalanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetBalanceResponse>(
          GetBalanceResponse.$_createMessage);
  static GetBalanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Balance get balance => $_getN(0);
  @$pb.TagNumber(1)
  set balance(Balance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBalance() => $_has(0);
  @$pb.TagNumber(1)
  void clearBalance() => $_clearField(1);
  @$pb.TagNumber(1)
  Balance ensureBalance() => $_ensure(0);
}

class ListLedgerEntriesRequest extends $pb.GeneratedMessage {
  factory ListLedgerEntriesRequest({
    LedgerAccount? account,
    $0.PageRequest? page,
  }) {
    final result = ListLedgerEntriesRequest._();
    if (account != null) result.account = account;
    if (page != null) result.page = page;
    return result;
  }

  ListLedgerEntriesRequest._();

  factory ListLedgerEntriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLedgerEntriesRequest()..mergeFromBuffer(data, registry);
  factory ListLedgerEntriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLedgerEntriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLedgerEntriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListLedgerEntriesRequest.$_createMessage)
    ..aE<LedgerAccount>(1, _omitFieldNames ? '' : 'account',
        enumValues: LedgerAccount.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLedgerEntriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLedgerEntriesRequest copyWith(
          void Function(ListLedgerEntriesRequest) updates) =>
      super.copyWith((message) => updates(message as ListLedgerEntriesRequest))
          as ListLedgerEntriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLedgerEntriesRequest() / ListLedgerEntriesRequest.new instead')
  static ListLedgerEntriesRequest create() => ListLedgerEntriesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListLedgerEntriesRequest._();
  @$core.override
  ListLedgerEntriesRequest createEmptyInstance() =>
      ListLedgerEntriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListLedgerEntriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLedgerEntriesRequest>(
          ListLedgerEntriesRequest.$_createMessage);
  static ListLedgerEntriesRequest? _defaultInstance;

  /// Only entries that touched this balance; unspecified = both.
  @$pb.TagNumber(1)
  LedgerAccount get account => $_getN(0);
  @$pb.TagNumber(1)
  set account(LedgerAccount value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAccount() => $_has(0);
  @$pb.TagNumber(1)
  void clearAccount() => $_clearField(1);

  /// Maximum 100 per page.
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

class ListLedgerEntriesResponse extends $pb.GeneratedMessage {
  factory ListLedgerEntriesResponse({
    $core.Iterable<LedgerEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = ListLedgerEntriesResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  ListLedgerEntriesResponse._();

  factory ListLedgerEntriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLedgerEntriesResponse()..mergeFromBuffer(data, registry);
  factory ListLedgerEntriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListLedgerEntriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListLedgerEntriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListLedgerEntriesResponse.$_createMessage)
    ..pPM<LedgerEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: LedgerEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLedgerEntriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListLedgerEntriesResponse copyWith(
          void Function(ListLedgerEntriesResponse) updates) =>
      super.copyWith((message) => updates(message as ListLedgerEntriesResponse))
          as ListLedgerEntriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListLedgerEntriesResponse() / ListLedgerEntriesResponse.new instead')
  static ListLedgerEntriesResponse create() => ListLedgerEntriesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListLedgerEntriesResponse._();
  @$core.override
  ListLedgerEntriesResponse createEmptyInstance() =>
      ListLedgerEntriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListLedgerEntriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListLedgerEntriesResponse>(
          ListLedgerEntriesResponse.$_createMessage);
  static ListLedgerEntriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<LedgerEntry> get entries => $_getList(0);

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

/// A bundle of coins sold for money.
class CoinPackage extends $pb.GeneratedMessage {
  factory CoinPackage({
    $core.String? id,
    $core.String? sku,
    $fixnum.Int64? coins,
    $fixnum.Int64? bonusCoins,
    $fixnum.Int64? priceMinor,
    $core.String? currency,
    PackageBadge? badge,
    $core.int? sortOrder,
    $core.bool? active,
    $1.Timestamp? availableFrom,
    $1.Timestamp? availableUntil,
  }) {
    final result = CoinPackage._();
    if (id != null) result.id = id;
    if (sku != null) result.sku = sku;
    if (coins != null) result.coins = coins;
    if (bonusCoins != null) result.bonusCoins = bonusCoins;
    if (priceMinor != null) result.priceMinor = priceMinor;
    if (currency != null) result.currency = currency;
    if (badge != null) result.badge = badge;
    if (sortOrder != null) result.sortOrder = sortOrder;
    if (active != null) result.active = active;
    if (availableFrom != null) result.availableFrom = availableFrom;
    if (availableUntil != null) result.availableUntil = availableUntil;
    return result;
  }

  CoinPackage._();

  factory CoinPackage.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CoinPackage()..mergeFromBuffer(data, registry);
  factory CoinPackage.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CoinPackage()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CoinPackage',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: CoinPackage.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOS(2, _omitFieldNames ? '' : 'sku')
    ..aInt64(3, _omitFieldNames ? '' : 'coins')
    ..aInt64(4, _omitFieldNames ? '' : 'bonusCoins')
    ..aInt64(5, _omitFieldNames ? '' : 'priceMinor')
    ..aOS(6, _omitFieldNames ? '' : 'currency')
    ..aE<PackageBadge>(7, _omitFieldNames ? '' : 'badge',
        enumValues: PackageBadge.values)
    ..aI(8, _omitFieldNames ? '' : 'sortOrder')
    ..aOB(9, _omitFieldNames ? '' : 'active')
    ..aOM<$1.Timestamp>(10, _omitFieldNames ? '' : 'availableFrom',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'availableUntil',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CoinPackage clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CoinPackage copyWith(void Function(CoinPackage) updates) =>
      super.copyWith((message) => updates(message as CoinPackage))
          as CoinPackage;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use CoinPackage() / CoinPackage.new instead')
  static CoinPackage create() => CoinPackage._();
  static $pb.GeneratedMessage $_createMessage() => CoinPackage._();
  @$core.override
  CoinPackage createEmptyInstance() => CoinPackage._();
  @$core.pragma('dart2js:noInline')
  static CoinPackage getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<CoinPackage>(
          CoinPackage.$_createMessage);
  static CoinPackage? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Stable identifier, also used as the product ID at payment providers,
  /// e.g. "coins_1000". Lowercase letters, digits, `_`, `-`, `.`; 3-64 chars.
  @$pb.TagNumber(2)
  $core.String get sku => $_getSZ(1);
  @$pb.TagNumber(2)
  set sku($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasSku() => $_has(1);
  @$pb.TagNumber(2)
  void clearSku() => $_clearField(2);

  /// Coins bought.
  @$pb.TagNumber(3)
  $fixnum.Int64 get coins => $_getI64(2);
  @$pb.TagNumber(3)
  set coins($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCoins() => $_has(2);
  @$pb.TagNumber(3)
  void clearCoins() => $_clearField(3);

  /// Extra coins given on top ("+80 ボーナス").
  @$pb.TagNumber(4)
  $fixnum.Int64 get bonusCoins => $_getI64(3);
  @$pb.TagNumber(4)
  set bonusCoins($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasBonusCoins() => $_has(3);
  @$pb.TagNumber(4)
  void clearBonusCoins() => $_clearField(4);

  /// Price in the minor unit of `currency`.
  @$pb.TagNumber(5)
  $fixnum.Int64 get priceMinor => $_getI64(4);
  @$pb.TagNumber(5)
  set priceMinor($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasPriceMinor() => $_has(4);
  @$pb.TagNumber(5)
  void clearPriceMinor() => $_clearField(5);

  /// ISO 4217 code, e.g. "JPY".
  @$pb.TagNumber(6)
  $core.String get currency => $_getSZ(5);
  @$pb.TagNumber(6)
  set currency($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasCurrency() => $_has(5);
  @$pb.TagNumber(6)
  void clearCurrency() => $_clearField(6);

  @$pb.TagNumber(7)
  PackageBadge get badge => $_getN(6);
  @$pb.TagNumber(7)
  set badge(PackageBadge value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasBadge() => $_has(6);
  @$pb.TagNumber(7)
  void clearBadge() => $_clearField(7);

  /// Position in the shop (ascending).
  @$pb.TagNumber(8)
  $core.int get sortOrder => $_getIZ(7);
  @$pb.TagNumber(8)
  set sortOrder($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasSortOrder() => $_has(7);
  @$pb.TagNumber(8)
  void clearSortOrder() => $_clearField(8);

  /// False hides the package from the shop; existing purchases are unaffected.
  @$pb.TagNumber(9)
  $core.bool get active => $_getBF(8);
  @$pb.TagNumber(9)
  set active($core.bool value) => $_setBool(8, value);
  @$pb.TagNumber(9)
  $core.bool hasActive() => $_has(8);
  @$pb.TagNumber(9)
  void clearActive() => $_clearField(9);

  /// Limited-time packages: the sale window. Unset bounds are open.
  @$pb.TagNumber(10)
  $1.Timestamp get availableFrom => $_getN(9);
  @$pb.TagNumber(10)
  set availableFrom($1.Timestamp value) => $_setField(10, value);
  @$pb.TagNumber(10)
  $core.bool hasAvailableFrom() => $_has(9);
  @$pb.TagNumber(10)
  void clearAvailableFrom() => $_clearField(10);
  @$pb.TagNumber(10)
  $1.Timestamp ensureAvailableFrom() => $_ensure(9);

  @$pb.TagNumber(11)
  $1.Timestamp get availableUntil => $_getN(10);
  @$pb.TagNumber(11)
  set availableUntil($1.Timestamp value) => $_setField(11, value);
  @$pb.TagNumber(11)
  $core.bool hasAvailableUntil() => $_has(10);
  @$pb.TagNumber(11)
  void clearAvailableUntil() => $_clearField(11);
  @$pb.TagNumber(11)
  $1.Timestamp ensureAvailableUntil() => $_ensure(10);
}

/// One attempt to buy a coin package. Keeps a snapshot of the package as it
/// was sold, so later price changes do not rewrite history.
class Purchase extends $pb.GeneratedMessage {
  factory Purchase({
    $core.String? id,
    PurchaseStatus? status,
    $core.String? packageId,
    $core.String? sku,
    $fixnum.Int64? coins,
    $fixnum.Int64? bonusCoins,
    $fixnum.Int64? priceMinor,
    $core.String? currency,
    $core.String? provider,
    $core.String? checkoutUrl,
    $core.String? failureReason,
    $core.String? entryId,
    $1.Timestamp? createdAt,
    $1.Timestamp? completedAt,
    $1.Timestamp? expiresAt,
  }) {
    final result = Purchase._();
    if (id != null) result.id = id;
    if (status != null) result.status = status;
    if (packageId != null) result.packageId = packageId;
    if (sku != null) result.sku = sku;
    if (coins != null) result.coins = coins;
    if (bonusCoins != null) result.bonusCoins = bonusCoins;
    if (priceMinor != null) result.priceMinor = priceMinor;
    if (currency != null) result.currency = currency;
    if (provider != null) result.provider = provider;
    if (checkoutUrl != null) result.checkoutUrl = checkoutUrl;
    if (failureReason != null) result.failureReason = failureReason;
    if (entryId != null) result.entryId = entryId;
    if (createdAt != null) result.createdAt = createdAt;
    if (completedAt != null) result.completedAt = completedAt;
    if (expiresAt != null) result.expiresAt = expiresAt;
    return result;
  }

  Purchase._();

  factory Purchase.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Purchase()..mergeFromBuffer(data, registry);
  factory Purchase.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Purchase()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Purchase',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: Purchase.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<PurchaseStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: PurchaseStatus.values)
    ..aOS(3, _omitFieldNames ? '' : 'packageId')
    ..aOS(4, _omitFieldNames ? '' : 'sku')
    ..aInt64(5, _omitFieldNames ? '' : 'coins')
    ..aInt64(6, _omitFieldNames ? '' : 'bonusCoins')
    ..aInt64(7, _omitFieldNames ? '' : 'priceMinor')
    ..aOS(8, _omitFieldNames ? '' : 'currency')
    ..aOS(9, _omitFieldNames ? '' : 'provider')
    ..aOS(10, _omitFieldNames ? '' : 'checkoutUrl')
    ..aOS(11, _omitFieldNames ? '' : 'failureReason')
    ..aOS(12, _omitFieldNames ? '' : 'entryId')
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(14, _omitFieldNames ? '' : 'completedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(15, _omitFieldNames ? '' : 'expiresAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Purchase clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Purchase copyWith(void Function(Purchase) updates) =>
      super.copyWith((message) => updates(message as Purchase)) as Purchase;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Purchase() / Purchase.new instead')
  static Purchase create() => Purchase._();
  static $pb.GeneratedMessage $_createMessage() => Purchase._();
  @$core.override
  Purchase createEmptyInstance() => Purchase._();
  @$core.pragma('dart2js:noInline')
  static Purchase getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Purchase>(Purchase.$_createMessage);
  static Purchase? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  PurchaseStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(PurchaseStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get packageId => $_getSZ(2);
  @$pb.TagNumber(3)
  set packageId($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPackageId() => $_has(2);
  @$pb.TagNumber(3)
  void clearPackageId() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get sku => $_getSZ(3);
  @$pb.TagNumber(4)
  set sku($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSku() => $_has(3);
  @$pb.TagNumber(4)
  void clearSku() => $_clearField(4);

  @$pb.TagNumber(5)
  $fixnum.Int64 get coins => $_getI64(4);
  @$pb.TagNumber(5)
  set coins($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCoins() => $_has(4);
  @$pb.TagNumber(5)
  void clearCoins() => $_clearField(5);

  @$pb.TagNumber(6)
  $fixnum.Int64 get bonusCoins => $_getI64(5);
  @$pb.TagNumber(6)
  set bonusCoins($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasBonusCoins() => $_has(5);
  @$pb.TagNumber(6)
  void clearBonusCoins() => $_clearField(6);

  @$pb.TagNumber(7)
  $fixnum.Int64 get priceMinor => $_getI64(6);
  @$pb.TagNumber(7)
  set priceMinor($fixnum.Int64 value) => $_setInt64(6, value);
  @$pb.TagNumber(7)
  $core.bool hasPriceMinor() => $_has(6);
  @$pb.TagNumber(7)
  void clearPriceMinor() => $_clearField(7);

  @$pb.TagNumber(8)
  $core.String get currency => $_getSZ(7);
  @$pb.TagNumber(8)
  set currency($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasCurrency() => $_has(7);
  @$pb.TagNumber(8)
  void clearCurrency() => $_clearField(8);

  /// Name of the payment provider handling it, e.g. "development".
  @$pb.TagNumber(9)
  $core.String get provider => $_getSZ(8);
  @$pb.TagNumber(9)
  set provider($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasProvider() => $_has(8);
  @$pb.TagNumber(9)
  void clearProvider() => $_clearField(9);

  /// The provider's hosted checkout page to send the user to; empty when the
  /// provider has none (in-app purchase SDKs, instant settlement).
  @$pb.TagNumber(10)
  $core.String get checkoutUrl => $_getSZ(9);
  @$pb.TagNumber(10)
  set checkoutUrl($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasCheckoutUrl() => $_has(9);
  @$pb.TagNumber(10)
  void clearCheckoutUrl() => $_clearField(10);

  /// Provider's code for why it FAILED; empty otherwise.
  @$pb.TagNumber(11)
  $core.String get failureReason => $_getSZ(10);
  @$pb.TagNumber(11)
  set failureReason($core.String value) => $_setString(10, value);
  @$pb.TagNumber(11)
  $core.bool hasFailureReason() => $_has(10);
  @$pb.TagNumber(11)
  void clearFailureReason() => $_clearField(11);

  /// The ledger entry that granted the coins, once COMPLETED.
  @$pb.TagNumber(12)
  $core.String get entryId => $_getSZ(11);
  @$pb.TagNumber(12)
  set entryId($core.String value) => $_setString(11, value);
  @$pb.TagNumber(12)
  $core.bool hasEntryId() => $_has(11);
  @$pb.TagNumber(12)
  void clearEntryId() => $_clearField(12);

  @$pb.TagNumber(13)
  $1.Timestamp get createdAt => $_getN(12);
  @$pb.TagNumber(13)
  set createdAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasCreatedAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearCreatedAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensureCreatedAt() => $_ensure(12);

  @$pb.TagNumber(14)
  $1.Timestamp get completedAt => $_getN(13);
  @$pb.TagNumber(14)
  set completedAt($1.Timestamp value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasCompletedAt() => $_has(13);
  @$pb.TagNumber(14)
  void clearCompletedAt() => $_clearField(14);
  @$pb.TagNumber(14)
  $1.Timestamp ensureCompletedAt() => $_ensure(13);

  /// A PENDING purchase not paid by then becomes EXPIRED.
  @$pb.TagNumber(15)
  $1.Timestamp get expiresAt => $_getN(14);
  @$pb.TagNumber(15)
  set expiresAt($1.Timestamp value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasExpiresAt() => $_has(14);
  @$pb.TagNumber(15)
  void clearExpiresAt() => $_clearField(15);
  @$pb.TagNumber(15)
  $1.Timestamp ensureExpiresAt() => $_ensure(14);
}

class ListCoinPackagesRequest extends $pb.GeneratedMessage {
  factory ListCoinPackagesRequest() => ListCoinPackagesRequest._();

  ListCoinPackagesRequest._();

  factory ListCoinPackagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCoinPackagesRequest()..mergeFromBuffer(data, registry);
  factory ListCoinPackagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCoinPackagesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCoinPackagesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListCoinPackagesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCoinPackagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCoinPackagesRequest copyWith(
          void Function(ListCoinPackagesRequest) updates) =>
      super.copyWith((message) => updates(message as ListCoinPackagesRequest))
          as ListCoinPackagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCoinPackagesRequest() / ListCoinPackagesRequest.new instead')
  static ListCoinPackagesRequest create() => ListCoinPackagesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListCoinPackagesRequest._();
  @$core.override
  ListCoinPackagesRequest createEmptyInstance() => ListCoinPackagesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListCoinPackagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCoinPackagesRequest>(
          ListCoinPackagesRequest.$_createMessage);
  static ListCoinPackagesRequest? _defaultInstance;
}

class ListCoinPackagesResponse extends $pb.GeneratedMessage {
  factory ListCoinPackagesResponse({
    $core.Iterable<CoinPackage>? packages,
    $core.Iterable<$core.String>? providers,
  }) {
    final result = ListCoinPackagesResponse._();
    if (packages != null) result.packages.addAll(packages);
    if (providers != null) result.providers.addAll(providers);
    return result;
  }

  ListCoinPackagesResponse._();

  factory ListCoinPackagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCoinPackagesResponse()..mergeFromBuffer(data, registry);
  factory ListCoinPackagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListCoinPackagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListCoinPackagesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListCoinPackagesResponse.$_createMessage)
    ..pPM<CoinPackage>(1, _omitFieldNames ? '' : 'packages',
        subBuilder: CoinPackage.$_createMessage)
    ..pPS(2, _omitFieldNames ? '' : 'providers')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCoinPackagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListCoinPackagesResponse copyWith(
          void Function(ListCoinPackagesResponse) updates) =>
      super.copyWith((message) => updates(message as ListCoinPackagesResponse))
          as ListCoinPackagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListCoinPackagesResponse() / ListCoinPackagesResponse.new instead')
  static ListCoinPackagesResponse create() => ListCoinPackagesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListCoinPackagesResponse._();
  @$core.override
  ListCoinPackagesResponse createEmptyInstance() =>
      ListCoinPackagesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListCoinPackagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListCoinPackagesResponse>(
          ListCoinPackagesResponse.$_createMessage);
  static ListCoinPackagesResponse? _defaultInstance;

  /// On sale now, in shop order.
  @$pb.TagNumber(1)
  $pb.PbList<CoinPackage> get packages => $_getList(0);

  /// Enabled payment providers; the first is the default. Empty means coins
  /// cannot be bought on this server.
  @$pb.TagNumber(2)
  $pb.PbList<$core.String> get providers => $_getList(1);
}

class StartPurchaseRequest extends $pb.GeneratedMessage {
  factory StartPurchaseRequest({
    $core.String? packageId,
    $core.String? provider,
    $core.String? idempotencyKey,
  }) {
    final result = StartPurchaseRequest._();
    if (packageId != null) result.packageId = packageId;
    if (provider != null) result.provider = provider;
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    return result;
  }

  StartPurchaseRequest._();

  factory StartPurchaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPurchaseRequest()..mergeFromBuffer(data, registry);
  factory StartPurchaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPurchaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartPurchaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: StartPurchaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'packageId')
    ..aOS(2, _omitFieldNames ? '' : 'provider')
    ..aOS(3, _omitFieldNames ? '' : 'idempotencyKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPurchaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPurchaseRequest copyWith(void Function(StartPurchaseRequest) updates) =>
      super.copyWith((message) => updates(message as StartPurchaseRequest))
          as StartPurchaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartPurchaseRequest() / StartPurchaseRequest.new instead')
  static StartPurchaseRequest create() => StartPurchaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => StartPurchaseRequest._();
  @$core.override
  StartPurchaseRequest createEmptyInstance() => StartPurchaseRequest._();
  @$core.pragma('dart2js:noInline')
  static StartPurchaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartPurchaseRequest>(
          StartPurchaseRequest.$_createMessage);
  static StartPurchaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get packageId => $_getSZ(0);
  @$pb.TagNumber(1)
  set packageId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPackageId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackageId() => $_clearField(1);

  /// One of ListCoinPackagesResponse.providers; empty = the default provider.
  @$pb.TagNumber(2)
  $core.String get provider => $_getSZ(1);
  @$pb.TagNumber(2)
  set provider($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasProvider() => $_has(1);
  @$pb.TagNumber(2)
  void clearProvider() => $_clearField(2);

  /// Client-generated key (up to 200 chars) making retries safe: starting
  /// again with the same key returns the same purchase. Empty = no
  /// de-duplication.
  @$pb.TagNumber(3)
  $core.String get idempotencyKey => $_getSZ(2);
  @$pb.TagNumber(3)
  set idempotencyKey($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasIdempotencyKey() => $_has(2);
  @$pb.TagNumber(3)
  void clearIdempotencyKey() => $_clearField(3);
}

class StartPurchaseResponse extends $pb.GeneratedMessage {
  factory StartPurchaseResponse({
    Purchase? purchase,
    Balance? balance,
  }) {
    final result = StartPurchaseResponse._();
    if (purchase != null) result.purchase = purchase;
    if (balance != null) result.balance = balance;
    return result;
  }

  StartPurchaseResponse._();

  factory StartPurchaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPurchaseResponse()..mergeFromBuffer(data, registry);
  factory StartPurchaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      StartPurchaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'StartPurchaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: StartPurchaseResponse.$_createMessage)
    ..aOM<Purchase>(1, _omitFieldNames ? '' : 'purchase',
        subBuilder: Purchase.$_createMessage)
    ..aOM<Balance>(2, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPurchaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  StartPurchaseResponse copyWith(
          void Function(StartPurchaseResponse) updates) =>
      super.copyWith((message) => updates(message as StartPurchaseResponse))
          as StartPurchaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use StartPurchaseResponse() / StartPurchaseResponse.new instead')
  static StartPurchaseResponse create() => StartPurchaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => StartPurchaseResponse._();
  @$core.override
  StartPurchaseResponse createEmptyInstance() => StartPurchaseResponse._();
  @$core.pragma('dart2js:noInline')
  static StartPurchaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<StartPurchaseResponse>(
          StartPurchaseResponse.$_createMessage);
  static StartPurchaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Purchase get purchase => $_getN(0);
  @$pb.TagNumber(1)
  set purchase(Purchase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchase() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchase() => $_clearField(1);
  @$pb.TagNumber(1)
  Purchase ensurePurchase() => $_ensure(0);

  /// The caller's balance after this call.
  @$pb.TagNumber(2)
  Balance get balance => $_getN(1);
  @$pb.TagNumber(2)
  set balance(Balance value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBalance() => $_has(1);
  @$pb.TagNumber(2)
  void clearBalance() => $_clearField(2);
  @$pb.TagNumber(2)
  Balance ensureBalance() => $_ensure(1);
}

class ConfirmPurchaseRequest extends $pb.GeneratedMessage {
  factory ConfirmPurchaseRequest({
    $core.String? purchaseId,
    $core.String? providerProof,
  }) {
    final result = ConfirmPurchaseRequest._();
    if (purchaseId != null) result.purchaseId = purchaseId;
    if (providerProof != null) result.providerProof = providerProof;
    return result;
  }

  ConfirmPurchaseRequest._();

  factory ConfirmPurchaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConfirmPurchaseRequest()..mergeFromBuffer(data, registry);
  factory ConfirmPurchaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConfirmPurchaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ConfirmPurchaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ConfirmPurchaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'purchaseId')
    ..aOS(2, _omitFieldNames ? '' : 'providerProof')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConfirmPurchaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConfirmPurchaseRequest copyWith(
          void Function(ConfirmPurchaseRequest) updates) =>
      super.copyWith((message) => updates(message as ConfirmPurchaseRequest))
          as ConfirmPurchaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ConfirmPurchaseRequest() / ConfirmPurchaseRequest.new instead')
  static ConfirmPurchaseRequest create() => ConfirmPurchaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => ConfirmPurchaseRequest._();
  @$core.override
  ConfirmPurchaseRequest createEmptyInstance() => ConfirmPurchaseRequest._();
  @$core.pragma('dart2js:noInline')
  static ConfirmPurchaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ConfirmPurchaseRequest>(
          ConfirmPurchaseRequest.$_createMessage);
  static ConfirmPurchaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get purchaseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set purchaseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchaseId() => $_clearField(1);

  /// Whatever the provider's client SDK handed the app as proof of payment
  /// (a receipt, a session ID). Empty when the provider needs none.
  @$pb.TagNumber(2)
  $core.String get providerProof => $_getSZ(1);
  @$pb.TagNumber(2)
  set providerProof($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasProviderProof() => $_has(1);
  @$pb.TagNumber(2)
  void clearProviderProof() => $_clearField(2);
}

class ConfirmPurchaseResponse extends $pb.GeneratedMessage {
  factory ConfirmPurchaseResponse({
    Purchase? purchase,
    Balance? balance,
  }) {
    final result = ConfirmPurchaseResponse._();
    if (purchase != null) result.purchase = purchase;
    if (balance != null) result.balance = balance;
    return result;
  }

  ConfirmPurchaseResponse._();

  factory ConfirmPurchaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConfirmPurchaseResponse()..mergeFromBuffer(data, registry);
  factory ConfirmPurchaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConfirmPurchaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ConfirmPurchaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ConfirmPurchaseResponse.$_createMessage)
    ..aOM<Purchase>(1, _omitFieldNames ? '' : 'purchase',
        subBuilder: Purchase.$_createMessage)
    ..aOM<Balance>(2, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConfirmPurchaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConfirmPurchaseResponse copyWith(
          void Function(ConfirmPurchaseResponse) updates) =>
      super.copyWith((message) => updates(message as ConfirmPurchaseResponse))
          as ConfirmPurchaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ConfirmPurchaseResponse() / ConfirmPurchaseResponse.new instead')
  static ConfirmPurchaseResponse create() => ConfirmPurchaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => ConfirmPurchaseResponse._();
  @$core.override
  ConfirmPurchaseResponse createEmptyInstance() => ConfirmPurchaseResponse._();
  @$core.pragma('dart2js:noInline')
  static ConfirmPurchaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ConfirmPurchaseResponse>(
          ConfirmPurchaseResponse.$_createMessage);
  static ConfirmPurchaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Purchase get purchase => $_getN(0);
  @$pb.TagNumber(1)
  set purchase(Purchase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchase() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchase() => $_clearField(1);
  @$pb.TagNumber(1)
  Purchase ensurePurchase() => $_ensure(0);

  @$pb.TagNumber(2)
  Balance get balance => $_getN(1);
  @$pb.TagNumber(2)
  set balance(Balance value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBalance() => $_has(1);
  @$pb.TagNumber(2)
  void clearBalance() => $_clearField(2);
  @$pb.TagNumber(2)
  Balance ensureBalance() => $_ensure(1);
}

class CancelPurchaseRequest extends $pb.GeneratedMessage {
  factory CancelPurchaseRequest({
    $core.String? purchaseId,
  }) {
    final result = CancelPurchaseRequest._();
    if (purchaseId != null) result.purchaseId = purchaseId;
    return result;
  }

  CancelPurchaseRequest._();

  factory CancelPurchaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPurchaseRequest()..mergeFromBuffer(data, registry);
  factory CancelPurchaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPurchaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPurchaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: CancelPurchaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'purchaseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPurchaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPurchaseRequest copyWith(
          void Function(CancelPurchaseRequest) updates) =>
      super.copyWith((message) => updates(message as CancelPurchaseRequest))
          as CancelPurchaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelPurchaseRequest() / CancelPurchaseRequest.new instead')
  static CancelPurchaseRequest create() => CancelPurchaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => CancelPurchaseRequest._();
  @$core.override
  CancelPurchaseRequest createEmptyInstance() => CancelPurchaseRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelPurchaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelPurchaseRequest>(
          CancelPurchaseRequest.$_createMessage);
  static CancelPurchaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get purchaseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set purchaseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchaseId() => $_clearField(1);
}

class CancelPurchaseResponse extends $pb.GeneratedMessage {
  factory CancelPurchaseResponse({
    Purchase? purchase,
  }) {
    final result = CancelPurchaseResponse._();
    if (purchase != null) result.purchase = purchase;
    return result;
  }

  CancelPurchaseResponse._();

  factory CancelPurchaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPurchaseResponse()..mergeFromBuffer(data, registry);
  factory CancelPurchaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPurchaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPurchaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: CancelPurchaseResponse.$_createMessage)
    ..aOM<Purchase>(1, _omitFieldNames ? '' : 'purchase',
        subBuilder: Purchase.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPurchaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPurchaseResponse copyWith(
          void Function(CancelPurchaseResponse) updates) =>
      super.copyWith((message) => updates(message as CancelPurchaseResponse))
          as CancelPurchaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelPurchaseResponse() / CancelPurchaseResponse.new instead')
  static CancelPurchaseResponse create() => CancelPurchaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => CancelPurchaseResponse._();
  @$core.override
  CancelPurchaseResponse createEmptyInstance() => CancelPurchaseResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelPurchaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelPurchaseResponse>(
          CancelPurchaseResponse.$_createMessage);
  static CancelPurchaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Purchase get purchase => $_getN(0);
  @$pb.TagNumber(1)
  set purchase(Purchase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchase() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchase() => $_clearField(1);
  @$pb.TagNumber(1)
  Purchase ensurePurchase() => $_ensure(0);
}

class GetPurchaseRequest extends $pb.GeneratedMessage {
  factory GetPurchaseRequest({
    $core.String? purchaseId,
  }) {
    final result = GetPurchaseRequest._();
    if (purchaseId != null) result.purchaseId = purchaseId;
    return result;
  }

  GetPurchaseRequest._();

  factory GetPurchaseRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPurchaseRequest()..mergeFromBuffer(data, registry);
  factory GetPurchaseRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPurchaseRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPurchaseRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetPurchaseRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'purchaseId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPurchaseRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPurchaseRequest copyWith(void Function(GetPurchaseRequest) updates) =>
      super.copyWith((message) => updates(message as GetPurchaseRequest))
          as GetPurchaseRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use GetPurchaseRequest() / GetPurchaseRequest.new instead')
  static GetPurchaseRequest create() => GetPurchaseRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPurchaseRequest._();
  @$core.override
  GetPurchaseRequest createEmptyInstance() => GetPurchaseRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPurchaseRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPurchaseRequest>(
          GetPurchaseRequest.$_createMessage);
  static GetPurchaseRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get purchaseId => $_getSZ(0);
  @$pb.TagNumber(1)
  set purchaseId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchaseId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchaseId() => $_clearField(1);
}

class GetPurchaseResponse extends $pb.GeneratedMessage {
  factory GetPurchaseResponse({
    Purchase? purchase,
  }) {
    final result = GetPurchaseResponse._();
    if (purchase != null) result.purchase = purchase;
    return result;
  }

  GetPurchaseResponse._();

  factory GetPurchaseResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPurchaseResponse()..mergeFromBuffer(data, registry);
  factory GetPurchaseResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPurchaseResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPurchaseResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetPurchaseResponse.$_createMessage)
    ..aOM<Purchase>(1, _omitFieldNames ? '' : 'purchase',
        subBuilder: Purchase.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPurchaseResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPurchaseResponse copyWith(void Function(GetPurchaseResponse) updates) =>
      super.copyWith((message) => updates(message as GetPurchaseResponse))
          as GetPurchaseResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetPurchaseResponse() / GetPurchaseResponse.new instead')
  static GetPurchaseResponse create() => GetPurchaseResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPurchaseResponse._();
  @$core.override
  GetPurchaseResponse createEmptyInstance() => GetPurchaseResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPurchaseResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPurchaseResponse>(
          GetPurchaseResponse.$_createMessage);
  static GetPurchaseResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Purchase get purchase => $_getN(0);
  @$pb.TagNumber(1)
  set purchase(Purchase value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPurchase() => $_has(0);
  @$pb.TagNumber(1)
  void clearPurchase() => $_clearField(1);
  @$pb.TagNumber(1)
  Purchase ensurePurchase() => $_ensure(0);
}

class ListPurchasesRequest extends $pb.GeneratedMessage {
  factory ListPurchasesRequest({
    $0.PageRequest? page,
  }) {
    final result = ListPurchasesRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListPurchasesRequest._();

  factory ListPurchasesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasesRequest()..mergeFromBuffer(data, registry);
  factory ListPurchasesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPurchasesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListPurchasesRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasesRequest copyWith(void Function(ListPurchasesRequest) updates) =>
      super.copyWith((message) => updates(message as ListPurchasesRequest))
          as ListPurchasesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPurchasesRequest() / ListPurchasesRequest.new instead')
  static ListPurchasesRequest create() => ListPurchasesRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPurchasesRequest._();
  @$core.override
  ListPurchasesRequest createEmptyInstance() => ListPurchasesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPurchasesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPurchasesRequest>(
          ListPurchasesRequest.$_createMessage);
  static ListPurchasesRequest? _defaultInstance;

  /// Maximum 100 per page.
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

class ListPurchasesResponse extends $pb.GeneratedMessage {
  factory ListPurchasesResponse({
    $core.Iterable<Purchase>? purchases,
    $0.PageInfo? page,
  }) {
    final result = ListPurchasesResponse._();
    if (purchases != null) result.purchases.addAll(purchases);
    if (page != null) result.page = page;
    return result;
  }

  ListPurchasesResponse._();

  factory ListPurchasesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasesResponse()..mergeFromBuffer(data, registry);
  factory ListPurchasesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPurchasesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPurchasesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListPurchasesResponse.$_createMessage)
    ..pPM<Purchase>(1, _omitFieldNames ? '' : 'purchases',
        subBuilder: Purchase.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPurchasesResponse copyWith(
          void Function(ListPurchasesResponse) updates) =>
      super.copyWith((message) => updates(message as ListPurchasesResponse))
          as ListPurchasesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPurchasesResponse() / ListPurchasesResponse.new instead')
  static ListPurchasesResponse create() => ListPurchasesResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPurchasesResponse._();
  @$core.override
  ListPurchasesResponse createEmptyInstance() => ListPurchasesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPurchasesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPurchasesResponse>(
          ListPurchasesResponse.$_createMessage);
  static ListPurchasesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Purchase> get purchases => $_getList(0);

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

/// The daily login bonus as it stands for one user.
class DailyBonus extends $pb.GeneratedMessage {
  factory DailyBonus({
    $core.bool? claimable,
    $core.int? streak,
    $fixnum.Int64? nextCoins,
    $core.int? nextCycleDay,
    $1.Timestamp? nextClaimAt,
    $core.Iterable<$fixnum.Int64>? cycle,
    $core.int? longestStreak,
    $core.int? totalClaims,
  }) {
    final result = DailyBonus._();
    if (claimable != null) result.claimable = claimable;
    if (streak != null) result.streak = streak;
    if (nextCoins != null) result.nextCoins = nextCoins;
    if (nextCycleDay != null) result.nextCycleDay = nextCycleDay;
    if (nextClaimAt != null) result.nextClaimAt = nextClaimAt;
    if (cycle != null) result.cycle.addAll(cycle);
    if (longestStreak != null) result.longestStreak = longestStreak;
    if (totalClaims != null) result.totalClaims = totalClaims;
    return result;
  }

  DailyBonus._();

  factory DailyBonus.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyBonus()..mergeFromBuffer(data, registry);
  factory DailyBonus.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      DailyBonus()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'DailyBonus',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: DailyBonus.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'claimable')
    ..aI(2, _omitFieldNames ? '' : 'streak')
    ..aInt64(3, _omitFieldNames ? '' : 'nextCoins')
    ..aI(4, _omitFieldNames ? '' : 'nextCycleDay')
    ..aOM<$1.Timestamp>(5, _omitFieldNames ? '' : 'nextClaimAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..p<$fixnum.Int64>(6, _omitFieldNames ? '' : 'cycle', $pb.PbFieldType.K6)
    ..aI(7, _omitFieldNames ? '' : 'longestStreak')
    ..aI(8, _omitFieldNames ? '' : 'totalClaims')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyBonus clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  DailyBonus copyWith(void Function(DailyBonus) updates) =>
      super.copyWith((message) => updates(message as DailyBonus)) as DailyBonus;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use DailyBonus() / DailyBonus.new instead')
  static DailyBonus create() => DailyBonus._();
  static $pb.GeneratedMessage $_createMessage() => DailyBonus._();
  @$core.override
  DailyBonus createEmptyInstance() => DailyBonus._();
  @$core.pragma('dart2js:noInline')
  static DailyBonus getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<DailyBonus>(DailyBonus.$_createMessage);
  static DailyBonus? _defaultInstance;

  /// The bonus can be claimed right now.
  @$pb.TagNumber(1)
  $core.bool get claimable => $_getBF(0);
  @$pb.TagNumber(1)
  set claimable($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasClaimable() => $_has(0);
  @$pb.TagNumber(1)
  void clearClaimable() => $_clearField(1);

  /// Consecutive days claimed so far. 0 when the streak is broken (a day was
  /// missed) or nothing was ever claimed.
  @$pb.TagNumber(2)
  $core.int get streak => $_getIZ(1);
  @$pb.TagNumber(2)
  set streak($core.int value) => $_setSignedInt32(1, value);
  @$pb.TagNumber(2)
  $core.bool hasStreak() => $_has(1);
  @$pb.TagNumber(2)
  void clearStreak() => $_clearField(2);

  /// Coins the next claim grants.
  @$pb.TagNumber(3)
  $fixnum.Int64 get nextCoins => $_getI64(2);
  @$pb.TagNumber(3)
  set nextCoins($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNextCoins() => $_has(2);
  @$pb.TagNumber(3)
  void clearNextCoins() => $_clearField(3);

  /// 1-based position in `cycle` of the next claim.
  @$pb.TagNumber(4)
  $core.int get nextCycleDay => $_getIZ(3);
  @$pb.TagNumber(4)
  set nextCycleDay($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNextCycleDay() => $_has(3);
  @$pb.TagNumber(4)
  void clearNextCycleDay() => $_clearField(4);

  /// When the next bonus unlocks: the start of the user's next calendar day.
  /// Unset while `claimable`.
  @$pb.TagNumber(5)
  $1.Timestamp get nextClaimAt => $_getN(4);
  @$pb.TagNumber(5)
  set nextClaimAt($1.Timestamp value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasNextClaimAt() => $_has(4);
  @$pb.TagNumber(5)
  void clearNextClaimAt() => $_clearField(5);
  @$pb.TagNumber(5)
  $1.Timestamp ensureNextClaimAt() => $_ensure(4);

  /// The reward ladder: coins for streak day 1, 2, ... After the last step it
  /// starts over. Empty when the bonus is disabled on this server.
  @$pb.TagNumber(6)
  $pb.PbList<$fixnum.Int64> get cycle => $_getList(5);

  /// Best streak ever reached.
  @$pb.TagNumber(7)
  $core.int get longestStreak => $_getIZ(6);
  @$pb.TagNumber(7)
  set longestStreak($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasLongestStreak() => $_has(6);
  @$pb.TagNumber(7)
  void clearLongestStreak() => $_clearField(7);

  /// Number of bonuses claimed in total.
  @$pb.TagNumber(8)
  $core.int get totalClaims => $_getIZ(7);
  @$pb.TagNumber(8)
  set totalClaims($core.int value) => $_setSignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasTotalClaims() => $_has(7);
  @$pb.TagNumber(8)
  void clearTotalClaims() => $_clearField(8);
}

class GetDailyBonusRequest extends $pb.GeneratedMessage {
  factory GetDailyBonusRequest() => GetDailyBonusRequest._();

  GetDailyBonusRequest._();

  factory GetDailyBonusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDailyBonusRequest()..mergeFromBuffer(data, registry);
  factory GetDailyBonusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDailyBonusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDailyBonusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetDailyBonusRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDailyBonusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDailyBonusRequest copyWith(void Function(GetDailyBonusRequest) updates) =>
      super.copyWith((message) => updates(message as GetDailyBonusRequest))
          as GetDailyBonusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDailyBonusRequest() / GetDailyBonusRequest.new instead')
  static GetDailyBonusRequest create() => GetDailyBonusRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetDailyBonusRequest._();
  @$core.override
  GetDailyBonusRequest createEmptyInstance() => GetDailyBonusRequest._();
  @$core.pragma('dart2js:noInline')
  static GetDailyBonusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDailyBonusRequest>(
          GetDailyBonusRequest.$_createMessage);
  static GetDailyBonusRequest? _defaultInstance;
}

class GetDailyBonusResponse extends $pb.GeneratedMessage {
  factory GetDailyBonusResponse({
    DailyBonus? bonus,
  }) {
    final result = GetDailyBonusResponse._();
    if (bonus != null) result.bonus = bonus;
    return result;
  }

  GetDailyBonusResponse._();

  factory GetDailyBonusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDailyBonusResponse()..mergeFromBuffer(data, registry);
  factory GetDailyBonusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetDailyBonusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetDailyBonusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetDailyBonusResponse.$_createMessage)
    ..aOM<DailyBonus>(1, _omitFieldNames ? '' : 'bonus',
        subBuilder: DailyBonus.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDailyBonusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetDailyBonusResponse copyWith(
          void Function(GetDailyBonusResponse) updates) =>
      super.copyWith((message) => updates(message as GetDailyBonusResponse))
          as GetDailyBonusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetDailyBonusResponse() / GetDailyBonusResponse.new instead')
  static GetDailyBonusResponse create() => GetDailyBonusResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetDailyBonusResponse._();
  @$core.override
  GetDailyBonusResponse createEmptyInstance() => GetDailyBonusResponse._();
  @$core.pragma('dart2js:noInline')
  static GetDailyBonusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetDailyBonusResponse>(
          GetDailyBonusResponse.$_createMessage);
  static GetDailyBonusResponse? _defaultInstance;

  @$pb.TagNumber(1)
  DailyBonus get bonus => $_getN(0);
  @$pb.TagNumber(1)
  set bonus(DailyBonus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBonus() => $_has(0);
  @$pb.TagNumber(1)
  void clearBonus() => $_clearField(1);
  @$pb.TagNumber(1)
  DailyBonus ensureBonus() => $_ensure(0);
}

class ClaimDailyBonusRequest extends $pb.GeneratedMessage {
  factory ClaimDailyBonusRequest() => ClaimDailyBonusRequest._();

  ClaimDailyBonusRequest._();

  factory ClaimDailyBonusRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimDailyBonusRequest()..mergeFromBuffer(data, registry);
  factory ClaimDailyBonusRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimDailyBonusRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClaimDailyBonusRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ClaimDailyBonusRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimDailyBonusRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimDailyBonusRequest copyWith(
          void Function(ClaimDailyBonusRequest) updates) =>
      super.copyWith((message) => updates(message as ClaimDailyBonusRequest))
          as ClaimDailyBonusRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClaimDailyBonusRequest() / ClaimDailyBonusRequest.new instead')
  static ClaimDailyBonusRequest create() => ClaimDailyBonusRequest._();
  static $pb.GeneratedMessage $_createMessage() => ClaimDailyBonusRequest._();
  @$core.override
  ClaimDailyBonusRequest createEmptyInstance() => ClaimDailyBonusRequest._();
  @$core.pragma('dart2js:noInline')
  static ClaimDailyBonusRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClaimDailyBonusRequest>(
          ClaimDailyBonusRequest.$_createMessage);
  static ClaimDailyBonusRequest? _defaultInstance;
}

class ClaimDailyBonusResponse extends $pb.GeneratedMessage {
  factory ClaimDailyBonusResponse({
    $fixnum.Int64? coins,
    DailyBonus? bonus,
    Balance? balance,
  }) {
    final result = ClaimDailyBonusResponse._();
    if (coins != null) result.coins = coins;
    if (bonus != null) result.bonus = bonus;
    if (balance != null) result.balance = balance;
    return result;
  }

  ClaimDailyBonusResponse._();

  factory ClaimDailyBonusResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimDailyBonusResponse()..mergeFromBuffer(data, registry);
  factory ClaimDailyBonusResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClaimDailyBonusResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClaimDailyBonusResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ClaimDailyBonusResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'coins')
    ..aOM<DailyBonus>(2, _omitFieldNames ? '' : 'bonus',
        subBuilder: DailyBonus.$_createMessage)
    ..aOM<Balance>(3, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimDailyBonusResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClaimDailyBonusResponse copyWith(
          void Function(ClaimDailyBonusResponse) updates) =>
      super.copyWith((message) => updates(message as ClaimDailyBonusResponse))
          as ClaimDailyBonusResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ClaimDailyBonusResponse() / ClaimDailyBonusResponse.new instead')
  static ClaimDailyBonusResponse create() => ClaimDailyBonusResponse._();
  static $pb.GeneratedMessage $_createMessage() => ClaimDailyBonusResponse._();
  @$core.override
  ClaimDailyBonusResponse createEmptyInstance() => ClaimDailyBonusResponse._();
  @$core.pragma('dart2js:noInline')
  static ClaimDailyBonusResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ClaimDailyBonusResponse>(
          ClaimDailyBonusResponse.$_createMessage);
  static ClaimDailyBonusResponse? _defaultInstance;

  /// Coins granted by this claim.
  @$pb.TagNumber(1)
  $fixnum.Int64 get coins => $_getI64(0);
  @$pb.TagNumber(1)
  set coins($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCoins() => $_has(0);
  @$pb.TagNumber(1)
  void clearCoins() => $_clearField(1);

  /// The state after claiming (streak includes today).
  @$pb.TagNumber(2)
  DailyBonus get bonus => $_getN(1);
  @$pb.TagNumber(2)
  set bonus(DailyBonus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBonus() => $_has(1);
  @$pb.TagNumber(2)
  void clearBonus() => $_clearField(2);
  @$pb.TagNumber(2)
  DailyBonus ensureBonus() => $_ensure(1);

  @$pb.TagNumber(3)
  Balance get balance => $_getN(2);
  @$pb.TagNumber(3)
  set balance(Balance value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBalance() => $_has(2);
  @$pb.TagNumber(3)
  void clearBalance() => $_clearField(3);
  @$pb.TagNumber(3)
  Balance ensureBalance() => $_ensure(2);
}

/// How much a user may still spend this month. Spending is the price of the
/// coin purchases paid this month and of those still waiting for their
/// payment (one that failed, was cancelled or expired stops counting once
/// its checkout can no longer be paid) plus the coins they send to other people (gifts,
/// stamp packs of creators; one coin counts as ¥1), unless refunded. The
/// daily bonus and other coins granted are not spending. A month is a
/// calendar month in Japan time. A purchase or transfer that would go past
/// the limit is refused with SPENDING_LIMIT_REACHED.
class SpendingLimit extends $pb.GeneratedMessage {
  factory SpendingLimit({
    $fixnum.Int64? ceilingYen,
    $fixnum.Int64? ownLimitYen,
    $fixnum.Int64? limitYen,
    $fixnum.Int64? spentYen,
    $fixnum.Int64? remainingYen,
    $1.Timestamp? resetsAt,
  }) {
    final result = SpendingLimit._();
    if (ceilingYen != null) result.ceilingYen = ceilingYen;
    if (ownLimitYen != null) result.ownLimitYen = ownLimitYen;
    if (limitYen != null) result.limitYen = limitYen;
    if (spentYen != null) result.spentYen = spentYen;
    if (remainingYen != null) result.remainingYen = remainingYen;
    if (resetsAt != null) result.resetsAt = resetsAt;
    return result;
  }

  SpendingLimit._();

  factory SpendingLimit.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpendingLimit()..mergeFromBuffer(data, registry);
  factory SpendingLimit.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SpendingLimit()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SpendingLimit',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: SpendingLimit.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'ceilingYen')
    ..aInt64(2, _omitFieldNames ? '' : 'ownLimitYen')
    ..aInt64(3, _omitFieldNames ? '' : 'limitYen')
    ..aInt64(4, _omitFieldNames ? '' : 'spentYen')
    ..aInt64(5, _omitFieldNames ? '' : 'remainingYen')
    ..aOM<$1.Timestamp>(6, _omitFieldNames ? '' : 'resetsAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpendingLimit clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SpendingLimit copyWith(void Function(SpendingLimit) updates) =>
      super.copyWith((message) => updates(message as SpendingLimit))
          as SpendingLimit;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use SpendingLimit() / SpendingLimit.new instead')
  static SpendingLimit create() => SpendingLimit._();
  static $pb.GeneratedMessage $_createMessage() => SpendingLimit._();
  @$core.override
  SpendingLimit createEmptyInstance() => SpendingLimit._();
  @$core.pragma('dart2js:noInline')
  static SpendingLimit getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<SpendingLimit>(
          SpendingLimit.$_createMessage);
  static SpendingLimit? _defaultInstance;

  /// The limit under 18, in yen. Unset from 18 on.
  @$pb.TagNumber(1)
  $fixnum.Int64 get ceilingYen => $_getI64(0);
  @$pb.TagNumber(1)
  set ceilingYen($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCeilingYen() => $_has(0);
  @$pb.TagNumber(1)
  void clearCeilingYen() => $_clearField(1);

  /// The limit the user chose for themselves, in yen. Unset when they chose
  /// none.
  @$pb.TagNumber(2)
  $fixnum.Int64 get ownLimitYen => $_getI64(1);
  @$pb.TagNumber(2)
  set ownLimitYen($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOwnLimitYen() => $_has(1);
  @$pb.TagNumber(2)
  void clearOwnLimitYen() => $_clearField(2);

  /// The limit in force: the lower of the two. Unset when there is none.
  @$pb.TagNumber(3)
  $fixnum.Int64 get limitYen => $_getI64(2);
  @$pb.TagNumber(3)
  set limitYen($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLimitYen() => $_has(2);
  @$pb.TagNumber(3)
  void clearLimitYen() => $_clearField(3);

  /// Spent this month, in yen.
  @$pb.TagNumber(4)
  $fixnum.Int64 get spentYen => $_getI64(3);
  @$pb.TagNumber(4)
  set spentYen($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasSpentYen() => $_has(3);
  @$pb.TagNumber(4)
  void clearSpentYen() => $_clearField(4);

  /// What may still be spent this month (never below 0). Unset when there is
  /// no limit.
  @$pb.TagNumber(5)
  $fixnum.Int64 get remainingYen => $_getI64(4);
  @$pb.TagNumber(5)
  set remainingYen($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasRemainingYen() => $_has(4);
  @$pb.TagNumber(5)
  void clearRemainingYen() => $_clearField(5);

  /// When the month ends and `spent_yen` starts over from 0.
  @$pb.TagNumber(6)
  $1.Timestamp get resetsAt => $_getN(5);
  @$pb.TagNumber(6)
  set resetsAt($1.Timestamp value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasResetsAt() => $_has(5);
  @$pb.TagNumber(6)
  void clearResetsAt() => $_clearField(6);
  @$pb.TagNumber(6)
  $1.Timestamp ensureResetsAt() => $_ensure(5);
}

class GetSpendingLimitRequest extends $pb.GeneratedMessage {
  factory GetSpendingLimitRequest() => GetSpendingLimitRequest._();

  GetSpendingLimitRequest._();

  factory GetSpendingLimitRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpendingLimitRequest()..mergeFromBuffer(data, registry);
  factory GetSpendingLimitRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpendingLimitRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSpendingLimitRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetSpendingLimitRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpendingLimitRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpendingLimitRequest copyWith(
          void Function(GetSpendingLimitRequest) updates) =>
      super.copyWith((message) => updates(message as GetSpendingLimitRequest))
          as GetSpendingLimitRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSpendingLimitRequest() / GetSpendingLimitRequest.new instead')
  static GetSpendingLimitRequest create() => GetSpendingLimitRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetSpendingLimitRequest._();
  @$core.override
  GetSpendingLimitRequest createEmptyInstance() => GetSpendingLimitRequest._();
  @$core.pragma('dart2js:noInline')
  static GetSpendingLimitRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSpendingLimitRequest>(
          GetSpendingLimitRequest.$_createMessage);
  static GetSpendingLimitRequest? _defaultInstance;
}

class GetSpendingLimitResponse extends $pb.GeneratedMessage {
  factory GetSpendingLimitResponse({
    SpendingLimit? limit,
  }) {
    final result = GetSpendingLimitResponse._();
    if (limit != null) result.limit = limit;
    return result;
  }

  GetSpendingLimitResponse._();

  factory GetSpendingLimitResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpendingLimitResponse()..mergeFromBuffer(data, registry);
  factory GetSpendingLimitResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetSpendingLimitResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetSpendingLimitResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetSpendingLimitResponse.$_createMessage)
    ..aOM<SpendingLimit>(1, _omitFieldNames ? '' : 'limit',
        subBuilder: SpendingLimit.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpendingLimitResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetSpendingLimitResponse copyWith(
          void Function(GetSpendingLimitResponse) updates) =>
      super.copyWith((message) => updates(message as GetSpendingLimitResponse))
          as GetSpendingLimitResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetSpendingLimitResponse() / GetSpendingLimitResponse.new instead')
  static GetSpendingLimitResponse create() => GetSpendingLimitResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetSpendingLimitResponse._();
  @$core.override
  GetSpendingLimitResponse createEmptyInstance() =>
      GetSpendingLimitResponse._();
  @$core.pragma('dart2js:noInline')
  static GetSpendingLimitResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetSpendingLimitResponse>(
          GetSpendingLimitResponse.$_createMessage);
  static GetSpendingLimitResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpendingLimit get limit => $_getN(0);
  @$pb.TagNumber(1)
  set limit(SpendingLimit value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
  @$pb.TagNumber(1)
  SpendingLimit ensureLimit() => $_ensure(0);
}

class SetSpendingLimitRequest extends $pb.GeneratedMessage {
  factory SetSpendingLimitRequest({
    $fixnum.Int64? limitYen,
  }) {
    final result = SetSpendingLimitRequest._();
    if (limitYen != null) result.limitYen = limitYen;
    return result;
  }

  SetSpendingLimitRequest._();

  factory SetSpendingLimitRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSpendingLimitRequest()..mergeFromBuffer(data, registry);
  factory SetSpendingLimitRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSpendingLimitRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetSpendingLimitRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: SetSpendingLimitRequest.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'limitYen')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSpendingLimitRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSpendingLimitRequest copyWith(
          void Function(SetSpendingLimitRequest) updates) =>
      super.copyWith((message) => updates(message as SetSpendingLimitRequest))
          as SetSpendingLimitRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetSpendingLimitRequest() / SetSpendingLimitRequest.new instead')
  static SetSpendingLimitRequest create() => SetSpendingLimitRequest._();
  static $pb.GeneratedMessage $_createMessage() => SetSpendingLimitRequest._();
  @$core.override
  SetSpendingLimitRequest createEmptyInstance() => SetSpendingLimitRequest._();
  @$core.pragma('dart2js:noInline')
  static SetSpendingLimitRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetSpendingLimitRequest>(
          SetSpendingLimitRequest.$_createMessage);
  static SetSpendingLimitRequest? _defaultInstance;

  /// The new limit in yen, 0 to 100,000,000. Unset clears it.
  @$pb.TagNumber(1)
  $fixnum.Int64 get limitYen => $_getI64(0);
  @$pb.TagNumber(1)
  set limitYen($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasLimitYen() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimitYen() => $_clearField(1);
}

class SetSpendingLimitResponse extends $pb.GeneratedMessage {
  factory SetSpendingLimitResponse({
    SpendingLimit? limit,
  }) {
    final result = SetSpendingLimitResponse._();
    if (limit != null) result.limit = limit;
    return result;
  }

  SetSpendingLimitResponse._();

  factory SetSpendingLimitResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSpendingLimitResponse()..mergeFromBuffer(data, registry);
  factory SetSpendingLimitResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SetSpendingLimitResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SetSpendingLimitResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: SetSpendingLimitResponse.$_createMessage)
    ..aOM<SpendingLimit>(1, _omitFieldNames ? '' : 'limit',
        subBuilder: SpendingLimit.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSpendingLimitResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SetSpendingLimitResponse copyWith(
          void Function(SetSpendingLimitResponse) updates) =>
      super.copyWith((message) => updates(message as SetSpendingLimitResponse))
          as SetSpendingLimitResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SetSpendingLimitResponse() / SetSpendingLimitResponse.new instead')
  static SetSpendingLimitResponse create() => SetSpendingLimitResponse._();
  static $pb.GeneratedMessage $_createMessage() => SetSpendingLimitResponse._();
  @$core.override
  SetSpendingLimitResponse createEmptyInstance() =>
      SetSpendingLimitResponse._();
  @$core.pragma('dart2js:noInline')
  static SetSpendingLimitResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SetSpendingLimitResponse>(
          SetSpendingLimitResponse.$_createMessage);
  static SetSpendingLimitResponse? _defaultInstance;

  @$pb.TagNumber(1)
  SpendingLimit get limit => $_getN(0);
  @$pb.TagNumber(1)
  set limit(SpendingLimit value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasLimit() => $_has(0);
  @$pb.TagNumber(1)
  void clearLimit() => $_clearField(1);
  @$pb.TagNumber(1)
  SpendingLimit ensureLimit() => $_ensure(0);
}

/// Sums over a set of received transfers. Refunded transfers are left out.
class EarningsTotals extends $pb.GeneratedMessage {
  factory EarningsTotals({
    $fixnum.Int64? gross,
    $fixnum.Int64? fee,
    $fixnum.Int64? net,
    $core.int? count,
  }) {
    final result = EarningsTotals._();
    if (gross != null) result.gross = gross;
    if (fee != null) result.fee = fee;
    if (net != null) result.net = net;
    if (count != null) result.count = count;
    return result;
  }

  EarningsTotals._();

  factory EarningsTotals.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningsTotals()..mergeFromBuffer(data, registry);
  factory EarningsTotals.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningsTotals()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EarningsTotals',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: EarningsTotals.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'gross')
    ..aInt64(2, _omitFieldNames ? '' : 'fee')
    ..aInt64(3, _omitFieldNames ? '' : 'net')
    ..aI(4, _omitFieldNames ? '' : 'count')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningsTotals clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningsTotals copyWith(void Function(EarningsTotals) updates) =>
      super.copyWith((message) => updates(message as EarningsTotals))
          as EarningsTotals;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EarningsTotals() / EarningsTotals.new instead')
  static EarningsTotals create() => EarningsTotals._();
  static $pb.GeneratedMessage $_createMessage() => EarningsTotals._();
  @$core.override
  EarningsTotals createEmptyInstance() => EarningsTotals._();
  @$core.pragma('dart2js:noInline')
  static EarningsTotals getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EarningsTotals>(
          EarningsTotals.$_createMessage);
  static EarningsTotals? _defaultInstance;

  /// What senders paid.
  @$pb.TagNumber(1)
  $fixnum.Int64 get gross => $_getI64(0);
  @$pb.TagNumber(1)
  set gross($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasGross() => $_has(0);
  @$pb.TagNumber(1)
  void clearGross() => $_clearField(1);

  /// Platform fee withheld.
  @$pb.TagNumber(2)
  $fixnum.Int64 get fee => $_getI64(1);
  @$pb.TagNumber(2)
  set fee($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasFee() => $_has(1);
  @$pb.TagNumber(2)
  void clearFee() => $_clearField(2);

  /// What reached the earnings balance (`gross - fee`).
  @$pb.TagNumber(3)
  $fixnum.Int64 get net => $_getI64(2);
  @$pb.TagNumber(3)
  set net($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasNet() => $_has(2);
  @$pb.TagNumber(3)
  void clearNet() => $_clearField(3);

  /// Number of transfers.
  @$pb.TagNumber(4)
  $core.int get count => $_getIZ(3);
  @$pb.TagNumber(4)
  set count($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasCount() => $_has(3);
  @$pb.TagNumber(4)
  void clearCount() => $_clearField(4);
}

class EarningsByReason extends $pb.GeneratedMessage {
  factory EarningsByReason({
    $core.String? reason,
    $core.String? label,
    EarningsTotals? totals,
  }) {
    final result = EarningsByReason._();
    if (reason != null) result.reason = reason;
    if (label != null) result.label = label;
    if (totals != null) result.totals = totals;
    return result;
  }

  EarningsByReason._();

  factory EarningsByReason.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningsByReason()..mergeFromBuffer(data, registry);
  factory EarningsByReason.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningsByReason()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EarningsByReason',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: EarningsByReason.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'reason')
    ..aOS(2, _omitFieldNames ? '' : 'label')
    ..aOM<EarningsTotals>(3, _omitFieldNames ? '' : 'totals',
        subBuilder: EarningsTotals.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningsByReason clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningsByReason copyWith(void Function(EarningsByReason) updates) =>
      super.copyWith((message) => updates(message as EarningsByReason))
          as EarningsByReason;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EarningsByReason() / EarningsByReason.new instead')
  static EarningsByReason create() => EarningsByReason._();
  static $pb.GeneratedMessage $_createMessage() => EarningsByReason._();
  @$core.override
  EarningsByReason createEmptyInstance() => EarningsByReason._();
  @$core.pragma('dart2js:noInline')
  static EarningsByReason getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EarningsByReason>(
          EarningsByReason.$_createMessage);
  static EarningsByReason? _defaultInstance;

  /// Ledger reason, e.g. `live.gift`, `stamp.pack`.
  @$pb.TagNumber(1)
  $core.String get reason => $_getSZ(0);
  @$pb.TagNumber(1)
  set reason($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReason() => $_has(0);
  @$pb.TagNumber(1)
  void clearReason() => $_clearField(1);

  /// Label in the caller's language, e.g. "ライブギフト".
  @$pb.TagNumber(2)
  $core.String get label => $_getSZ(1);
  @$pb.TagNumber(2)
  set label($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasLabel() => $_has(1);
  @$pb.TagNumber(2)
  void clearLabel() => $_clearField(2);

  @$pb.TagNumber(3)
  EarningsTotals get totals => $_getN(2);
  @$pb.TagNumber(3)
  set totals(EarningsTotals value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasTotals() => $_has(2);
  @$pb.TagNumber(3)
  void clearTotals() => $_clearField(3);
  @$pb.TagNumber(3)
  EarningsTotals ensureTotals() => $_ensure(2);
}

class EarningsPoint extends $pb.GeneratedMessage {
  factory EarningsPoint({
    $1.Timestamp? periodStart,
    EarningsTotals? totals,
  }) {
    final result = EarningsPoint._();
    if (periodStart != null) result.periodStart = periodStart;
    if (totals != null) result.totals = totals;
    return result;
  }

  EarningsPoint._();

  factory EarningsPoint.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningsPoint()..mergeFromBuffer(data, registry);
  factory EarningsPoint.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      EarningsPoint()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'EarningsPoint',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: EarningsPoint.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'periodStart',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<EarningsTotals>(2, _omitFieldNames ? '' : 'totals',
        subBuilder: EarningsTotals.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningsPoint clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  EarningsPoint copyWith(void Function(EarningsPoint) updates) =>
      super.copyWith((message) => updates(message as EarningsPoint))
          as EarningsPoint;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use EarningsPoint() / EarningsPoint.new instead')
  static EarningsPoint create() => EarningsPoint._();
  static $pb.GeneratedMessage $_createMessage() => EarningsPoint._();
  @$core.override
  EarningsPoint createEmptyInstance() => EarningsPoint._();
  @$core.pragma('dart2js:noInline')
  static EarningsPoint getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<EarningsPoint>(
          EarningsPoint.$_createMessage);
  static EarningsPoint? _defaultInstance;

  /// Start of the bucket (in the caller's time zone).
  @$pb.TagNumber(1)
  $1.Timestamp get periodStart => $_getN(0);
  @$pb.TagNumber(1)
  set periodStart($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPeriodStart() => $_has(0);
  @$pb.TagNumber(1)
  void clearPeriodStart() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensurePeriodStart() => $_ensure(0);

  @$pb.TagNumber(2)
  EarningsTotals get totals => $_getN(1);
  @$pb.TagNumber(2)
  set totals(EarningsTotals value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTotals() => $_has(1);
  @$pb.TagNumber(2)
  void clearTotals() => $_clearField(2);
  @$pb.TagNumber(2)
  EarningsTotals ensureTotals() => $_ensure(1);
}

/// The rules for payouts on this server.
class PayoutTerms extends $pb.GeneratedMessage {
  factory PayoutTerms({
    $fixnum.Int64? minCoins,
    $core.String? currency,
    $fixnum.Int64? minorPer100Coins,
    $core.int? platformFeePercent,
  }) {
    final result = PayoutTerms._();
    if (minCoins != null) result.minCoins = minCoins;
    if (currency != null) result.currency = currency;
    if (minorPer100Coins != null) result.minorPer100Coins = minorPer100Coins;
    if (platformFeePercent != null)
      result.platformFeePercent = platformFeePercent;
    return result;
  }

  PayoutTerms._();

  factory PayoutTerms.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PayoutTerms()..mergeFromBuffer(data, registry);
  factory PayoutTerms.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PayoutTerms()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PayoutTerms',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: PayoutTerms.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'minCoins')
    ..aOS(2, _omitFieldNames ? '' : 'currency')
    ..aInt64(3, _omitFieldNames ? '' : 'minorPer100Coins',
        protoName: 'minor_per_100_coins')
    ..aI(4, _omitFieldNames ? '' : 'platformFeePercent')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PayoutTerms clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PayoutTerms copyWith(void Function(PayoutTerms) updates) =>
      super.copyWith((message) => updates(message as PayoutTerms))
          as PayoutTerms;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PayoutTerms() / PayoutTerms.new instead')
  static PayoutTerms create() => PayoutTerms._();
  static $pb.GeneratedMessage $_createMessage() => PayoutTerms._();
  @$core.override
  PayoutTerms createEmptyInstance() => PayoutTerms._();
  @$core.pragma('dart2js:noInline')
  static PayoutTerms getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PayoutTerms>(
          PayoutTerms.$_createMessage);
  static PayoutTerms? _defaultInstance;

  /// Smallest amount of earned coins a request may ask for.
  @$pb.TagNumber(1)
  $fixnum.Int64 get minCoins => $_getI64(0);
  @$pb.TagNumber(1)
  set minCoins($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasMinCoins() => $_has(0);
  @$pb.TagNumber(1)
  void clearMinCoins() => $_clearField(1);

  /// Currency payouts are made in (ISO 4217).
  @$pb.TagNumber(2)
  $core.String get currency => $_getSZ(1);
  @$pb.TagNumber(2)
  set currency($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasCurrency() => $_has(1);
  @$pb.TagNumber(2)
  void clearCurrency() => $_clearField(2);

  /// Money paid per 100 earned coins, in the currency's minor unit.
  @$pb.TagNumber(3)
  $fixnum.Int64 get minorPer100Coins => $_getI64(2);
  @$pb.TagNumber(3)
  set minorPer100Coins($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasMinorPer100Coins() => $_has(2);
  @$pb.TagNumber(3)
  void clearMinorPer100Coins() => $_clearField(3);

  /// Share of every transfer the platform keeps before it reaches earnings.
  @$pb.TagNumber(4)
  $core.int get platformFeePercent => $_getIZ(3);
  @$pb.TagNumber(4)
  set platformFeePercent($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPlatformFeePercent() => $_has(3);
  @$pb.TagNumber(4)
  void clearPlatformFeePercent() => $_clearField(4);
}

class GetEarningsSummaryRequest extends $pb.GeneratedMessage {
  factory GetEarningsSummaryRequest({
    $1.Timestamp? from,
    $1.Timestamp? to,
    EarningsBucket? bucket,
  }) {
    final result = GetEarningsSummaryRequest._();
    if (from != null) result.from = from;
    if (to != null) result.to = to;
    if (bucket != null) result.bucket = bucket;
    return result;
  }

  GetEarningsSummaryRequest._();

  factory GetEarningsSummaryRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEarningsSummaryRequest()..mergeFromBuffer(data, registry);
  factory GetEarningsSummaryRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEarningsSummaryRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEarningsSummaryRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetEarningsSummaryRequest.$_createMessage)
    ..aOM<$1.Timestamp>(1, _omitFieldNames ? '' : 'from',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(2, _omitFieldNames ? '' : 'to',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aE<EarningsBucket>(3, _omitFieldNames ? '' : 'bucket',
        enumValues: EarningsBucket.values)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEarningsSummaryRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEarningsSummaryRequest copyWith(
          void Function(GetEarningsSummaryRequest) updates) =>
      super.copyWith((message) => updates(message as GetEarningsSummaryRequest))
          as GetEarningsSummaryRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetEarningsSummaryRequest() / GetEarningsSummaryRequest.new instead')
  static GetEarningsSummaryRequest create() => GetEarningsSummaryRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetEarningsSummaryRequest._();
  @$core.override
  GetEarningsSummaryRequest createEmptyInstance() =>
      GetEarningsSummaryRequest._();
  @$core.pragma('dart2js:noInline')
  static GetEarningsSummaryRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEarningsSummaryRequest>(
          GetEarningsSummaryRequest.$_createMessage);
  static GetEarningsSummaryRequest? _defaultInstance;

  /// Start of the period (inclusive). Default: 30 days before `to`.
  @$pb.TagNumber(1)
  $1.Timestamp get from => $_getN(0);
  @$pb.TagNumber(1)
  set from($1.Timestamp value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasFrom() => $_has(0);
  @$pb.TagNumber(1)
  void clearFrom() => $_clearField(1);
  @$pb.TagNumber(1)
  $1.Timestamp ensureFrom() => $_ensure(0);

  /// End of the period (exclusive). Default: now.
  @$pb.TagNumber(2)
  $1.Timestamp get to => $_getN(1);
  @$pb.TagNumber(2)
  set to($1.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasTo() => $_has(1);
  @$pb.TagNumber(2)
  void clearTo() => $_clearField(2);
  @$pb.TagNumber(2)
  $1.Timestamp ensureTo() => $_ensure(1);

  /// Bucket width of `series`; default DAY. Buckets follow the caller's time zone.
  @$pb.TagNumber(3)
  EarningsBucket get bucket => $_getN(2);
  @$pb.TagNumber(3)
  set bucket(EarningsBucket value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasBucket() => $_has(2);
  @$pb.TagNumber(3)
  void clearBucket() => $_clearField(3);
}

class GetEarningsSummaryResponse extends $pb.GeneratedMessage {
  factory GetEarningsSummaryResponse({
    $fixnum.Int64? available,
    $fixnum.Int64? pendingPayout,
    $fixnum.Int64? lifetimeEarned,
    $fixnum.Int64? lifetimePaidOut,
    EarningsTotals? period,
    $core.Iterable<EarningsByReason>? byReason,
    $core.Iterable<EarningsPoint>? series,
    PayoutTerms? payoutTerms,
  }) {
    final result = GetEarningsSummaryResponse._();
    if (available != null) result.available = available;
    if (pendingPayout != null) result.pendingPayout = pendingPayout;
    if (lifetimeEarned != null) result.lifetimeEarned = lifetimeEarned;
    if (lifetimePaidOut != null) result.lifetimePaidOut = lifetimePaidOut;
    if (period != null) result.period = period;
    if (byReason != null) result.byReason.addAll(byReason);
    if (series != null) result.series.addAll(series);
    if (payoutTerms != null) result.payoutTerms = payoutTerms;
    return result;
  }

  GetEarningsSummaryResponse._();

  factory GetEarningsSummaryResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEarningsSummaryResponse()..mergeFromBuffer(data, registry);
  factory GetEarningsSummaryResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEarningsSummaryResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEarningsSummaryResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetEarningsSummaryResponse.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'available')
    ..aInt64(2, _omitFieldNames ? '' : 'pendingPayout')
    ..aInt64(3, _omitFieldNames ? '' : 'lifetimeEarned')
    ..aInt64(4, _omitFieldNames ? '' : 'lifetimePaidOut')
    ..aOM<EarningsTotals>(5, _omitFieldNames ? '' : 'period',
        subBuilder: EarningsTotals.$_createMessage)
    ..pPM<EarningsByReason>(6, _omitFieldNames ? '' : 'byReason',
        subBuilder: EarningsByReason.$_createMessage)
    ..pPM<EarningsPoint>(7, _omitFieldNames ? '' : 'series',
        subBuilder: EarningsPoint.$_createMessage)
    ..aOM<PayoutTerms>(8, _omitFieldNames ? '' : 'payoutTerms',
        subBuilder: PayoutTerms.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEarningsSummaryResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEarningsSummaryResponse copyWith(
          void Function(GetEarningsSummaryResponse) updates) =>
      super.copyWith(
              (message) => updates(message as GetEarningsSummaryResponse))
          as GetEarningsSummaryResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetEarningsSummaryResponse() / GetEarningsSummaryResponse.new instead')
  static GetEarningsSummaryResponse create() => GetEarningsSummaryResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      GetEarningsSummaryResponse._();
  @$core.override
  GetEarningsSummaryResponse createEmptyInstance() =>
      GetEarningsSummaryResponse._();
  @$core.pragma('dart2js:noInline')
  static GetEarningsSummaryResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEarningsSummaryResponse>(
          GetEarningsSummaryResponse.$_createMessage);
  static GetEarningsSummaryResponse? _defaultInstance;

  /// Earned coins that can be requested for payout right now.
  @$pb.TagNumber(1)
  $fixnum.Int64 get available => $_getI64(0);
  @$pb.TagNumber(1)
  set available($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAvailable() => $_has(0);
  @$pb.TagNumber(1)
  void clearAvailable() => $_clearField(1);

  /// Earned coins locked in an open payout request.
  @$pb.TagNumber(2)
  $fixnum.Int64 get pendingPayout => $_getI64(1);
  @$pb.TagNumber(2)
  set pendingPayout($fixnum.Int64 value) => $_setInt64(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPendingPayout() => $_has(1);
  @$pb.TagNumber(2)
  void clearPendingPayout() => $_clearField(2);

  /// Net earnings ever received.
  @$pb.TagNumber(3)
  $fixnum.Int64 get lifetimeEarned => $_getI64(2);
  @$pb.TagNumber(3)
  set lifetimeEarned($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasLifetimeEarned() => $_has(2);
  @$pb.TagNumber(3)
  void clearLifetimeEarned() => $_clearField(3);

  /// Earned coins already paid out.
  @$pb.TagNumber(4)
  $fixnum.Int64 get lifetimePaidOut => $_getI64(3);
  @$pb.TagNumber(4)
  set lifetimePaidOut($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLifetimePaidOut() => $_has(3);
  @$pb.TagNumber(4)
  void clearLifetimePaidOut() => $_clearField(4);

  /// Totals of the requested period.
  @$pb.TagNumber(5)
  EarningsTotals get period => $_getN(4);
  @$pb.TagNumber(5)
  set period(EarningsTotals value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasPeriod() => $_has(4);
  @$pb.TagNumber(5)
  void clearPeriod() => $_clearField(5);
  @$pb.TagNumber(5)
  EarningsTotals ensurePeriod() => $_ensure(4);

  /// The period split by reason, largest first.
  @$pb.TagNumber(6)
  $pb.PbList<EarningsByReason> get byReason => $_getList(5);

  /// The period over time; buckets without earnings are included as zeros.
  @$pb.TagNumber(7)
  $pb.PbList<EarningsPoint> get series => $_getList(6);

  @$pb.TagNumber(8)
  PayoutTerms get payoutTerms => $_getN(7);
  @$pb.TagNumber(8)
  set payoutTerms(PayoutTerms value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasPayoutTerms() => $_has(7);
  @$pb.TagNumber(8)
  void clearPayoutTerms() => $_clearField(8);
  @$pb.TagNumber(8)
  PayoutTerms ensurePayoutTerms() => $_ensure(7);
}

class PayoutRequest extends $pb.GeneratedMessage {
  factory PayoutRequest({
    $core.String? id,
    PayoutStatus? status,
    $fixnum.Int64? coins,
    $fixnum.Int64? payoutMinor,
    $core.String? currency,
    PayoutMethod? method,
    $core.String? destination,
    $core.String? note,
    $core.String? reviewNote,
    $core.String? paymentReference,
    $1.Timestamp? createdAt,
    $1.Timestamp? reviewedAt,
    $1.Timestamp? paidAt,
    $0.UserSummary? user,
    $0.UserSummary? reviewer,
    $core.bool? userSuspended,
  }) {
    final result = PayoutRequest._();
    if (id != null) result.id = id;
    if (status != null) result.status = status;
    if (coins != null) result.coins = coins;
    if (payoutMinor != null) result.payoutMinor = payoutMinor;
    if (currency != null) result.currency = currency;
    if (method != null) result.method = method;
    if (destination != null) result.destination = destination;
    if (note != null) result.note = note;
    if (reviewNote != null) result.reviewNote = reviewNote;
    if (paymentReference != null) result.paymentReference = paymentReference;
    if (createdAt != null) result.createdAt = createdAt;
    if (reviewedAt != null) result.reviewedAt = reviewedAt;
    if (paidAt != null) result.paidAt = paidAt;
    if (user != null) result.user = user;
    if (reviewer != null) result.reviewer = reviewer;
    if (userSuspended != null) result.userSuspended = userSuspended;
    return result;
  }

  PayoutRequest._();

  factory PayoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PayoutRequest()..mergeFromBuffer(data, registry);
  factory PayoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PayoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PayoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: PayoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aE<PayoutStatus>(2, _omitFieldNames ? '' : 'status',
        enumValues: PayoutStatus.values)
    ..aInt64(3, _omitFieldNames ? '' : 'coins')
    ..aInt64(4, _omitFieldNames ? '' : 'payoutMinor')
    ..aOS(5, _omitFieldNames ? '' : 'currency')
    ..aE<PayoutMethod>(6, _omitFieldNames ? '' : 'method',
        enumValues: PayoutMethod.values)
    ..aOS(7, _omitFieldNames ? '' : 'destination')
    ..aOS(8, _omitFieldNames ? '' : 'note')
    ..aOS(9, _omitFieldNames ? '' : 'reviewNote')
    ..aOS(10, _omitFieldNames ? '' : 'paymentReference')
    ..aOM<$1.Timestamp>(11, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(12, _omitFieldNames ? '' : 'reviewedAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$1.Timestamp>(13, _omitFieldNames ? '' : 'paidAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..aOM<$0.UserSummary>(14, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(15, _omitFieldNames ? '' : 'reviewer',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOB(16, _omitFieldNames ? '' : 'userSuspended')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PayoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PayoutRequest copyWith(void Function(PayoutRequest) updates) =>
      super.copyWith((message) => updates(message as PayoutRequest))
          as PayoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PayoutRequest() / PayoutRequest.new instead')
  static PayoutRequest create() => PayoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => PayoutRequest._();
  @$core.override
  PayoutRequest createEmptyInstance() => PayoutRequest._();
  @$core.pragma('dart2js:noInline')
  static PayoutRequest getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PayoutRequest>(
          PayoutRequest.$_createMessage);
  static PayoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  PayoutStatus get status => $_getN(1);
  @$pb.TagNumber(2)
  set status(PayoutStatus value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasStatus() => $_has(1);
  @$pb.TagNumber(2)
  void clearStatus() => $_clearField(2);

  /// Earned coins being paid out.
  @$pb.TagNumber(3)
  $fixnum.Int64 get coins => $_getI64(2);
  @$pb.TagNumber(3)
  set coins($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasCoins() => $_has(2);
  @$pb.TagNumber(3)
  void clearCoins() => $_clearField(3);

  /// Money to send for them, fixed at the rate in force when requested.
  @$pb.TagNumber(4)
  $fixnum.Int64 get payoutMinor => $_getI64(3);
  @$pb.TagNumber(4)
  set payoutMinor($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPayoutMinor() => $_has(3);
  @$pb.TagNumber(4)
  void clearPayoutMinor() => $_clearField(4);

  @$pb.TagNumber(5)
  $core.String get currency => $_getSZ(4);
  @$pb.TagNumber(5)
  set currency($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasCurrency() => $_has(4);
  @$pb.TagNumber(5)
  void clearCurrency() => $_clearField(5);

  @$pb.TagNumber(6)
  PayoutMethod get method => $_getN(5);
  @$pb.TagNumber(6)
  set method(PayoutMethod value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasMethod() => $_has(5);
  @$pb.TagNumber(6)
  void clearMethod() => $_clearField(6);

  /// Where to send the money (bank account, PayPal address...). Stored
  /// encrypted; only the requester and reviewers ever receive it.
  @$pb.TagNumber(7)
  $core.String get destination => $_getSZ(6);
  @$pb.TagNumber(7)
  set destination($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasDestination() => $_has(6);
  @$pb.TagNumber(7)
  void clearDestination() => $_clearField(7);

  /// The requester's message to the reviewer.
  @$pb.TagNumber(8)
  $core.String get note => $_getSZ(7);
  @$pb.TagNumber(8)
  set note($core.String value) => $_setString(7, value);
  @$pb.TagNumber(8)
  $core.bool hasNote() => $_has(7);
  @$pb.TagNumber(8)
  void clearNote() => $_clearField(8);

  /// The reviewer's message to the requester, e.g. why it was rejected.
  @$pb.TagNumber(9)
  $core.String get reviewNote => $_getSZ(8);
  @$pb.TagNumber(9)
  set reviewNote($core.String value) => $_setString(8, value);
  @$pb.TagNumber(9)
  $core.bool hasReviewNote() => $_has(8);
  @$pb.TagNumber(9)
  void clearReviewNote() => $_clearField(9);

  /// Proof of payment recorded when it was marked PAID (a transfer ID).
  @$pb.TagNumber(10)
  $core.String get paymentReference => $_getSZ(9);
  @$pb.TagNumber(10)
  set paymentReference($core.String value) => $_setString(9, value);
  @$pb.TagNumber(10)
  $core.bool hasPaymentReference() => $_has(9);
  @$pb.TagNumber(10)
  void clearPaymentReference() => $_clearField(10);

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

  /// When it was approved or rejected.
  @$pb.TagNumber(12)
  $1.Timestamp get reviewedAt => $_getN(11);
  @$pb.TagNumber(12)
  set reviewedAt($1.Timestamp value) => $_setField(12, value);
  @$pb.TagNumber(12)
  $core.bool hasReviewedAt() => $_has(11);
  @$pb.TagNumber(12)
  void clearReviewedAt() => $_clearField(12);
  @$pb.TagNumber(12)
  $1.Timestamp ensureReviewedAt() => $_ensure(11);

  @$pb.TagNumber(13)
  $1.Timestamp get paidAt => $_getN(12);
  @$pb.TagNumber(13)
  set paidAt($1.Timestamp value) => $_setField(13, value);
  @$pb.TagNumber(13)
  $core.bool hasPaidAt() => $_has(12);
  @$pb.TagNumber(13)
  void clearPaidAt() => $_clearField(13);
  @$pb.TagNumber(13)
  $1.Timestamp ensurePaidAt() => $_ensure(12);

  /// Who asked. Only set in staff views; unset once the account is deleted.
  @$pb.TagNumber(14)
  $0.UserSummary get user => $_getN(13);
  @$pb.TagNumber(14)
  set user($0.UserSummary value) => $_setField(14, value);
  @$pb.TagNumber(14)
  $core.bool hasUser() => $_has(13);
  @$pb.TagNumber(14)
  void clearUser() => $_clearField(14);
  @$pb.TagNumber(14)
  $0.UserSummary ensureUser() => $_ensure(13);

  /// Who approved or rejected. Only set in staff views.
  @$pb.TagNumber(15)
  $0.UserSummary get reviewer => $_getN(14);
  @$pb.TagNumber(15)
  set reviewer($0.UserSummary value) => $_setField(15, value);
  @$pb.TagNumber(15)
  $core.bool hasReviewer() => $_has(14);
  @$pb.TagNumber(15)
  void clearReviewer() => $_clearField(15);
  @$pb.TagNumber(15)
  $0.UserSummary ensureReviewer() => $_ensure(14);

  /// The requester's account is suspended right now: the request can be
  /// rejected, but not approved or paid until the suspension is lifted. Only
  /// set in staff views.
  @$pb.TagNumber(16)
  $core.bool get userSuspended => $_getBF(15);
  @$pb.TagNumber(16)
  set userSuspended($core.bool value) => $_setBool(15, value);
  @$pb.TagNumber(16)
  $core.bool hasUserSuspended() => $_has(15);
  @$pb.TagNumber(16)
  void clearUserSuspended() => $_clearField(16);
}

class RequestPayoutRequest extends $pb.GeneratedMessage {
  factory RequestPayoutRequest({
    $fixnum.Int64? coins,
    PayoutMethod? method,
    $core.String? destination,
    $core.String? note,
    $core.String? idempotencyKey,
  }) {
    final result = RequestPayoutRequest._();
    if (coins != null) result.coins = coins;
    if (method != null) result.method = method;
    if (destination != null) result.destination = destination;
    if (note != null) result.note = note;
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    return result;
  }

  RequestPayoutRequest._();

  factory RequestPayoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPayoutRequest()..mergeFromBuffer(data, registry);
  factory RequestPayoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPayoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestPayoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: RequestPayoutRequest.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'coins')
    ..aE<PayoutMethod>(2, _omitFieldNames ? '' : 'method',
        enumValues: PayoutMethod.values)
    ..aOS(3, _omitFieldNames ? '' : 'destination')
    ..aOS(4, _omitFieldNames ? '' : 'note')
    ..aOS(5, _omitFieldNames ? '' : 'idempotencyKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPayoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPayoutRequest copyWith(void Function(RequestPayoutRequest) updates) =>
      super.copyWith((message) => updates(message as RequestPayoutRequest))
          as RequestPayoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestPayoutRequest() / RequestPayoutRequest.new instead')
  static RequestPayoutRequest create() => RequestPayoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => RequestPayoutRequest._();
  @$core.override
  RequestPayoutRequest createEmptyInstance() => RequestPayoutRequest._();
  @$core.pragma('dart2js:noInline')
  static RequestPayoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestPayoutRequest>(
          RequestPayoutRequest.$_createMessage);
  static RequestPayoutRequest? _defaultInstance;

  /// Earned coins to pay out.
  @$pb.TagNumber(1)
  $fixnum.Int64 get coins => $_getI64(0);
  @$pb.TagNumber(1)
  set coins($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCoins() => $_has(0);
  @$pb.TagNumber(1)
  void clearCoins() => $_clearField(1);

  @$pb.TagNumber(2)
  PayoutMethod get method => $_getN(1);
  @$pb.TagNumber(2)
  set method(PayoutMethod value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasMethod() => $_has(1);
  @$pb.TagNumber(2)
  void clearMethod() => $_clearField(2);

  /// 1-500 characters.
  @$pb.TagNumber(3)
  $core.String get destination => $_getSZ(2);
  @$pb.TagNumber(3)
  set destination($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDestination() => $_has(2);
  @$pb.TagNumber(3)
  void clearDestination() => $_clearField(3);

  /// Optional, up to 500 characters.
  @$pb.TagNumber(4)
  $core.String get note => $_getSZ(3);
  @$pb.TagNumber(4)
  set note($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasNote() => $_has(3);
  @$pb.TagNumber(4)
  void clearNote() => $_clearField(4);

  /// Client-generated key (up to 200 chars) making retries safe: requesting
  /// again with the same key returns the same request; the same key with
  /// another amount, method or destination is IDEMPOTENCY_KEY_REUSED. Empty =
  /// no de-duplication.
  @$pb.TagNumber(5)
  $core.String get idempotencyKey => $_getSZ(4);
  @$pb.TagNumber(5)
  set idempotencyKey($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIdempotencyKey() => $_has(4);
  @$pb.TagNumber(5)
  void clearIdempotencyKey() => $_clearField(5);
}

class RequestPayoutResponse extends $pb.GeneratedMessage {
  factory RequestPayoutResponse({
    PayoutRequest? payout,
    Balance? balance,
  }) {
    final result = RequestPayoutResponse._();
    if (payout != null) result.payout = payout;
    if (balance != null) result.balance = balance;
    return result;
  }

  RequestPayoutResponse._();

  factory RequestPayoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPayoutResponse()..mergeFromBuffer(data, registry);
  factory RequestPayoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RequestPayoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RequestPayoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: RequestPayoutResponse.$_createMessage)
    ..aOM<PayoutRequest>(1, _omitFieldNames ? '' : 'payout',
        subBuilder: PayoutRequest.$_createMessage)
    ..aOM<Balance>(2, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPayoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RequestPayoutResponse copyWith(
          void Function(RequestPayoutResponse) updates) =>
      super.copyWith((message) => updates(message as RequestPayoutResponse))
          as RequestPayoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RequestPayoutResponse() / RequestPayoutResponse.new instead')
  static RequestPayoutResponse create() => RequestPayoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => RequestPayoutResponse._();
  @$core.override
  RequestPayoutResponse createEmptyInstance() => RequestPayoutResponse._();
  @$core.pragma('dart2js:noInline')
  static RequestPayoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RequestPayoutResponse>(
          RequestPayoutResponse.$_createMessage);
  static RequestPayoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PayoutRequest get payout => $_getN(0);
  @$pb.TagNumber(1)
  set payout(PayoutRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPayout() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayout() => $_clearField(1);
  @$pb.TagNumber(1)
  PayoutRequest ensurePayout() => $_ensure(0);

  @$pb.TagNumber(2)
  Balance get balance => $_getN(1);
  @$pb.TagNumber(2)
  set balance(Balance value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBalance() => $_has(1);
  @$pb.TagNumber(2)
  void clearBalance() => $_clearField(2);
  @$pb.TagNumber(2)
  Balance ensureBalance() => $_ensure(1);
}

class CancelPayoutRequestRequest extends $pb.GeneratedMessage {
  factory CancelPayoutRequestRequest({
    $core.String? payoutId,
  }) {
    final result = CancelPayoutRequestRequest._();
    if (payoutId != null) result.payoutId = payoutId;
    return result;
  }

  CancelPayoutRequestRequest._();

  factory CancelPayoutRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPayoutRequestRequest()..mergeFromBuffer(data, registry);
  factory CancelPayoutRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPayoutRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPayoutRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: CancelPayoutRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'payoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPayoutRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPayoutRequestRequest copyWith(
          void Function(CancelPayoutRequestRequest) updates) =>
      super.copyWith(
              (message) => updates(message as CancelPayoutRequestRequest))
          as CancelPayoutRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelPayoutRequestRequest() / CancelPayoutRequestRequest.new instead')
  static CancelPayoutRequestRequest create() => CancelPayoutRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelPayoutRequestRequest._();
  @$core.override
  CancelPayoutRequestRequest createEmptyInstance() =>
      CancelPayoutRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static CancelPayoutRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelPayoutRequestRequest>(
          CancelPayoutRequestRequest.$_createMessage);
  static CancelPayoutRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get payoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set payoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPayoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayoutId() => $_clearField(1);
}

class CancelPayoutRequestResponse extends $pb.GeneratedMessage {
  factory CancelPayoutRequestResponse({
    PayoutRequest? payout,
    Balance? balance,
  }) {
    final result = CancelPayoutRequestResponse._();
    if (payout != null) result.payout = payout;
    if (balance != null) result.balance = balance;
    return result;
  }

  CancelPayoutRequestResponse._();

  factory CancelPayoutRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPayoutRequestResponse()..mergeFromBuffer(data, registry);
  factory CancelPayoutRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      CancelPayoutRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'CancelPayoutRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: CancelPayoutRequestResponse.$_createMessage)
    ..aOM<PayoutRequest>(1, _omitFieldNames ? '' : 'payout',
        subBuilder: PayoutRequest.$_createMessage)
    ..aOM<Balance>(2, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPayoutRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  CancelPayoutRequestResponse copyWith(
          void Function(CancelPayoutRequestResponse) updates) =>
      super.copyWith(
              (message) => updates(message as CancelPayoutRequestResponse))
          as CancelPayoutRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use CancelPayoutRequestResponse() / CancelPayoutRequestResponse.new instead')
  static CancelPayoutRequestResponse create() =>
      CancelPayoutRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      CancelPayoutRequestResponse._();
  @$core.override
  CancelPayoutRequestResponse createEmptyInstance() =>
      CancelPayoutRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static CancelPayoutRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<CancelPayoutRequestResponse>(
          CancelPayoutRequestResponse.$_createMessage);
  static CancelPayoutRequestResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PayoutRequest get payout => $_getN(0);
  @$pb.TagNumber(1)
  set payout(PayoutRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPayout() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayout() => $_clearField(1);
  @$pb.TagNumber(1)
  PayoutRequest ensurePayout() => $_ensure(0);

  @$pb.TagNumber(2)
  Balance get balance => $_getN(1);
  @$pb.TagNumber(2)
  set balance(Balance value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBalance() => $_has(1);
  @$pb.TagNumber(2)
  void clearBalance() => $_clearField(2);
  @$pb.TagNumber(2)
  Balance ensureBalance() => $_ensure(1);
}

class ListPayoutRequestsRequest extends $pb.GeneratedMessage {
  factory ListPayoutRequestsRequest({
    $0.PageRequest? page,
  }) {
    final result = ListPayoutRequestsRequest._();
    if (page != null) result.page = page;
    return result;
  }

  ListPayoutRequestsRequest._();

  factory ListPayoutRequestsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutRequestsRequest()..mergeFromBuffer(data, registry);
  factory ListPayoutRequestsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutRequestsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPayoutRequestsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListPayoutRequestsRequest.$_createMessage)
    ..aOM<$0.PageRequest>(1, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutRequestsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutRequestsRequest copyWith(
          void Function(ListPayoutRequestsRequest) updates) =>
      super.copyWith((message) => updates(message as ListPayoutRequestsRequest))
          as ListPayoutRequestsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPayoutRequestsRequest() / ListPayoutRequestsRequest.new instead')
  static ListPayoutRequestsRequest create() => ListPayoutRequestsRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPayoutRequestsRequest._();
  @$core.override
  ListPayoutRequestsRequest createEmptyInstance() =>
      ListPayoutRequestsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPayoutRequestsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPayoutRequestsRequest>(
          ListPayoutRequestsRequest.$_createMessage);
  static ListPayoutRequestsRequest? _defaultInstance;

  /// Maximum 100 per page.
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

class ListPayoutRequestsResponse extends $pb.GeneratedMessage {
  factory ListPayoutRequestsResponse({
    $core.Iterable<PayoutRequest>? payouts,
    $0.PageInfo? page,
  }) {
    final result = ListPayoutRequestsResponse._();
    if (payouts != null) result.payouts.addAll(payouts);
    if (page != null) result.page = page;
    return result;
  }

  ListPayoutRequestsResponse._();

  factory ListPayoutRequestsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutRequestsResponse()..mergeFromBuffer(data, registry);
  factory ListPayoutRequestsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutRequestsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPayoutRequestsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListPayoutRequestsResponse.$_createMessage)
    ..pPM<PayoutRequest>(1, _omitFieldNames ? '' : 'payouts',
        subBuilder: PayoutRequest.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutRequestsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutRequestsResponse copyWith(
          void Function(ListPayoutRequestsResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListPayoutRequestsResponse))
          as ListPayoutRequestsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPayoutRequestsResponse() / ListPayoutRequestsResponse.new instead')
  static ListPayoutRequestsResponse create() => ListPayoutRequestsResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListPayoutRequestsResponse._();
  @$core.override
  ListPayoutRequestsResponse createEmptyInstance() =>
      ListPayoutRequestsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPayoutRequestsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPayoutRequestsResponse>(
          ListPayoutRequestsResponse.$_createMessage);
  static ListPayoutRequestsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PayoutRequest> get payouts => $_getList(0);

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

class ListPayoutQueueRequest extends $pb.GeneratedMessage {
  factory ListPayoutQueueRequest({
    PayoutStatus? status,
    $0.PageRequest? page,
  }) {
    final result = ListPayoutQueueRequest._();
    if (status != null) result.status = status;
    if (page != null) result.page = page;
    return result;
  }

  ListPayoutQueueRequest._();

  factory ListPayoutQueueRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutQueueRequest()..mergeFromBuffer(data, registry);
  factory ListPayoutQueueRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutQueueRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPayoutQueueRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListPayoutQueueRequest.$_createMessage)
    ..aE<PayoutStatus>(1, _omitFieldNames ? '' : 'status',
        enumValues: PayoutStatus.values)
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutQueueRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutQueueRequest copyWith(
          void Function(ListPayoutQueueRequest) updates) =>
      super.copyWith((message) => updates(message as ListPayoutQueueRequest))
          as ListPayoutQueueRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPayoutQueueRequest() / ListPayoutQueueRequest.new instead')
  static ListPayoutQueueRequest create() => ListPayoutQueueRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListPayoutQueueRequest._();
  @$core.override
  ListPayoutQueueRequest createEmptyInstance() => ListPayoutQueueRequest._();
  @$core.pragma('dart2js:noInline')
  static ListPayoutQueueRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPayoutQueueRequest>(
          ListPayoutQueueRequest.$_createMessage);
  static ListPayoutQueueRequest? _defaultInstance;

  /// Only requests in this status; unspecified = PENDING.
  @$pb.TagNumber(1)
  PayoutStatus get status => $_getN(0);
  @$pb.TagNumber(1)
  set status(PayoutStatus value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasStatus() => $_has(0);
  @$pb.TagNumber(1)
  void clearStatus() => $_clearField(1);

  /// Maximum 100 per page.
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

class ListPayoutQueueResponse extends $pb.GeneratedMessage {
  factory ListPayoutQueueResponse({
    $core.Iterable<PayoutRequest>? payouts,
    $0.PageInfo? page,
    $core.int? pendingCount,
  }) {
    final result = ListPayoutQueueResponse._();
    if (payouts != null) result.payouts.addAll(payouts);
    if (page != null) result.page = page;
    if (pendingCount != null) result.pendingCount = pendingCount;
    return result;
  }

  ListPayoutQueueResponse._();

  factory ListPayoutQueueResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutQueueResponse()..mergeFromBuffer(data, registry);
  factory ListPayoutQueueResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListPayoutQueueResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListPayoutQueueResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListPayoutQueueResponse.$_createMessage)
    ..pPM<PayoutRequest>(1, _omitFieldNames ? '' : 'payouts',
        subBuilder: PayoutRequest.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..aI(3, _omitFieldNames ? '' : 'pendingCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutQueueResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListPayoutQueueResponse copyWith(
          void Function(ListPayoutQueueResponse) updates) =>
      super.copyWith((message) => updates(message as ListPayoutQueueResponse))
          as ListPayoutQueueResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListPayoutQueueResponse() / ListPayoutQueueResponse.new instead')
  static ListPayoutQueueResponse create() => ListPayoutQueueResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListPayoutQueueResponse._();
  @$core.override
  ListPayoutQueueResponse createEmptyInstance() => ListPayoutQueueResponse._();
  @$core.pragma('dart2js:noInline')
  static ListPayoutQueueResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListPayoutQueueResponse>(
          ListPayoutQueueResponse.$_createMessage);
  static ListPayoutQueueResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<PayoutRequest> get payouts => $_getList(0);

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

  /// Requests waiting for review right now, whatever the filter.
  @$pb.TagNumber(3)
  $core.int get pendingCount => $_getIZ(2);
  @$pb.TagNumber(3)
  set pendingCount($core.int value) => $_setSignedInt32(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPendingCount() => $_has(2);
  @$pb.TagNumber(3)
  void clearPendingCount() => $_clearField(3);
}

class GetPayoutRequestRequest extends $pb.GeneratedMessage {
  factory GetPayoutRequestRequest({
    $core.String? payoutId,
  }) {
    final result = GetPayoutRequestRequest._();
    if (payoutId != null) result.payoutId = payoutId;
    return result;
  }

  GetPayoutRequestRequest._();

  factory GetPayoutRequestRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPayoutRequestRequest()..mergeFromBuffer(data, registry);
  factory GetPayoutRequestRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPayoutRequestRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPayoutRequestRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetPayoutRequestRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'payoutId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPayoutRequestRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPayoutRequestRequest copyWith(
          void Function(GetPayoutRequestRequest) updates) =>
      super.copyWith((message) => updates(message as GetPayoutRequestRequest))
          as GetPayoutRequestRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPayoutRequestRequest() / GetPayoutRequestRequest.new instead')
  static GetPayoutRequestRequest create() => GetPayoutRequestRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetPayoutRequestRequest._();
  @$core.override
  GetPayoutRequestRequest createEmptyInstance() => GetPayoutRequestRequest._();
  @$core.pragma('dart2js:noInline')
  static GetPayoutRequestRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPayoutRequestRequest>(
          GetPayoutRequestRequest.$_createMessage);
  static GetPayoutRequestRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get payoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set payoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPayoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayoutId() => $_clearField(1);
}

class GetPayoutRequestResponse extends $pb.GeneratedMessage {
  factory GetPayoutRequestResponse({
    PayoutRequest? payout,
  }) {
    final result = GetPayoutRequestResponse._();
    if (payout != null) result.payout = payout;
    return result;
  }

  GetPayoutRequestResponse._();

  factory GetPayoutRequestResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPayoutRequestResponse()..mergeFromBuffer(data, registry);
  factory GetPayoutRequestResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetPayoutRequestResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetPayoutRequestResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetPayoutRequestResponse.$_createMessage)
    ..aOM<PayoutRequest>(1, _omitFieldNames ? '' : 'payout',
        subBuilder: PayoutRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPayoutRequestResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetPayoutRequestResponse copyWith(
          void Function(GetPayoutRequestResponse) updates) =>
      super.copyWith((message) => updates(message as GetPayoutRequestResponse))
          as GetPayoutRequestResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetPayoutRequestResponse() / GetPayoutRequestResponse.new instead')
  static GetPayoutRequestResponse create() => GetPayoutRequestResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetPayoutRequestResponse._();
  @$core.override
  GetPayoutRequestResponse createEmptyInstance() =>
      GetPayoutRequestResponse._();
  @$core.pragma('dart2js:noInline')
  static GetPayoutRequestResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetPayoutRequestResponse>(
          GetPayoutRequestResponse.$_createMessage);
  static GetPayoutRequestResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PayoutRequest get payout => $_getN(0);
  @$pb.TagNumber(1)
  set payout(PayoutRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPayout() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayout() => $_clearField(1);
  @$pb.TagNumber(1)
  PayoutRequest ensurePayout() => $_ensure(0);
}

class ApprovePayoutRequest extends $pb.GeneratedMessage {
  factory ApprovePayoutRequest({
    $core.String? payoutId,
    $core.String? reviewNote,
  }) {
    final result = ApprovePayoutRequest._();
    if (payoutId != null) result.payoutId = payoutId;
    if (reviewNote != null) result.reviewNote = reviewNote;
    return result;
  }

  ApprovePayoutRequest._();

  factory ApprovePayoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePayoutRequest()..mergeFromBuffer(data, registry);
  factory ApprovePayoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePayoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApprovePayoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ApprovePayoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'payoutId')
    ..aOS(2, _omitFieldNames ? '' : 'reviewNote')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePayoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePayoutRequest copyWith(void Function(ApprovePayoutRequest) updates) =>
      super.copyWith((message) => updates(message as ApprovePayoutRequest))
          as ApprovePayoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApprovePayoutRequest() / ApprovePayoutRequest.new instead')
  static ApprovePayoutRequest create() => ApprovePayoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => ApprovePayoutRequest._();
  @$core.override
  ApprovePayoutRequest createEmptyInstance() => ApprovePayoutRequest._();
  @$core.pragma('dart2js:noInline')
  static ApprovePayoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApprovePayoutRequest>(
          ApprovePayoutRequest.$_createMessage);
  static ApprovePayoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get payoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set payoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPayoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayoutId() => $_clearField(1);

  /// Optional message to the requester, up to 500 characters.
  @$pb.TagNumber(2)
  $core.String get reviewNote => $_getSZ(1);
  @$pb.TagNumber(2)
  set reviewNote($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReviewNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearReviewNote() => $_clearField(2);
}

class ApprovePayoutResponse extends $pb.GeneratedMessage {
  factory ApprovePayoutResponse({
    PayoutRequest? payout,
  }) {
    final result = ApprovePayoutResponse._();
    if (payout != null) result.payout = payout;
    return result;
  }

  ApprovePayoutResponse._();

  factory ApprovePayoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePayoutResponse()..mergeFromBuffer(data, registry);
  factory ApprovePayoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ApprovePayoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ApprovePayoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ApprovePayoutResponse.$_createMessage)
    ..aOM<PayoutRequest>(1, _omitFieldNames ? '' : 'payout',
        subBuilder: PayoutRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePayoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ApprovePayoutResponse copyWith(
          void Function(ApprovePayoutResponse) updates) =>
      super.copyWith((message) => updates(message as ApprovePayoutResponse))
          as ApprovePayoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ApprovePayoutResponse() / ApprovePayoutResponse.new instead')
  static ApprovePayoutResponse create() => ApprovePayoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => ApprovePayoutResponse._();
  @$core.override
  ApprovePayoutResponse createEmptyInstance() => ApprovePayoutResponse._();
  @$core.pragma('dart2js:noInline')
  static ApprovePayoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ApprovePayoutResponse>(
          ApprovePayoutResponse.$_createMessage);
  static ApprovePayoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PayoutRequest get payout => $_getN(0);
  @$pb.TagNumber(1)
  set payout(PayoutRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPayout() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayout() => $_clearField(1);
  @$pb.TagNumber(1)
  PayoutRequest ensurePayout() => $_ensure(0);
}

class RejectPayoutRequest extends $pb.GeneratedMessage {
  factory RejectPayoutRequest({
    $core.String? payoutId,
    $core.String? reviewNote,
  }) {
    final result = RejectPayoutRequest._();
    if (payoutId != null) result.payoutId = payoutId;
    if (reviewNote != null) result.reviewNote = reviewNote;
    return result;
  }

  RejectPayoutRequest._();

  factory RejectPayoutRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPayoutRequest()..mergeFromBuffer(data, registry);
  factory RejectPayoutRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPayoutRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RejectPayoutRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: RejectPayoutRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'payoutId')
    ..aOS(2, _omitFieldNames ? '' : 'reviewNote')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPayoutRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPayoutRequest copyWith(void Function(RejectPayoutRequest) updates) =>
      super.copyWith((message) => updates(message as RejectPayoutRequest))
          as RejectPayoutRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use RejectPayoutRequest() / RejectPayoutRequest.new instead')
  static RejectPayoutRequest create() => RejectPayoutRequest._();
  static $pb.GeneratedMessage $_createMessage() => RejectPayoutRequest._();
  @$core.override
  RejectPayoutRequest createEmptyInstance() => RejectPayoutRequest._();
  @$core.pragma('dart2js:noInline')
  static RejectPayoutRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RejectPayoutRequest>(
          RejectPayoutRequest.$_createMessage);
  static RejectPayoutRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get payoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set payoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPayoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayoutId() => $_clearField(1);

  /// Why, shown to the requester. Required, up to 500 characters.
  @$pb.TagNumber(2)
  $core.String get reviewNote => $_getSZ(1);
  @$pb.TagNumber(2)
  set reviewNote($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReviewNote() => $_has(1);
  @$pb.TagNumber(2)
  void clearReviewNote() => $_clearField(2);
}

class RejectPayoutResponse extends $pb.GeneratedMessage {
  factory RejectPayoutResponse({
    PayoutRequest? payout,
  }) {
    final result = RejectPayoutResponse._();
    if (payout != null) result.payout = payout;
    return result;
  }

  RejectPayoutResponse._();

  factory RejectPayoutResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPayoutResponse()..mergeFromBuffer(data, registry);
  factory RejectPayoutResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      RejectPayoutResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'RejectPayoutResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: RejectPayoutResponse.$_createMessage)
    ..aOM<PayoutRequest>(1, _omitFieldNames ? '' : 'payout',
        subBuilder: PayoutRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPayoutResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  RejectPayoutResponse copyWith(void Function(RejectPayoutResponse) updates) =>
      super.copyWith((message) => updates(message as RejectPayoutResponse))
          as RejectPayoutResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use RejectPayoutResponse() / RejectPayoutResponse.new instead')
  static RejectPayoutResponse create() => RejectPayoutResponse._();
  static $pb.GeneratedMessage $_createMessage() => RejectPayoutResponse._();
  @$core.override
  RejectPayoutResponse createEmptyInstance() => RejectPayoutResponse._();
  @$core.pragma('dart2js:noInline')
  static RejectPayoutResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<RejectPayoutResponse>(
          RejectPayoutResponse.$_createMessage);
  static RejectPayoutResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PayoutRequest get payout => $_getN(0);
  @$pb.TagNumber(1)
  set payout(PayoutRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPayout() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayout() => $_clearField(1);
  @$pb.TagNumber(1)
  PayoutRequest ensurePayout() => $_ensure(0);
}

class MarkPayoutPaidRequest extends $pb.GeneratedMessage {
  factory MarkPayoutPaidRequest({
    $core.String? payoutId,
    $core.String? paymentReference,
  }) {
    final result = MarkPayoutPaidRequest._();
    if (payoutId != null) result.payoutId = payoutId;
    if (paymentReference != null) result.paymentReference = paymentReference;
    return result;
  }

  MarkPayoutPaidRequest._();

  factory MarkPayoutPaidRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkPayoutPaidRequest()..mergeFromBuffer(data, registry);
  factory MarkPayoutPaidRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkPayoutPaidRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkPayoutPaidRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: MarkPayoutPaidRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'payoutId')
    ..aOS(2, _omitFieldNames ? '' : 'paymentReference')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkPayoutPaidRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkPayoutPaidRequest copyWith(
          void Function(MarkPayoutPaidRequest) updates) =>
      super.copyWith((message) => updates(message as MarkPayoutPaidRequest))
          as MarkPayoutPaidRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkPayoutPaidRequest() / MarkPayoutPaidRequest.new instead')
  static MarkPayoutPaidRequest create() => MarkPayoutPaidRequest._();
  static $pb.GeneratedMessage $_createMessage() => MarkPayoutPaidRequest._();
  @$core.override
  MarkPayoutPaidRequest createEmptyInstance() => MarkPayoutPaidRequest._();
  @$core.pragma('dart2js:noInline')
  static MarkPayoutPaidRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkPayoutPaidRequest>(
          MarkPayoutPaidRequest.$_createMessage);
  static MarkPayoutPaidRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get payoutId => $_getSZ(0);
  @$pb.TagNumber(1)
  set payoutId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasPayoutId() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayoutId() => $_clearField(1);

  /// Proof of payment (transfer ID, gift card order...), up to 200 characters.
  @$pb.TagNumber(2)
  $core.String get paymentReference => $_getSZ(1);
  @$pb.TagNumber(2)
  set paymentReference($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPaymentReference() => $_has(1);
  @$pb.TagNumber(2)
  void clearPaymentReference() => $_clearField(2);
}

class MarkPayoutPaidResponse extends $pb.GeneratedMessage {
  factory MarkPayoutPaidResponse({
    PayoutRequest? payout,
  }) {
    final result = MarkPayoutPaidResponse._();
    if (payout != null) result.payout = payout;
    return result;
  }

  MarkPayoutPaidResponse._();

  factory MarkPayoutPaidResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkPayoutPaidResponse()..mergeFromBuffer(data, registry);
  factory MarkPayoutPaidResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      MarkPayoutPaidResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'MarkPayoutPaidResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: MarkPayoutPaidResponse.$_createMessage)
    ..aOM<PayoutRequest>(1, _omitFieldNames ? '' : 'payout',
        subBuilder: PayoutRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkPayoutPaidResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  MarkPayoutPaidResponse copyWith(
          void Function(MarkPayoutPaidResponse) updates) =>
      super.copyWith((message) => updates(message as MarkPayoutPaidResponse))
          as MarkPayoutPaidResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use MarkPayoutPaidResponse() / MarkPayoutPaidResponse.new instead')
  static MarkPayoutPaidResponse create() => MarkPayoutPaidResponse._();
  static $pb.GeneratedMessage $_createMessage() => MarkPayoutPaidResponse._();
  @$core.override
  MarkPayoutPaidResponse createEmptyInstance() => MarkPayoutPaidResponse._();
  @$core.pragma('dart2js:noInline')
  static MarkPayoutPaidResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<MarkPayoutPaidResponse>(
          MarkPayoutPaidResponse.$_createMessage);
  static MarkPayoutPaidResponse? _defaultInstance;

  @$pb.TagNumber(1)
  PayoutRequest get payout => $_getN(0);
  @$pb.TagNumber(1)
  set payout(PayoutRequest value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPayout() => $_has(0);
  @$pb.TagNumber(1)
  void clearPayout() => $_clearField(1);
  @$pb.TagNumber(1)
  PayoutRequest ensurePayout() => $_ensure(0);
}

class GetUserWalletRequest extends $pb.GeneratedMessage {
  factory GetUserWalletRequest({
    $core.String? userId,
  }) {
    final result = GetUserWalletRequest._();
    if (userId != null) result.userId = userId;
    return result;
  }

  GetUserWalletRequest._();

  factory GetUserWalletRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserWalletRequest()..mergeFromBuffer(data, registry);
  factory GetUserWalletRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserWalletRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUserWalletRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetUserWalletRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserWalletRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserWalletRequest copyWith(void Function(GetUserWalletRequest) updates) =>
      super.copyWith((message) => updates(message as GetUserWalletRequest))
          as GetUserWalletRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUserWalletRequest() / GetUserWalletRequest.new instead')
  static GetUserWalletRequest create() => GetUserWalletRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetUserWalletRequest._();
  @$core.override
  GetUserWalletRequest createEmptyInstance() => GetUserWalletRequest._();
  @$core.pragma('dart2js:noInline')
  static GetUserWalletRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUserWalletRequest>(
          GetUserWalletRequest.$_createMessage);
  static GetUserWalletRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);
}

class GetUserWalletResponse extends $pb.GeneratedMessage {
  factory GetUserWalletResponse({
    $0.UserSummary? user,
    Balance? balance,
    $fixnum.Int64? pendingPayout,
    $fixnum.Int64? lifetimeEarned,
    $fixnum.Int64? lifetimePaidOut,
    $fixnum.Int64? lifetimePurchased,
  }) {
    final result = GetUserWalletResponse._();
    if (user != null) result.user = user;
    if (balance != null) result.balance = balance;
    if (pendingPayout != null) result.pendingPayout = pendingPayout;
    if (lifetimeEarned != null) result.lifetimeEarned = lifetimeEarned;
    if (lifetimePaidOut != null) result.lifetimePaidOut = lifetimePaidOut;
    if (lifetimePurchased != null) result.lifetimePurchased = lifetimePurchased;
    return result;
  }

  GetUserWalletResponse._();

  factory GetUserWalletResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserWalletResponse()..mergeFromBuffer(data, registry);
  factory GetUserWalletResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetUserWalletResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetUserWalletResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: GetUserWalletResponse.$_createMessage)
    ..aOM<$0.UserSummary>(1, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<Balance>(2, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..aInt64(3, _omitFieldNames ? '' : 'pendingPayout')
    ..aInt64(4, _omitFieldNames ? '' : 'lifetimeEarned')
    ..aInt64(5, _omitFieldNames ? '' : 'lifetimePaidOut')
    ..aInt64(6, _omitFieldNames ? '' : 'lifetimePurchased')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserWalletResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetUserWalletResponse copyWith(
          void Function(GetUserWalletResponse) updates) =>
      super.copyWith((message) => updates(message as GetUserWalletResponse))
          as GetUserWalletResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetUserWalletResponse() / GetUserWalletResponse.new instead')
  static GetUserWalletResponse create() => GetUserWalletResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetUserWalletResponse._();
  @$core.override
  GetUserWalletResponse createEmptyInstance() => GetUserWalletResponse._();
  @$core.pragma('dart2js:noInline')
  static GetUserWalletResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetUserWalletResponse>(
          GetUserWalletResponse.$_createMessage);
  static GetUserWalletResponse? _defaultInstance;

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
  Balance get balance => $_getN(1);
  @$pb.TagNumber(2)
  set balance(Balance value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBalance() => $_has(1);
  @$pb.TagNumber(2)
  void clearBalance() => $_clearField(2);
  @$pb.TagNumber(2)
  Balance ensureBalance() => $_ensure(1);

  /// Earned coins locked in an open payout request.
  @$pb.TagNumber(3)
  $fixnum.Int64 get pendingPayout => $_getI64(2);
  @$pb.TagNumber(3)
  set pendingPayout($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasPendingPayout() => $_has(2);
  @$pb.TagNumber(3)
  void clearPendingPayout() => $_clearField(3);

  /// Net earnings ever received.
  @$pb.TagNumber(4)
  $fixnum.Int64 get lifetimeEarned => $_getI64(3);
  @$pb.TagNumber(4)
  set lifetimeEarned($fixnum.Int64 value) => $_setInt64(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLifetimeEarned() => $_has(3);
  @$pb.TagNumber(4)
  void clearLifetimeEarned() => $_clearField(4);

  /// Earned coins already paid out.
  @$pb.TagNumber(5)
  $fixnum.Int64 get lifetimePaidOut => $_getI64(4);
  @$pb.TagNumber(5)
  set lifetimePaidOut($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasLifetimePaidOut() => $_has(4);
  @$pb.TagNumber(5)
  void clearLifetimePaidOut() => $_clearField(5);

  /// Coins bought in completed purchases, bonus coins included.
  @$pb.TagNumber(6)
  $fixnum.Int64 get lifetimePurchased => $_getI64(5);
  @$pb.TagNumber(6)
  set lifetimePurchased($fixnum.Int64 value) => $_setInt64(5, value);
  @$pb.TagNumber(6)
  $core.bool hasLifetimePurchased() => $_has(5);
  @$pb.TagNumber(6)
  void clearLifetimePurchased() => $_clearField(6);
}

class ListUserLedgerEntriesRequest extends $pb.GeneratedMessage {
  factory ListUserLedgerEntriesRequest({
    $core.String? userId,
    LedgerAccount? account,
    $0.PageRequest? page,
  }) {
    final result = ListUserLedgerEntriesRequest._();
    if (userId != null) result.userId = userId;
    if (account != null) result.account = account;
    if (page != null) result.page = page;
    return result;
  }

  ListUserLedgerEntriesRequest._();

  factory ListUserLedgerEntriesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserLedgerEntriesRequest()..mergeFromBuffer(data, registry);
  factory ListUserLedgerEntriesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserLedgerEntriesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserLedgerEntriesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListUserLedgerEntriesRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aE<LedgerAccount>(2, _omitFieldNames ? '' : 'account',
        enumValues: LedgerAccount.values)
    ..aOM<$0.PageRequest>(3, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserLedgerEntriesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserLedgerEntriesRequest copyWith(
          void Function(ListUserLedgerEntriesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListUserLedgerEntriesRequest))
          as ListUserLedgerEntriesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserLedgerEntriesRequest() / ListUserLedgerEntriesRequest.new instead')
  static ListUserLedgerEntriesRequest create() =>
      ListUserLedgerEntriesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUserLedgerEntriesRequest._();
  @$core.override
  ListUserLedgerEntriesRequest createEmptyInstance() =>
      ListUserLedgerEntriesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListUserLedgerEntriesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserLedgerEntriesRequest>(
          ListUserLedgerEntriesRequest.$_createMessage);
  static ListUserLedgerEntriesRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Only entries that touched this balance; unspecified = both.
  @$pb.TagNumber(2)
  LedgerAccount get account => $_getN(1);
  @$pb.TagNumber(2)
  set account(LedgerAccount value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAccount() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccount() => $_clearField(2);

  /// Maximum 100 per page.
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

class ListUserLedgerEntriesResponse extends $pb.GeneratedMessage {
  factory ListUserLedgerEntriesResponse({
    $core.Iterable<LedgerEntry>? entries,
    $0.PageInfo? page,
  }) {
    final result = ListUserLedgerEntriesResponse._();
    if (entries != null) result.entries.addAll(entries);
    if (page != null) result.page = page;
    return result;
  }

  ListUserLedgerEntriesResponse._();

  factory ListUserLedgerEntriesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserLedgerEntriesResponse()..mergeFromBuffer(data, registry);
  factory ListUserLedgerEntriesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListUserLedgerEntriesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListUserLedgerEntriesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListUserLedgerEntriesResponse.$_createMessage)
    ..pPM<LedgerEntry>(1, _omitFieldNames ? '' : 'entries',
        subBuilder: LedgerEntry.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserLedgerEntriesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListUserLedgerEntriesResponse copyWith(
          void Function(ListUserLedgerEntriesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListUserLedgerEntriesResponse))
          as ListUserLedgerEntriesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListUserLedgerEntriesResponse() / ListUserLedgerEntriesResponse.new instead')
  static ListUserLedgerEntriesResponse create() =>
      ListUserLedgerEntriesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListUserLedgerEntriesResponse._();
  @$core.override
  ListUserLedgerEntriesResponse createEmptyInstance() =>
      ListUserLedgerEntriesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListUserLedgerEntriesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListUserLedgerEntriesResponse>(
          ListUserLedgerEntriesResponse.$_createMessage);
  static ListUserLedgerEntriesResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<LedgerEntry> get entries => $_getList(0);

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

/// One manual correction of a balance, as kept in the adjustment log.
class Adjustment extends $pb.GeneratedMessage {
  factory Adjustment({
    $core.String? id,
    $0.UserSummary? user,
    $0.UserSummary? admin,
    LedgerAccount? account,
    $fixnum.Int64? delta,
    $core.String? reason,
    $core.String? entryId,
    $1.Timestamp? createdAt,
  }) {
    final result = Adjustment._();
    if (id != null) result.id = id;
    if (user != null) result.user = user;
    if (admin != null) result.admin = admin;
    if (account != null) result.account = account;
    if (delta != null) result.delta = delta;
    if (reason != null) result.reason = reason;
    if (entryId != null) result.entryId = entryId;
    if (createdAt != null) result.createdAt = createdAt;
    return result;
  }

  Adjustment._();

  factory Adjustment.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Adjustment()..mergeFromBuffer(data, registry);
  factory Adjustment.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Adjustment()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Adjustment',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: Adjustment.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'id')
    ..aOM<$0.UserSummary>(2, _omitFieldNames ? '' : 'user',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aOM<$0.UserSummary>(3, _omitFieldNames ? '' : 'admin',
        subBuilder: $0.UserSummary.$_createMessage)
    ..aE<LedgerAccount>(4, _omitFieldNames ? '' : 'account',
        enumValues: LedgerAccount.values)
    ..aInt64(5, _omitFieldNames ? '' : 'delta')
    ..aOS(6, _omitFieldNames ? '' : 'reason')
    ..aOS(7, _omitFieldNames ? '' : 'entryId')
    ..aOM<$1.Timestamp>(8, _omitFieldNames ? '' : 'createdAt',
        subBuilder: $1.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Adjustment clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Adjustment copyWith(void Function(Adjustment) updates) =>
      super.copyWith((message) => updates(message as Adjustment)) as Adjustment;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Adjustment() / Adjustment.new instead')
  static Adjustment create() => Adjustment._();
  static $pb.GeneratedMessage $_createMessage() => Adjustment._();
  @$core.override
  Adjustment createEmptyInstance() => Adjustment._();
  @$core.pragma('dart2js:noInline')
  static Adjustment getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Adjustment>(Adjustment.$_createMessage);
  static Adjustment? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get id => $_getSZ(0);
  @$pb.TagNumber(1)
  set id($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  /// Whose balance changed; unset once the account is deleted.
  @$pb.TagNumber(2)
  $0.UserSummary get user => $_getN(1);
  @$pb.TagNumber(2)
  set user($0.UserSummary value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasUser() => $_has(1);
  @$pb.TagNumber(2)
  void clearUser() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.UserSummary ensureUser() => $_ensure(1);

  /// Who made the adjustment.
  @$pb.TagNumber(3)
  $0.UserSummary get admin => $_getN(2);
  @$pb.TagNumber(3)
  set admin($0.UserSummary value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasAdmin() => $_has(2);
  @$pb.TagNumber(3)
  void clearAdmin() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.UserSummary ensureAdmin() => $_ensure(2);

  @$pb.TagNumber(4)
  LedgerAccount get account => $_getN(3);
  @$pb.TagNumber(4)
  set account(LedgerAccount value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasAccount() => $_has(3);
  @$pb.TagNumber(4)
  void clearAccount() => $_clearField(4);

  /// Signed number of coins added (positive) or removed (negative).
  @$pb.TagNumber(5)
  $fixnum.Int64 get delta => $_getI64(4);
  @$pb.TagNumber(5)
  set delta($fixnum.Int64 value) => $_setInt64(4, value);
  @$pb.TagNumber(5)
  $core.bool hasDelta() => $_has(4);
  @$pb.TagNumber(5)
  void clearDelta() => $_clearField(5);

  /// Why. Internal: never shown to the user.
  @$pb.TagNumber(6)
  $core.String get reason => $_getSZ(5);
  @$pb.TagNumber(6)
  set reason($core.String value) => $_setString(5, value);
  @$pb.TagNumber(6)
  $core.bool hasReason() => $_has(5);
  @$pb.TagNumber(6)
  void clearReason() => $_clearField(6);

  /// The ledger entry that carried it out.
  @$pb.TagNumber(7)
  $core.String get entryId => $_getSZ(6);
  @$pb.TagNumber(7)
  set entryId($core.String value) => $_setString(6, value);
  @$pb.TagNumber(7)
  $core.bool hasEntryId() => $_has(6);
  @$pb.TagNumber(7)
  void clearEntryId() => $_clearField(7);

  @$pb.TagNumber(8)
  $1.Timestamp get createdAt => $_getN(7);
  @$pb.TagNumber(8)
  set createdAt($1.Timestamp value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasCreatedAt() => $_has(7);
  @$pb.TagNumber(8)
  void clearCreatedAt() => $_clearField(8);
  @$pb.TagNumber(8)
  $1.Timestamp ensureCreatedAt() => $_ensure(7);
}

class AdjustBalanceRequest extends $pb.GeneratedMessage {
  factory AdjustBalanceRequest({
    $core.String? userId,
    LedgerAccount? account,
    $fixnum.Int64? delta,
    $core.String? reason,
    $core.String? idempotencyKey,
  }) {
    final result = AdjustBalanceRequest._();
    if (userId != null) result.userId = userId;
    if (account != null) result.account = account;
    if (delta != null) result.delta = delta;
    if (reason != null) result.reason = reason;
    if (idempotencyKey != null) result.idempotencyKey = idempotencyKey;
    return result;
  }

  AdjustBalanceRequest._();

  factory AdjustBalanceRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AdjustBalanceRequest()..mergeFromBuffer(data, registry);
  factory AdjustBalanceRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AdjustBalanceRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AdjustBalanceRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: AdjustBalanceRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aE<LedgerAccount>(2, _omitFieldNames ? '' : 'account',
        enumValues: LedgerAccount.values)
    ..aInt64(3, _omitFieldNames ? '' : 'delta')
    ..aOS(4, _omitFieldNames ? '' : 'reason')
    ..aOS(5, _omitFieldNames ? '' : 'idempotencyKey')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AdjustBalanceRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AdjustBalanceRequest copyWith(void Function(AdjustBalanceRequest) updates) =>
      super.copyWith((message) => updates(message as AdjustBalanceRequest))
          as AdjustBalanceRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AdjustBalanceRequest() / AdjustBalanceRequest.new instead')
  static AdjustBalanceRequest create() => AdjustBalanceRequest._();
  static $pb.GeneratedMessage $_createMessage() => AdjustBalanceRequest._();
  @$core.override
  AdjustBalanceRequest createEmptyInstance() => AdjustBalanceRequest._();
  @$core.pragma('dart2js:noInline')
  static AdjustBalanceRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AdjustBalanceRequest>(
          AdjustBalanceRequest.$_createMessage);
  static AdjustBalanceRequest? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  LedgerAccount get account => $_getN(1);
  @$pb.TagNumber(2)
  set account(LedgerAccount value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasAccount() => $_has(1);
  @$pb.TagNumber(2)
  void clearAccount() => $_clearField(2);

  /// Signed number of coins: positive adds, negative removes.
  @$pb.TagNumber(3)
  $fixnum.Int64 get delta => $_getI64(2);
  @$pb.TagNumber(3)
  set delta($fixnum.Int64 value) => $_setInt64(2, value);
  @$pb.TagNumber(3)
  $core.bool hasDelta() => $_has(2);
  @$pb.TagNumber(3)
  void clearDelta() => $_clearField(3);

  /// Required, up to 500 characters.
  @$pb.TagNumber(4)
  $core.String get reason => $_getSZ(3);
  @$pb.TagNumber(4)
  set reason($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasReason() => $_has(3);
  @$pb.TagNumber(4)
  void clearReason() => $_clearField(4);

  /// Client-generated key (up to 200 chars) making retries safe: repeating
  /// the call with the same key returns the first adjustment. Empty = no
  /// de-duplication.
  @$pb.TagNumber(5)
  $core.String get idempotencyKey => $_getSZ(4);
  @$pb.TagNumber(5)
  set idempotencyKey($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasIdempotencyKey() => $_has(4);
  @$pb.TagNumber(5)
  void clearIdempotencyKey() => $_clearField(5);
}

class AdjustBalanceResponse extends $pb.GeneratedMessage {
  factory AdjustBalanceResponse({
    Adjustment? adjustment,
    Balance? balance,
  }) {
    final result = AdjustBalanceResponse._();
    if (adjustment != null) result.adjustment = adjustment;
    if (balance != null) result.balance = balance;
    return result;
  }

  AdjustBalanceResponse._();

  factory AdjustBalanceResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AdjustBalanceResponse()..mergeFromBuffer(data, registry);
  factory AdjustBalanceResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AdjustBalanceResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AdjustBalanceResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: AdjustBalanceResponse.$_createMessage)
    ..aOM<Adjustment>(1, _omitFieldNames ? '' : 'adjustment',
        subBuilder: Adjustment.$_createMessage)
    ..aOM<Balance>(2, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AdjustBalanceResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AdjustBalanceResponse copyWith(
          void Function(AdjustBalanceResponse) updates) =>
      super.copyWith((message) => updates(message as AdjustBalanceResponse))
          as AdjustBalanceResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use AdjustBalanceResponse() / AdjustBalanceResponse.new instead')
  static AdjustBalanceResponse create() => AdjustBalanceResponse._();
  static $pb.GeneratedMessage $_createMessage() => AdjustBalanceResponse._();
  @$core.override
  AdjustBalanceResponse createEmptyInstance() => AdjustBalanceResponse._();
  @$core.pragma('dart2js:noInline')
  static AdjustBalanceResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AdjustBalanceResponse>(
          AdjustBalanceResponse.$_createMessage);
  static AdjustBalanceResponse? _defaultInstance;

  @$pb.TagNumber(1)
  Adjustment get adjustment => $_getN(0);
  @$pb.TagNumber(1)
  set adjustment(Adjustment value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasAdjustment() => $_has(0);
  @$pb.TagNumber(1)
  void clearAdjustment() => $_clearField(1);
  @$pb.TagNumber(1)
  Adjustment ensureAdjustment() => $_ensure(0);

  /// The user's balance after the adjustment.
  @$pb.TagNumber(2)
  Balance get balance => $_getN(1);
  @$pb.TagNumber(2)
  set balance(Balance value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasBalance() => $_has(1);
  @$pb.TagNumber(2)
  void clearBalance() => $_clearField(2);
  @$pb.TagNumber(2)
  Balance ensureBalance() => $_ensure(1);
}

class ListAdjustmentsRequest extends $pb.GeneratedMessage {
  factory ListAdjustmentsRequest({
    $core.String? userId,
    $0.PageRequest? page,
  }) {
    final result = ListAdjustmentsRequest._();
    if (userId != null) result.userId = userId;
    if (page != null) result.page = page;
    return result;
  }

  ListAdjustmentsRequest._();

  factory ListAdjustmentsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAdjustmentsRequest()..mergeFromBuffer(data, registry);
  factory ListAdjustmentsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAdjustmentsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAdjustmentsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListAdjustmentsRequest.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.PageRequest>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAdjustmentsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAdjustmentsRequest copyWith(
          void Function(ListAdjustmentsRequest) updates) =>
      super.copyWith((message) => updates(message as ListAdjustmentsRequest))
          as ListAdjustmentsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAdjustmentsRequest() / ListAdjustmentsRequest.new instead')
  static ListAdjustmentsRequest create() => ListAdjustmentsRequest._();
  static $pb.GeneratedMessage $_createMessage() => ListAdjustmentsRequest._();
  @$core.override
  ListAdjustmentsRequest createEmptyInstance() => ListAdjustmentsRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAdjustmentsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAdjustmentsRequest>(
          ListAdjustmentsRequest.$_createMessage);
  static ListAdjustmentsRequest? _defaultInstance;

  /// Only adjustments of this user's balances; empty = everyone.
  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  /// Maximum 100 per page.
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

class ListAdjustmentsResponse extends $pb.GeneratedMessage {
  factory ListAdjustmentsResponse({
    $core.Iterable<Adjustment>? adjustments,
    $0.PageInfo? page,
  }) {
    final result = ListAdjustmentsResponse._();
    if (adjustments != null) result.adjustments.addAll(adjustments);
    if (page != null) result.page = page;
    return result;
  }

  ListAdjustmentsResponse._();

  factory ListAdjustmentsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAdjustmentsResponse()..mergeFromBuffer(data, registry);
  factory ListAdjustmentsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAdjustmentsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAdjustmentsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListAdjustmentsResponse.$_createMessage)
    ..pPM<Adjustment>(1, _omitFieldNames ? '' : 'adjustments',
        subBuilder: Adjustment.$_createMessage)
    ..aOM<$0.PageInfo>(2, _omitFieldNames ? '' : 'page',
        subBuilder: $0.PageInfo.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAdjustmentsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAdjustmentsResponse copyWith(
          void Function(ListAdjustmentsResponse) updates) =>
      super.copyWith((message) => updates(message as ListAdjustmentsResponse))
          as ListAdjustmentsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAdjustmentsResponse() / ListAdjustmentsResponse.new instead')
  static ListAdjustmentsResponse create() => ListAdjustmentsResponse._();
  static $pb.GeneratedMessage $_createMessage() => ListAdjustmentsResponse._();
  @$core.override
  ListAdjustmentsResponse createEmptyInstance() => ListAdjustmentsResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAdjustmentsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAdjustmentsResponse>(
          ListAdjustmentsResponse.$_createMessage);
  static ListAdjustmentsResponse? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<Adjustment> get adjustments => $_getList(0);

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

class ListAllCoinPackagesRequest extends $pb.GeneratedMessage {
  factory ListAllCoinPackagesRequest() => ListAllCoinPackagesRequest._();

  ListAllCoinPackagesRequest._();

  factory ListAllCoinPackagesRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAllCoinPackagesRequest()..mergeFromBuffer(data, registry);
  factory ListAllCoinPackagesRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAllCoinPackagesRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAllCoinPackagesRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListAllCoinPackagesRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAllCoinPackagesRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAllCoinPackagesRequest copyWith(
          void Function(ListAllCoinPackagesRequest) updates) =>
      super.copyWith(
              (message) => updates(message as ListAllCoinPackagesRequest))
          as ListAllCoinPackagesRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAllCoinPackagesRequest() / ListAllCoinPackagesRequest.new instead')
  static ListAllCoinPackagesRequest create() => ListAllCoinPackagesRequest._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAllCoinPackagesRequest._();
  @$core.override
  ListAllCoinPackagesRequest createEmptyInstance() =>
      ListAllCoinPackagesRequest._();
  @$core.pragma('dart2js:noInline')
  static ListAllCoinPackagesRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAllCoinPackagesRequest>(
          ListAllCoinPackagesRequest.$_createMessage);
  static ListAllCoinPackagesRequest? _defaultInstance;
}

class ListAllCoinPackagesResponse extends $pb.GeneratedMessage {
  factory ListAllCoinPackagesResponse({
    $core.Iterable<CoinPackage>? packages,
  }) {
    final result = ListAllCoinPackagesResponse._();
    if (packages != null) result.packages.addAll(packages);
    return result;
  }

  ListAllCoinPackagesResponse._();

  factory ListAllCoinPackagesResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAllCoinPackagesResponse()..mergeFromBuffer(data, registry);
  factory ListAllCoinPackagesResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ListAllCoinPackagesResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ListAllCoinPackagesResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: ListAllCoinPackagesResponse.$_createMessage)
    ..pPM<CoinPackage>(1, _omitFieldNames ? '' : 'packages',
        subBuilder: CoinPackage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAllCoinPackagesResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ListAllCoinPackagesResponse copyWith(
          void Function(ListAllCoinPackagesResponse) updates) =>
      super.copyWith(
              (message) => updates(message as ListAllCoinPackagesResponse))
          as ListAllCoinPackagesResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ListAllCoinPackagesResponse() / ListAllCoinPackagesResponse.new instead')
  static ListAllCoinPackagesResponse create() =>
      ListAllCoinPackagesResponse._();
  static $pb.GeneratedMessage $_createMessage() =>
      ListAllCoinPackagesResponse._();
  @$core.override
  ListAllCoinPackagesResponse createEmptyInstance() =>
      ListAllCoinPackagesResponse._();
  @$core.pragma('dart2js:noInline')
  static ListAllCoinPackagesResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ListAllCoinPackagesResponse>(
          ListAllCoinPackagesResponse.$_createMessage);
  static ListAllCoinPackagesResponse? _defaultInstance;

  /// In shop order, inactive ones included.
  @$pb.TagNumber(1)
  $pb.PbList<CoinPackage> get packages => $_getList(0);
}

class SaveCoinPackageRequest extends $pb.GeneratedMessage {
  factory SaveCoinPackageRequest({
    CoinPackage? package,
  }) {
    final result = SaveCoinPackageRequest._();
    if (package != null) result.package = package;
    return result;
  }

  SaveCoinPackageRequest._();

  factory SaveCoinPackageRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveCoinPackageRequest()..mergeFromBuffer(data, registry);
  factory SaveCoinPackageRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveCoinPackageRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveCoinPackageRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: SaveCoinPackageRequest.$_createMessage)
    ..aOM<CoinPackage>(1, _omitFieldNames ? '' : 'package',
        subBuilder: CoinPackage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveCoinPackageRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveCoinPackageRequest copyWith(
          void Function(SaveCoinPackageRequest) updates) =>
      super.copyWith((message) => updates(message as SaveCoinPackageRequest))
          as SaveCoinPackageRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SaveCoinPackageRequest() / SaveCoinPackageRequest.new instead')
  static SaveCoinPackageRequest create() => SaveCoinPackageRequest._();
  static $pb.GeneratedMessage $_createMessage() => SaveCoinPackageRequest._();
  @$core.override
  SaveCoinPackageRequest createEmptyInstance() => SaveCoinPackageRequest._();
  @$core.pragma('dart2js:noInline')
  static SaveCoinPackageRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SaveCoinPackageRequest>(
          SaveCoinPackageRequest.$_createMessage);
  static SaveCoinPackageRequest? _defaultInstance;

  /// Empty `id` creates; otherwise every field of that package is replaced.
  @$pb.TagNumber(1)
  CoinPackage get package => $_getN(0);
  @$pb.TagNumber(1)
  set package(CoinPackage value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPackage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackage() => $_clearField(1);
  @$pb.TagNumber(1)
  CoinPackage ensurePackage() => $_ensure(0);
}

class SaveCoinPackageResponse extends $pb.GeneratedMessage {
  factory SaveCoinPackageResponse({
    CoinPackage? package,
  }) {
    final result = SaveCoinPackageResponse._();
    if (package != null) result.package = package;
    return result;
  }

  SaveCoinPackageResponse._();

  factory SaveCoinPackageResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveCoinPackageResponse()..mergeFromBuffer(data, registry);
  factory SaveCoinPackageResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      SaveCoinPackageResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'SaveCoinPackageResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: SaveCoinPackageResponse.$_createMessage)
    ..aOM<CoinPackage>(1, _omitFieldNames ? '' : 'package',
        subBuilder: CoinPackage.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveCoinPackageResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  SaveCoinPackageResponse copyWith(
          void Function(SaveCoinPackageResponse) updates) =>
      super.copyWith((message) => updates(message as SaveCoinPackageResponse))
          as SaveCoinPackageResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use SaveCoinPackageResponse() / SaveCoinPackageResponse.new instead')
  static SaveCoinPackageResponse create() => SaveCoinPackageResponse._();
  static $pb.GeneratedMessage $_createMessage() => SaveCoinPackageResponse._();
  @$core.override
  SaveCoinPackageResponse createEmptyInstance() => SaveCoinPackageResponse._();
  @$core.pragma('dart2js:noInline')
  static SaveCoinPackageResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<SaveCoinPackageResponse>(
          SaveCoinPackageResponse.$_createMessage);
  static SaveCoinPackageResponse? _defaultInstance;

  @$pb.TagNumber(1)
  CoinPackage get package => $_getN(0);
  @$pb.TagNumber(1)
  set package(CoinPackage value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasPackage() => $_has(0);
  @$pb.TagNumber(1)
  void clearPackage() => $_clearField(1);
  @$pb.TagNumber(1)
  CoinPackage ensurePackage() => $_ensure(0);
}

enum WalletEvent_Event {
  balanceChanged,
  purchaseUpdated,
  payoutUpdated,
  notSet
}

/// Pushed over the realtime gateway (as a tokuly.realtime.v1.Event)
/// to the user whose wallet changed.
class WalletEvent extends $pb.GeneratedMessage {
  factory WalletEvent({
    BalanceChanged? balanceChanged,
    Purchase? purchaseUpdated,
    PayoutRequest? payoutUpdated,
  }) {
    final result = WalletEvent._();
    if (balanceChanged != null) result.balanceChanged = balanceChanged;
    if (purchaseUpdated != null) result.purchaseUpdated = purchaseUpdated;
    if (payoutUpdated != null) result.payoutUpdated = payoutUpdated;
    return result;
  }

  WalletEvent._();

  factory WalletEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WalletEvent()..mergeFromBuffer(data, registry);
  factory WalletEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      WalletEvent()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, WalletEvent_Event> _WalletEvent_EventByTag =
      {
    1: WalletEvent_Event.balanceChanged,
    2: WalletEvent_Event.purchaseUpdated,
    3: WalletEvent_Event.payoutUpdated,
    0: WalletEvent_Event.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'WalletEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: WalletEvent.$_createMessage)
    ..oo(0, [1, 2, 3])
    ..aOM<BalanceChanged>(1, _omitFieldNames ? '' : 'balanceChanged',
        subBuilder: BalanceChanged.$_createMessage)
    ..aOM<Purchase>(2, _omitFieldNames ? '' : 'purchaseUpdated',
        subBuilder: Purchase.$_createMessage)
    ..aOM<PayoutRequest>(3, _omitFieldNames ? '' : 'payoutUpdated',
        subBuilder: PayoutRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WalletEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  WalletEvent copyWith(void Function(WalletEvent) updates) =>
      super.copyWith((message) => updates(message as WalletEvent))
          as WalletEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use WalletEvent() / WalletEvent.new instead')
  static WalletEvent create() => WalletEvent._();
  static $pb.GeneratedMessage $_createMessage() => WalletEvent._();
  @$core.override
  WalletEvent createEmptyInstance() => WalletEvent._();
  @$core.pragma('dart2js:noInline')
  static WalletEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<WalletEvent>(
          WalletEvent.$_createMessage);
  static WalletEvent? _defaultInstance;

  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  WalletEvent_Event whichEvent() => _WalletEvent_EventByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(1)
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  void clearEvent() => $_clearField($_whichOneof(0));

  /// A balance changed: coins bought, spent, sent, received, refunded...
  @$pb.TagNumber(1)
  BalanceChanged get balanceChanged => $_getN(0);
  @$pb.TagNumber(1)
  set balanceChanged(BalanceChanged value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBalanceChanged() => $_has(0);
  @$pb.TagNumber(1)
  void clearBalanceChanged() => $_clearField(1);
  @$pb.TagNumber(1)
  BalanceChanged ensureBalanceChanged() => $_ensure(0);

  /// One of the user's purchases changed status (completed, failed, expired).
  @$pb.TagNumber(2)
  Purchase get purchaseUpdated => $_getN(1);
  @$pb.TagNumber(2)
  set purchaseUpdated(Purchase value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPurchaseUpdated() => $_has(1);
  @$pb.TagNumber(2)
  void clearPurchaseUpdated() => $_clearField(2);
  @$pb.TagNumber(2)
  Purchase ensurePurchaseUpdated() => $_ensure(1);

  /// One of the user's payout requests changed status.
  @$pb.TagNumber(3)
  PayoutRequest get payoutUpdated => $_getN(2);
  @$pb.TagNumber(3)
  set payoutUpdated(PayoutRequest value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPayoutUpdated() => $_has(2);
  @$pb.TagNumber(3)
  void clearPayoutUpdated() => $_clearField(3);
  @$pb.TagNumber(3)
  PayoutRequest ensurePayoutUpdated() => $_ensure(2);
}

class BalanceChanged extends $pb.GeneratedMessage {
  factory BalanceChanged({
    Balance? balance,
    LedgerEntry? entry,
  }) {
    final result = BalanceChanged._();
    if (balance != null) result.balance = balance;
    if (entry != null) result.entry = entry;
    return result;
  }

  BalanceChanged._();

  factory BalanceChanged.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BalanceChanged()..mergeFromBuffer(data, registry);
  factory BalanceChanged.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      BalanceChanged()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'BalanceChanged',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.wallet.v1'),
      createEmptyInstance: BalanceChanged.$_createMessage)
    ..aOM<Balance>(1, _omitFieldNames ? '' : 'balance',
        subBuilder: Balance.$_createMessage)
    ..aOM<LedgerEntry>(2, _omitFieldNames ? '' : 'entry',
        subBuilder: LedgerEntry.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BalanceChanged clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  BalanceChanged copyWith(void Function(BalanceChanged) updates) =>
      super.copyWith((message) => updates(message as BalanceChanged))
          as BalanceChanged;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use BalanceChanged() / BalanceChanged.new instead')
  static BalanceChanged create() => BalanceChanged._();
  static $pb.GeneratedMessage $_createMessage() => BalanceChanged._();
  @$core.override
  BalanceChanged createEmptyInstance() => BalanceChanged._();
  @$core.pragma('dart2js:noInline')
  static BalanceChanged getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<BalanceChanged>(
          BalanceChanged.$_createMessage);
  static BalanceChanged? _defaultInstance;

  /// The balance right after `entry`. Apply it only if its revision is higher
  /// than the one on screen.
  @$pb.TagNumber(1)
  Balance get balance => $_getN(0);
  @$pb.TagNumber(1)
  set balance(Balance value) => $_setField(1, value);
  @$pb.TagNumber(1)
  $core.bool hasBalance() => $_has(0);
  @$pb.TagNumber(1)
  void clearBalance() => $_clearField(1);
  @$pb.TagNumber(1)
  Balance ensureBalance() => $_ensure(0);

  /// The movement that caused the change, ready for the history list.
  @$pb.TagNumber(2)
  LedgerEntry get entry => $_getN(1);
  @$pb.TagNumber(2)
  set entry(LedgerEntry value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasEntry() => $_has(1);
  @$pb.TagNumber(2)
  void clearEntry() => $_clearField(2);
  @$pb.TagNumber(2)
  LedgerEntry ensureEntry() => $_ensure(1);
}

/// The signed-in user's coins: balance, history, buying coins, daily bonus.
class WalletServiceApi {
  final $pb.RpcClient _client;

  WalletServiceApi(this._client);

  /// Current balances.
  $async.Future<GetBalanceResponse> getBalance(
          $pb.ClientContext? ctx, GetBalanceRequest request) =>
      _client.invoke<GetBalanceResponse>(
          ctx, 'WalletService', 'GetBalance', request, GetBalanceResponse());

  /// The caller's ledger history, newest first.
  $async.Future<ListLedgerEntriesResponse> listLedgerEntries(
          $pb.ClientContext? ctx, ListLedgerEntriesRequest request) =>
      _client.invoke<ListLedgerEntriesResponse>(ctx, 'WalletService',
          'ListLedgerEntries', request, ListLedgerEntriesResponse());

  /// Coin packages currently on sale and the payment providers that can sell
  /// them. Public (prices are shown to guests too).
  $async.Future<ListCoinPackagesResponse> listCoinPackages(
          $pb.ClientContext? ctx, ListCoinPackagesRequest request) =>
      _client.invoke<ListCoinPackagesResponse>(ctx, 'WalletService',
          'ListCoinPackages', request, ListCoinPackagesResponse());

  /// Starts buying a package: creates the purchase and the provider's
  /// checkout. Providers that settle instantly (the development provider)
  /// return the purchase already COMPLETED with the coins granted; otherwise
  /// the client completes the provider's checkout and calls ConfirmPurchase.
  /// Errors: PACKAGE_NOT_FOUND, PURCHASES_UNAVAILABLE (no provider enabled),
  /// PROVIDER_UNKNOWN, IDEMPOTENCY_KEY_REUSED (same key, different package or
  /// provider), PAYMENT_PROVIDER_ERROR, RATE_LIMITED,
  /// SPENDING_LIMIT_REACHED (the price would take the caller past their
  /// monthly limit, see SpendingLimit).
  $async.Future<StartPurchaseResponse> startPurchase(
          $pb.ClientContext? ctx, StartPurchaseRequest request) =>
      _client.invoke<StartPurchaseResponse>(ctx, 'WalletService',
          'StartPurchase', request, StartPurchaseResponse());

  /// Asks the provider whether a purchase was paid and, if so, grants the
  /// coins (exactly once, however often this is called). Returns the purchase
  /// in whatever state it is in; a still-unpaid purchase stays PENDING. A
  /// payment always wins: a FAILED, CANCELLED or EXPIRED purchase the provider
  /// reports as paid after all becomes COMPLETED.
  /// Errors: PURCHASE_NOT_FOUND, PAYMENT_PROVIDER_ERROR, RATE_LIMITED.
  $async.Future<ConfirmPurchaseResponse> confirmPurchase(
          $pb.ClientContext? ctx, ConfirmPurchaseRequest request) =>
      _client.invoke<ConfirmPurchaseResponse>(ctx, 'WalletService',
          'ConfirmPurchase', request, ConfirmPurchaseResponse());

  /// Abandons a purchase that has not been paid.
  /// Errors: PURCHASE_NOT_FOUND, PURCHASE_NOT_PENDING.
  $async.Future<CancelPurchaseResponse> cancelPurchase(
          $pb.ClientContext? ctx, CancelPurchaseRequest request) =>
      _client.invoke<CancelPurchaseResponse>(ctx, 'WalletService',
          'CancelPurchase', request, CancelPurchaseResponse());

  /// One of the caller's purchases.
  /// Errors: PURCHASE_NOT_FOUND.
  $async.Future<GetPurchaseResponse> getPurchase(
          $pb.ClientContext? ctx, GetPurchaseRequest request) =>
      _client.invoke<GetPurchaseResponse>(
          ctx, 'WalletService', 'GetPurchase', request, GetPurchaseResponse());

  /// The caller's purchases, newest first.
  $async.Future<ListPurchasesResponse> listPurchases(
          $pb.ClientContext? ctx, ListPurchasesRequest request) =>
      _client.invoke<ListPurchasesResponse>(ctx, 'WalletService',
          'ListPurchases', request, ListPurchasesResponse());

  /// State of the daily login bonus: claimable or not, streak, next reward.
  $async.Future<GetDailyBonusResponse> getDailyBonus(
          $pb.ClientContext? ctx, GetDailyBonusRequest request) =>
      _client.invoke<GetDailyBonusResponse>(ctx, 'WalletService',
          'GetDailyBonus', request, GetDailyBonusResponse());

  /// Claims today's bonus. One claim per calendar day in the caller's time
  /// zone; claiming on consecutive days grows the streak and the reward.
  /// Errors: DAILY_BONUS_ALREADY_CLAIMED, DAILY_BONUS_DISABLED, RATE_LIMITED.
  $async.Future<ClaimDailyBonusResponse> claimDailyBonus(
          $pb.ClientContext? ctx, ClaimDailyBonusRequest request) =>
      _client.invoke<ClaimDailyBonusResponse>(ctx, 'WalletService',
          'ClaimDailyBonus', request, ClaimDailyBonusResponse());

  /// The caller's monthly spending limit and how much of it is used.
  $async.Future<GetSpendingLimitResponse> getSpendingLimit(
          $pb.ClientContext? ctx, GetSpendingLimitRequest request) =>
      _client.invoke<GetSpendingLimitResponse>(ctx, 'WalletService',
          'GetSpendingLimit', request, GetSpendingLimitResponse());

  /// Sets or clears the caller's own monthly limit. Under 18 it can be set to
  /// anything up to the ceiling, but not above it and not cleared.
  /// Errors: SPENDING_LIMIT_INVALID, SPENDING_LIMIT_RESTRICTED, RATE_LIMITED.
  $async.Future<SetSpendingLimitResponse> setSpendingLimit(
          $pb.ClientContext? ctx, SetSpendingLimitRequest request) =>
      _client.invoke<SetSpendingLimitResponse>(ctx, 'WalletService',
          'SetSpendingLimit', request, SetSpendingLimitResponse());
}

/// The creator side: what the signed-in user earned and getting it paid out.
class EarningsServiceApi {
  final $pb.RpcClient _client;

  EarningsServiceApi(this._client);

  /// Earnings totals plus a breakdown by reason and over time for a period.
  /// Errors: PERIOD_INVALID (`to` not after `from`), PERIOD_TOO_LONG (more
  /// than 400 buckets).
  $async.Future<GetEarningsSummaryResponse> getEarningsSummary(
          $pb.ClientContext? ctx, GetEarningsSummaryRequest request) =>
      _client.invoke<GetEarningsSummaryResponse>(ctx, 'EarningsService',
          'GetEarningsSummary', request, GetEarningsSummaryResponse());

  /// Asks for earnings to be paid out. The coins leave the earnings balance
  /// immediately and stay locked while staff reviews the request; a rejected
  /// or cancelled request returns them. One open request per user.
  /// Errors: AMOUNT_INVALID, PAYOUT_BELOW_MINIMUM, INSUFFICIENT_EARNINGS,
  /// PAYOUT_ALREADY_OPEN, PAYOUT_METHOD_INVALID, PAYOUT_DESTINATION_INVALID,
  /// PAYOUT_NOTE_TOO_LONG, IDEMPOTENCY_KEY_REUSED (same key, different amount,
  /// method or destination), RATE_LIMITED.
  $async.Future<RequestPayoutResponse> requestPayout(
          $pb.ClientContext? ctx, RequestPayoutRequest request) =>
      _client.invoke<RequestPayoutResponse>(ctx, 'EarningsService',
          'RequestPayout', request, RequestPayoutResponse());

  /// Withdraws the caller's own request while it is still PENDING.
  /// Errors: PAYOUT_NOT_FOUND, PAYOUT_NOT_PENDING.
  $async.Future<CancelPayoutRequestResponse> cancelPayoutRequest(
          $pb.ClientContext? ctx, CancelPayoutRequestRequest request) =>
      _client.invoke<CancelPayoutRequestResponse>(ctx, 'EarningsService',
          'CancelPayoutRequest', request, CancelPayoutRequestResponse());

  /// The caller's payout requests, newest first.
  $async.Future<ListPayoutRequestsResponse> listPayoutRequests(
          $pb.ClientContext? ctx, ListPayoutRequestsRequest request) =>
      _client.invoke<ListPayoutRequestsResponse>(ctx, 'EarningsService',
          'ListPayoutRequests', request, ListPayoutRequestsResponse());
}

/// Staff tools. Payout review and wallet lookups need the `moderator` role;
/// balance adjustments and the coin shop need `admin`. Every RPC answers
/// FORBIDDEN to anyone else.
class WalletAdminServiceApi {
  final $pb.RpcClient _client;

  WalletAdminServiceApi(this._client);

  /// The payout review queue, oldest first so nobody waits forever.
  $async.Future<ListPayoutQueueResponse> listPayoutQueue(
          $pb.ClientContext? ctx, ListPayoutQueueRequest request) =>
      _client.invoke<ListPayoutQueueResponse>(ctx, 'WalletAdminService',
          'ListPayoutQueue', request, ListPayoutQueueResponse());

  /// One payout request with the requester, reviewer and destination.
  /// Errors: PAYOUT_NOT_FOUND.
  $async.Future<GetPayoutRequestResponse> getPayoutRequest(
          $pb.ClientContext? ctx, GetPayoutRequestRequest request) =>
      _client.invoke<GetPayoutRequestResponse>(ctx, 'WalletAdminService',
          'GetPayoutRequest', request, GetPayoutRequestResponse());

  /// PENDING → APPROVED. The requester is notified.
  /// Errors: PAYOUT_NOT_FOUND, PAYOUT_NOT_PENDING, SELF_REVIEW (staff cannot
  /// review their own request), ACCOUNT_SUSPENDED (the requester is
  /// suspended), REVIEW_NOTE_TOO_LONG.
  $async.Future<ApprovePayoutResponse> approvePayout(
          $pb.ClientContext? ctx, ApprovePayoutRequest request) =>
      _client.invoke<ApprovePayoutResponse>(ctx, 'WalletAdminService',
          'ApprovePayout', request, ApprovePayoutResponse());

  /// PENDING or APPROVED → REJECTED; the coins return to the requester's
  /// earnings and they are notified with the reason.
  /// Errors: PAYOUT_NOT_FOUND, PAYOUT_NOT_OPEN, SELF_REVIEW,
  /// REVIEW_NOTE_REQUIRED, REVIEW_NOTE_TOO_LONG.
  $async.Future<RejectPayoutResponse> rejectPayout(
          $pb.ClientContext? ctx, RejectPayoutRequest request) =>
      _client.invoke<RejectPayoutResponse>(ctx, 'WalletAdminService',
          'RejectPayout', request, RejectPayoutResponse());

  /// APPROVED → PAID, once the money was sent. The requester is notified.
  /// Errors: PAYOUT_NOT_FOUND, PAYOUT_NOT_APPROVED, SELF_REVIEW,
  /// ACCOUNT_SUSPENDED (the requester is suspended), PAYMENT_REFERENCE_TOO_LONG.
  $async.Future<MarkPayoutPaidResponse> markPayoutPaid(
          $pb.ClientContext? ctx, MarkPayoutPaidRequest request) =>
      _client.invoke<MarkPayoutPaidResponse>(ctx, 'WalletAdminService',
          'MarkPayoutPaid', request, MarkPayoutPaidResponse());

  /// A user's wallet at a glance, for support.
  /// Errors: USER_NOT_FOUND, HIDDEN_PARTY (see ListUserLedgerEntries).
  $async.Future<GetUserWalletResponse> getUserWallet(
          $pb.ClientContext? ctx, GetUserWalletRequest request) =>
      _client.invoke<GetUserWalletResponse>(ctx, 'WalletAdminService',
          'GetUserWallet', request, GetUserWalletResponse());

  /// A user's ledger history, newest first. Unlike the user's own view it
  /// names both parties of every transfer, also a counterpart that is hidden
  /// from the user (`LedgerEntry.counterpart_hidden`) — but not to the staff
  /// member it is hidden from. Their own wallet reads as it does for them.
  /// A staff member who ever paid a hidden recipient (a gift to a channel),
  /// refunded or not, is refused every other wallet with HIDDEN_PARTY, here
  /// and in GetUserWallet: the account they paid would show the gift, and a
  /// refusal of that account alone would name it. Another staff member looks
  /// into wallets for them.
  /// Errors: USER_NOT_FOUND, HIDDEN_PARTY.
  $async.Future<ListUserLedgerEntriesResponse> listUserLedgerEntries(
          $pb.ClientContext? ctx, ListUserLedgerEntriesRequest request) =>
      _client.invoke<ListUserLedgerEntriesResponse>(ctx, 'WalletAdminService',
          'ListUserLedgerEntries', request, ListUserLedgerEntriesResponse());

  /// Adds or removes coins or earnings by hand (role `admin`). Recorded in
  /// the adjustment log with the admin and the reason; a balance can never
  /// be pushed below zero.
  /// Errors: USER_NOT_FOUND, SELF_ADJUSTMENT (an admin cannot adjust their
  /// own balance), ACCOUNT_INVALID, AMOUNT_INVALID (zero or beyond
  /// ±100,000,000), REASON_REQUIRED, REASON_TOO_LONG, INSUFFICIENT_COINS,
  /// INSUFFICIENT_EARNINGS, IDEMPOTENCY_KEY_REUSED (same key, different
  /// adjustment).
  $async.Future<AdjustBalanceResponse> adjustBalance(
          $pb.ClientContext? ctx, AdjustBalanceRequest request) =>
      _client.invoke<AdjustBalanceResponse>(ctx, 'WalletAdminService',
          'AdjustBalance', request, AdjustBalanceResponse());

  /// The adjustment log, newest first (role `admin`).
  $async.Future<ListAdjustmentsResponse> listAdjustments(
          $pb.ClientContext? ctx, ListAdjustmentsRequest request) =>
      _client.invoke<ListAdjustmentsResponse>(ctx, 'WalletAdminService',
          'ListAdjustments', request, ListAdjustmentsResponse());

  /// Every coin package, including inactive ones (role `admin`).
  $async.Future<ListAllCoinPackagesResponse> listAllCoinPackages(
          $pb.ClientContext? ctx, ListAllCoinPackagesRequest request) =>
      _client.invoke<ListAllCoinPackagesResponse>(ctx, 'WalletAdminService',
          'ListAllCoinPackages', request, ListAllCoinPackagesResponse());

  /// Creates a package (empty `id`) or replaces an existing one (role `admin`).
  /// Errors: PACKAGE_NOT_FOUND, SKU_INVALID, SKU_TAKEN, COINS_INVALID,
  /// BONUS_INVALID, PRICE_INVALID, CURRENCY_INVALID, BADGE_INVALID,
  /// AVAILABILITY_INVALID (`available_until` not after `available_from`).
  $async.Future<SaveCoinPackageResponse> saveCoinPackage(
          $pb.ClientContext? ctx, SaveCoinPackageRequest request) =>
      _client.invoke<SaveCoinPackageResponse>(ctx, 'WalletAdminService',
          'SaveCoinPackage', request, SaveCoinPackageResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
