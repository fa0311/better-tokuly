// This is a generated file - do not edit.
//
// Generated from tokuly/plans/v1/plans.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// How long someone is free. Presets are resolved in the owner's time zone.
class FreeWindow extends $pb.ProtobufEnum {
  static const FreeWindow FREE_WINDOW_UNSPECIFIED =
      FreeWindow._(0, _omitEnumNames ? '' : 'FREE_WINDOW_UNSPECIFIED');

  /// From now for a few hours (a server setting).
  static const FreeWindow FREE_WINDOW_NOW =
      FreeWindow._(1, _omitEnumNames ? '' : 'FREE_WINDOW_NOW');

  /// From now until midnight.
  static const FreeWindow FREE_WINDOW_TODAY =
      FreeWindow._(2, _omitEnumNames ? '' : 'FREE_WINDOW_TODAY');

  /// 18:00 (or now, if later) until midnight.
  static const FreeWindow FREE_WINDOW_TONIGHT =
      FreeWindow._(3, _omitEnumNames ? '' : 'FREE_WINDOW_TONIGHT');

  /// The coming Saturday and Sunday (from now, when it already is the weekend).
  static const FreeWindow FREE_WINDOW_WEEKEND =
      FreeWindow._(4, _omitEnumNames ? '' : 'FREE_WINDOW_WEEKEND');

  /// `starts_at` .. `ends_at` as given.
  static const FreeWindow FREE_WINDOW_CUSTOM =
      FreeWindow._(5, _omitEnumNames ? '' : 'FREE_WINDOW_CUSTOM');

  static const $core.List<FreeWindow> values = <FreeWindow>[
    FREE_WINDOW_UNSPECIFIED,
    FREE_WINDOW_NOW,
    FREE_WINDOW_TODAY,
    FREE_WINDOW_TONIGHT,
    FREE_WINDOW_WEEKEND,
    FREE_WINDOW_CUSTOM,
  ];

  static final $core.List<FreeWindow?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static FreeWindow? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FreeWindow._(super.value, super.name);
}

/// Which friends see a status.
class FreeAudience extends $pb.ProtobufEnum {
  static const FreeAudience FREE_AUDIENCE_UNSPECIFIED =
      FreeAudience._(0, _omitEnumNames ? '' : 'FREE_AUDIENCE_UNSPECIFIED');

  /// Every friend.
  static const FreeAudience FREE_AUDIENCE_FRIENDS =
      FreeAudience._(1, _omitEnumNames ? '' : 'FREE_AUDIENCE_FRIENDS');

  /// The owner's best friends (ranked automatically or starred).
  static const FreeAudience FREE_AUDIENCE_BEST_FRIENDS =
      FreeAudience._(2, _omitEnumNames ? '' : 'FREE_AUDIENCE_BEST_FRIENDS');

  /// Only the friends listed in `chosen`.
  static const FreeAudience FREE_AUDIENCE_CHOSEN =
      FreeAudience._(3, _omitEnumNames ? '' : 'FREE_AUDIENCE_CHOSEN');

  static const $core.List<FreeAudience> values = <FreeAudience>[
    FREE_AUDIENCE_UNSPECIFIED,
    FREE_AUDIENCE_FRIENDS,
    FREE_AUDIENCE_BEST_FRIENDS,
    FREE_AUDIENCE_CHOSEN,
  ];

  static final $core.List<FreeAudience?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static FreeAudience? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const FreeAudience._(super.value, super.name);
}

class PlanStatus extends $pb.ProtobufEnum {
  static const PlanStatus PLAN_STATUS_UNSPECIFIED =
      PlanStatus._(0, _omitEnumNames ? '' : 'PLAN_STATUS_UNSPECIFIED');
  static const PlanStatus PLAN_STATUS_ACTIVE =
      PlanStatus._(1, _omitEnumNames ? '' : 'PLAN_STATUS_ACTIVE');
  static const PlanStatus PLAN_STATUS_CANCELLED =
      PlanStatus._(2, _omitEnumNames ? '' : 'PLAN_STATUS_CANCELLED');

  static const $core.List<PlanStatus> values = <PlanStatus>[
    PLAN_STATUS_UNSPECIFIED,
    PLAN_STATUS_ACTIVE,
    PLAN_STATUS_CANCELLED,
  ];

  static final $core.List<PlanStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static PlanStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlanStatus._(super.value, super.name);
}

class PlanRole extends $pb.ProtobufEnum {
  static const PlanRole PLAN_ROLE_UNSPECIFIED =
      PlanRole._(0, _omitEnumNames ? '' : 'PLAN_ROLE_UNSPECIFIED');
  static const PlanRole PLAN_ROLE_HOST =
      PlanRole._(1, _omitEnumNames ? '' : 'PLAN_ROLE_HOST');
  static const PlanRole PLAN_ROLE_CO_HOST =
      PlanRole._(2, _omitEnumNames ? '' : 'PLAN_ROLE_CO_HOST');
  static const PlanRole PLAN_ROLE_GUEST =
      PlanRole._(3, _omitEnumNames ? '' : 'PLAN_ROLE_GUEST');

  static const $core.List<PlanRole> values = <PlanRole>[
    PLAN_ROLE_UNSPECIFIED,
    PLAN_ROLE_HOST,
    PLAN_ROLE_CO_HOST,
    PLAN_ROLE_GUEST,
  ];

  static final $core.List<PlanRole?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PlanRole? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlanRole._(super.value, super.name);
}

class Rsvp extends $pb.ProtobufEnum {
  static const Rsvp RSVP_UNSPECIFIED =
      Rsvp._(0, _omitEnumNames ? '' : 'RSVP_UNSPECIFIED');

  /// Invited, no answer yet.
  static const Rsvp RSVP_INVITED =
      Rsvp._(1, _omitEnumNames ? '' : 'RSVP_INVITED');
  static const Rsvp RSVP_GOING = Rsvp._(2, _omitEnumNames ? '' : 'RSVP_GOING');
  static const Rsvp RSVP_MAYBE = Rsvp._(3, _omitEnumNames ? '' : 'RSVP_MAYBE');
  static const Rsvp RSVP_DECLINED =
      Rsvp._(4, _omitEnumNames ? '' : 'RSVP_DECLINED');

  /// Wants to go, but the plan is full.
  static const Rsvp RSVP_WAITLISTED =
      Rsvp._(5, _omitEnumNames ? '' : 'RSVP_WAITLISTED');

  static const $core.List<Rsvp> values = <Rsvp>[
    RSVP_UNSPECIFIED,
    RSVP_INVITED,
    RSVP_GOING,
    RSVP_MAYBE,
    RSVP_DECLINED,
    RSVP_WAITLISTED,
  ];

  static final $core.List<Rsvp?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static Rsvp? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Rsvp._(super.value, super.name);
}

class PlanListFilter extends $pb.ProtobufEnum {
  /// Same as UPCOMING.
  static const PlanListFilter PLAN_LIST_FILTER_UNSPECIFIED =
      PlanListFilter._(0, _omitEnumNames ? '' : 'PLAN_LIST_FILTER_UNSPECIFIED');

  /// Not over and not cancelled, soonest first; undated plans last. Plans the
  /// caller declined are left out unless `include_declined`.
  static const PlanListFilter PLAN_LIST_FILTER_UPCOMING =
      PlanListFilter._(1, _omitEnumNames ? '' : 'PLAN_LIST_FILTER_UPCOMING');

  /// Upcoming plans the caller has not answered yet.
  static const PlanListFilter PLAN_LIST_FILTER_INVITED =
      PlanListFilter._(2, _omitEnumNames ? '' : 'PLAN_LIST_FILTER_INVITED');

  /// Over or cancelled, most recent first.
  static const PlanListFilter PLAN_LIST_FILTER_PAST =
      PlanListFilter._(3, _omitEnumNames ? '' : 'PLAN_LIST_FILTER_PAST');

  static const $core.List<PlanListFilter> values = <PlanListFilter>[
    PLAN_LIST_FILTER_UNSPECIFIED,
    PLAN_LIST_FILTER_UPCOMING,
    PLAN_LIST_FILTER_INVITED,
    PLAN_LIST_FILTER_PAST,
  ];

  static final $core.List<PlanListFilter?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PlanListFilter? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlanListFilter._(super.value, super.name);
}

class ChecklistKind extends $pb.ProtobufEnum {
  static const ChecklistKind CHECKLIST_KIND_UNSPECIFIED =
      ChecklistKind._(0, _omitEnumNames ? '' : 'CHECKLIST_KIND_UNSPECIFIED');

  /// 持ち物: something to bring.
  static const ChecklistKind CHECKLIST_KIND_BRING =
      ChecklistKind._(1, _omitEnumNames ? '' : 'CHECKLIST_KIND_BRING');

  /// やること: something to do.
  static const ChecklistKind CHECKLIST_KIND_TODO =
      ChecklistKind._(2, _omitEnumNames ? '' : 'CHECKLIST_KIND_TODO');

  static const $core.List<ChecklistKind> values = <ChecklistKind>[
    CHECKLIST_KIND_UNSPECIFIED,
    CHECKLIST_KIND_BRING,
    CHECKLIST_KIND_TODO,
  ];

  static final $core.List<ChecklistKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static ChecklistKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ChecklistKind._(super.value, super.name);
}

/// How an expense is divided among the people it was for.
class SplitMethod extends $pb.ProtobufEnum {
  static const SplitMethod SPLIT_METHOD_UNSPECIFIED =
      SplitMethod._(0, _omitEnumNames ? '' : 'SPLIT_METHOD_UNSPECIFIED');

  /// Equal parts. A remainder that cannot be divided is handed out one minor
  /// unit at a time, in ascending order of user ID.
  static const SplitMethod SPLIT_METHOD_EQUAL =
      SplitMethod._(1, _omitEnumNames ? '' : 'SPLIT_METHOD_EQUAL');

  /// Each share's `amount` as given; they must add up to the expense.
  static const SplitMethod SPLIT_METHOD_EXACT =
      SplitMethod._(2, _omitEnumNames ? '' : 'SPLIT_METHOD_EXACT');

  /// In proportion to each share's `weight` (2 : 1 : 1...). Remainders go to
  /// the largest fractions first, then in ascending order of user ID.
  static const SplitMethod SPLIT_METHOD_SHARES =
      SplitMethod._(3, _omitEnumNames ? '' : 'SPLIT_METHOD_SHARES');

  static const $core.List<SplitMethod> values = <SplitMethod>[
    SPLIT_METHOD_UNSPECIFIED,
    SPLIT_METHOD_EQUAL,
    SPLIT_METHOD_EXACT,
    SPLIT_METHOD_SHARES,
  ];

  static final $core.List<SplitMethod?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static SplitMethod? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const SplitMethod._(super.value, super.name);
}

class PollStatus extends $pb.ProtobufEnum {
  static const PollStatus POLL_STATUS_UNSPECIFIED =
      PollStatus._(0, _omitEnumNames ? '' : 'POLL_STATUS_UNSPECIFIED');

  /// Taking answers.
  static const PollStatus POLL_STATUS_OPEN =
      PollStatus._(1, _omitEnumNames ? '' : 'POLL_STATUS_OPEN');

  /// No more answers; not decided yet.
  static const PollStatus POLL_STATUS_CLOSED =
      PollStatus._(2, _omitEnumNames ? '' : 'POLL_STATUS_CLOSED');

  /// A slot was picked and a plan created.
  static const PollStatus POLL_STATUS_FINALIZED =
      PollStatus._(3, _omitEnumNames ? '' : 'POLL_STATUS_FINALIZED');

  static const $core.List<PollStatus> values = <PollStatus>[
    POLL_STATUS_UNSPECIFIED,
    POLL_STATUS_OPEN,
    POLL_STATUS_CLOSED,
    POLL_STATUS_FINALIZED,
  ];

  static final $core.List<PollStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PollStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PollStatus._(super.value, super.name);
}

class PollAnswer extends $pb.ProtobufEnum {
  static const PollAnswer POLL_ANSWER_UNSPECIFIED =
      PollAnswer._(0, _omitEnumNames ? '' : 'POLL_ANSWER_UNSPECIFIED');

  /// ○
  static const PollAnswer POLL_ANSWER_YES =
      PollAnswer._(1, _omitEnumNames ? '' : 'POLL_ANSWER_YES');

  /// △
  static const PollAnswer POLL_ANSWER_MAYBE =
      PollAnswer._(2, _omitEnumNames ? '' : 'POLL_ANSWER_MAYBE');

  /// ×
  static const PollAnswer POLL_ANSWER_NO =
      PollAnswer._(3, _omitEnumNames ? '' : 'POLL_ANSWER_NO');

  static const $core.List<PollAnswer> values = <PollAnswer>[
    POLL_ANSWER_UNSPECIFIED,
    POLL_ANSWER_YES,
    POLL_ANSWER_MAYBE,
    POLL_ANSWER_NO,
  ];

  static final $core.List<PollAnswer?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static PollAnswer? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PollAnswer._(super.value, super.name);
}

/// Who sees a countdown besides its owner.
class CountdownSharing extends $pb.ProtobufEnum {
  static const CountdownSharing COUNTDOWN_SHARING_UNSPECIFIED =
      CountdownSharing._(
          0, _omitEnumNames ? '' : 'COUNTDOWN_SHARING_UNSPECIFIED');

  /// Nobody.
  static const CountdownSharing COUNTDOWN_SHARING_PRIVATE =
      CountdownSharing._(1, _omitEnumNames ? '' : 'COUNTDOWN_SHARING_PRIVATE');

  /// The friends in `shared_with`.
  static const CountdownSharing COUNTDOWN_SHARING_CHOSEN =
      CountdownSharing._(2, _omitEnumNames ? '' : 'COUNTDOWN_SHARING_CHOSEN');

  /// Pinned to the profile, where the owner's friends see it.
  static const CountdownSharing COUNTDOWN_SHARING_PROFILE =
      CountdownSharing._(3, _omitEnumNames ? '' : 'COUNTDOWN_SHARING_PROFILE');

  static const $core.List<CountdownSharing> values = <CountdownSharing>[
    COUNTDOWN_SHARING_UNSPECIFIED,
    COUNTDOWN_SHARING_PRIVATE,
    COUNTDOWN_SHARING_CHOSEN,
    COUNTDOWN_SHARING_PROFILE,
  ];

  static final $core.List<CountdownSharing?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static CountdownSharing? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CountdownSharing._(super.value, super.name);
}

class AnniversaryKind extends $pb.ProtobufEnum {
  static const AnniversaryKind ANNIVERSARY_KIND_UNSPECIFIED = AnniversaryKind._(
      0, _omitEnumNames ? '' : 'ANNIVERSARY_KIND_UNSPECIFIED');
  static const AnniversaryKind ANNIVERSARY_KIND_FRIENDSHIP =
      AnniversaryKind._(1, _omitEnumNames ? '' : 'ANNIVERSARY_KIND_FRIENDSHIP');
  static const AnniversaryKind ANNIVERSARY_KIND_COUPLE =
      AnniversaryKind._(2, _omitEnumNames ? '' : 'ANNIVERSARY_KIND_COUPLE');

  static const $core.List<AnniversaryKind> values = <AnniversaryKind>[
    ANNIVERSARY_KIND_UNSPECIFIED,
    ANNIVERSARY_KIND_FRIENDSHIP,
    ANNIVERSARY_KIND_COUPLE,
  ];

  static final $core.List<AnniversaryKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AnniversaryKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AnniversaryKind._(super.value, super.name);
}

class AnniversaryStatus extends $pb.ProtobufEnum {
  static const AnniversaryStatus ANNIVERSARY_STATUS_UNSPECIFIED =
      AnniversaryStatus._(
          0, _omitEnumNames ? '' : 'ANNIVERSARY_STATUS_UNSPECIFIED');

  /// A couple invitation the other person has not answered.
  static const AnniversaryStatus ANNIVERSARY_STATUS_PENDING =
      AnniversaryStatus._(
          1, _omitEnumNames ? '' : 'ANNIVERSARY_STATUS_PENDING');
  static const AnniversaryStatus ANNIVERSARY_STATUS_ACTIVE =
      AnniversaryStatus._(2, _omitEnumNames ? '' : 'ANNIVERSARY_STATUS_ACTIVE');

  static const $core.List<AnniversaryStatus> values = <AnniversaryStatus>[
    ANNIVERSARY_STATUS_UNSPECIFIED,
    ANNIVERSARY_STATUS_PENDING,
    ANNIVERSARY_STATUS_ACTIVE,
  ];

  static final $core.List<AnniversaryStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AnniversaryStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AnniversaryStatus._(super.value, super.name);
}

class MilestoneKind extends $pb.ProtobufEnum {
  static const MilestoneKind MILESTONE_KIND_UNSPECIFIED =
      MilestoneKind._(0, _omitEnumNames ? '' : 'MILESTONE_KIND_UNSPECIFIED');

  /// `number` days (100, 200, 300, 500, 1000, 2000...).
  static const MilestoneKind MILESTONE_KIND_DAYS =
      MilestoneKind._(1, _omitEnumNames ? '' : 'MILESTONE_KIND_DAYS');

  /// 半年: six months.
  static const MilestoneKind MILESTONE_KIND_HALF_YEAR =
      MilestoneKind._(2, _omitEnumNames ? '' : 'MILESTONE_KIND_HALF_YEAR');

  /// `number` years: every anniversary.
  static const MilestoneKind MILESTONE_KIND_YEARS =
      MilestoneKind._(3, _omitEnumNames ? '' : 'MILESTONE_KIND_YEARS');

  static const $core.List<MilestoneKind> values = <MilestoneKind>[
    MILESTONE_KIND_UNSPECIFIED,
    MILESTONE_KIND_DAYS,
    MILESTONE_KIND_HALF_YEAR,
    MILESTONE_KIND_YEARS,
  ];

  static final $core.List<MilestoneKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static MilestoneKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MilestoneKind._(super.value, super.name);
}

class CalendarEntryKind extends $pb.ProtobufEnum {
  static const CalendarEntryKind CALENDAR_ENTRY_KIND_UNSPECIFIED =
      CalendarEntryKind._(
          0, _omitEnumNames ? '' : 'CALENDAR_ENTRY_KIND_UNSPECIFIED');
  static const CalendarEntryKind CALENDAR_ENTRY_KIND_PLAN =
      CalendarEntryKind._(1, _omitEnumNames ? '' : 'CALENDAR_ENTRY_KIND_PLAN');
  static const CalendarEntryKind CALENDAR_ENTRY_KIND_POLL_DEADLINE =
      CalendarEntryKind._(
          2, _omitEnumNames ? '' : 'CALENDAR_ENTRY_KIND_POLL_DEADLINE');
  static const CalendarEntryKind CALENDAR_ENTRY_KIND_COUNTDOWN =
      CalendarEntryKind._(
          3, _omitEnumNames ? '' : 'CALENDAR_ENTRY_KIND_COUNTDOWN');
  static const CalendarEntryKind CALENDAR_ENTRY_KIND_ANNIVERSARY =
      CalendarEntryKind._(
          4, _omitEnumNames ? '' : 'CALENDAR_ENTRY_KIND_ANNIVERSARY');
  static const CalendarEntryKind CALENDAR_ENTRY_KIND_BIRTHDAY =
      CalendarEntryKind._(
          5, _omitEnumNames ? '' : 'CALENDAR_ENTRY_KIND_BIRTHDAY');

  static const $core.List<CalendarEntryKind> values = <CalendarEntryKind>[
    CALENDAR_ENTRY_KIND_UNSPECIFIED,
    CALENDAR_ENTRY_KIND_PLAN,
    CALENDAR_ENTRY_KIND_POLL_DEADLINE,
    CALENDAR_ENTRY_KIND_COUNTDOWN,
    CALENDAR_ENTRY_KIND_ANNIVERSARY,
    CALENDAR_ENTRY_KIND_BIRTHDAY,
  ];

  static final $core.List<CalendarEntryKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static CalendarEntryKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CalendarEntryKind._(super.value, super.name);
}

class PlanChange extends $pb.ProtobufEnum {
  static const PlanChange PLAN_CHANGE_UNSPECIFIED =
      PlanChange._(0, _omitEnumNames ? '' : 'PLAN_CHANGE_UNSPECIFIED');

  /// The recipient was invited.
  static const PlanChange PLAN_CHANGE_INVITED =
      PlanChange._(1, _omitEnumNames ? '' : 'PLAN_CHANGE_INVITED');

  /// Details changed (title, time, place, settings).
  static const PlanChange PLAN_CHANGE_UPDATED =
      PlanChange._(2, _omitEnumNames ? '' : 'PLAN_CHANGE_UPDATED');
  static const PlanChange PLAN_CHANGE_CANCELLED =
      PlanChange._(3, _omitEnumNames ? '' : 'PLAN_CHANGE_CANCELLED');

  /// People were invited, removed or left, or roles changed.
  static const PlanChange PLAN_CHANGE_PARTICIPANTS =
      PlanChange._(4, _omitEnumNames ? '' : 'PLAN_CHANGE_PARTICIPANTS');

  /// The recipient is out of the plan, or the plan is gone.
  static const PlanChange PLAN_CHANGE_REMOVED =
      PlanChange._(5, _omitEnumNames ? '' : 'PLAN_CHANGE_REMOVED');

  static const $core.List<PlanChange> values = <PlanChange>[
    PLAN_CHANGE_UNSPECIFIED,
    PLAN_CHANGE_INVITED,
    PLAN_CHANGE_UPDATED,
    PLAN_CHANGE_CANCELLED,
    PLAN_CHANGE_PARTICIPANTS,
    PLAN_CHANGE_REMOVED,
  ];

  static final $core.List<PlanChange?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static PlanChange? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PlanChange._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
