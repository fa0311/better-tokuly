// This is a generated file - do not edit.
//
// Generated from tokuly/community/v1/community.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// What a community is about.
class CommunityCategory extends $pb.ProtobufEnum {
  static const CommunityCategory COMMUNITY_CATEGORY_UNSPECIFIED =
      CommunityCategory._(
          0, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_UNSPECIFIED');

  /// A class, a grade, a whole school.
  static const CommunityCategory COMMUNITY_CATEGORY_SCHOOL =
      CommunityCategory._(1, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_SCHOOL');

  /// A club or circle (部活・サークル).
  static const CommunityCategory COMMUNITY_CATEGORY_CLUB =
      CommunityCategory._(2, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_CLUB');
  static const CommunityCategory COMMUNITY_CATEGORY_GAME =
      CommunityCategory._(3, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_GAME');

  /// A fandom (推し活).
  static const CommunityCategory COMMUNITY_CATEGORY_OSHI =
      CommunityCategory._(4, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_OSHI');

  /// A neighbourhood, a town.
  static const CommunityCategory COMMUNITY_CATEGORY_LOCAL =
      CommunityCategory._(5, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_LOCAL');
  static const CommunityCategory COMMUNITY_CATEGORY_STUDY =
      CommunityCategory._(6, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_STUDY');
  static const CommunityCategory COMMUNITY_CATEGORY_TECH =
      CommunityCategory._(7, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_TECH');
  static const CommunityCategory COMMUNITY_CATEGORY_OTHER =
      CommunityCategory._(8, _omitEnumNames ? '' : 'COMMUNITY_CATEGORY_OTHER');

  static const $core.List<CommunityCategory> values = <CommunityCategory>[
    COMMUNITY_CATEGORY_UNSPECIFIED,
    COMMUNITY_CATEGORY_SCHOOL,
    COMMUNITY_CATEGORY_CLUB,
    COMMUNITY_CATEGORY_GAME,
    COMMUNITY_CATEGORY_OSHI,
    COMMUNITY_CATEGORY_LOCAL,
    COMMUNITY_CATEGORY_STUDY,
    COMMUNITY_CATEGORY_TECH,
    COMMUNITY_CATEGORY_OTHER,
  ];

  static final $core.List<CommunityCategory?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 8);
  static CommunityCategory? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CommunityCategory._(super.value, super.name);
}

/// Who finds, reads and joins a community.
class CommunityVisibility extends $pb.ProtobufEnum {
  static const CommunityVisibility COMMUNITY_VISIBILITY_UNSPECIFIED =
      CommunityVisibility._(
          0, _omitEnumNames ? '' : 'COMMUNITY_VISIBILITY_UNSPECIFIED');

  /// Listed; anyone reads and joins.
  static const CommunityVisibility COMMUNITY_VISIBILITY_PUBLIC =
      CommunityVisibility._(
          1, _omitEnumNames ? '' : 'COMMUNITY_VISIBILITY_PUBLIC');

  /// Listed; anyone sees the front page, only members read. Joining needs
  /// approval or an invite.
  static const CommunityVisibility COMMUNITY_VISIBILITY_RESTRICTED =
      CommunityVisibility._(
          2, _omitEnumNames ? '' : 'COMMUNITY_VISIBILITY_RESTRICTED');

  /// Not listed anywhere; exists only for its members. Invite only.
  static const CommunityVisibility COMMUNITY_VISIBILITY_HIDDEN =
      CommunityVisibility._(
          3, _omitEnumNames ? '' : 'COMMUNITY_VISIBILITY_HIDDEN');

  static const $core.List<CommunityVisibility> values = <CommunityVisibility>[
    COMMUNITY_VISIBILITY_UNSPECIFIED,
    COMMUNITY_VISIBILITY_PUBLIC,
    COMMUNITY_VISIBILITY_RESTRICTED,
    COMMUNITY_VISIBILITY_HIDDEN,
  ];

  static final $core.List<CommunityVisibility?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static CommunityVisibility? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CommunityVisibility._(super.value, super.name);
}

/// Roles, lowest to highest. A member acts only on members of a lower role.
class MemberRole extends $pb.ProtobufEnum {
  static const MemberRole MEMBER_ROLE_UNSPECIFIED =
      MemberRole._(0, _omitEnumNames ? '' : 'MEMBER_ROLE_UNSPECIFIED');
  static const MemberRole MEMBER_ROLE_MEMBER =
      MemberRole._(1, _omitEnumNames ? '' : 'MEMBER_ROLE_MEMBER');
  static const MemberRole MEMBER_ROLE_MODERATOR =
      MemberRole._(2, _omitEnumNames ? '' : 'MEMBER_ROLE_MODERATOR');
  static const MemberRole MEMBER_ROLE_ADMIN =
      MemberRole._(3, _omitEnumNames ? '' : 'MEMBER_ROLE_ADMIN');
  static const MemberRole MEMBER_ROLE_OWNER =
      MemberRole._(4, _omitEnumNames ? '' : 'MEMBER_ROLE_OWNER');

  static const $core.List<MemberRole> values = <MemberRole>[
    MEMBER_ROLE_UNSPECIFIED,
    MEMBER_ROLE_MEMBER,
    MEMBER_ROLE_MODERATOR,
    MEMBER_ROLE_ADMIN,
    MEMBER_ROLE_OWNER,
  ];

  static final $core.List<MemberRole?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static MemberRole? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MemberRole._(super.value, super.name);
}

/// What the caller is to a community.
class MembershipStatus extends $pb.ProtobufEnum {
  static const MembershipStatus MEMBERSHIP_STATUS_UNSPECIFIED =
      MembershipStatus._(
          0, _omitEnumNames ? '' : 'MEMBERSHIP_STATUS_UNSPECIFIED');
  static const MembershipStatus MEMBERSHIP_STATUS_NONE =
      MembershipStatus._(1, _omitEnumNames ? '' : 'MEMBERSHIP_STATUS_NONE');
  static const MembershipStatus MEMBERSHIP_STATUS_MEMBER =
      MembershipStatus._(2, _omitEnumNames ? '' : 'MEMBERSHIP_STATUS_MEMBER');

  /// A join request is waiting (or was declined: declining is silent).
  static const MembershipStatus MEMBERSHIP_STATUS_REQUESTED =
      MembershipStatus._(
          3, _omitEnumNames ? '' : 'MEMBERSHIP_STATUS_REQUESTED');
  static const MembershipStatus MEMBERSHIP_STATUS_BANNED =
      MembershipStatus._(4, _omitEnumNames ? '' : 'MEMBERSHIP_STATUS_BANNED');

  static const $core.List<MembershipStatus> values = <MembershipStatus>[
    MEMBERSHIP_STATUS_UNSPECIFIED,
    MEMBERSHIP_STATUS_NONE,
    MEMBERSHIP_STATUS_MEMBER,
    MEMBERSHIP_STATUS_REQUESTED,
    MEMBERSHIP_STATUS_BANNED,
  ];

  static final $core.List<MembershipStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static MembershipStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MembershipStatus._(super.value, super.name);
}

/// What a member is notified about.
class NotificationLevel extends $pb.ProtobufEnum {
  static const NotificationLevel NOTIFICATION_LEVEL_UNSPECIFIED =
      NotificationLevel._(
          0, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_UNSPECIFIED');

  /// Announcements, mentions, replies to the member's threads and to threads
  /// they follow, and event notices.
  static const NotificationLevel NOTIFICATION_LEVEL_ALL =
      NotificationLevel._(1, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_ALL');

  /// Mentions and announcements only.
  static const NotificationLevel NOTIFICATION_LEVEL_MENTIONS =
      NotificationLevel._(
          2, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_MENTIONS');

  /// Nothing (moderation notices about the member's own posts still arrive).
  static const NotificationLevel NOTIFICATION_LEVEL_NONE =
      NotificationLevel._(3, _omitEnumNames ? '' : 'NOTIFICATION_LEVEL_NONE');

  static const $core.List<NotificationLevel> values = <NotificationLevel>[
    NOTIFICATION_LEVEL_UNSPECIFIED,
    NOTIFICATION_LEVEL_ALL,
    NOTIFICATION_LEVEL_MENTIONS,
    NOTIFICATION_LEVEL_NONE,
  ];

  static final $core.List<NotificationLevel?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static NotificationLevel? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const NotificationLevel._(super.value, super.name);
}

/// The permission table. Member: POST, plus CREATE_INVITE / CREATE_EVENT when
/// the community's settings open them to members. Moderator: everything a
/// member may, plus CREATE_INVITE, CREATE_EVENT, MODERATE_CONTENT,
/// MANAGE_MEMBERS, ANNOUNCE, REVEAL_AUTHOR, VIEW_MODERATION_LOG and
/// MANAGE_SAFETY. Admin: everything a moderator may, plus MANAGE_CHANNELS,
/// MANAGE_COMMUNITY and MANAGE_ROLES. Owner: everything, plus
/// TRANSFER_OWNERSHIP and DELETE_COMMUNITY.
class Permission extends $pb.ProtobufEnum {
  static const Permission PERMISSION_UNSPECIFIED =
      Permission._(0, _omitEnumNames ? '' : 'PERMISSION_UNSPECIFIED');

  /// Start threads, reply, vote in polls, RSVP (where the channel allows it).
  static const Permission PERMISSION_POST =
      Permission._(1, _omitEnumNames ? '' : 'PERMISSION_POST');
  static const Permission PERMISSION_CREATE_INVITE =
      Permission._(2, _omitEnumNames ? '' : 'PERMISSION_CREATE_INVITE');
  static const Permission PERMISSION_CREATE_EVENT =
      Permission._(3, _omitEnumNames ? '' : 'PERMISSION_CREATE_EVENT');

  /// Delete other members' posts, pin and lock threads, work the review
  /// queue, edit and cancel other members' events.
  static const Permission PERMISSION_MODERATE_CONTENT =
      Permission._(4, _omitEnumNames ? '' : 'PERMISSION_MODERATE_CONTENT');

  /// Approve and decline join requests; remove, time out and ban members of
  /// a lower role; revoke invites.
  static const Permission PERMISSION_MANAGE_MEMBERS =
      Permission._(5, _omitEnumNames ? '' : 'PERMISSION_MANAGE_MEMBERS');

  /// Mark a thread as an announcement.
  static const Permission PERMISSION_ANNOUNCE =
      Permission._(6, _omitEnumNames ? '' : 'PERMISSION_ANNOUNCE');

  /// Reveal who wrote an anonymous post (logged and announced to the staff).
  static const Permission PERMISSION_REVEAL_AUTHOR =
      Permission._(7, _omitEnumNames ? '' : 'PERMISSION_REVEAL_AUTHOR');
  static const Permission PERMISSION_VIEW_MODERATION_LOG =
      Permission._(8, _omitEnumNames ? '' : 'PERMISSION_VIEW_MODERATION_LOG');

  /// Muted words, the auto-hide threshold, slow mode.
  static const Permission PERMISSION_MANAGE_SAFETY =
      Permission._(9, _omitEnumNames ? '' : 'PERMISSION_MANAGE_SAFETY');

  /// Create, edit, order and delete channels.
  static const Permission PERMISSION_MANAGE_CHANNELS =
      Permission._(10, _omitEnumNames ? '' : 'PERMISSION_MANAGE_CHANNELS');

  /// Edit the community's profile, rules, join questions, visibility and settings.
  static const Permission PERMISSION_MANAGE_COMMUNITY =
      Permission._(11, _omitEnumNames ? '' : 'PERMISSION_MANAGE_COMMUNITY');

  /// Appoint and dismiss moderators (admins) and admins (owner).
  static const Permission PERMISSION_MANAGE_ROLES =
      Permission._(12, _omitEnumNames ? '' : 'PERMISSION_MANAGE_ROLES');
  static const Permission PERMISSION_TRANSFER_OWNERSHIP =
      Permission._(13, _omitEnumNames ? '' : 'PERMISSION_TRANSFER_OWNERSHIP');
  static const Permission PERMISSION_DELETE_COMMUNITY =
      Permission._(14, _omitEnumNames ? '' : 'PERMISSION_DELETE_COMMUNITY');

  static const $core.List<Permission> values = <Permission>[
    PERMISSION_UNSPECIFIED,
    PERMISSION_POST,
    PERMISSION_CREATE_INVITE,
    PERMISSION_CREATE_EVENT,
    PERMISSION_MODERATE_CONTENT,
    PERMISSION_MANAGE_MEMBERS,
    PERMISSION_ANNOUNCE,
    PERMISSION_REVEAL_AUTHOR,
    PERMISSION_VIEW_MODERATION_LOG,
    PERMISSION_MANAGE_SAFETY,
    PERMISSION_MANAGE_CHANNELS,
    PERMISSION_MANAGE_COMMUNITY,
    PERMISSION_MANAGE_ROLES,
    PERMISSION_TRANSFER_OWNERSHIP,
    PERMISSION_DELETE_COMMUNITY,
  ];

  static final $core.List<Permission?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 14);
  static Permission? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const Permission._(super.value, super.name);
}

/// Who may start threads and reply in a channel.
class PostingPolicy extends $pb.ProtobufEnum {
  static const PostingPolicy POSTING_POLICY_UNSPECIFIED =
      PostingPolicy._(0, _omitEnumNames ? '' : 'POSTING_POLICY_UNSPECIFIED');
  static const PostingPolicy POSTING_POLICY_EVERYONE =
      PostingPolicy._(1, _omitEnumNames ? '' : 'POSTING_POLICY_EVERYONE');

  /// Moderators and up; everyone else reads.
  static const PostingPolicy POSTING_POLICY_MODERATORS =
      PostingPolicy._(2, _omitEnumNames ? '' : 'POSTING_POLICY_MODERATORS');

  static const $core.List<PostingPolicy> values = <PostingPolicy>[
    POSTING_POLICY_UNSPECIFIED,
    POSTING_POLICY_EVERYONE,
    POSTING_POLICY_MODERATORS,
  ];

  static final $core.List<PostingPolicy?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static PostingPolicy? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PostingPolicy._(super.value, super.name);
}

/// Order of a thread list.
class ThreadSort extends $pb.ProtobufEnum {
  static const ThreadSort THREAD_SORT_UNSPECIFIED =
      ThreadSort._(0, _omitEnumNames ? '' : 'THREAD_SORT_UNSPECIFIED');

  /// Activity (replies, likes, comments) decayed by age; recomputed by a
  /// worker every few minutes. The default.
  static const ThreadSort THREAD_SORT_HOT =
      ThreadSort._(1, _omitEnumNames ? '' : 'THREAD_SORT_HOT');

  /// Newest first.
  static const ThreadSort THREAD_SORT_NEW =
      ThreadSort._(2, _omitEnumNames ? '' : 'THREAD_SORT_NEW');

  /// Most liked within `window`.
  static const ThreadSort THREAD_SORT_TOP =
      ThreadSort._(3, _omitEnumNames ? '' : 'THREAD_SORT_TOP');

  static const $core.List<ThreadSort> values = <ThreadSort>[
    THREAD_SORT_UNSPECIFIED,
    THREAD_SORT_HOT,
    THREAD_SORT_NEW,
    THREAD_SORT_TOP,
  ];

  static final $core.List<ThreadSort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ThreadSort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ThreadSort._(super.value, super.name);
}

/// How far back THREAD_SORT_TOP looks.
class TopWindow extends $pb.ProtobufEnum {
  static const TopWindow TOP_WINDOW_UNSPECIFIED =
      TopWindow._(0, _omitEnumNames ? '' : 'TOP_WINDOW_UNSPECIFIED');
  static const TopWindow TOP_WINDOW_DAY =
      TopWindow._(1, _omitEnumNames ? '' : 'TOP_WINDOW_DAY');
  static const TopWindow TOP_WINDOW_WEEK =
      TopWindow._(2, _omitEnumNames ? '' : 'TOP_WINDOW_WEEK');
  static const TopWindow TOP_WINDOW_MONTH =
      TopWindow._(3, _omitEnumNames ? '' : 'TOP_WINDOW_MONTH');
  static const TopWindow TOP_WINDOW_YEAR =
      TopWindow._(4, _omitEnumNames ? '' : 'TOP_WINDOW_YEAR');

  /// The default.
  static const TopWindow TOP_WINDOW_ALL =
      TopWindow._(5, _omitEnumNames ? '' : 'TOP_WINDOW_ALL');

  static const $core.List<TopWindow> values = <TopWindow>[
    TOP_WINDOW_UNSPECIFIED,
    TOP_WINDOW_DAY,
    TOP_WINDOW_WEEK,
    TOP_WINDOW_MONTH,
    TOP_WINDOW_YEAR,
    TOP_WINDOW_ALL,
  ];

  static final $core.List<TopWindow?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static TopWindow? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TopWindow._(super.value, super.name);
}

/// Whether a post is in public view.
class PostState extends $pb.ProtobufEnum {
  static const PostState POST_STATE_UNSPECIFIED =
      PostState._(0, _omitEnumNames ? '' : 'POST_STATE_UNSPECIFIED');
  static const PostState POST_STATE_VISIBLE =
      PostState._(1, _omitEnumNames ? '' : 'POST_STATE_VISIBLE');

  /// Hidden pending the staff's review: only its author and members with
  /// MODERATE_CONTENT see it.
  static const PostState POST_STATE_HIDDEN =
      PostState._(2, _omitEnumNames ? '' : 'POST_STATE_HIDDEN');

  static const $core.List<PostState> values = <PostState>[
    POST_STATE_UNSPECIFIED,
    POST_STATE_VISIBLE,
    POST_STATE_HIDDEN,
  ];

  static final $core.List<PostState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static PostState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const PostState._(super.value, super.name);
}

/// Why a post is hidden.
class HiddenReason extends $pb.ProtobufEnum {
  static const HiddenReason HIDDEN_REASON_UNSPECIFIED =
      HiddenReason._(0, _omitEnumNames ? '' : 'HIDDEN_REASON_UNSPECIFIED');

  /// Enough different members reported it.
  static const HiddenReason HIDDEN_REASON_REPORTS =
      HiddenReason._(1, _omitEnumNames ? '' : 'HIDDEN_REASON_REPORTS');

  /// It contains one of the community's muted words.
  static const HiddenReason HIDDEN_REASON_MUTED_WORD =
      HiddenReason._(2, _omitEnumNames ? '' : 'HIDDEN_REASON_MUTED_WORD');

  static const $core.List<HiddenReason> values = <HiddenReason>[
    HIDDEN_REASON_UNSPECIFIED,
    HIDDEN_REASON_REPORTS,
    HIDDEN_REASON_MUTED_WORD,
  ];

  static final $core.List<HiddenReason?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static HiddenReason? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const HiddenReason._(super.value, super.name);
}

/// What a moderation log entry records.
class ModerationAction extends $pb.ProtobufEnum {
  static const ModerationAction MODERATION_ACTION_UNSPECIFIED =
      ModerationAction._(
          0, _omitEnumNames ? '' : 'MODERATION_ACTION_UNSPECIFIED');
  static const ModerationAction MODERATION_ACTION_MEMBER_REMOVED =
      ModerationAction._(
          1, _omitEnumNames ? '' : 'MODERATION_ACTION_MEMBER_REMOVED');
  static const ModerationAction MODERATION_ACTION_MEMBER_BANNED =
      ModerationAction._(
          2, _omitEnumNames ? '' : 'MODERATION_ACTION_MEMBER_BANNED');
  static const ModerationAction MODERATION_ACTION_MEMBER_UNBANNED =
      ModerationAction._(
          3, _omitEnumNames ? '' : 'MODERATION_ACTION_MEMBER_UNBANNED');
  static const ModerationAction MODERATION_ACTION_MEMBER_TIMED_OUT =
      ModerationAction._(
          4, _omitEnumNames ? '' : 'MODERATION_ACTION_MEMBER_TIMED_OUT');
  static const ModerationAction MODERATION_ACTION_TIMEOUT_CLEARED =
      ModerationAction._(
          5, _omitEnumNames ? '' : 'MODERATION_ACTION_TIMEOUT_CLEARED');

  /// details: `from`, `to` (role names).
  static const ModerationAction MODERATION_ACTION_ROLE_CHANGED =
      ModerationAction._(
          6, _omitEnumNames ? '' : 'MODERATION_ACTION_ROLE_CHANGED');
  static const ModerationAction MODERATION_ACTION_OWNERSHIP_TRANSFERRED =
      ModerationAction._(
          7, _omitEnumNames ? '' : 'MODERATION_ACTION_OWNERSHIP_TRANSFERRED');
  static const ModerationAction MODERATION_ACTION_JOIN_REQUEST_APPROVED =
      ModerationAction._(
          8, _omitEnumNames ? '' : 'MODERATION_ACTION_JOIN_REQUEST_APPROVED');
  static const ModerationAction MODERATION_ACTION_JOIN_REQUEST_DECLINED =
      ModerationAction._(
          9, _omitEnumNames ? '' : 'MODERATION_ACTION_JOIN_REQUEST_DECLINED');

  /// A moderator deleted someone else's thread.
  static const ModerationAction MODERATION_ACTION_THREAD_DELETED =
      ModerationAction._(
          10, _omitEnumNames ? '' : 'MODERATION_ACTION_THREAD_DELETED');

  /// A moderator deleted someone else's reply.
  static const ModerationAction MODERATION_ACTION_REPLY_DELETED =
      ModerationAction._(
          11, _omitEnumNames ? '' : 'MODERATION_ACTION_REPLY_DELETED');

  /// A post was hidden automatically; details: `cause` (`reports` or
  /// `muted_word`), `reports`.
  static const ModerationAction MODERATION_ACTION_POST_HIDDEN =
      ModerationAction._(
          12, _omitEnumNames ? '' : 'MODERATION_ACTION_POST_HIDDEN');

  /// A hidden post went back into public view after review.
  static const ModerationAction MODERATION_ACTION_POST_RESTORED =
      ModerationAction._(
          13, _omitEnumNames ? '' : 'MODERATION_ACTION_POST_RESTORED');

  /// A hidden post was removed after review.
  static const ModerationAction MODERATION_ACTION_POST_REMOVED =
      ModerationAction._(
          14, _omitEnumNames ? '' : 'MODERATION_ACTION_POST_REMOVED');
  static const ModerationAction MODERATION_ACTION_THREAD_PINNED =
      ModerationAction._(
          15, _omitEnumNames ? '' : 'MODERATION_ACTION_THREAD_PINNED');
  static const ModerationAction MODERATION_ACTION_THREAD_UNPINNED =
      ModerationAction._(
          16, _omitEnumNames ? '' : 'MODERATION_ACTION_THREAD_UNPINNED');
  static const ModerationAction MODERATION_ACTION_THREAD_LOCKED =
      ModerationAction._(
          17, _omitEnumNames ? '' : 'MODERATION_ACTION_THREAD_LOCKED');
  static const ModerationAction MODERATION_ACTION_THREAD_UNLOCKED =
      ModerationAction._(
          18, _omitEnumNames ? '' : 'MODERATION_ACTION_THREAD_UNLOCKED');
  static const ModerationAction MODERATION_ACTION_ANNOUNCEMENT_SET =
      ModerationAction._(
          19, _omitEnumNames ? '' : 'MODERATION_ACTION_ANNOUNCEMENT_SET');
  static const ModerationAction MODERATION_ACTION_ANNOUNCEMENT_CLEARED =
      ModerationAction._(
          20, _omitEnumNames ? '' : 'MODERATION_ACTION_ANNOUNCEMENT_CLEARED');

  /// Someone looked up the author of an anonymous post.
  static const ModerationAction MODERATION_ACTION_AUTHOR_REVEALED =
      ModerationAction._(
          21, _omitEnumNames ? '' : 'MODERATION_ACTION_AUTHOR_REVEALED');
  static const ModerationAction MODERATION_ACTION_SAFETY_SETTINGS_CHANGED =
      ModerationAction._(22,
          _omitEnumNames ? '' : 'MODERATION_ACTION_SAFETY_SETTINGS_CHANGED');

  /// details: `seconds`.
  static const ModerationAction MODERATION_ACTION_SLOW_MODE_CHANGED =
      ModerationAction._(
          23, _omitEnumNames ? '' : 'MODERATION_ACTION_SLOW_MODE_CHANGED');
  static const ModerationAction MODERATION_ACTION_CHANNEL_CREATED =
      ModerationAction._(
          24, _omitEnumNames ? '' : 'MODERATION_ACTION_CHANNEL_CREATED');
  static const ModerationAction MODERATION_ACTION_CHANNEL_UPDATED =
      ModerationAction._(
          25, _omitEnumNames ? '' : 'MODERATION_ACTION_CHANNEL_UPDATED');
  static const ModerationAction MODERATION_ACTION_CHANNEL_DELETED =
      ModerationAction._(
          26, _omitEnumNames ? '' : 'MODERATION_ACTION_CHANNEL_DELETED');
  static const ModerationAction MODERATION_ACTION_COMMUNITY_UPDATED =
      ModerationAction._(
          27, _omitEnumNames ? '' : 'MODERATION_ACTION_COMMUNITY_UPDATED');

  /// Site moderation took content down (a thread, a reply or an event).
  static const ModerationAction MODERATION_ACTION_CONTENT_TAKEN_DOWN =
      ModerationAction._(
          28, _omitEnumNames ? '' : 'MODERATION_ACTION_CONTENT_TAKEN_DOWN');

  /// A moderator removed or cancelled someone else's event.
  static const ModerationAction MODERATION_ACTION_EVENT_REMOVED =
      ModerationAction._(
          29, _omitEnumNames ? '' : 'MODERATION_ACTION_EVENT_REMOVED');
  static const ModerationAction MODERATION_ACTION_INVITE_REVOKED =
      ModerationAction._(
          30, _omitEnumNames ? '' : 'MODERATION_ACTION_INVITE_REVOKED');

  static const $core.List<ModerationAction> values = <ModerationAction>[
    MODERATION_ACTION_UNSPECIFIED,
    MODERATION_ACTION_MEMBER_REMOVED,
    MODERATION_ACTION_MEMBER_BANNED,
    MODERATION_ACTION_MEMBER_UNBANNED,
    MODERATION_ACTION_MEMBER_TIMED_OUT,
    MODERATION_ACTION_TIMEOUT_CLEARED,
    MODERATION_ACTION_ROLE_CHANGED,
    MODERATION_ACTION_OWNERSHIP_TRANSFERRED,
    MODERATION_ACTION_JOIN_REQUEST_APPROVED,
    MODERATION_ACTION_JOIN_REQUEST_DECLINED,
    MODERATION_ACTION_THREAD_DELETED,
    MODERATION_ACTION_REPLY_DELETED,
    MODERATION_ACTION_POST_HIDDEN,
    MODERATION_ACTION_POST_RESTORED,
    MODERATION_ACTION_POST_REMOVED,
    MODERATION_ACTION_THREAD_PINNED,
    MODERATION_ACTION_THREAD_UNPINNED,
    MODERATION_ACTION_THREAD_LOCKED,
    MODERATION_ACTION_THREAD_UNLOCKED,
    MODERATION_ACTION_ANNOUNCEMENT_SET,
    MODERATION_ACTION_ANNOUNCEMENT_CLEARED,
    MODERATION_ACTION_AUTHOR_REVEALED,
    MODERATION_ACTION_SAFETY_SETTINGS_CHANGED,
    MODERATION_ACTION_SLOW_MODE_CHANGED,
    MODERATION_ACTION_CHANNEL_CREATED,
    MODERATION_ACTION_CHANNEL_UPDATED,
    MODERATION_ACTION_CHANNEL_DELETED,
    MODERATION_ACTION_COMMUNITY_UPDATED,
    MODERATION_ACTION_CONTENT_TAKEN_DOWN,
    MODERATION_ACTION_EVENT_REMOVED,
    MODERATION_ACTION_INVITE_REVOKED,
  ];

  static final $core.List<ModerationAction?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 30);
  static ModerationAction? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ModerationAction._(super.value, super.name);
}

/// A decision about a hidden post.
class ReviewDecision extends $pb.ProtobufEnum {
  static const ReviewDecision REVIEW_DECISION_UNSPECIFIED =
      ReviewDecision._(0, _omitEnumNames ? '' : 'REVIEW_DECISION_UNSPECIFIED');
  static const ReviewDecision REVIEW_DECISION_RESTORE =
      ReviewDecision._(1, _omitEnumNames ? '' : 'REVIEW_DECISION_RESTORE');
  static const ReviewDecision REVIEW_DECISION_REMOVE =
      ReviewDecision._(2, _omitEnumNames ? '' : 'REVIEW_DECISION_REMOVE');

  static const $core.List<ReviewDecision> values = <ReviewDecision>[
    REVIEW_DECISION_UNSPECIFIED,
    REVIEW_DECISION_RESTORE,
    REVIEW_DECISION_REMOVE,
  ];

  static final $core.List<ReviewDecision?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static ReviewDecision? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ReviewDecision._(super.value, super.name);
}

/// An answer to an event.
class RsvpAnswer extends $pb.ProtobufEnum {
  static const RsvpAnswer RSVP_ANSWER_UNSPECIFIED =
      RsvpAnswer._(0, _omitEnumNames ? '' : 'RSVP_ANSWER_UNSPECIFIED');
  static const RsvpAnswer RSVP_ANSWER_GOING =
      RsvpAnswer._(1, _omitEnumNames ? '' : 'RSVP_ANSWER_GOING');
  static const RsvpAnswer RSVP_ANSWER_INTERESTED =
      RsvpAnswer._(2, _omitEnumNames ? '' : 'RSVP_ANSWER_INTERESTED');
  static const RsvpAnswer RSVP_ANSWER_NOT_GOING =
      RsvpAnswer._(3, _omitEnumNames ? '' : 'RSVP_ANSWER_NOT_GOING');

  static const $core.List<RsvpAnswer> values = <RsvpAnswer>[
    RSVP_ANSWER_UNSPECIFIED,
    RSVP_ANSWER_GOING,
    RSVP_ANSWER_INTERESTED,
    RSVP_ANSWER_NOT_GOING,
  ];

  static final $core.List<RsvpAnswer?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static RsvpAnswer? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const RsvpAnswer._(super.value, super.name);
}

/// Where a member stands with an event.
class AttendanceStatus extends $pb.ProtobufEnum {
  static const AttendanceStatus ATTENDANCE_STATUS_UNSPECIFIED =
      AttendanceStatus._(
          0, _omitEnumNames ? '' : 'ATTENDANCE_STATUS_UNSPECIFIED');
  static const AttendanceStatus ATTENDANCE_STATUS_GOING =
      AttendanceStatus._(1, _omitEnumNames ? '' : 'ATTENDANCE_STATUS_GOING');

  /// Wants to go; the event is full.
  static const AttendanceStatus ATTENDANCE_STATUS_WAITLISTED =
      AttendanceStatus._(
          2, _omitEnumNames ? '' : 'ATTENDANCE_STATUS_WAITLISTED');
  static const AttendanceStatus ATTENDANCE_STATUS_INTERESTED =
      AttendanceStatus._(
          3, _omitEnumNames ? '' : 'ATTENDANCE_STATUS_INTERESTED');
  static const AttendanceStatus ATTENDANCE_STATUS_NOT_GOING =
      AttendanceStatus._(
          4, _omitEnumNames ? '' : 'ATTENDANCE_STATUS_NOT_GOING');

  static const $core.List<AttendanceStatus> values = <AttendanceStatus>[
    ATTENDANCE_STATUS_UNSPECIFIED,
    ATTENDANCE_STATUS_GOING,
    ATTENDANCE_STATUS_WAITLISTED,
    ATTENDANCE_STATUS_INTERESTED,
    ATTENDANCE_STATUS_NOT_GOING,
  ];

  static final $core.List<AttendanceStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static AttendanceStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AttendanceStatus._(super.value, super.name);
}

/// Order of the directory.
class DirectorySort extends $pb.ProtobufEnum {
  static const DirectorySort DIRECTORY_SORT_UNSPECIFIED =
      DirectorySort._(0, _omitEnumNames ? '' : 'DIRECTORY_SORT_UNSPECIFIED');

  /// Most members first. The default.
  static const DirectorySort DIRECTORY_SORT_MEMBERS =
      DirectorySort._(1, _omitEnumNames ? '' : 'DIRECTORY_SORT_MEMBERS');

  /// Newest first.
  static const DirectorySort DIRECTORY_SORT_NEW =
      DirectorySort._(2, _omitEnumNames ? '' : 'DIRECTORY_SORT_NEW');

  /// Most recently active first.
  static const DirectorySort DIRECTORY_SORT_ACTIVE =
      DirectorySort._(3, _omitEnumNames ? '' : 'DIRECTORY_SORT_ACTIVE');

  static const $core.List<DirectorySort> values = <DirectorySort>[
    DIRECTORY_SORT_UNSPECIFIED,
    DIRECTORY_SORT_MEMBERS,
    DIRECTORY_SORT_NEW,
    DIRECTORY_SORT_ACTIVE,
  ];

  static final $core.List<DirectorySort?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static DirectorySort? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const DirectorySort._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
