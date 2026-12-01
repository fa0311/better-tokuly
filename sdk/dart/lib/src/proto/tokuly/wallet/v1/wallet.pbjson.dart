// This is a generated file - do not edit.
//
// Generated from tokuly/wallet/v1/wallet.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports
// ignore_for_file: unused_import

import 'dart:convert' as $convert;
import 'dart:core' as $core;
import 'dart:typed_data' as $typed_data;

import 'package:protobuf/well_known_types/google/protobuf/timestamp.pbjson.dart'
    as $1;

import '../../common/v1/common.pbjson.dart' as $0;

@$core.Deprecated('Use ledgerAccountDescriptor instead')
const LedgerAccount$json = {
  '1': 'LedgerAccount',
  '2': [
    {'1': 'LEDGER_ACCOUNT_UNSPECIFIED', '2': 0},
    {'1': 'LEDGER_ACCOUNT_COINS', '2': 1},
    {'1': 'LEDGER_ACCOUNT_EARNINGS', '2': 2},
  ],
};

/// Descriptor for `LedgerAccount`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List ledgerAccountDescriptor = $convert.base64Decode(
    'Cg1MZWRnZXJBY2NvdW50Eh4KGkxFREdFUl9BQ0NPVU5UX1VOU1BFQ0lGSUVEEAASGAoUTEVER0'
    'VSX0FDQ09VTlRfQ09JTlMQARIbChdMRURHRVJfQUNDT1VOVF9FQVJOSU5HUxAC');

@$core.Deprecated('Use entryKindDescriptor instead')
const EntryKind$json = {
  '1': 'EntryKind',
  '2': [
    {'1': 'ENTRY_KIND_UNSPECIFIED', '2': 0},
    {'1': 'ENTRY_KIND_GRANT', '2': 1},
    {'1': 'ENTRY_KIND_SPEND', '2': 2},
    {'1': 'ENTRY_KIND_TRANSFER', '2': 3},
    {'1': 'ENTRY_KIND_REFUND', '2': 4},
    {'1': 'ENTRY_KIND_PAYOUT', '2': 5},
    {'1': 'ENTRY_KIND_ADJUSTMENT', '2': 6},
  ],
};

/// Descriptor for `EntryKind`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List entryKindDescriptor = $convert.base64Decode(
    'CglFbnRyeUtpbmQSGgoWRU5UUllfS0lORF9VTlNQRUNJRklFRBAAEhQKEEVOVFJZX0tJTkRfR1'
    'JBTlQQARIUChBFTlRSWV9LSU5EX1NQRU5EEAISFwoTRU5UUllfS0lORF9UUkFOU0ZFUhADEhUK'
    'EUVOVFJZX0tJTkRfUkVGVU5EEAQSFQoRRU5UUllfS0lORF9QQVlPVVQQBRIZChVFTlRSWV9LSU'
    '5EX0FESlVTVE1FTlQQBg==');

@$core.Deprecated('Use packageBadgeDescriptor instead')
const PackageBadge$json = {
  '1': 'PackageBadge',
  '2': [
    {'1': 'PACKAGE_BADGE_UNSPECIFIED', '2': 0},
    {'1': 'PACKAGE_BADGE_POPULAR', '2': 1},
    {'1': 'PACKAGE_BADGE_BEST_VALUE', '2': 2},
    {'1': 'PACKAGE_BADGE_LIMITED', '2': 3},
  ],
};

/// Descriptor for `PackageBadge`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List packageBadgeDescriptor = $convert.base64Decode(
    'CgxQYWNrYWdlQmFkZ2USHQoZUEFDS0FHRV9CQURHRV9VTlNQRUNJRklFRBAAEhkKFVBBQ0tBR0'
    'VfQkFER0VfUE9QVUxBUhABEhwKGFBBQ0tBR0VfQkFER0VfQkVTVF9WQUxVRRACEhkKFVBBQ0tB'
    'R0VfQkFER0VfTElNSVRFRBAD');

@$core.Deprecated('Use purchaseStatusDescriptor instead')
const PurchaseStatus$json = {
  '1': 'PurchaseStatus',
  '2': [
    {'1': 'PURCHASE_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'PURCHASE_STATUS_PENDING', '2': 1},
    {'1': 'PURCHASE_STATUS_COMPLETED', '2': 2},
    {'1': 'PURCHASE_STATUS_FAILED', '2': 3},
    {'1': 'PURCHASE_STATUS_CANCELLED', '2': 4},
    {'1': 'PURCHASE_STATUS_EXPIRED', '2': 5},
  ],
};

/// Descriptor for `PurchaseStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List purchaseStatusDescriptor = $convert.base64Decode(
    'Cg5QdXJjaGFzZVN0YXR1cxIfChtQVVJDSEFTRV9TVEFUVVNfVU5TUEVDSUZJRUQQABIbChdQVV'
    'JDSEFTRV9TVEFUVVNfUEVORElORxABEh0KGVBVUkNIQVNFX1NUQVRVU19DT01QTEVURUQQAhIa'
    'ChZQVVJDSEFTRV9TVEFUVVNfRkFJTEVEEAMSHQoZUFVSQ0hBU0VfU1RBVFVTX0NBTkNFTExFRB'
    'AEEhsKF1BVUkNIQVNFX1NUQVRVU19FWFBJUkVEEAU=');

@$core.Deprecated('Use earningsBucketDescriptor instead')
const EarningsBucket$json = {
  '1': 'EarningsBucket',
  '2': [
    {'1': 'EARNINGS_BUCKET_UNSPECIFIED', '2': 0},
    {'1': 'EARNINGS_BUCKET_DAY', '2': 1},
    {'1': 'EARNINGS_BUCKET_WEEK', '2': 2},
    {'1': 'EARNINGS_BUCKET_MONTH', '2': 3},
  ],
};

/// Descriptor for `EarningsBucket`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List earningsBucketDescriptor = $convert.base64Decode(
    'Cg5FYXJuaW5nc0J1Y2tldBIfChtFQVJOSU5HU19CVUNLRVRfVU5TUEVDSUZJRUQQABIXChNFQV'
    'JOSU5HU19CVUNLRVRfREFZEAESGAoURUFSTklOR1NfQlVDS0VUX1dFRUsQAhIZChVFQVJOSU5H'
    'U19CVUNLRVRfTU9OVEgQAw==');

@$core.Deprecated('Use payoutStatusDescriptor instead')
const PayoutStatus$json = {
  '1': 'PayoutStatus',
  '2': [
    {'1': 'PAYOUT_STATUS_UNSPECIFIED', '2': 0},
    {'1': 'PAYOUT_STATUS_PENDING', '2': 1},
    {'1': 'PAYOUT_STATUS_APPROVED', '2': 2},
    {'1': 'PAYOUT_STATUS_REJECTED', '2': 3},
    {'1': 'PAYOUT_STATUS_PAID', '2': 4},
    {'1': 'PAYOUT_STATUS_CANCELLED', '2': 5},
  ],
};

/// Descriptor for `PayoutStatus`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List payoutStatusDescriptor = $convert.base64Decode(
    'CgxQYXlvdXRTdGF0dXMSHQoZUEFZT1VUX1NUQVRVU19VTlNQRUNJRklFRBAAEhkKFVBBWU9VVF'
    '9TVEFUVVNfUEVORElORxABEhoKFlBBWU9VVF9TVEFUVVNfQVBQUk9WRUQQAhIaChZQQVlPVVRf'
    'U1RBVFVTX1JFSkVDVEVEEAMSFgoSUEFZT1VUX1NUQVRVU19QQUlEEAQSGwoXUEFZT1VUX1NUQV'
    'RVU19DQU5DRUxMRUQQBQ==');

@$core.Deprecated('Use payoutMethodDescriptor instead')
const PayoutMethod$json = {
  '1': 'PayoutMethod',
  '2': [
    {'1': 'PAYOUT_METHOD_UNSPECIFIED', '2': 0},
    {'1': 'PAYOUT_METHOD_BANK_TRANSFER', '2': 1},
    {'1': 'PAYOUT_METHOD_PAYPAL', '2': 2},
    {'1': 'PAYOUT_METHOD_GIFT_CARD', '2': 3},
    {'1': 'PAYOUT_METHOD_OTHER', '2': 4},
  ],
};

/// Descriptor for `PayoutMethod`. Decode as a `google.protobuf.EnumDescriptorProto`.
final $typed_data.Uint8List payoutMethodDescriptor = $convert.base64Decode(
    'CgxQYXlvdXRNZXRob2QSHQoZUEFZT1VUX01FVEhPRF9VTlNQRUNJRklFRBAAEh8KG1BBWU9VVF'
    '9NRVRIT0RfQkFOS19UUkFOU0ZFUhABEhgKFFBBWU9VVF9NRVRIT0RfUEFZUEFMEAISGwoXUEFZ'
    'T1VUX01FVEhPRF9HSUZUX0NBUkQQAxIXChNQQVlPVVRfTUVUSE9EX09USEVSEAQ=');

@$core.Deprecated('Use balanceDescriptor instead')
const Balance$json = {
  '1': 'Balance',
  '2': [
    {'1': 'coins', '3': 1, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'earnings', '3': 2, '4': 1, '5': 3, '10': 'earnings'},
    {'1': 'revision', '3': 3, '4': 1, '5': 3, '10': 'revision'},
  ],
};

/// Descriptor for `Balance`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List balanceDescriptor = $convert.base64Decode(
    'CgdCYWxhbmNlEhQKBWNvaW5zGAEgASgDUgVjb2lucxIaCghlYXJuaW5ncxgCIAEoA1IIZWFybm'
    'luZ3MSGgoIcmV2aXNpb24YAyABKANSCHJldmlzaW9u');

@$core.Deprecated('Use ledgerEntryDescriptor instead')
const LedgerEntry$json = {
  '1': 'LedgerEntry',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'kind',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.EntryKind',
      '10': 'kind'
    },
    {'1': 'reason', '3': 3, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'description', '3': 4, '4': 1, '5': 9, '10': 'description'},
    {'1': 'coins_delta', '3': 5, '4': 1, '5': 3, '10': 'coinsDelta'},
    {'1': 'earnings_delta', '3': 6, '4': 1, '5': 3, '10': 'earningsDelta'},
    {'1': 'amount', '3': 7, '4': 1, '5': 3, '10': 'amount'},
    {'1': 'fee', '3': 8, '4': 1, '5': 3, '10': 'fee'},
    {
      '1': 'counterpart',
      '3': 9,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'counterpart'
    },
    {'1': 'refunded', '3': 10, '4': 1, '5': 8, '10': 'refunded'},
    {
      '1': 'refund_of_entry_id',
      '3': 11,
      '4': 1,
      '5': 9,
      '10': 'refundOfEntryId'
    },
    {'1': 'memo_json', '3': 12, '4': 1, '5': 9, '10': 'memoJson'},
    {
      '1': 'created_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'counterpart_hidden',
      '3': 14,
      '4': 1,
      '5': 8,
      '10': 'counterpartHidden'
    },
  ],
};

/// Descriptor for `LedgerEntry`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List ledgerEntryDescriptor = $convert.base64Decode(
    'CgtMZWRnZXJFbnRyeRIOCgJpZBgBIAEoCVICaWQSLwoEa2luZBgCIAEoDjIbLnRva3VseS53YW'
    'xsZXQudjEuRW50cnlLaW5kUgRraW5kEhYKBnJlYXNvbhgDIAEoCVIGcmVhc29uEiAKC2Rlc2Ny'
    'aXB0aW9uGAQgASgJUgtkZXNjcmlwdGlvbhIfCgtjb2luc19kZWx0YRgFIAEoA1IKY29pbnNEZW'
    'x0YRIlCg5lYXJuaW5nc19kZWx0YRgGIAEoA1INZWFybmluZ3NEZWx0YRIWCgZhbW91bnQYByAB'
    'KANSBmFtb3VudBIQCgNmZWUYCCABKANSA2ZlZRI/Cgtjb3VudGVycGFydBgJIAEoCzIdLnRva3'
    'VseS5jb21tb24udjEuVXNlclN1bW1hcnlSC2NvdW50ZXJwYXJ0EhoKCHJlZnVuZGVkGAogASgI'
    'UghyZWZ1bmRlZBIrChJyZWZ1bmRfb2ZfZW50cnlfaWQYCyABKAlSD3JlZnVuZE9mRW50cnlJZB'
    'IbCgltZW1vX2pzb24YDCABKAlSCG1lbW9Kc29uEjkKCmNyZWF0ZWRfYXQYDSABKAsyGi5nb29n'
    'bGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSLQoSY291bnRlcnBhcnRfaGlkZGVuGA'
    '4gASgIUhFjb3VudGVycGFydEhpZGRlbg==');

@$core.Deprecated('Use getBalanceRequestDescriptor instead')
const GetBalanceRequest$json = {
  '1': 'GetBalanceRequest',
};

/// Descriptor for `GetBalanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBalanceRequestDescriptor =
    $convert.base64Decode('ChFHZXRCYWxhbmNlUmVxdWVzdA==');

@$core.Deprecated('Use getBalanceResponseDescriptor instead')
const GetBalanceResponse$json = {
  '1': 'GetBalanceResponse',
  '2': [
    {
      '1': 'balance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `GetBalanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getBalanceResponseDescriptor = $convert.base64Decode(
    'ChJHZXRCYWxhbmNlUmVzcG9uc2USMwoHYmFsYW5jZRgBIAEoCzIZLnRva3VseS53YWxsZXQudj'
    'EuQmFsYW5jZVIHYmFsYW5jZQ==');

@$core.Deprecated('Use listLedgerEntriesRequestDescriptor instead')
const ListLedgerEntriesRequest$json = {
  '1': 'ListLedgerEntriesRequest',
  '2': [
    {
      '1': 'account',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.LedgerAccount',
      '10': 'account'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListLedgerEntriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLedgerEntriesRequestDescriptor = $convert.base64Decode(
    'ChhMaXN0TGVkZ2VyRW50cmllc1JlcXVlc3QSOQoHYWNjb3VudBgBIAEoDjIfLnRva3VseS53YW'
    'xsZXQudjEuTGVkZ2VyQWNjb3VudFIHYWNjb3VudBIxCgRwYWdlGAIgASgLMh0udG9rdWx5LmNv'
    'bW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listLedgerEntriesResponseDescriptor instead')
const ListLedgerEntriesResponse$json = {
  '1': 'ListLedgerEntriesResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.LedgerEntry',
      '10': 'entries'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListLedgerEntriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listLedgerEntriesResponseDescriptor = $convert.base64Decode(
    'ChlMaXN0TGVkZ2VyRW50cmllc1Jlc3BvbnNlEjcKB2VudHJpZXMYASADKAsyHS50b2t1bHkud2'
    'FsbGV0LnYxLkxlZGdlckVudHJ5UgdlbnRyaWVzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use coinPackageDescriptor instead')
const CoinPackage$json = {
  '1': 'CoinPackage',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {'1': 'sku', '3': 2, '4': 1, '5': 9, '10': 'sku'},
    {'1': 'coins', '3': 3, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'bonus_coins', '3': 4, '4': 1, '5': 3, '10': 'bonusCoins'},
    {'1': 'price_minor', '3': 5, '4': 1, '5': 3, '10': 'priceMinor'},
    {'1': 'currency', '3': 6, '4': 1, '5': 9, '10': 'currency'},
    {
      '1': 'badge',
      '3': 7,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.PackageBadge',
      '10': 'badge'
    },
    {'1': 'sort_order', '3': 8, '4': 1, '5': 5, '10': 'sortOrder'},
    {'1': 'active', '3': 9, '4': 1, '5': 8, '10': 'active'},
    {
      '1': 'available_from',
      '3': 10,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'availableFrom'
    },
    {
      '1': 'available_until',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'availableUntil'
    },
  ],
};

/// Descriptor for `CoinPackage`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List coinPackageDescriptor = $convert.base64Decode(
    'CgtDb2luUGFja2FnZRIOCgJpZBgBIAEoCVICaWQSEAoDc2t1GAIgASgJUgNza3USFAoFY29pbn'
    'MYAyABKANSBWNvaW5zEh8KC2JvbnVzX2NvaW5zGAQgASgDUgpib251c0NvaW5zEh8KC3ByaWNl'
    'X21pbm9yGAUgASgDUgpwcmljZU1pbm9yEhoKCGN1cnJlbmN5GAYgASgJUghjdXJyZW5jeRI0Cg'
    'ViYWRnZRgHIAEoDjIeLnRva3VseS53YWxsZXQudjEuUGFja2FnZUJhZGdlUgViYWRnZRIdCgpz'
    'b3J0X29yZGVyGAggASgFUglzb3J0T3JkZXISFgoGYWN0aXZlGAkgASgIUgZhY3RpdmUSQQoOYX'
    'ZhaWxhYmxlX2Zyb20YCiABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUg1hdmFpbGFi'
    'bGVGcm9tEkMKD2F2YWlsYWJsZV91bnRpbBgLIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3'
    'RhbXBSDmF2YWlsYWJsZVVudGls');

@$core.Deprecated('Use purchaseDescriptor instead')
const Purchase$json = {
  '1': 'Purchase',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.PurchaseStatus',
      '10': 'status'
    },
    {'1': 'package_id', '3': 3, '4': 1, '5': 9, '10': 'packageId'},
    {'1': 'sku', '3': 4, '4': 1, '5': 9, '10': 'sku'},
    {'1': 'coins', '3': 5, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'bonus_coins', '3': 6, '4': 1, '5': 3, '10': 'bonusCoins'},
    {'1': 'price_minor', '3': 7, '4': 1, '5': 3, '10': 'priceMinor'},
    {'1': 'currency', '3': 8, '4': 1, '5': 9, '10': 'currency'},
    {'1': 'provider', '3': 9, '4': 1, '5': 9, '10': 'provider'},
    {'1': 'checkout_url', '3': 10, '4': 1, '5': 9, '10': 'checkoutUrl'},
    {'1': 'failure_reason', '3': 11, '4': 1, '5': 9, '10': 'failureReason'},
    {'1': 'entry_id', '3': 12, '4': 1, '5': 9, '10': 'entryId'},
    {
      '1': 'created_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'completed_at',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'completedAt'
    },
    {
      '1': 'expires_at',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'expiresAt'
    },
  ],
};

/// Descriptor for `Purchase`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List purchaseDescriptor = $convert.base64Decode(
    'CghQdXJjaGFzZRIOCgJpZBgBIAEoCVICaWQSOAoGc3RhdHVzGAIgASgOMiAudG9rdWx5LndhbG'
    'xldC52MS5QdXJjaGFzZVN0YXR1c1IGc3RhdHVzEh0KCnBhY2thZ2VfaWQYAyABKAlSCXBhY2th'
    'Z2VJZBIQCgNza3UYBCABKAlSA3NrdRIUCgVjb2lucxgFIAEoA1IFY29pbnMSHwoLYm9udXNfY2'
    '9pbnMYBiABKANSCmJvbnVzQ29pbnMSHwoLcHJpY2VfbWlub3IYByABKANSCnByaWNlTWlub3IS'
    'GgoIY3VycmVuY3kYCCABKAlSCGN1cnJlbmN5EhoKCHByb3ZpZGVyGAkgASgJUghwcm92aWRlch'
    'IhCgxjaGVja291dF91cmwYCiABKAlSC2NoZWNrb3V0VXJsEiUKDmZhaWx1cmVfcmVhc29uGAsg'
    'ASgJUg1mYWlsdXJlUmVhc29uEhkKCGVudHJ5X2lkGAwgASgJUgdlbnRyeUlkEjkKCmNyZWF0ZW'
    'RfYXQYDSABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSPQoMY29t'
    'cGxldGVkX2F0GA4gASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVzdGFtcFILY29tcGxldGVkQX'
    'QSOQoKZXhwaXJlc19hdBgPIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi5UaW1lc3RhbXBSCWV4cGly'
    'ZXNBdA==');

@$core.Deprecated('Use listCoinPackagesRequestDescriptor instead')
const ListCoinPackagesRequest$json = {
  '1': 'ListCoinPackagesRequest',
};

/// Descriptor for `ListCoinPackagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCoinPackagesRequestDescriptor =
    $convert.base64Decode('ChdMaXN0Q29pblBhY2thZ2VzUmVxdWVzdA==');

@$core.Deprecated('Use listCoinPackagesResponseDescriptor instead')
const ListCoinPackagesResponse$json = {
  '1': 'ListCoinPackagesResponse',
  '2': [
    {
      '1': 'packages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.CoinPackage',
      '10': 'packages'
    },
    {'1': 'providers', '3': 2, '4': 3, '5': 9, '10': 'providers'},
  ],
};

/// Descriptor for `ListCoinPackagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listCoinPackagesResponseDescriptor = $convert.base64Decode(
    'ChhMaXN0Q29pblBhY2thZ2VzUmVzcG9uc2USOQoIcGFja2FnZXMYASADKAsyHS50b2t1bHkud2'
    'FsbGV0LnYxLkNvaW5QYWNrYWdlUghwYWNrYWdlcxIcCglwcm92aWRlcnMYAiADKAlSCXByb3Zp'
    'ZGVycw==');

@$core.Deprecated('Use startPurchaseRequestDescriptor instead')
const StartPurchaseRequest$json = {
  '1': 'StartPurchaseRequest',
  '2': [
    {'1': 'package_id', '3': 1, '4': 1, '5': 9, '10': 'packageId'},
    {'1': 'provider', '3': 2, '4': 1, '5': 9, '10': 'provider'},
    {
      '1': 'idempotency_key',
      '3': 3,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'idempotencyKey'
    },
  ],
};

/// Descriptor for `StartPurchaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startPurchaseRequestDescriptor = $convert.base64Decode(
    'ChRTdGFydFB1cmNoYXNlUmVxdWVzdBIdCgpwYWNrYWdlX2lkGAEgASgJUglwYWNrYWdlSWQSGg'
    'oIcHJvdmlkZXIYAiABKAlSCHByb3ZpZGVyEkwKD2lkZW1wb3RlbmN5X2tleRgDIAEoCUIjukgF'
    'cgMoyAGCtRgXSURFTVBPVEVOQ1lfS0VZX0lOVkFMSURSDmlkZW1wb3RlbmN5S2V5');

@$core.Deprecated('Use startPurchaseResponseDescriptor instead')
const StartPurchaseResponse$json = {
  '1': 'StartPurchaseResponse',
  '2': [
    {
      '1': 'purchase',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Purchase',
      '10': 'purchase'
    },
    {
      '1': 'balance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `StartPurchaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List startPurchaseResponseDescriptor = $convert.base64Decode(
    'ChVTdGFydFB1cmNoYXNlUmVzcG9uc2USNgoIcHVyY2hhc2UYASABKAsyGi50b2t1bHkud2FsbG'
    'V0LnYxLlB1cmNoYXNlUghwdXJjaGFzZRIzCgdiYWxhbmNlGAIgASgLMhkudG9rdWx5LndhbGxl'
    'dC52MS5CYWxhbmNlUgdiYWxhbmNl');

@$core.Deprecated('Use confirmPurchaseRequestDescriptor instead')
const ConfirmPurchaseRequest$json = {
  '1': 'ConfirmPurchaseRequest',
  '2': [
    {'1': 'purchase_id', '3': 1, '4': 1, '5': 9, '10': 'purchaseId'},
    {'1': 'provider_proof', '3': 2, '4': 1, '5': 9, '10': 'providerProof'},
  ],
};

/// Descriptor for `ConfirmPurchaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List confirmPurchaseRequestDescriptor =
    $convert.base64Decode(
        'ChZDb25maXJtUHVyY2hhc2VSZXF1ZXN0Eh8KC3B1cmNoYXNlX2lkGAEgASgJUgpwdXJjaGFzZU'
        'lkEiUKDnByb3ZpZGVyX3Byb29mGAIgASgJUg1wcm92aWRlclByb29m');

@$core.Deprecated('Use confirmPurchaseResponseDescriptor instead')
const ConfirmPurchaseResponse$json = {
  '1': 'ConfirmPurchaseResponse',
  '2': [
    {
      '1': 'purchase',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Purchase',
      '10': 'purchase'
    },
    {
      '1': 'balance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `ConfirmPurchaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List confirmPurchaseResponseDescriptor = $convert.base64Decode(
    'ChdDb25maXJtUHVyY2hhc2VSZXNwb25zZRI2CghwdXJjaGFzZRgBIAEoCzIaLnRva3VseS53YW'
    'xsZXQudjEuUHVyY2hhc2VSCHB1cmNoYXNlEjMKB2JhbGFuY2UYAiABKAsyGS50b2t1bHkud2Fs'
    'bGV0LnYxLkJhbGFuY2VSB2JhbGFuY2U=');

@$core.Deprecated('Use cancelPurchaseRequestDescriptor instead')
const CancelPurchaseRequest$json = {
  '1': 'CancelPurchaseRequest',
  '2': [
    {'1': 'purchase_id', '3': 1, '4': 1, '5': 9, '10': 'purchaseId'},
  ],
};

/// Descriptor for `CancelPurchaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPurchaseRequestDescriptor = $convert.base64Decode(
    'ChVDYW5jZWxQdXJjaGFzZVJlcXVlc3QSHwoLcHVyY2hhc2VfaWQYASABKAlSCnB1cmNoYXNlSW'
    'Q=');

@$core.Deprecated('Use cancelPurchaseResponseDescriptor instead')
const CancelPurchaseResponse$json = {
  '1': 'CancelPurchaseResponse',
  '2': [
    {
      '1': 'purchase',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Purchase',
      '10': 'purchase'
    },
  ],
};

/// Descriptor for `CancelPurchaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPurchaseResponseDescriptor =
    $convert.base64Decode(
        'ChZDYW5jZWxQdXJjaGFzZVJlc3BvbnNlEjYKCHB1cmNoYXNlGAEgASgLMhoudG9rdWx5LndhbG'
        'xldC52MS5QdXJjaGFzZVIIcHVyY2hhc2U=');

@$core.Deprecated('Use getPurchaseRequestDescriptor instead')
const GetPurchaseRequest$json = {
  '1': 'GetPurchaseRequest',
  '2': [
    {'1': 'purchase_id', '3': 1, '4': 1, '5': 9, '10': 'purchaseId'},
  ],
};

/// Descriptor for `GetPurchaseRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPurchaseRequestDescriptor = $convert.base64Decode(
    'ChJHZXRQdXJjaGFzZVJlcXVlc3QSHwoLcHVyY2hhc2VfaWQYASABKAlSCnB1cmNoYXNlSWQ=');

@$core.Deprecated('Use getPurchaseResponseDescriptor instead')
const GetPurchaseResponse$json = {
  '1': 'GetPurchaseResponse',
  '2': [
    {
      '1': 'purchase',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Purchase',
      '10': 'purchase'
    },
  ],
};

/// Descriptor for `GetPurchaseResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPurchaseResponseDescriptor = $convert.base64Decode(
    'ChNHZXRQdXJjaGFzZVJlc3BvbnNlEjYKCHB1cmNoYXNlGAEgASgLMhoudG9rdWx5LndhbGxldC'
    '52MS5QdXJjaGFzZVIIcHVyY2hhc2U=');

@$core.Deprecated('Use listPurchasesRequestDescriptor instead')
const ListPurchasesRequest$json = {
  '1': 'ListPurchasesRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListPurchasesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPurchasesRequestDescriptor = $convert.base64Decode(
    'ChRMaXN0UHVyY2hhc2VzUmVxdWVzdBIxCgRwYWdlGAEgASgLMh0udG9rdWx5LmNvbW1vbi52MS'
    '5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listPurchasesResponseDescriptor instead')
const ListPurchasesResponse$json = {
  '1': 'ListPurchasesResponse',
  '2': [
    {
      '1': 'purchases',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.Purchase',
      '10': 'purchases'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListPurchasesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPurchasesResponseDescriptor = $convert.base64Decode(
    'ChVMaXN0UHVyY2hhc2VzUmVzcG9uc2USOAoJcHVyY2hhc2VzGAEgAygLMhoudG9rdWx5LndhbG'
    'xldC52MS5QdXJjaGFzZVIJcHVyY2hhc2VzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29tbW9u'
    'LnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use dailyBonusDescriptor instead')
const DailyBonus$json = {
  '1': 'DailyBonus',
  '2': [
    {'1': 'claimable', '3': 1, '4': 1, '5': 8, '10': 'claimable'},
    {'1': 'streak', '3': 2, '4': 1, '5': 5, '10': 'streak'},
    {'1': 'next_coins', '3': 3, '4': 1, '5': 3, '10': 'nextCoins'},
    {'1': 'next_cycle_day', '3': 4, '4': 1, '5': 5, '10': 'nextCycleDay'},
    {
      '1': 'next_claim_at',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'nextClaimAt'
    },
    {'1': 'cycle', '3': 6, '4': 3, '5': 3, '10': 'cycle'},
    {'1': 'longest_streak', '3': 7, '4': 1, '5': 5, '10': 'longestStreak'},
    {'1': 'total_claims', '3': 8, '4': 1, '5': 5, '10': 'totalClaims'},
  ],
};

/// Descriptor for `DailyBonus`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List dailyBonusDescriptor = $convert.base64Decode(
    'CgpEYWlseUJvbnVzEhwKCWNsYWltYWJsZRgBIAEoCFIJY2xhaW1hYmxlEhYKBnN0cmVhaxgCIA'
    'EoBVIGc3RyZWFrEh0KCm5leHRfY29pbnMYAyABKANSCW5leHRDb2lucxIkCg5uZXh0X2N5Y2xl'
    'X2RheRgEIAEoBVIMbmV4dEN5Y2xlRGF5Ej4KDW5leHRfY2xhaW1fYXQYBSABKAsyGi5nb29nbG'
    'UucHJvdG9idWYuVGltZXN0YW1wUgtuZXh0Q2xhaW1BdBIUCgVjeWNsZRgGIAMoA1IFY3ljbGUS'
    'JQoObG9uZ2VzdF9zdHJlYWsYByABKAVSDWxvbmdlc3RTdHJlYWsSIQoMdG90YWxfY2xhaW1zGA'
    'ggASgFUgt0b3RhbENsYWltcw==');

@$core.Deprecated('Use getDailyBonusRequestDescriptor instead')
const GetDailyBonusRequest$json = {
  '1': 'GetDailyBonusRequest',
};

/// Descriptor for `GetDailyBonusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDailyBonusRequestDescriptor =
    $convert.base64Decode('ChRHZXREYWlseUJvbnVzUmVxdWVzdA==');

@$core.Deprecated('Use getDailyBonusResponseDescriptor instead')
const GetDailyBonusResponse$json = {
  '1': 'GetDailyBonusResponse',
  '2': [
    {
      '1': 'bonus',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.DailyBonus',
      '10': 'bonus'
    },
  ],
};

/// Descriptor for `GetDailyBonusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getDailyBonusResponseDescriptor = $convert.base64Decode(
    'ChVHZXREYWlseUJvbnVzUmVzcG9uc2USMgoFYm9udXMYASABKAsyHC50b2t1bHkud2FsbGV0Ln'
    'YxLkRhaWx5Qm9udXNSBWJvbnVz');

@$core.Deprecated('Use claimDailyBonusRequestDescriptor instead')
const ClaimDailyBonusRequest$json = {
  '1': 'ClaimDailyBonusRequest',
};

/// Descriptor for `ClaimDailyBonusRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List claimDailyBonusRequestDescriptor =
    $convert.base64Decode('ChZDbGFpbURhaWx5Qm9udXNSZXF1ZXN0');

@$core.Deprecated('Use claimDailyBonusResponseDescriptor instead')
const ClaimDailyBonusResponse$json = {
  '1': 'ClaimDailyBonusResponse',
  '2': [
    {'1': 'coins', '3': 1, '4': 1, '5': 3, '10': 'coins'},
    {
      '1': 'bonus',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.DailyBonus',
      '10': 'bonus'
    },
    {
      '1': 'balance',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `ClaimDailyBonusResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List claimDailyBonusResponseDescriptor = $convert.base64Decode(
    'ChdDbGFpbURhaWx5Qm9udXNSZXNwb25zZRIUCgVjb2lucxgBIAEoA1IFY29pbnMSMgoFYm9udX'
    'MYAiABKAsyHC50b2t1bHkud2FsbGV0LnYxLkRhaWx5Qm9udXNSBWJvbnVzEjMKB2JhbGFuY2UY'
    'AyABKAsyGS50b2t1bHkud2FsbGV0LnYxLkJhbGFuY2VSB2JhbGFuY2U=');

@$core.Deprecated('Use spendingLimitDescriptor instead')
const SpendingLimit$json = {
  '1': 'SpendingLimit',
  '2': [
    {
      '1': 'ceiling_yen',
      '3': 1,
      '4': 1,
      '5': 3,
      '9': 0,
      '10': 'ceilingYen',
      '17': true
    },
    {
      '1': 'own_limit_yen',
      '3': 2,
      '4': 1,
      '5': 3,
      '9': 1,
      '10': 'ownLimitYen',
      '17': true
    },
    {
      '1': 'limit_yen',
      '3': 3,
      '4': 1,
      '5': 3,
      '9': 2,
      '10': 'limitYen',
      '17': true
    },
    {'1': 'spent_yen', '3': 4, '4': 1, '5': 3, '10': 'spentYen'},
    {
      '1': 'remaining_yen',
      '3': 5,
      '4': 1,
      '5': 3,
      '9': 3,
      '10': 'remainingYen',
      '17': true
    },
    {
      '1': 'resets_at',
      '3': 6,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'resetsAt'
    },
  ],
  '8': [
    {'1': '_ceiling_yen'},
    {'1': '_own_limit_yen'},
    {'1': '_limit_yen'},
    {'1': '_remaining_yen'},
  ],
};

/// Descriptor for `SpendingLimit`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List spendingLimitDescriptor = $convert.base64Decode(
    'Cg1TcGVuZGluZ0xpbWl0EiQKC2NlaWxpbmdfeWVuGAEgASgDSABSCmNlaWxpbmdZZW6IAQESJw'
    'oNb3duX2xpbWl0X3llbhgCIAEoA0gBUgtvd25MaW1pdFllbogBARIgCglsaW1pdF95ZW4YAyAB'
    'KANIAlIIbGltaXRZZW6IAQESGwoJc3BlbnRfeWVuGAQgASgDUghzcGVudFllbhIoCg1yZW1haW'
    '5pbmdfeWVuGAUgASgDSANSDHJlbWFpbmluZ1llbogBARI3CglyZXNldHNfYXQYBiABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUghyZXNldHNBdEIOCgxfY2VpbGluZ195ZW5CEAoOX2'
    '93bl9saW1pdF95ZW5CDAoKX2xpbWl0X3llbkIQCg5fcmVtYWluaW5nX3llbg==');

@$core.Deprecated('Use getSpendingLimitRequestDescriptor instead')
const GetSpendingLimitRequest$json = {
  '1': 'GetSpendingLimitRequest',
};

/// Descriptor for `GetSpendingLimitRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSpendingLimitRequestDescriptor =
    $convert.base64Decode('ChdHZXRTcGVuZGluZ0xpbWl0UmVxdWVzdA==');

@$core.Deprecated('Use getSpendingLimitResponseDescriptor instead')
const GetSpendingLimitResponse$json = {
  '1': 'GetSpendingLimitResponse',
  '2': [
    {
      '1': 'limit',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.SpendingLimit',
      '10': 'limit'
    },
  ],
};

/// Descriptor for `GetSpendingLimitResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getSpendingLimitResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRTcGVuZGluZ0xpbWl0UmVzcG9uc2USNQoFbGltaXQYASABKAsyHy50b2t1bHkud2FsbG'
        'V0LnYxLlNwZW5kaW5nTGltaXRSBWxpbWl0');

@$core.Deprecated('Use setSpendingLimitRequestDescriptor instead')
const SetSpendingLimitRequest$json = {
  '1': 'SetSpendingLimitRequest',
  '2': [
    {
      '1': 'limit_yen',
      '3': 1,
      '4': 1,
      '5': 3,
      '9': 0,
      '10': 'limitYen',
      '17': true
    },
  ],
  '8': [
    {'1': '_limit_yen'},
  ],
};

/// Descriptor for `SetSpendingLimitRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setSpendingLimitRequestDescriptor =
    $convert.base64Decode(
        'ChdTZXRTcGVuZGluZ0xpbWl0UmVxdWVzdBIgCglsaW1pdF95ZW4YASABKANIAFIIbGltaXRZZW'
        '6IAQFCDAoKX2xpbWl0X3llbg==');

@$core.Deprecated('Use setSpendingLimitResponseDescriptor instead')
const SetSpendingLimitResponse$json = {
  '1': 'SetSpendingLimitResponse',
  '2': [
    {
      '1': 'limit',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.SpendingLimit',
      '10': 'limit'
    },
  ],
};

/// Descriptor for `SetSpendingLimitResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List setSpendingLimitResponseDescriptor =
    $convert.base64Decode(
        'ChhTZXRTcGVuZGluZ0xpbWl0UmVzcG9uc2USNQoFbGltaXQYASABKAsyHy50b2t1bHkud2FsbG'
        'V0LnYxLlNwZW5kaW5nTGltaXRSBWxpbWl0');

@$core.Deprecated('Use earningsTotalsDescriptor instead')
const EarningsTotals$json = {
  '1': 'EarningsTotals',
  '2': [
    {'1': 'gross', '3': 1, '4': 1, '5': 3, '10': 'gross'},
    {'1': 'fee', '3': 2, '4': 1, '5': 3, '10': 'fee'},
    {'1': 'net', '3': 3, '4': 1, '5': 3, '10': 'net'},
    {'1': 'count', '3': 4, '4': 1, '5': 5, '10': 'count'},
  ],
};

/// Descriptor for `EarningsTotals`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List earningsTotalsDescriptor = $convert.base64Decode(
    'Cg5FYXJuaW5nc1RvdGFscxIUCgVncm9zcxgBIAEoA1IFZ3Jvc3MSEAoDZmVlGAIgASgDUgNmZW'
    'USEAoDbmV0GAMgASgDUgNuZXQSFAoFY291bnQYBCABKAVSBWNvdW50');

@$core.Deprecated('Use earningsByReasonDescriptor instead')
const EarningsByReason$json = {
  '1': 'EarningsByReason',
  '2': [
    {'1': 'reason', '3': 1, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'label', '3': 2, '4': 1, '5': 9, '10': 'label'},
    {
      '1': 'totals',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.EarningsTotals',
      '10': 'totals'
    },
  ],
};

/// Descriptor for `EarningsByReason`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List earningsByReasonDescriptor = $convert.base64Decode(
    'ChBFYXJuaW5nc0J5UmVhc29uEhYKBnJlYXNvbhgBIAEoCVIGcmVhc29uEhQKBWxhYmVsGAIgAS'
    'gJUgVsYWJlbBI4CgZ0b3RhbHMYAyABKAsyIC50b2t1bHkud2FsbGV0LnYxLkVhcm5pbmdzVG90'
    'YWxzUgZ0b3RhbHM=');

@$core.Deprecated('Use earningsPointDescriptor instead')
const EarningsPoint$json = {
  '1': 'EarningsPoint',
  '2': [
    {
      '1': 'period_start',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'periodStart'
    },
    {
      '1': 'totals',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.EarningsTotals',
      '10': 'totals'
    },
  ],
};

/// Descriptor for `EarningsPoint`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List earningsPointDescriptor = $convert.base64Decode(
    'Cg1FYXJuaW5nc1BvaW50Ej0KDHBlcmlvZF9zdGFydBgBIAEoCzIaLmdvb2dsZS5wcm90b2J1Zi'
    '5UaW1lc3RhbXBSC3BlcmlvZFN0YXJ0EjgKBnRvdGFscxgCIAEoCzIgLnRva3VseS53YWxsZXQu'
    'djEuRWFybmluZ3NUb3RhbHNSBnRvdGFscw==');

@$core.Deprecated('Use payoutTermsDescriptor instead')
const PayoutTerms$json = {
  '1': 'PayoutTerms',
  '2': [
    {'1': 'min_coins', '3': 1, '4': 1, '5': 3, '10': 'minCoins'},
    {'1': 'currency', '3': 2, '4': 1, '5': 9, '10': 'currency'},
    {
      '1': 'minor_per_100_coins',
      '3': 3,
      '4': 1,
      '5': 3,
      '10': 'minorPer100Coins'
    },
    {
      '1': 'platform_fee_percent',
      '3': 4,
      '4': 1,
      '5': 5,
      '10': 'platformFeePercent'
    },
  ],
};

/// Descriptor for `PayoutTerms`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List payoutTermsDescriptor = $convert.base64Decode(
    'CgtQYXlvdXRUZXJtcxIbCgltaW5fY29pbnMYASABKANSCG1pbkNvaW5zEhoKCGN1cnJlbmN5GA'
    'IgASgJUghjdXJyZW5jeRItChNtaW5vcl9wZXJfMTAwX2NvaW5zGAMgASgDUhBtaW5vclBlcjEw'
    'MENvaW5zEjAKFHBsYXRmb3JtX2ZlZV9wZXJjZW50GAQgASgFUhJwbGF0Zm9ybUZlZVBlcmNlbn'
    'Q=');

@$core.Deprecated('Use getEarningsSummaryRequestDescriptor instead')
const GetEarningsSummaryRequest$json = {
  '1': 'GetEarningsSummaryRequest',
  '2': [
    {
      '1': 'from',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'from'
    },
    {
      '1': 'to',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'to'
    },
    {
      '1': 'bucket',
      '3': 3,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.EarningsBucket',
      '10': 'bucket'
    },
  ],
};

/// Descriptor for `GetEarningsSummaryRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEarningsSummaryRequestDescriptor = $convert.base64Decode(
    'ChlHZXRFYXJuaW5nc1N1bW1hcnlSZXF1ZXN0Ei4KBGZyb20YASABKAsyGi5nb29nbGUucHJvdG'
    '9idWYuVGltZXN0YW1wUgRmcm9tEioKAnRvGAIgASgLMhouZ29vZ2xlLnByb3RvYnVmLlRpbWVz'
    'dGFtcFICdG8SOAoGYnVja2V0GAMgASgOMiAudG9rdWx5LndhbGxldC52MS5FYXJuaW5nc0J1Y2'
    'tldFIGYnVja2V0');

@$core.Deprecated('Use getEarningsSummaryResponseDescriptor instead')
const GetEarningsSummaryResponse$json = {
  '1': 'GetEarningsSummaryResponse',
  '2': [
    {'1': 'available', '3': 1, '4': 1, '5': 3, '10': 'available'},
    {'1': 'pending_payout', '3': 2, '4': 1, '5': 3, '10': 'pendingPayout'},
    {'1': 'lifetime_earned', '3': 3, '4': 1, '5': 3, '10': 'lifetimeEarned'},
    {'1': 'lifetime_paid_out', '3': 4, '4': 1, '5': 3, '10': 'lifetimePaidOut'},
    {
      '1': 'period',
      '3': 5,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.EarningsTotals',
      '10': 'period'
    },
    {
      '1': 'by_reason',
      '3': 6,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.EarningsByReason',
      '10': 'byReason'
    },
    {
      '1': 'series',
      '3': 7,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.EarningsPoint',
      '10': 'series'
    },
    {
      '1': 'payout_terms',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutTerms',
      '10': 'payoutTerms'
    },
  ],
};

/// Descriptor for `GetEarningsSummaryResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getEarningsSummaryResponseDescriptor = $convert.base64Decode(
    'ChpHZXRFYXJuaW5nc1N1bW1hcnlSZXNwb25zZRIcCglhdmFpbGFibGUYASABKANSCWF2YWlsYW'
    'JsZRIlCg5wZW5kaW5nX3BheW91dBgCIAEoA1INcGVuZGluZ1BheW91dBInCg9saWZldGltZV9l'
    'YXJuZWQYAyABKANSDmxpZmV0aW1lRWFybmVkEioKEWxpZmV0aW1lX3BhaWRfb3V0GAQgASgDUg'
    '9saWZldGltZVBhaWRPdXQSOAoGcGVyaW9kGAUgASgLMiAudG9rdWx5LndhbGxldC52MS5FYXJu'
    'aW5nc1RvdGFsc1IGcGVyaW9kEj8KCWJ5X3JlYXNvbhgGIAMoCzIiLnRva3VseS53YWxsZXQudj'
    'EuRWFybmluZ3NCeVJlYXNvblIIYnlSZWFzb24SNwoGc2VyaWVzGAcgAygLMh8udG9rdWx5Lndh'
    'bGxldC52MS5FYXJuaW5nc1BvaW50UgZzZXJpZXMSQAoMcGF5b3V0X3Rlcm1zGAggASgLMh0udG'
    '9rdWx5LndhbGxldC52MS5QYXlvdXRUZXJtc1ILcGF5b3V0VGVybXM=');

@$core.Deprecated('Use payoutRequestDescriptor instead')
const PayoutRequest$json = {
  '1': 'PayoutRequest',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'status',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.PayoutStatus',
      '10': 'status'
    },
    {'1': 'coins', '3': 3, '4': 1, '5': 3, '10': 'coins'},
    {'1': 'payout_minor', '3': 4, '4': 1, '5': 3, '10': 'payoutMinor'},
    {'1': 'currency', '3': 5, '4': 1, '5': 9, '10': 'currency'},
    {
      '1': 'method',
      '3': 6,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.PayoutMethod',
      '10': 'method'
    },
    {'1': 'destination', '3': 7, '4': 1, '5': 9, '10': 'destination'},
    {'1': 'note', '3': 8, '4': 1, '5': 9, '10': 'note'},
    {'1': 'review_note', '3': 9, '4': 1, '5': 9, '10': 'reviewNote'},
    {
      '1': 'payment_reference',
      '3': 10,
      '4': 1,
      '5': 9,
      '10': 'paymentReference'
    },
    {
      '1': 'created_at',
      '3': 11,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
    {
      '1': 'reviewed_at',
      '3': 12,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'reviewedAt'
    },
    {
      '1': 'paid_at',
      '3': 13,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'paidAt'
    },
    {
      '1': 'user',
      '3': 14,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'reviewer',
      '3': 15,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'reviewer'
    },
    {'1': 'user_suspended', '3': 16, '4': 1, '5': 8, '10': 'userSuspended'},
  ],
};

/// Descriptor for `PayoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List payoutRequestDescriptor = $convert.base64Decode(
    'Cg1QYXlvdXRSZXF1ZXN0Eg4KAmlkGAEgASgJUgJpZBI2CgZzdGF0dXMYAiABKA4yHi50b2t1bH'
    'kud2FsbGV0LnYxLlBheW91dFN0YXR1c1IGc3RhdHVzEhQKBWNvaW5zGAMgASgDUgVjb2lucxIh'
    'CgxwYXlvdXRfbWlub3IYBCABKANSC3BheW91dE1pbm9yEhoKCGN1cnJlbmN5GAUgASgJUghjdX'
    'JyZW5jeRI2CgZtZXRob2QYBiABKA4yHi50b2t1bHkud2FsbGV0LnYxLlBheW91dE1ldGhvZFIG'
    'bWV0aG9kEiAKC2Rlc3RpbmF0aW9uGAcgASgJUgtkZXN0aW5hdGlvbhISCgRub3RlGAggASgJUg'
    'Rub3RlEh8KC3Jldmlld19ub3RlGAkgASgJUgpyZXZpZXdOb3RlEisKEXBheW1lbnRfcmVmZXJl'
    'bmNlGAogASgJUhBwYXltZW50UmVmZXJlbmNlEjkKCmNyZWF0ZWRfYXQYCyABKAsyGi5nb29nbG'
    'UucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQSOwoLcmV2aWV3ZWRfYXQYDCABKAsyGi5n'
    'b29nbGUucHJvdG9idWYuVGltZXN0YW1wUgpyZXZpZXdlZEF0EjMKB3BhaWRfYXQYDSABKAsyGi'
    '5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgZwYWlkQXQSMQoEdXNlchgOIAEoCzIdLnRva3Vs'
    'eS5jb21tb24udjEuVXNlclN1bW1hcnlSBHVzZXISOQoIcmV2aWV3ZXIYDyABKAsyHS50b2t1bH'
    'kuY29tbW9uLnYxLlVzZXJTdW1tYXJ5UghyZXZpZXdlchIlCg51c2VyX3N1c3BlbmRlZBgQIAEo'
    'CFINdXNlclN1c3BlbmRlZA==');

@$core.Deprecated('Use requestPayoutRequestDescriptor instead')
const RequestPayoutRequest$json = {
  '1': 'RequestPayoutRequest',
  '2': [
    {'1': 'coins', '3': 1, '4': 1, '5': 3, '10': 'coins'},
    {
      '1': 'method',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.PayoutMethod',
      '10': 'method'
    },
    {'1': 'destination', '3': 3, '4': 1, '5': 9, '10': 'destination'},
    {'1': 'note', '3': 4, '4': 1, '5': 9, '10': 'note'},
    {
      '1': 'idempotency_key',
      '3': 5,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'idempotencyKey'
    },
  ],
};

/// Descriptor for `RequestPayoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestPayoutRequestDescriptor = $convert.base64Decode(
    'ChRSZXF1ZXN0UGF5b3V0UmVxdWVzdBIUCgVjb2lucxgBIAEoA1IFY29pbnMSNgoGbWV0aG9kGA'
    'IgASgOMh4udG9rdWx5LndhbGxldC52MS5QYXlvdXRNZXRob2RSBm1ldGhvZBIgCgtkZXN0aW5h'
    'dGlvbhgDIAEoCVILZGVzdGluYXRpb24SEgoEbm90ZRgEIAEoCVIEbm90ZRJMCg9pZGVtcG90ZW'
    '5jeV9rZXkYBSABKAlCI7pIBXIDKMgBgrUYF0lERU1QT1RFTkNZX0tFWV9JTlZBTElEUg5pZGVt'
    'cG90ZW5jeUtleQ==');

@$core.Deprecated('Use requestPayoutResponseDescriptor instead')
const RequestPayoutResponse$json = {
  '1': 'RequestPayoutResponse',
  '2': [
    {
      '1': 'payout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payout'
    },
    {
      '1': 'balance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `RequestPayoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List requestPayoutResponseDescriptor = $convert.base64Decode(
    'ChVSZXF1ZXN0UGF5b3V0UmVzcG9uc2USNwoGcGF5b3V0GAEgASgLMh8udG9rdWx5LndhbGxldC'
    '52MS5QYXlvdXRSZXF1ZXN0UgZwYXlvdXQSMwoHYmFsYW5jZRgCIAEoCzIZLnRva3VseS53YWxs'
    'ZXQudjEuQmFsYW5jZVIHYmFsYW5jZQ==');

@$core.Deprecated('Use cancelPayoutRequestRequestDescriptor instead')
const CancelPayoutRequestRequest$json = {
  '1': 'CancelPayoutRequestRequest',
  '2': [
    {'1': 'payout_id', '3': 1, '4': 1, '5': 9, '10': 'payoutId'},
  ],
};

/// Descriptor for `CancelPayoutRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPayoutRequestRequestDescriptor =
    $convert.base64Decode(
        'ChpDYW5jZWxQYXlvdXRSZXF1ZXN0UmVxdWVzdBIbCglwYXlvdXRfaWQYASABKAlSCHBheW91dE'
        'lk');

@$core.Deprecated('Use cancelPayoutRequestResponseDescriptor instead')
const CancelPayoutRequestResponse$json = {
  '1': 'CancelPayoutRequestResponse',
  '2': [
    {
      '1': 'payout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payout'
    },
    {
      '1': 'balance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `CancelPayoutRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List cancelPayoutRequestResponseDescriptor =
    $convert.base64Decode(
        'ChtDYW5jZWxQYXlvdXRSZXF1ZXN0UmVzcG9uc2USNwoGcGF5b3V0GAEgASgLMh8udG9rdWx5Ln'
        'dhbGxldC52MS5QYXlvdXRSZXF1ZXN0UgZwYXlvdXQSMwoHYmFsYW5jZRgCIAEoCzIZLnRva3Vs'
        'eS53YWxsZXQudjEuQmFsYW5jZVIHYmFsYW5jZQ==');

@$core.Deprecated('Use listPayoutRequestsRequestDescriptor instead')
const ListPayoutRequestsRequest$json = {
  '1': 'ListPayoutRequestsRequest',
  '2': [
    {
      '1': 'page',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListPayoutRequestsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPayoutRequestsRequestDescriptor =
    $convert.base64Decode(
        'ChlMaXN0UGF5b3V0UmVxdWVzdHNSZXF1ZXN0EjEKBHBhZ2UYASABKAsyHS50b2t1bHkuY29tbW'
        '9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listPayoutRequestsResponseDescriptor instead')
const ListPayoutRequestsResponse$json = {
  '1': 'ListPayoutRequestsResponse',
  '2': [
    {
      '1': 'payouts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payouts'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListPayoutRequestsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPayoutRequestsResponseDescriptor =
    $convert.base64Decode(
        'ChpMaXN0UGF5b3V0UmVxdWVzdHNSZXNwb25zZRI5CgdwYXlvdXRzGAEgAygLMh8udG9rdWx5Ln'
        'dhbGxldC52MS5QYXlvdXRSZXF1ZXN0UgdwYXlvdXRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHku'
        'Y29tbW9uLnYxLlBhZ2VJbmZvUgRwYWdl');

@$core.Deprecated('Use listPayoutQueueRequestDescriptor instead')
const ListPayoutQueueRequest$json = {
  '1': 'ListPayoutQueueRequest',
  '2': [
    {
      '1': 'status',
      '3': 1,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.PayoutStatus',
      '10': 'status'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListPayoutQueueRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPayoutQueueRequestDescriptor = $convert.base64Decode(
    'ChZMaXN0UGF5b3V0UXVldWVSZXF1ZXN0EjYKBnN0YXR1cxgBIAEoDjIeLnRva3VseS53YWxsZX'
    'QudjEuUGF5b3V0U3RhdHVzUgZzdGF0dXMSMQoEcGFnZRgCIAEoCzIdLnRva3VseS5jb21tb24u'
    'djEuUGFnZVJlcXVlc3RSBHBhZ2U=');

@$core.Deprecated('Use listPayoutQueueResponseDescriptor instead')
const ListPayoutQueueResponse$json = {
  '1': 'ListPayoutQueueResponse',
  '2': [
    {
      '1': 'payouts',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payouts'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
    {'1': 'pending_count', '3': 3, '4': 1, '5': 5, '10': 'pendingCount'},
  ],
};

/// Descriptor for `ListPayoutQueueResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listPayoutQueueResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0UGF5b3V0UXVldWVSZXNwb25zZRI5CgdwYXlvdXRzGAEgAygLMh8udG9rdWx5LndhbG'
    'xldC52MS5QYXlvdXRSZXF1ZXN0UgdwYXlvdXRzEi4KBHBhZ2UYAiABKAsyGi50b2t1bHkuY29t'
    'bW9uLnYxLlBhZ2VJbmZvUgRwYWdlEiMKDXBlbmRpbmdfY291bnQYAyABKAVSDHBlbmRpbmdDb3'
    'VudA==');

@$core.Deprecated('Use getPayoutRequestRequestDescriptor instead')
const GetPayoutRequestRequest$json = {
  '1': 'GetPayoutRequestRequest',
  '2': [
    {'1': 'payout_id', '3': 1, '4': 1, '5': 9, '10': 'payoutId'},
  ],
};

/// Descriptor for `GetPayoutRequestRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPayoutRequestRequestDescriptor =
    $convert.base64Decode(
        'ChdHZXRQYXlvdXRSZXF1ZXN0UmVxdWVzdBIbCglwYXlvdXRfaWQYASABKAlSCHBheW91dElk');

@$core.Deprecated('Use getPayoutRequestResponseDescriptor instead')
const GetPayoutRequestResponse$json = {
  '1': 'GetPayoutRequestResponse',
  '2': [
    {
      '1': 'payout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payout'
    },
  ],
};

/// Descriptor for `GetPayoutRequestResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getPayoutRequestResponseDescriptor =
    $convert.base64Decode(
        'ChhHZXRQYXlvdXRSZXF1ZXN0UmVzcG9uc2USNwoGcGF5b3V0GAEgASgLMh8udG9rdWx5LndhbG'
        'xldC52MS5QYXlvdXRSZXF1ZXN0UgZwYXlvdXQ=');

@$core.Deprecated('Use approvePayoutRequestDescriptor instead')
const ApprovePayoutRequest$json = {
  '1': 'ApprovePayoutRequest',
  '2': [
    {'1': 'payout_id', '3': 1, '4': 1, '5': 9, '10': 'payoutId'},
    {'1': 'review_note', '3': 2, '4': 1, '5': 9, '10': 'reviewNote'},
  ],
};

/// Descriptor for `ApprovePayoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approvePayoutRequestDescriptor = $convert.base64Decode(
    'ChRBcHByb3ZlUGF5b3V0UmVxdWVzdBIbCglwYXlvdXRfaWQYASABKAlSCHBheW91dElkEh8KC3'
    'Jldmlld19ub3RlGAIgASgJUgpyZXZpZXdOb3Rl');

@$core.Deprecated('Use approvePayoutResponseDescriptor instead')
const ApprovePayoutResponse$json = {
  '1': 'ApprovePayoutResponse',
  '2': [
    {
      '1': 'payout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payout'
    },
  ],
};

/// Descriptor for `ApprovePayoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List approvePayoutResponseDescriptor = $convert.base64Decode(
    'ChVBcHByb3ZlUGF5b3V0UmVzcG9uc2USNwoGcGF5b3V0GAEgASgLMh8udG9rdWx5LndhbGxldC'
    '52MS5QYXlvdXRSZXF1ZXN0UgZwYXlvdXQ=');

@$core.Deprecated('Use rejectPayoutRequestDescriptor instead')
const RejectPayoutRequest$json = {
  '1': 'RejectPayoutRequest',
  '2': [
    {'1': 'payout_id', '3': 1, '4': 1, '5': 9, '10': 'payoutId'},
    {'1': 'review_note', '3': 2, '4': 1, '5': 9, '10': 'reviewNote'},
  ],
};

/// Descriptor for `RejectPayoutRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rejectPayoutRequestDescriptor = $convert.base64Decode(
    'ChNSZWplY3RQYXlvdXRSZXF1ZXN0EhsKCXBheW91dF9pZBgBIAEoCVIIcGF5b3V0SWQSHwoLcm'
    'V2aWV3X25vdGUYAiABKAlSCnJldmlld05vdGU=');

@$core.Deprecated('Use rejectPayoutResponseDescriptor instead')
const RejectPayoutResponse$json = {
  '1': 'RejectPayoutResponse',
  '2': [
    {
      '1': 'payout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payout'
    },
  ],
};

/// Descriptor for `RejectPayoutResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List rejectPayoutResponseDescriptor = $convert.base64Decode(
    'ChRSZWplY3RQYXlvdXRSZXNwb25zZRI3CgZwYXlvdXQYASABKAsyHy50b2t1bHkud2FsbGV0Ln'
    'YxLlBheW91dFJlcXVlc3RSBnBheW91dA==');

@$core.Deprecated('Use markPayoutPaidRequestDescriptor instead')
const MarkPayoutPaidRequest$json = {
  '1': 'MarkPayoutPaidRequest',
  '2': [
    {'1': 'payout_id', '3': 1, '4': 1, '5': 9, '10': 'payoutId'},
    {
      '1': 'payment_reference',
      '3': 2,
      '4': 1,
      '5': 9,
      '10': 'paymentReference'
    },
  ],
};

/// Descriptor for `MarkPayoutPaidRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markPayoutPaidRequestDescriptor = $convert.base64Decode(
    'ChVNYXJrUGF5b3V0UGFpZFJlcXVlc3QSGwoJcGF5b3V0X2lkGAEgASgJUghwYXlvdXRJZBIrCh'
    'FwYXltZW50X3JlZmVyZW5jZRgCIAEoCVIQcGF5bWVudFJlZmVyZW5jZQ==');

@$core.Deprecated('Use markPayoutPaidResponseDescriptor instead')
const MarkPayoutPaidResponse$json = {
  '1': 'MarkPayoutPaidResponse',
  '2': [
    {
      '1': 'payout',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '10': 'payout'
    },
  ],
};

/// Descriptor for `MarkPayoutPaidResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List markPayoutPaidResponseDescriptor =
    $convert.base64Decode(
        'ChZNYXJrUGF5b3V0UGFpZFJlc3BvbnNlEjcKBnBheW91dBgBIAEoCzIfLnRva3VseS53YWxsZX'
        'QudjEuUGF5b3V0UmVxdWVzdFIGcGF5b3V0');

@$core.Deprecated('Use getUserWalletRequestDescriptor instead')
const GetUserWalletRequest$json = {
  '1': 'GetUserWalletRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
  ],
};

/// Descriptor for `GetUserWalletRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUserWalletRequestDescriptor =
    $convert.base64Decode(
        'ChRHZXRVc2VyV2FsbGV0UmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQ=');

@$core.Deprecated('Use getUserWalletResponseDescriptor instead')
const GetUserWalletResponse$json = {
  '1': 'GetUserWalletResponse',
  '2': [
    {
      '1': 'user',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'balance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
    {'1': 'pending_payout', '3': 3, '4': 1, '5': 3, '10': 'pendingPayout'},
    {'1': 'lifetime_earned', '3': 4, '4': 1, '5': 3, '10': 'lifetimeEarned'},
    {'1': 'lifetime_paid_out', '3': 5, '4': 1, '5': 3, '10': 'lifetimePaidOut'},
    {
      '1': 'lifetime_purchased',
      '3': 6,
      '4': 1,
      '5': 3,
      '10': 'lifetimePurchased'
    },
  ],
};

/// Descriptor for `GetUserWalletResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List getUserWalletResponseDescriptor = $convert.base64Decode(
    'ChVHZXRVc2VyV2FsbGV0UmVzcG9uc2USMQoEdXNlchgBIAEoCzIdLnRva3VseS5jb21tb24udj'
    'EuVXNlclN1bW1hcnlSBHVzZXISMwoHYmFsYW5jZRgCIAEoCzIZLnRva3VseS53YWxsZXQudjEu'
    'QmFsYW5jZVIHYmFsYW5jZRIlCg5wZW5kaW5nX3BheW91dBgDIAEoA1INcGVuZGluZ1BheW91dB'
    'InCg9saWZldGltZV9lYXJuZWQYBCABKANSDmxpZmV0aW1lRWFybmVkEioKEWxpZmV0aW1lX3Bh'
    'aWRfb3V0GAUgASgDUg9saWZldGltZVBhaWRPdXQSLQoSbGlmZXRpbWVfcHVyY2hhc2VkGAYgAS'
    'gDUhFsaWZldGltZVB1cmNoYXNlZA==');

@$core.Deprecated('Use listUserLedgerEntriesRequestDescriptor instead')
const ListUserLedgerEntriesRequest$json = {
  '1': 'ListUserLedgerEntriesRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'account',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.LedgerAccount',
      '10': 'account'
    },
    {
      '1': 'page',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListUserLedgerEntriesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserLedgerEntriesRequestDescriptor = $convert.base64Decode(
    'ChxMaXN0VXNlckxlZGdlckVudHJpZXNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZB'
    'I5CgdhY2NvdW50GAIgASgOMh8udG9rdWx5LndhbGxldC52MS5MZWRnZXJBY2NvdW50UgdhY2Nv'
    'dW50EjEKBHBhZ2UYAyABKAsyHS50b2t1bHkuY29tbW9uLnYxLlBhZ2VSZXF1ZXN0UgRwYWdl');

@$core.Deprecated('Use listUserLedgerEntriesResponseDescriptor instead')
const ListUserLedgerEntriesResponse$json = {
  '1': 'ListUserLedgerEntriesResponse',
  '2': [
    {
      '1': 'entries',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.LedgerEntry',
      '10': 'entries'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListUserLedgerEntriesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listUserLedgerEntriesResponseDescriptor =
    $convert.base64Decode(
        'Ch1MaXN0VXNlckxlZGdlckVudHJpZXNSZXNwb25zZRI3CgdlbnRyaWVzGAEgAygLMh0udG9rdW'
        'x5LndhbGxldC52MS5MZWRnZXJFbnRyeVIHZW50cmllcxIuCgRwYWdlGAIgASgLMhoudG9rdWx5'
        'LmNvbW1vbi52MS5QYWdlSW5mb1IEcGFnZQ==');

@$core.Deprecated('Use adjustmentDescriptor instead')
const Adjustment$json = {
  '1': 'Adjustment',
  '2': [
    {'1': 'id', '3': 1, '4': 1, '5': 9, '10': 'id'},
    {
      '1': 'user',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'user'
    },
    {
      '1': 'admin',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.UserSummary',
      '10': 'admin'
    },
    {
      '1': 'account',
      '3': 4,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.LedgerAccount',
      '10': 'account'
    },
    {'1': 'delta', '3': 5, '4': 1, '5': 3, '10': 'delta'},
    {'1': 'reason', '3': 6, '4': 1, '5': 9, '10': 'reason'},
    {'1': 'entry_id', '3': 7, '4': 1, '5': 9, '10': 'entryId'},
    {
      '1': 'created_at',
      '3': 8,
      '4': 1,
      '5': 11,
      '6': '.google.protobuf.Timestamp',
      '10': 'createdAt'
    },
  ],
};

/// Descriptor for `Adjustment`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List adjustmentDescriptor = $convert.base64Decode(
    'CgpBZGp1c3RtZW50Eg4KAmlkGAEgASgJUgJpZBIxCgR1c2VyGAIgASgLMh0udG9rdWx5LmNvbW'
    '1vbi52MS5Vc2VyU3VtbWFyeVIEdXNlchIzCgVhZG1pbhgDIAEoCzIdLnRva3VseS5jb21tb24u'
    'djEuVXNlclN1bW1hcnlSBWFkbWluEjkKB2FjY291bnQYBCABKA4yHy50b2t1bHkud2FsbGV0Ln'
    'YxLkxlZGdlckFjY291bnRSB2FjY291bnQSFAoFZGVsdGEYBSABKANSBWRlbHRhEhYKBnJlYXNv'
    'bhgGIAEoCVIGcmVhc29uEhkKCGVudHJ5X2lkGAcgASgJUgdlbnRyeUlkEjkKCmNyZWF0ZWRfYX'
    'QYCCABKAsyGi5nb29nbGUucHJvdG9idWYuVGltZXN0YW1wUgljcmVhdGVkQXQ=');

@$core.Deprecated('Use adjustBalanceRequestDescriptor instead')
const AdjustBalanceRequest$json = {
  '1': 'AdjustBalanceRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'account',
      '3': 2,
      '4': 1,
      '5': 14,
      '6': '.tokuly.wallet.v1.LedgerAccount',
      '10': 'account'
    },
    {'1': 'delta', '3': 3, '4': 1, '5': 3, '10': 'delta'},
    {'1': 'reason', '3': 4, '4': 1, '5': 9, '10': 'reason'},
    {
      '1': 'idempotency_key',
      '3': 5,
      '4': 1,
      '5': 9,
      '8': {},
      '10': 'idempotencyKey'
    },
  ],
};

/// Descriptor for `AdjustBalanceRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List adjustBalanceRequestDescriptor = $convert.base64Decode(
    'ChRBZGp1c3RCYWxhbmNlUmVxdWVzdBIXCgd1c2VyX2lkGAEgASgJUgZ1c2VySWQSOQoHYWNjb3'
    'VudBgCIAEoDjIfLnRva3VseS53YWxsZXQudjEuTGVkZ2VyQWNjb3VudFIHYWNjb3VudBIUCgVk'
    'ZWx0YRgDIAEoA1IFZGVsdGESFgoGcmVhc29uGAQgASgJUgZyZWFzb24STAoPaWRlbXBvdGVuY3'
    'lfa2V5GAUgASgJQiO6SAVyAyjIAYK1GBdJREVNUE9URU5DWV9LRVlfSU5WQUxJRFIOaWRlbXBv'
    'dGVuY3lLZXk=');

@$core.Deprecated('Use adjustBalanceResponseDescriptor instead')
const AdjustBalanceResponse$json = {
  '1': 'AdjustBalanceResponse',
  '2': [
    {
      '1': 'adjustment',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Adjustment',
      '10': 'adjustment'
    },
    {
      '1': 'balance',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
  ],
};

/// Descriptor for `AdjustBalanceResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List adjustBalanceResponseDescriptor = $convert.base64Decode(
    'ChVBZGp1c3RCYWxhbmNlUmVzcG9uc2USPAoKYWRqdXN0bWVudBgBIAEoCzIcLnRva3VseS53YW'
    'xsZXQudjEuQWRqdXN0bWVudFIKYWRqdXN0bWVudBIzCgdiYWxhbmNlGAIgASgLMhkudG9rdWx5'
    'LndhbGxldC52MS5CYWxhbmNlUgdiYWxhbmNl');

@$core.Deprecated('Use listAdjustmentsRequestDescriptor instead')
const ListAdjustmentsRequest$json = {
  '1': 'ListAdjustmentsRequest',
  '2': [
    {'1': 'user_id', '3': 1, '4': 1, '5': 9, '10': 'userId'},
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageRequest',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListAdjustmentsRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAdjustmentsRequestDescriptor =
    $convert.base64Decode(
        'ChZMaXN0QWRqdXN0bWVudHNSZXF1ZXN0EhcKB3VzZXJfaWQYASABKAlSBnVzZXJJZBIxCgRwYW'
        'dlGAIgASgLMh0udG9rdWx5LmNvbW1vbi52MS5QYWdlUmVxdWVzdFIEcGFnZQ==');

@$core.Deprecated('Use listAdjustmentsResponseDescriptor instead')
const ListAdjustmentsResponse$json = {
  '1': 'ListAdjustmentsResponse',
  '2': [
    {
      '1': 'adjustments',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.Adjustment',
      '10': 'adjustments'
    },
    {
      '1': 'page',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.common.v1.PageInfo',
      '10': 'page'
    },
  ],
};

/// Descriptor for `ListAdjustmentsResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAdjustmentsResponseDescriptor = $convert.base64Decode(
    'ChdMaXN0QWRqdXN0bWVudHNSZXNwb25zZRI+CgthZGp1c3RtZW50cxgBIAMoCzIcLnRva3VseS'
    '53YWxsZXQudjEuQWRqdXN0bWVudFILYWRqdXN0bWVudHMSLgoEcGFnZRgCIAEoCzIaLnRva3Vs'
    'eS5jb21tb24udjEuUGFnZUluZm9SBHBhZ2U=');

@$core.Deprecated('Use listAllCoinPackagesRequestDescriptor instead')
const ListAllCoinPackagesRequest$json = {
  '1': 'ListAllCoinPackagesRequest',
};

/// Descriptor for `ListAllCoinPackagesRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAllCoinPackagesRequestDescriptor =
    $convert.base64Decode('ChpMaXN0QWxsQ29pblBhY2thZ2VzUmVxdWVzdA==');

@$core.Deprecated('Use listAllCoinPackagesResponseDescriptor instead')
const ListAllCoinPackagesResponse$json = {
  '1': 'ListAllCoinPackagesResponse',
  '2': [
    {
      '1': 'packages',
      '3': 1,
      '4': 3,
      '5': 11,
      '6': '.tokuly.wallet.v1.CoinPackage',
      '10': 'packages'
    },
  ],
};

/// Descriptor for `ListAllCoinPackagesResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List listAllCoinPackagesResponseDescriptor =
    $convert.base64Decode(
        'ChtMaXN0QWxsQ29pblBhY2thZ2VzUmVzcG9uc2USOQoIcGFja2FnZXMYASADKAsyHS50b2t1bH'
        'kud2FsbGV0LnYxLkNvaW5QYWNrYWdlUghwYWNrYWdlcw==');

@$core.Deprecated('Use saveCoinPackageRequestDescriptor instead')
const SaveCoinPackageRequest$json = {
  '1': 'SaveCoinPackageRequest',
  '2': [
    {
      '1': 'package',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.CoinPackage',
      '10': 'package'
    },
  ],
};

/// Descriptor for `SaveCoinPackageRequest`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveCoinPackageRequestDescriptor =
    $convert.base64Decode(
        'ChZTYXZlQ29pblBhY2thZ2VSZXF1ZXN0EjcKB3BhY2thZ2UYASABKAsyHS50b2t1bHkud2FsbG'
        'V0LnYxLkNvaW5QYWNrYWdlUgdwYWNrYWdl');

@$core.Deprecated('Use saveCoinPackageResponseDescriptor instead')
const SaveCoinPackageResponse$json = {
  '1': 'SaveCoinPackageResponse',
  '2': [
    {
      '1': 'package',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.CoinPackage',
      '10': 'package'
    },
  ],
};

/// Descriptor for `SaveCoinPackageResponse`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List saveCoinPackageResponseDescriptor =
    $convert.base64Decode(
        'ChdTYXZlQ29pblBhY2thZ2VSZXNwb25zZRI3CgdwYWNrYWdlGAEgASgLMh0udG9rdWx5LndhbG'
        'xldC52MS5Db2luUGFja2FnZVIHcGFja2FnZQ==');

@$core.Deprecated('Use walletEventDescriptor instead')
const WalletEvent$json = {
  '1': 'WalletEvent',
  '2': [
    {
      '1': 'balance_changed',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.BalanceChanged',
      '9': 0,
      '10': 'balanceChanged'
    },
    {
      '1': 'purchase_updated',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Purchase',
      '9': 0,
      '10': 'purchaseUpdated'
    },
    {
      '1': 'payout_updated',
      '3': 3,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.PayoutRequest',
      '9': 0,
      '10': 'payoutUpdated'
    },
  ],
  '8': [
    {'1': 'event'},
  ],
};

/// Descriptor for `WalletEvent`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List walletEventDescriptor = $convert.base64Decode(
    'CgtXYWxsZXRFdmVudBJLCg9iYWxhbmNlX2NoYW5nZWQYASABKAsyIC50b2t1bHkud2FsbGV0Ln'
    'YxLkJhbGFuY2VDaGFuZ2VkSABSDmJhbGFuY2VDaGFuZ2VkEkcKEHB1cmNoYXNlX3VwZGF0ZWQY'
    'AiABKAsyGi50b2t1bHkud2FsbGV0LnYxLlB1cmNoYXNlSABSD3B1cmNoYXNlVXBkYXRlZBJICg'
    '5wYXlvdXRfdXBkYXRlZBgDIAEoCzIfLnRva3VseS53YWxsZXQudjEuUGF5b3V0UmVxdWVzdEgA'
    'Ug1wYXlvdXRVcGRhdGVkQgcKBWV2ZW50');

@$core.Deprecated('Use balanceChangedDescriptor instead')
const BalanceChanged$json = {
  '1': 'BalanceChanged',
  '2': [
    {
      '1': 'balance',
      '3': 1,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.Balance',
      '10': 'balance'
    },
    {
      '1': 'entry',
      '3': 2,
      '4': 1,
      '5': 11,
      '6': '.tokuly.wallet.v1.LedgerEntry',
      '10': 'entry'
    },
  ],
};

/// Descriptor for `BalanceChanged`. Decode as a `google.protobuf.DescriptorProto`.
final $typed_data.Uint8List balanceChangedDescriptor = $convert.base64Decode(
    'Cg5CYWxhbmNlQ2hhbmdlZBIzCgdiYWxhbmNlGAEgASgLMhkudG9rdWx5LndhbGxldC52MS5CYW'
    'xhbmNlUgdiYWxhbmNlEjMKBWVudHJ5GAIgASgLMh0udG9rdWx5LndhbGxldC52MS5MZWRnZXJF'
    'bnRyeVIFZW50cnk=');

const $core.Map<$core.String, $core.dynamic> WalletServiceBase$json = {
  '1': 'WalletService',
  '2': [
    {
      '1': 'GetBalance',
      '2': '.tokuly.wallet.v1.GetBalanceRequest',
      '3': '.tokuly.wallet.v1.GetBalanceResponse'
    },
    {
      '1': 'ListLedgerEntries',
      '2': '.tokuly.wallet.v1.ListLedgerEntriesRequest',
      '3': '.tokuly.wallet.v1.ListLedgerEntriesResponse'
    },
    {
      '1': 'ListCoinPackages',
      '2': '.tokuly.wallet.v1.ListCoinPackagesRequest',
      '3': '.tokuly.wallet.v1.ListCoinPackagesResponse'
    },
    {
      '1': 'StartPurchase',
      '2': '.tokuly.wallet.v1.StartPurchaseRequest',
      '3': '.tokuly.wallet.v1.StartPurchaseResponse'
    },
    {
      '1': 'ConfirmPurchase',
      '2': '.tokuly.wallet.v1.ConfirmPurchaseRequest',
      '3': '.tokuly.wallet.v1.ConfirmPurchaseResponse'
    },
    {
      '1': 'CancelPurchase',
      '2': '.tokuly.wallet.v1.CancelPurchaseRequest',
      '3': '.tokuly.wallet.v1.CancelPurchaseResponse'
    },
    {
      '1': 'GetPurchase',
      '2': '.tokuly.wallet.v1.GetPurchaseRequest',
      '3': '.tokuly.wallet.v1.GetPurchaseResponse'
    },
    {
      '1': 'ListPurchases',
      '2': '.tokuly.wallet.v1.ListPurchasesRequest',
      '3': '.tokuly.wallet.v1.ListPurchasesResponse'
    },
    {
      '1': 'GetDailyBonus',
      '2': '.tokuly.wallet.v1.GetDailyBonusRequest',
      '3': '.tokuly.wallet.v1.GetDailyBonusResponse'
    },
    {
      '1': 'ClaimDailyBonus',
      '2': '.tokuly.wallet.v1.ClaimDailyBonusRequest',
      '3': '.tokuly.wallet.v1.ClaimDailyBonusResponse'
    },
    {
      '1': 'GetSpendingLimit',
      '2': '.tokuly.wallet.v1.GetSpendingLimitRequest',
      '3': '.tokuly.wallet.v1.GetSpendingLimitResponse'
    },
    {
      '1': 'SetSpendingLimit',
      '2': '.tokuly.wallet.v1.SetSpendingLimitRequest',
      '3': '.tokuly.wallet.v1.SetSpendingLimitResponse'
    },
  ],
};

@$core.Deprecated('Use walletServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    WalletServiceBase$messageJson = {
  '.tokuly.wallet.v1.GetBalanceRequest': GetBalanceRequest$json,
  '.tokuly.wallet.v1.GetBalanceResponse': GetBalanceResponse$json,
  '.tokuly.wallet.v1.Balance': Balance$json,
  '.tokuly.wallet.v1.ListLedgerEntriesRequest': ListLedgerEntriesRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.wallet.v1.ListLedgerEntriesResponse': ListLedgerEntriesResponse$json,
  '.tokuly.wallet.v1.LedgerEntry': LedgerEntry$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.wallet.v1.ListCoinPackagesRequest': ListCoinPackagesRequest$json,
  '.tokuly.wallet.v1.ListCoinPackagesResponse': ListCoinPackagesResponse$json,
  '.tokuly.wallet.v1.CoinPackage': CoinPackage$json,
  '.tokuly.wallet.v1.StartPurchaseRequest': StartPurchaseRequest$json,
  '.tokuly.wallet.v1.StartPurchaseResponse': StartPurchaseResponse$json,
  '.tokuly.wallet.v1.Purchase': Purchase$json,
  '.tokuly.wallet.v1.ConfirmPurchaseRequest': ConfirmPurchaseRequest$json,
  '.tokuly.wallet.v1.ConfirmPurchaseResponse': ConfirmPurchaseResponse$json,
  '.tokuly.wallet.v1.CancelPurchaseRequest': CancelPurchaseRequest$json,
  '.tokuly.wallet.v1.CancelPurchaseResponse': CancelPurchaseResponse$json,
  '.tokuly.wallet.v1.GetPurchaseRequest': GetPurchaseRequest$json,
  '.tokuly.wallet.v1.GetPurchaseResponse': GetPurchaseResponse$json,
  '.tokuly.wallet.v1.ListPurchasesRequest': ListPurchasesRequest$json,
  '.tokuly.wallet.v1.ListPurchasesResponse': ListPurchasesResponse$json,
  '.tokuly.wallet.v1.GetDailyBonusRequest': GetDailyBonusRequest$json,
  '.tokuly.wallet.v1.GetDailyBonusResponse': GetDailyBonusResponse$json,
  '.tokuly.wallet.v1.DailyBonus': DailyBonus$json,
  '.tokuly.wallet.v1.ClaimDailyBonusRequest': ClaimDailyBonusRequest$json,
  '.tokuly.wallet.v1.ClaimDailyBonusResponse': ClaimDailyBonusResponse$json,
  '.tokuly.wallet.v1.GetSpendingLimitRequest': GetSpendingLimitRequest$json,
  '.tokuly.wallet.v1.GetSpendingLimitResponse': GetSpendingLimitResponse$json,
  '.tokuly.wallet.v1.SpendingLimit': SpendingLimit$json,
  '.tokuly.wallet.v1.SetSpendingLimitRequest': SetSpendingLimitRequest$json,
  '.tokuly.wallet.v1.SetSpendingLimitResponse': SetSpendingLimitResponse$json,
};

/// Descriptor for `WalletService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List walletServiceDescriptor = $convert.base64Decode(
    'Cg1XYWxsZXRTZXJ2aWNlElcKCkdldEJhbGFuY2USIy50b2t1bHkud2FsbGV0LnYxLkdldEJhbG'
    'FuY2VSZXF1ZXN0GiQudG9rdWx5LndhbGxldC52MS5HZXRCYWxhbmNlUmVzcG9uc2USbAoRTGlz'
    'dExlZGdlckVudHJpZXMSKi50b2t1bHkud2FsbGV0LnYxLkxpc3RMZWRnZXJFbnRyaWVzUmVxdW'
    'VzdBorLnRva3VseS53YWxsZXQudjEuTGlzdExlZGdlckVudHJpZXNSZXNwb25zZRJpChBMaXN0'
    'Q29pblBhY2thZ2VzEikudG9rdWx5LndhbGxldC52MS5MaXN0Q29pblBhY2thZ2VzUmVxdWVzdB'
    'oqLnRva3VseS53YWxsZXQudjEuTGlzdENvaW5QYWNrYWdlc1Jlc3BvbnNlEmAKDVN0YXJ0UHVy'
    'Y2hhc2USJi50b2t1bHkud2FsbGV0LnYxLlN0YXJ0UHVyY2hhc2VSZXF1ZXN0GicudG9rdWx5Ln'
    'dhbGxldC52MS5TdGFydFB1cmNoYXNlUmVzcG9uc2USZgoPQ29uZmlybVB1cmNoYXNlEigudG9r'
    'dWx5LndhbGxldC52MS5Db25maXJtUHVyY2hhc2VSZXF1ZXN0GikudG9rdWx5LndhbGxldC52MS'
    '5Db25maXJtUHVyY2hhc2VSZXNwb25zZRJjCg5DYW5jZWxQdXJjaGFzZRInLnRva3VseS53YWxs'
    'ZXQudjEuQ2FuY2VsUHVyY2hhc2VSZXF1ZXN0GigudG9rdWx5LndhbGxldC52MS5DYW5jZWxQdX'
    'JjaGFzZVJlc3BvbnNlEloKC0dldFB1cmNoYXNlEiQudG9rdWx5LndhbGxldC52MS5HZXRQdXJj'
    'aGFzZVJlcXVlc3QaJS50b2t1bHkud2FsbGV0LnYxLkdldFB1cmNoYXNlUmVzcG9uc2USYAoNTG'
    'lzdFB1cmNoYXNlcxImLnRva3VseS53YWxsZXQudjEuTGlzdFB1cmNoYXNlc1JlcXVlc3QaJy50'
    'b2t1bHkud2FsbGV0LnYxLkxpc3RQdXJjaGFzZXNSZXNwb25zZRJgCg1HZXREYWlseUJvbnVzEi'
    'YudG9rdWx5LndhbGxldC52MS5HZXREYWlseUJvbnVzUmVxdWVzdBonLnRva3VseS53YWxsZXQu'
    'djEuR2V0RGFpbHlCb251c1Jlc3BvbnNlEmYKD0NsYWltRGFpbHlCb251cxIoLnRva3VseS53YW'
    'xsZXQudjEuQ2xhaW1EYWlseUJvbnVzUmVxdWVzdBopLnRva3VseS53YWxsZXQudjEuQ2xhaW1E'
    'YWlseUJvbnVzUmVzcG9uc2USaQoQR2V0U3BlbmRpbmdMaW1pdBIpLnRva3VseS53YWxsZXQudj'
    'EuR2V0U3BlbmRpbmdMaW1pdFJlcXVlc3QaKi50b2t1bHkud2FsbGV0LnYxLkdldFNwZW5kaW5n'
    'TGltaXRSZXNwb25zZRJpChBTZXRTcGVuZGluZ0xpbWl0EikudG9rdWx5LndhbGxldC52MS5TZX'
    'RTcGVuZGluZ0xpbWl0UmVxdWVzdBoqLnRva3VseS53YWxsZXQudjEuU2V0U3BlbmRpbmdMaW1p'
    'dFJlc3BvbnNl');

const $core.Map<$core.String, $core.dynamic> EarningsServiceBase$json = {
  '1': 'EarningsService',
  '2': [
    {
      '1': 'GetEarningsSummary',
      '2': '.tokuly.wallet.v1.GetEarningsSummaryRequest',
      '3': '.tokuly.wallet.v1.GetEarningsSummaryResponse'
    },
    {
      '1': 'RequestPayout',
      '2': '.tokuly.wallet.v1.RequestPayoutRequest',
      '3': '.tokuly.wallet.v1.RequestPayoutResponse'
    },
    {
      '1': 'CancelPayoutRequest',
      '2': '.tokuly.wallet.v1.CancelPayoutRequestRequest',
      '3': '.tokuly.wallet.v1.CancelPayoutRequestResponse'
    },
    {
      '1': 'ListPayoutRequests',
      '2': '.tokuly.wallet.v1.ListPayoutRequestsRequest',
      '3': '.tokuly.wallet.v1.ListPayoutRequestsResponse'
    },
  ],
};

@$core.Deprecated('Use earningsServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    EarningsServiceBase$messageJson = {
  '.tokuly.wallet.v1.GetEarningsSummaryRequest': GetEarningsSummaryRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.wallet.v1.GetEarningsSummaryResponse':
      GetEarningsSummaryResponse$json,
  '.tokuly.wallet.v1.EarningsTotals': EarningsTotals$json,
  '.tokuly.wallet.v1.EarningsByReason': EarningsByReason$json,
  '.tokuly.wallet.v1.EarningsPoint': EarningsPoint$json,
  '.tokuly.wallet.v1.PayoutTerms': PayoutTerms$json,
  '.tokuly.wallet.v1.RequestPayoutRequest': RequestPayoutRequest$json,
  '.tokuly.wallet.v1.RequestPayoutResponse': RequestPayoutResponse$json,
  '.tokuly.wallet.v1.PayoutRequest': PayoutRequest$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.wallet.v1.Balance': Balance$json,
  '.tokuly.wallet.v1.CancelPayoutRequestRequest':
      CancelPayoutRequestRequest$json,
  '.tokuly.wallet.v1.CancelPayoutRequestResponse':
      CancelPayoutRequestResponse$json,
  '.tokuly.wallet.v1.ListPayoutRequestsRequest': ListPayoutRequestsRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.wallet.v1.ListPayoutRequestsResponse':
      ListPayoutRequestsResponse$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
};

/// Descriptor for `EarningsService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List earningsServiceDescriptor = $convert.base64Decode(
    'Cg9FYXJuaW5nc1NlcnZpY2USbwoSR2V0RWFybmluZ3NTdW1tYXJ5EisudG9rdWx5LndhbGxldC'
    '52MS5HZXRFYXJuaW5nc1N1bW1hcnlSZXF1ZXN0GiwudG9rdWx5LndhbGxldC52MS5HZXRFYXJu'
    'aW5nc1N1bW1hcnlSZXNwb25zZRJgCg1SZXF1ZXN0UGF5b3V0EiYudG9rdWx5LndhbGxldC52MS'
    '5SZXF1ZXN0UGF5b3V0UmVxdWVzdBonLnRva3VseS53YWxsZXQudjEuUmVxdWVzdFBheW91dFJl'
    'c3BvbnNlEnIKE0NhbmNlbFBheW91dFJlcXVlc3QSLC50b2t1bHkud2FsbGV0LnYxLkNhbmNlbF'
    'BheW91dFJlcXVlc3RSZXF1ZXN0Gi0udG9rdWx5LndhbGxldC52MS5DYW5jZWxQYXlvdXRSZXF1'
    'ZXN0UmVzcG9uc2USbwoSTGlzdFBheW91dFJlcXVlc3RzEisudG9rdWx5LndhbGxldC52MS5MaX'
    'N0UGF5b3V0UmVxdWVzdHNSZXF1ZXN0GiwudG9rdWx5LndhbGxldC52MS5MaXN0UGF5b3V0UmVx'
    'dWVzdHNSZXNwb25zZQ==');

const $core.Map<$core.String, $core.dynamic> WalletAdminServiceBase$json = {
  '1': 'WalletAdminService',
  '2': [
    {
      '1': 'ListPayoutQueue',
      '2': '.tokuly.wallet.v1.ListPayoutQueueRequest',
      '3': '.tokuly.wallet.v1.ListPayoutQueueResponse'
    },
    {
      '1': 'GetPayoutRequest',
      '2': '.tokuly.wallet.v1.GetPayoutRequestRequest',
      '3': '.tokuly.wallet.v1.GetPayoutRequestResponse'
    },
    {
      '1': 'ApprovePayout',
      '2': '.tokuly.wallet.v1.ApprovePayoutRequest',
      '3': '.tokuly.wallet.v1.ApprovePayoutResponse'
    },
    {
      '1': 'RejectPayout',
      '2': '.tokuly.wallet.v1.RejectPayoutRequest',
      '3': '.tokuly.wallet.v1.RejectPayoutResponse'
    },
    {
      '1': 'MarkPayoutPaid',
      '2': '.tokuly.wallet.v1.MarkPayoutPaidRequest',
      '3': '.tokuly.wallet.v1.MarkPayoutPaidResponse'
    },
    {
      '1': 'GetUserWallet',
      '2': '.tokuly.wallet.v1.GetUserWalletRequest',
      '3': '.tokuly.wallet.v1.GetUserWalletResponse'
    },
    {
      '1': 'ListUserLedgerEntries',
      '2': '.tokuly.wallet.v1.ListUserLedgerEntriesRequest',
      '3': '.tokuly.wallet.v1.ListUserLedgerEntriesResponse'
    },
    {
      '1': 'AdjustBalance',
      '2': '.tokuly.wallet.v1.AdjustBalanceRequest',
      '3': '.tokuly.wallet.v1.AdjustBalanceResponse'
    },
    {
      '1': 'ListAdjustments',
      '2': '.tokuly.wallet.v1.ListAdjustmentsRequest',
      '3': '.tokuly.wallet.v1.ListAdjustmentsResponse'
    },
    {
      '1': 'ListAllCoinPackages',
      '2': '.tokuly.wallet.v1.ListAllCoinPackagesRequest',
      '3': '.tokuly.wallet.v1.ListAllCoinPackagesResponse'
    },
    {
      '1': 'SaveCoinPackage',
      '2': '.tokuly.wallet.v1.SaveCoinPackageRequest',
      '3': '.tokuly.wallet.v1.SaveCoinPackageResponse'
    },
  ],
};

@$core.Deprecated('Use walletAdminServiceDescriptor instead')
const $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
    WalletAdminServiceBase$messageJson = {
  '.tokuly.wallet.v1.ListPayoutQueueRequest': ListPayoutQueueRequest$json,
  '.tokuly.common.v1.PageRequest': $0.PageRequest$json,
  '.tokuly.wallet.v1.ListPayoutQueueResponse': ListPayoutQueueResponse$json,
  '.tokuly.wallet.v1.PayoutRequest': PayoutRequest$json,
  '.google.protobuf.Timestamp': $1.Timestamp$json,
  '.tokuly.common.v1.UserSummary': $0.UserSummary$json,
  '.tokuly.common.v1.Image': $0.Image$json,
  '.tokuly.common.v1.ImageVariant': $0.ImageVariant$json,
  '.tokuly.common.v1.PageInfo': $0.PageInfo$json,
  '.tokuly.wallet.v1.GetPayoutRequestRequest': GetPayoutRequestRequest$json,
  '.tokuly.wallet.v1.GetPayoutRequestResponse': GetPayoutRequestResponse$json,
  '.tokuly.wallet.v1.ApprovePayoutRequest': ApprovePayoutRequest$json,
  '.tokuly.wallet.v1.ApprovePayoutResponse': ApprovePayoutResponse$json,
  '.tokuly.wallet.v1.RejectPayoutRequest': RejectPayoutRequest$json,
  '.tokuly.wallet.v1.RejectPayoutResponse': RejectPayoutResponse$json,
  '.tokuly.wallet.v1.MarkPayoutPaidRequest': MarkPayoutPaidRequest$json,
  '.tokuly.wallet.v1.MarkPayoutPaidResponse': MarkPayoutPaidResponse$json,
  '.tokuly.wallet.v1.GetUserWalletRequest': GetUserWalletRequest$json,
  '.tokuly.wallet.v1.GetUserWalletResponse': GetUserWalletResponse$json,
  '.tokuly.wallet.v1.Balance': Balance$json,
  '.tokuly.wallet.v1.ListUserLedgerEntriesRequest':
      ListUserLedgerEntriesRequest$json,
  '.tokuly.wallet.v1.ListUserLedgerEntriesResponse':
      ListUserLedgerEntriesResponse$json,
  '.tokuly.wallet.v1.LedgerEntry': LedgerEntry$json,
  '.tokuly.wallet.v1.AdjustBalanceRequest': AdjustBalanceRequest$json,
  '.tokuly.wallet.v1.AdjustBalanceResponse': AdjustBalanceResponse$json,
  '.tokuly.wallet.v1.Adjustment': Adjustment$json,
  '.tokuly.wallet.v1.ListAdjustmentsRequest': ListAdjustmentsRequest$json,
  '.tokuly.wallet.v1.ListAdjustmentsResponse': ListAdjustmentsResponse$json,
  '.tokuly.wallet.v1.ListAllCoinPackagesRequest':
      ListAllCoinPackagesRequest$json,
  '.tokuly.wallet.v1.ListAllCoinPackagesResponse':
      ListAllCoinPackagesResponse$json,
  '.tokuly.wallet.v1.CoinPackage': CoinPackage$json,
  '.tokuly.wallet.v1.SaveCoinPackageRequest': SaveCoinPackageRequest$json,
  '.tokuly.wallet.v1.SaveCoinPackageResponse': SaveCoinPackageResponse$json,
};

/// Descriptor for `WalletAdminService`. Decode as a `google.protobuf.ServiceDescriptorProto`.
final $typed_data.Uint8List walletAdminServiceDescriptor = $convert.base64Decode(
    'ChJXYWxsZXRBZG1pblNlcnZpY2USZgoPTGlzdFBheW91dFF1ZXVlEigudG9rdWx5LndhbGxldC'
    '52MS5MaXN0UGF5b3V0UXVldWVSZXF1ZXN0GikudG9rdWx5LndhbGxldC52MS5MaXN0UGF5b3V0'
    'UXVldWVSZXNwb25zZRJpChBHZXRQYXlvdXRSZXF1ZXN0EikudG9rdWx5LndhbGxldC52MS5HZX'
    'RQYXlvdXRSZXF1ZXN0UmVxdWVzdBoqLnRva3VseS53YWxsZXQudjEuR2V0UGF5b3V0UmVxdWVz'
    'dFJlc3BvbnNlEmAKDUFwcHJvdmVQYXlvdXQSJi50b2t1bHkud2FsbGV0LnYxLkFwcHJvdmVQYX'
    'lvdXRSZXF1ZXN0GicudG9rdWx5LndhbGxldC52MS5BcHByb3ZlUGF5b3V0UmVzcG9uc2USXQoM'
    'UmVqZWN0UGF5b3V0EiUudG9rdWx5LndhbGxldC52MS5SZWplY3RQYXlvdXRSZXF1ZXN0GiYudG'
    '9rdWx5LndhbGxldC52MS5SZWplY3RQYXlvdXRSZXNwb25zZRJjCg5NYXJrUGF5b3V0UGFpZBIn'
    'LnRva3VseS53YWxsZXQudjEuTWFya1BheW91dFBhaWRSZXF1ZXN0GigudG9rdWx5LndhbGxldC'
    '52MS5NYXJrUGF5b3V0UGFpZFJlc3BvbnNlEmAKDUdldFVzZXJXYWxsZXQSJi50b2t1bHkud2Fs'
    'bGV0LnYxLkdldFVzZXJXYWxsZXRSZXF1ZXN0GicudG9rdWx5LndhbGxldC52MS5HZXRVc2VyV2'
    'FsbGV0UmVzcG9uc2USeAoVTGlzdFVzZXJMZWRnZXJFbnRyaWVzEi4udG9rdWx5LndhbGxldC52'
    'MS5MaXN0VXNlckxlZGdlckVudHJpZXNSZXF1ZXN0Gi8udG9rdWx5LndhbGxldC52MS5MaXN0VX'
    'NlckxlZGdlckVudHJpZXNSZXNwb25zZRJgCg1BZGp1c3RCYWxhbmNlEiYudG9rdWx5LndhbGxl'
    'dC52MS5BZGp1c3RCYWxhbmNlUmVxdWVzdBonLnRva3VseS53YWxsZXQudjEuQWRqdXN0QmFsYW'
    '5jZVJlc3BvbnNlEmYKD0xpc3RBZGp1c3RtZW50cxIoLnRva3VseS53YWxsZXQudjEuTGlzdEFk'
    'anVzdG1lbnRzUmVxdWVzdBopLnRva3VseS53YWxsZXQudjEuTGlzdEFkanVzdG1lbnRzUmVzcG'
    '9uc2UScgoTTGlzdEFsbENvaW5QYWNrYWdlcxIsLnRva3VseS53YWxsZXQudjEuTGlzdEFsbENv'
    'aW5QYWNrYWdlc1JlcXVlc3QaLS50b2t1bHkud2FsbGV0LnYxLkxpc3RBbGxDb2luUGFja2FnZX'
    'NSZXNwb25zZRJmCg9TYXZlQ29pblBhY2thZ2USKC50b2t1bHkud2FsbGV0LnYxLlNhdmVDb2lu'
    'UGFja2FnZVJlcXVlc3QaKS50b2t1bHkud2FsbGV0LnYxLlNhdmVDb2luUGFja2FnZVJlc3Bvbn'
    'Nl');
