// This is a generated file - do not edit.
//
// Generated from tokuly/wallet/v1/wallet.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Which of a user's balances a ledger entry touched.
class LedgerAccount extends $pb.ProtobufEnum {
  static const LedgerAccount LEDGER_ACCOUNT_UNSPECIFIED =
      LedgerAccount._(0, _omitEnumNames ? '' : 'LEDGER_ACCOUNT_UNSPECIFIED');
  static const LedgerAccount LEDGER_ACCOUNT_COINS =
      LedgerAccount._(1, _omitEnumNames ? '' : 'LEDGER_ACCOUNT_COINS');
  static const LedgerAccount LEDGER_ACCOUNT_EARNINGS =
      LedgerAccount._(2, _omitEnumNames ? '' : 'LEDGER_ACCOUNT_EARNINGS');

  static const $core.List<LedgerAccount> values = <LedgerAccount>[
    LEDGER_ACCOUNT_UNSPECIFIED,
    LEDGER_ACCOUNT_COINS,
    LEDGER_ACCOUNT_EARNINGS,
  ];

  static final $core.List<LedgerAccount?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static LedgerAccount? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const LedgerAccount._(super.value, super.name);
}

/// What kind of movement a ledger entry is.
class EntryKind extends $pb.ProtobufEnum {
  static const EntryKind ENTRY_KIND_UNSPECIFIED =
      EntryKind._(0, _omitEnumNames ? '' : 'ENTRY_KIND_UNSPECIFIED');

  /// Coins issued by the platform: a purchase, a bonus.
  static const EntryKind ENTRY_KIND_GRANT =
      EntryKind._(1, _omitEnumNames ? '' : 'ENTRY_KIND_GRANT');

  /// Coins spent on something the platform sells.
  static const EntryKind ENTRY_KIND_SPEND =
      EntryKind._(2, _omitEnumNames ? '' : 'ENTRY_KIND_SPEND');

  /// Coins sent to another user; the recipient's earnings grow by the amount
  /// minus the platform fee. Both sides see the entry.
  static const EntryKind ENTRY_KIND_TRANSFER =
      EntryKind._(3, _omitEnumNames ? '' : 'ENTRY_KIND_TRANSFER');

  /// An earlier entry reversed (see `refund_of_entry_id`), including a
  /// rejected or cancelled payout request returning to earnings.
  static const EntryKind ENTRY_KIND_REFUND =
      EntryKind._(4, _omitEnumNames ? '' : 'ENTRY_KIND_REFUND');

  /// Earnings locked for a payout request.
  static const EntryKind ENTRY_KIND_PAYOUT =
      EntryKind._(5, _omitEnumNames ? '' : 'ENTRY_KIND_PAYOUT');

  /// A correction made by staff.
  static const EntryKind ENTRY_KIND_ADJUSTMENT =
      EntryKind._(6, _omitEnumNames ? '' : 'ENTRY_KIND_ADJUSTMENT');

  static const $core.List<EntryKind> values = <EntryKind>[
    ENTRY_KIND_UNSPECIFIED,
    ENTRY_KIND_GRANT,
    ENTRY_KIND_SPEND,
    ENTRY_KIND_TRANSFER,
    ENTRY_KIND_REFUND,
    ENTRY_KIND_PAYOUT,
    ENTRY_KIND_ADJUSTMENT,
  ];

  static final $core.List<EntryKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 6);
  static EntryKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const EntryKind._(super.value, super.name);
}

/// Highlight shown on a package in the coin shop.
class PackageBadge extends $pb.ProtobufEnum {
  static const PackageBadge PACKAGE_BADGE_UNSPECIFIED =
      PackageBadge._(0, _omitEnumNames ? '' : 'PACKAGE_BADGE_UNSPECIFIED');

  /// "人気"
  static const PackageBadge PACKAGE_BADGE_POPULAR =
      PackageBadge._(1, _omitEnumNames ? '' : 'PACKAGE_BADGE_POPULAR');

  /// "おトク"
  static const PackageBadge PACKAGE_BADGE_BEST_VALUE =
      PackageBadge._(2, _omitEnumNames ? '' : 'PACKAGE_BADGE_BEST_VALUE');

  /// "期間限定"
  static const PackageBadge PACKAGE_BADGE_LIMITED =
      PackageBadge._(3, _omitEnumNames ? '' : 'PACKAGE_BADGE_LIMITED');

  static const $core.List<PackageBadge> values = <PackageBadge>[
    PACKAGE_BADGE_UNSPECIFIED,
    PACKAGE_BADGE_POPULAR,
    PACKAGE_BADGE_BEST_VALUE,
    PACKAGE_BADGE_LIMITED,
  ];

  static final $core.List<PackageBadge?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PackageBadge? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PackageBadge._(super.value, super.name);
}

class PurchaseStatus extends $pb.ProtobufEnum {
  static const PurchaseStatus PURCHASE_STATUS_UNSPECIFIED =
      PurchaseStatus._(0, _omitEnumNames ? '' : 'PURCHASE_STATUS_UNSPECIFIED');

  /// Checkout created; waiting for the payment.
  static const PurchaseStatus PURCHASE_STATUS_PENDING =
      PurchaseStatus._(1, _omitEnumNames ? '' : 'PURCHASE_STATUS_PENDING');

  /// Paid; the coins were granted.
  static const PurchaseStatus PURCHASE_STATUS_COMPLETED =
      PurchaseStatus._(2, _omitEnumNames ? '' : 'PURCHASE_STATUS_COMPLETED');

  /// The provider declined the payment.
  static const PurchaseStatus PURCHASE_STATUS_FAILED =
      PurchaseStatus._(3, _omitEnumNames ? '' : 'PURCHASE_STATUS_FAILED');

  /// Abandoned by the user before paying.
  static const PurchaseStatus PURCHASE_STATUS_CANCELLED =
      PurchaseStatus._(4, _omitEnumNames ? '' : 'PURCHASE_STATUS_CANCELLED');

  /// Not paid before `expires_at`.
  static const PurchaseStatus PURCHASE_STATUS_EXPIRED =
      PurchaseStatus._(5, _omitEnumNames ? '' : 'PURCHASE_STATUS_EXPIRED');

  static const $core.List<PurchaseStatus> values = <PurchaseStatus>[
    PURCHASE_STATUS_UNSPECIFIED,
    PURCHASE_STATUS_PENDING,
    PURCHASE_STATUS_COMPLETED,
    PURCHASE_STATUS_FAILED,
    PURCHASE_STATUS_CANCELLED,
    PURCHASE_STATUS_EXPIRED,
  ];

  static final $core.List<PurchaseStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static PurchaseStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PurchaseStatus._(super.value, super.name);
}

/// Width of the buckets of an earnings time series.
class EarningsBucket extends $pb.ProtobufEnum {
  static const EarningsBucket EARNINGS_BUCKET_UNSPECIFIED =
      EarningsBucket._(0, _omitEnumNames ? '' : 'EARNINGS_BUCKET_UNSPECIFIED');
  static const EarningsBucket EARNINGS_BUCKET_DAY =
      EarningsBucket._(1, _omitEnumNames ? '' : 'EARNINGS_BUCKET_DAY');

  /// Weeks start on Monday.
  static const EarningsBucket EARNINGS_BUCKET_WEEK =
      EarningsBucket._(2, _omitEnumNames ? '' : 'EARNINGS_BUCKET_WEEK');
  static const EarningsBucket EARNINGS_BUCKET_MONTH =
      EarningsBucket._(3, _omitEnumNames ? '' : 'EARNINGS_BUCKET_MONTH');

  static const $core.List<EarningsBucket> values = <EarningsBucket>[
    EARNINGS_BUCKET_UNSPECIFIED,
    EARNINGS_BUCKET_DAY,
    EARNINGS_BUCKET_WEEK,
    EARNINGS_BUCKET_MONTH,
  ];

  static final $core.List<EarningsBucket?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static EarningsBucket? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const EarningsBucket._(super.value, super.name);
}

class PayoutStatus extends $pb.ProtobufEnum {
  static const PayoutStatus PAYOUT_STATUS_UNSPECIFIED =
      PayoutStatus._(0, _omitEnumNames ? '' : 'PAYOUT_STATUS_UNSPECIFIED');

  /// Waiting for review; the coins are locked.
  static const PayoutStatus PAYOUT_STATUS_PENDING =
      PayoutStatus._(1, _omitEnumNames ? '' : 'PAYOUT_STATUS_PENDING');

  /// Accepted; the money has not been sent yet.
  static const PayoutStatus PAYOUT_STATUS_APPROVED =
      PayoutStatus._(2, _omitEnumNames ? '' : 'PAYOUT_STATUS_APPROVED');

  /// Declined by staff; the coins returned to earnings.
  static const PayoutStatus PAYOUT_STATUS_REJECTED =
      PayoutStatus._(3, _omitEnumNames ? '' : 'PAYOUT_STATUS_REJECTED');

  /// The money was sent.
  static const PayoutStatus PAYOUT_STATUS_PAID =
      PayoutStatus._(4, _omitEnumNames ? '' : 'PAYOUT_STATUS_PAID');

  /// Withdrawn by the requester; the coins returned to earnings.
  static const PayoutStatus PAYOUT_STATUS_CANCELLED =
      PayoutStatus._(5, _omitEnumNames ? '' : 'PAYOUT_STATUS_CANCELLED');

  static const $core.List<PayoutStatus> values = <PayoutStatus>[
    PAYOUT_STATUS_UNSPECIFIED,
    PAYOUT_STATUS_PENDING,
    PAYOUT_STATUS_APPROVED,
    PAYOUT_STATUS_REJECTED,
    PAYOUT_STATUS_PAID,
    PAYOUT_STATUS_CANCELLED,
  ];

  static final $core.List<PayoutStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static PayoutStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PayoutStatus._(super.value, super.name);
}

/// How the creator wants to receive the money.
class PayoutMethod extends $pb.ProtobufEnum {
  static const PayoutMethod PAYOUT_METHOD_UNSPECIFIED =
      PayoutMethod._(0, _omitEnumNames ? '' : 'PAYOUT_METHOD_UNSPECIFIED');
  static const PayoutMethod PAYOUT_METHOD_BANK_TRANSFER =
      PayoutMethod._(1, _omitEnumNames ? '' : 'PAYOUT_METHOD_BANK_TRANSFER');
  static const PayoutMethod PAYOUT_METHOD_PAYPAL =
      PayoutMethod._(2, _omitEnumNames ? '' : 'PAYOUT_METHOD_PAYPAL');

  /// A gift card code sent by email.
  static const PayoutMethod PAYOUT_METHOD_GIFT_CARD =
      PayoutMethod._(3, _omitEnumNames ? '' : 'PAYOUT_METHOD_GIFT_CARD');

  /// Anything else, described in `destination`.
  static const PayoutMethod PAYOUT_METHOD_OTHER =
      PayoutMethod._(4, _omitEnumNames ? '' : 'PAYOUT_METHOD_OTHER');

  static const $core.List<PayoutMethod> values = <PayoutMethod>[
    PAYOUT_METHOD_UNSPECIFIED,
    PAYOUT_METHOD_BANK_TRANSFER,
    PAYOUT_METHOD_PAYPAL,
    PAYOUT_METHOD_GIFT_CARD,
    PAYOUT_METHOD_OTHER,
  ];

  static final $core.List<PayoutMethod?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static PayoutMethod? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PayoutMethod._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
