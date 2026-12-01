// This is a generated file - do not edit.
//
// Generated from tokuly/feed/v1/feed.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// Who may see an activity entry.
class ActivityAudience extends $pb.ProtobufEnum {
  static const ActivityAudience ACTIVITY_AUDIENCE_UNSPECIFIED =
      ActivityAudience._(
          0, _omitEnumNames ? '' : 'ACTIVITY_AUDIENCE_UNSPECIFIED');

  /// Only the person who did it (their own log).
  static const ActivityAudience ACTIVITY_AUDIENCE_PRIVATE =
      ActivityAudience._(1, _omitEnumNames ? '' : 'ACTIVITY_AUDIENCE_PRIVATE');

  /// Their friends.
  static const ActivityAudience ACTIVITY_AUDIENCE_FRIENDS =
      ActivityAudience._(2, _omitEnumNames ? '' : 'ACTIVITY_AUDIENCE_FRIENDS');

  /// Anyone.
  static const ActivityAudience ACTIVITY_AUDIENCE_PUBLIC =
      ActivityAudience._(3, _omitEnumNames ? '' : 'ACTIVITY_AUDIENCE_PUBLIC');

  static const $core.List<ActivityAudience> values = <ActivityAudience>[
    ACTIVITY_AUDIENCE_UNSPECIFIED,
    ACTIVITY_AUDIENCE_PRIVATE,
    ACTIVITY_AUDIENCE_FRIENDS,
    ACTIVITY_AUDIENCE_PUBLIC,
  ];

  static final $core.List<ActivityAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ActivityAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ActivityAudience._(super.value, super.name);
}

/// What a feed card is about, so clients can pick a layout and a link target
/// without parsing kinds.
class ActivityCardType extends $pb.ProtobufEnum {
  /// No special layout: show the summary.
  static const ActivityCardType ACTIVITY_CARD_TYPE_UNSPECIFIED =
      ActivityCardType._(
          0, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_UNSPECIFIED');
  static const ActivityCardType ACTIVITY_CARD_TYPE_NOTE =
      ActivityCardType._(1, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_NOTE');
  static const ActivityCardType ACTIVITY_CARD_TYPE_STORY =
      ActivityCardType._(2, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_STORY');
  static const ActivityCardType ACTIVITY_CARD_TYPE_VIDEO =
      ActivityCardType._(3, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_VIDEO');
  static const ActivityCardType ACTIVITY_CARD_TYPE_SHORT =
      ActivityCardType._(4, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_SHORT');
  static const ActivityCardType ACTIVITY_CARD_TYPE_LIVE =
      ActivityCardType._(5, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_LIVE');
  static const ActivityCardType ACTIVITY_CARD_TYPE_CLIP =
      ActivityCardType._(6, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_CLIP');
  static const ActivityCardType ACTIVITY_CARD_TYPE_PLAYLIST =
      ActivityCardType._(
          7, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_PLAYLIST');

  /// Two friends bumped.
  static const ActivityCardType ACTIVITY_CARD_TYPE_BUMP =
      ActivityCardType._(8, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_BUMP');

  /// Two people became friends.
  static const ActivityCardType ACTIVITY_CARD_TYPE_FRIENDSHIP =
      ActivityCardType._(
          9, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_FRIENDSHIP');

  /// A place: first visit, check-in, a new favourite...
  static const ActivityCardType ACTIVITY_CARD_TYPE_PLACE =
      ActivityCardType._(10, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_PLACE');

  /// A newly explored region (country, prefecture, city).
  static const ActivityCardType ACTIVITY_CARD_TYPE_REGION =
      ActivityCardType._(11, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_REGION');
  static const ActivityCardType ACTIVITY_CARD_TYPE_STAMP_PACK =
      ActivityCardType._(
          12, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_STAMP_PACK');
  static const ActivityCardType ACTIVITY_CARD_TYPE_CHANNEL = ActivityCardType._(
      13, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_CHANNEL');

  /// Someone joined Tokuly.
  static const ActivityCardType ACTIVITY_CARD_TYPE_JOINED =
      ActivityCardType._(14, _omitEnumNames ? '' : 'ACTIVITY_CARD_TYPE_JOINED');

  static const $core.List<ActivityCardType> values = <ActivityCardType>[
    ACTIVITY_CARD_TYPE_UNSPECIFIED,
    ACTIVITY_CARD_TYPE_NOTE,
    ACTIVITY_CARD_TYPE_STORY,
    ACTIVITY_CARD_TYPE_VIDEO,
    ACTIVITY_CARD_TYPE_SHORT,
    ACTIVITY_CARD_TYPE_LIVE,
    ACTIVITY_CARD_TYPE_CLIP,
    ACTIVITY_CARD_TYPE_PLAYLIST,
    ACTIVITY_CARD_TYPE_BUMP,
    ACTIVITY_CARD_TYPE_FRIENDSHIP,
    ACTIVITY_CARD_TYPE_PLACE,
    ACTIVITY_CARD_TYPE_REGION,
    ACTIVITY_CARD_TYPE_STAMP_PACK,
    ACTIVITY_CARD_TYPE_CHANNEL,
    ACTIVITY_CARD_TYPE_JOINED,
  ];

  static final $core.List<ActivityCardType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 14);
  static ActivityCardType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ActivityCardType._(super.value, super.name);
}

/// Explicit feedback on an article.
class NewsFeedback extends $pb.ProtobufEnum {
  static const NewsFeedback NEWS_FEEDBACK_UNSPECIFIED =
      NewsFeedback._(0, _omitEnumNames ? '' : 'NEWS_FEEDBACK_UNSPECIFIED');

  /// "More like this".
  static const NewsFeedback NEWS_FEEDBACK_MORE =
      NewsFeedback._(1, _omitEnumNames ? '' : 'NEWS_FEEDBACK_MORE');

  /// "Less like this".
  static const NewsFeedback NEWS_FEEDBACK_LESS =
      NewsFeedback._(2, _omitEnumNames ? '' : 'NEWS_FEEDBACK_LESS');

  static const $core.List<NewsFeedback> values = <NewsFeedback>[
    NEWS_FEEDBACK_UNSPECIFIED,
    NEWS_FEEDBACK_MORE,
    NEWS_FEEDBACK_LESS,
  ];

  static final $core.List<NewsFeedback?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static NewsFeedback? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const NewsFeedback._(super.value, super.name);
}

/// How a list of articles is ordered.
class NewsOrder extends $pb.ProtobufEnum {
  /// RECOMMENDED for signed-in readers, LATEST for anonymous ones.
  static const NewsOrder NEWS_ORDER_UNSPECIFIED =
      NewsOrder._(0, _omitEnumNames ? '' : 'NEWS_ORDER_UNSPECIFIED');

  /// Ranked by the reader's interests and freshness, with random picks mixed in.
  static const NewsOrder NEWS_ORDER_RECOMMENDED =
      NewsOrder._(1, _omitEnumNames ? '' : 'NEWS_ORDER_RECOMMENDED');

  /// Newest first.
  static const NewsOrder NEWS_ORDER_LATEST =
      NewsOrder._(2, _omitEnumNames ? '' : 'NEWS_ORDER_LATEST');

  static const $core.List<NewsOrder> values = <NewsOrder>[
    NEWS_ORDER_UNSPECIFIED,
    NEWS_ORDER_RECOMMENDED,
    NEWS_ORDER_LATEST,
  ];

  static final $core.List<NewsOrder?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static NewsOrder? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const NewsOrder._(super.value, super.name);
}

class RecapPeriod extends $pb.ProtobufEnum {
  static const RecapPeriod RECAP_PERIOD_UNSPECIFIED =
      RecapPeriod._(0, _omitEnumNames ? '' : 'RECAP_PERIOD_UNSPECIFIED');
  static const RecapPeriod RECAP_PERIOD_MONTH =
      RecapPeriod._(1, _omitEnumNames ? '' : 'RECAP_PERIOD_MONTH');
  static const RecapPeriod RECAP_PERIOD_YEAR =
      RecapPeriod._(2, _omitEnumNames ? '' : 'RECAP_PERIOD_YEAR');

  static const $core.List<RecapPeriod> values = <RecapPeriod>[
    RECAP_PERIOD_UNSPECIFIED,
    RECAP_PERIOD_MONTH,
    RECAP_PERIOD_YEAR,
  ];

  static final $core.List<RecapPeriod?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static RecapPeriod? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RecapPeriod._(super.value, super.name);
}

class RecapHighlightType extends $pb.ProtobufEnum {
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_UNSPECIFIED =
      RecapHighlightType._(
          0, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_UNSPECIFIED');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY =
      RecapHighlightType._(
          1, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_TOP_KIND =
      RecapHighlightType._(
          2, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_TOP_KIND');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND =
      RecapHighlightType._(
          3, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS =
      RecapHighlightType._(
          4, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_PLACES =
      RecapHighlightType._(
          5, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_PLACES');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_REGIONS =
      RecapHighlightType._(
          6, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_REGIONS');
  static const RecapHighlightType RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY =
      RecapHighlightType._(
          7, _omitEnumNames ? '' : 'RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY');

  static const $core.List<RecapHighlightType> values = <RecapHighlightType>[
    RECAP_HIGHLIGHT_TYPE_UNSPECIFIED,
    RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY,
    RECAP_HIGHLIGHT_TYPE_TOP_KIND,
    RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND,
    RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS,
    RECAP_HIGHLIGHT_TYPE_PLACES,
    RECAP_HIGHLIGHT_TYPE_REGIONS,
    RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY,
  ];

  static final $core.List<RecapHighlightType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 7);
  static RecapHighlightType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RecapHighlightType._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
