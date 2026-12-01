// This is a generated file - do not edit.
//
// Generated from tokuly/stamp/v1/stamp.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Where a pack is in its lifecycle.
class PackStatus extends $pb.ProtobufEnum {
  static const PackStatus PACK_STATUS_UNSPECIFIED =
      PackStatus._(0, _omitEnumNames ? '' : 'PACK_STATUS_UNSPECIFIED');

  /// Not in the store: a new pack being put together, or one its creator
  /// unpublished. Visible to its creator and to people who already hold it.
  static const PackStatus PACK_STATUS_DRAFT =
      PackStatus._(1, _omitEnumNames ? '' : 'PACK_STATUS_DRAFT');

  /// Waiting for a moderator. Nothing can be changed until it is decided or withdrawn.
  static const PackStatus PACK_STATUS_IN_REVIEW =
      PackStatus._(2, _omitEnumNames ? '' : 'PACK_STATUS_IN_REVIEW');

  /// Listed in the store.
  static const PackStatus PACK_STATUS_PUBLISHED =
      PackStatus._(3, _omitEnumNames ? '' : 'PACK_STATUS_PUBLISHED');

  /// A moderator declined it; `PackReview.note` says why. The creator can fix and resubmit.
  static const PackStatus PACK_STATUS_REJECTED =
      PackStatus._(4, _omitEnumNames ? '' : 'PACK_STATUS_REJECTED');

  /// Taken down by moderation. Nobody can use its stamps; the creator can
  /// fix and resubmit (always reviewed again).
  static const PackStatus PACK_STATUS_REMOVED =
      PackStatus._(5, _omitEnumNames ? '' : 'PACK_STATUS_REMOVED');

  static const $core.List<PackStatus> values = <PackStatus>[
    PACK_STATUS_UNSPECIFIED,
    PACK_STATUS_DRAFT,
    PACK_STATUS_IN_REVIEW,
    PACK_STATUS_PUBLISHED,
    PACK_STATUS_REJECTED,
    PACK_STATUS_REMOVED,
  ];

  static final $core.List<PackStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static PackStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PackStatus._(super.value, super.name);
}

/// Where a stamp was sent.
class UsageContext extends $pb.ProtobufEnum {
  static const UsageContext USAGE_CONTEXT_UNSPECIFIED =
      UsageContext._(0, _omitEnumNames ? '' : 'USAGE_CONTEXT_UNSPECIFIED');
  static const UsageContext USAGE_CONTEXT_CHAT =
      UsageContext._(1, _omitEnumNames ? '' : 'USAGE_CONTEXT_CHAT');
  static const UsageContext USAGE_CONTEXT_LIVE_CHAT =
      UsageContext._(2, _omitEnumNames ? '' : 'USAGE_CONTEXT_LIVE_CHAT');
  static const UsageContext USAGE_CONTEXT_COMMENT =
      UsageContext._(3, _omitEnumNames ? '' : 'USAGE_CONTEXT_COMMENT');
  static const UsageContext USAGE_CONTEXT_NOTE =
      UsageContext._(4, _omitEnumNames ? '' : 'USAGE_CONTEXT_NOTE');
  static const UsageContext USAGE_CONTEXT_MAP =
      UsageContext._(5, _omitEnumNames ? '' : 'USAGE_CONTEXT_MAP');

  static const $core.List<UsageContext> values = <UsageContext>[
    USAGE_CONTEXT_UNSPECIFIED,
    USAGE_CONTEXT_CHAT,
    USAGE_CONTEXT_LIVE_CHAT,
    USAGE_CONTEXT_COMMENT,
    USAGE_CONTEXT_NOTE,
    USAGE_CONTEXT_MAP,
  ];

  static final $core.List<UsageContext?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static UsageContext? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const UsageContext._(super.value, super.name);
}

/// A shelf of the store.
class StoreSection extends $pb.ProtobufEnum {
  /// Same as NEW.
  static const StoreSection STORE_SECTION_UNSPECIFIED =
      StoreSection._(0, _omitEnumNames ? '' : 'STORE_SECTION_UNSPECIFIED');

  /// Picked by the team, most recently featured first.
  static const StoreSection STORE_SECTION_FEATURED =
      StoreSection._(1, _omitEnumNames ? '' : 'STORE_SECTION_FEATURED');

  /// Most recently published first.
  static const StoreSection STORE_SECTION_NEW =
      StoreSection._(2, _omitEnumNames ? '' : 'STORE_SECTION_NEW');

  /// Ranked by installs, purchases and sends of the last 7 days.
  static const StoreSection STORE_SECTION_POPULAR =
      StoreSection._(3, _omitEnumNames ? '' : 'STORE_SECTION_POPULAR');

  /// Official packs, newest first.
  static const StoreSection STORE_SECTION_OFFICIAL =
      StoreSection._(4, _omitEnumNames ? '' : 'STORE_SECTION_OFFICIAL');

  static const $core.List<StoreSection> values = <StoreSection>[
    STORE_SECTION_UNSPECIFIED,
    STORE_SECTION_FEATURED,
    STORE_SECTION_NEW,
    STORE_SECTION_POPULAR,
    STORE_SECTION_OFFICIAL,
  ];

  static final $core.List<StoreSection?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static StoreSection? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const StoreSection._(super.value, super.name);
}

class PriceFilter extends $pb.ProtobufEnum {
  /// Free and paid.
  static const PriceFilter PRICE_FILTER_UNSPECIFIED =
      PriceFilter._(0, _omitEnumNames ? '' : 'PRICE_FILTER_UNSPECIFIED');
  static const PriceFilter PRICE_FILTER_FREE =
      PriceFilter._(1, _omitEnumNames ? '' : 'PRICE_FILTER_FREE');
  static const PriceFilter PRICE_FILTER_PAID =
      PriceFilter._(2, _omitEnumNames ? '' : 'PRICE_FILTER_PAID');

  static const $core.List<PriceFilter> values = <PriceFilter>[
    PRICE_FILTER_UNSPECIFIED,
    PRICE_FILTER_FREE,
    PRICE_FILTER_PAID,
  ];

  static final $core.List<PriceFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static PriceFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PriceFilter._(super.value, super.name);
}

class RecentOrder extends $pb.ProtobufEnum {
  /// Same as LAST_USED.
  static const RecentOrder RECENT_ORDER_UNSPECIFIED =
      RecentOrder._(0, _omitEnumNames ? '' : 'RECENT_ORDER_UNSPECIFIED');

  /// Most recently sent first.
  static const RecentOrder RECENT_ORDER_LAST_USED =
      RecentOrder._(1, _omitEnumNames ? '' : 'RECENT_ORDER_LAST_USED');

  /// Most often sent first ("よく使う").
  static const RecentOrder RECENT_ORDER_MOST_USED =
      RecentOrder._(2, _omitEnumNames ? '' : 'RECENT_ORDER_MOST_USED');

  static const $core.List<RecentOrder> values = <RecentOrder>[
    RECENT_ORDER_UNSPECIFIED,
    RECENT_ORDER_LAST_USED,
    RECENT_ORDER_MOST_USED,
  ];

  static final $core.List<RecentOrder?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static RecentOrder? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RecentOrder._(super.value, super.name);
}

/// What SaveStamp did.
class SaveOutcome extends $pb.ProtobufEnum {
  static const SaveOutcome SAVE_OUTCOME_UNSPECIFIED =
      SaveOutcome._(0, _omitEnumNames ? '' : 'SAVE_OUTCOME_UNSPECIFIED');

  /// The stamp's pack was added to the library.
  static const SaveOutcome SAVE_OUTCOME_PACK_INSTALLED =
      SaveOutcome._(1, _omitEnumNames ? '' : 'SAVE_OUTCOME_PACK_INSTALLED');

  /// The stamp was copied into the caller's personal stamps.
  static const SaveOutcome SAVE_OUTCOME_SAVED_AS_PERSONAL =
      SaveOutcome._(2, _omitEnumNames ? '' : 'SAVE_OUTCOME_SAVED_AS_PERSONAL');

  /// Nothing to do: the caller already has it.
  static const SaveOutcome SAVE_OUTCOME_ALREADY_IN_LIBRARY =
      SaveOutcome._(3, _omitEnumNames ? '' : 'SAVE_OUTCOME_ALREADY_IN_LIBRARY');

  /// The stamp's pack is paid: show `pack` and offer PurchasePack.
  static const SaveOutcome SAVE_OUTCOME_PURCHASE_REQUIRED =
      SaveOutcome._(4, _omitEnumNames ? '' : 'SAVE_OUTCOME_PURCHASE_REQUIRED');

  static const $core.List<SaveOutcome> values = <SaveOutcome>[
    SAVE_OUTCOME_UNSPECIFIED,
    SAVE_OUTCOME_PACK_INSTALLED,
    SAVE_OUTCOME_SAVED_AS_PERSONAL,
    SAVE_OUTCOME_ALREADY_IN_LIBRARY,
    SAVE_OUTCOME_PURCHASE_REQUIRED,
  ];

  static final $core.List<SaveOutcome?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static SaveOutcome? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SaveOutcome._(super.value, super.name);
}

class ReviewDecision extends $pb.ProtobufEnum {
  static const ReviewDecision REVIEW_DECISION_UNSPECIFIED =
      ReviewDecision._(0, _omitEnumNames ? '' : 'REVIEW_DECISION_UNSPECIFIED');
  static const ReviewDecision REVIEW_DECISION_APPROVED =
      ReviewDecision._(1, _omitEnumNames ? '' : 'REVIEW_DECISION_APPROVED');
  static const ReviewDecision REVIEW_DECISION_REJECTED =
      ReviewDecision._(2, _omitEnumNames ? '' : 'REVIEW_DECISION_REJECTED');

  /// Taken down after publication.
  static const ReviewDecision REVIEW_DECISION_REMOVED =
      ReviewDecision._(3, _omitEnumNames ? '' : 'REVIEW_DECISION_REMOVED');

  static const $core.List<ReviewDecision> values = <ReviewDecision>[
    REVIEW_DECISION_UNSPECIFIED,
    REVIEW_DECISION_APPROVED,
    REVIEW_DECISION_REJECTED,
    REVIEW_DECISION_REMOVED,
  ];

  static final $core.List<ReviewDecision?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ReviewDecision? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ReviewDecision._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
