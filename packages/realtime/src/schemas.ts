/**
 * Where a client finds the schema of each domain's event: here, for a browser, in a chunk of its
 * own that is loaded with the first event of that domain. The phone has them all in the app it
 * installed (`./schemas.native.ts`, which Metro takes in place of this file).
 * The imports are plain strings, so every bundler can follow them.
 */
export const SCHEMAS = {
  geo: () => import("@tokuly/api/gen/tokuly/geo/v1/geo_pb.js").then((f) => f.GeoEventSchema),
  social: () =>
    import("@tokuly/api/gen/tokuly/social/v1/social_pb.js").then((f) => f.SocialEventSchema),
  chat: () => import("@tokuly/api/gen/tokuly/chat/v1/chat_pb.js").then((f) => f.ChatEventSchema),
  notify: () =>
    import("@tokuly/api/gen/tokuly/notify/v1/notify_pb.js").then((f) => f.NotifyEventSchema),
  live: () => import("@tokuly/api/gen/tokuly/live/v1/live_pb.js").then((f) => f.LiveEventSchema),
  video: () =>
    import("@tokuly/api/gen/tokuly/video/v1/video_pb.js").then((f) => f.VideoEventSchema),
  notes: () =>
    import("@tokuly/api/gen/tokuly/notes/v1/notes_pb.js").then((f) => f.NotesEventSchema),
  media: () =>
    import("@tokuly/api/gen/tokuly/media/v1/media_pb.js").then((f) => f.MediaEventSchema),
  wallet: () =>
    import("@tokuly/api/gen/tokuly/wallet/v1/wallet_pb.js").then((f) => f.WalletEventSchema),
  engagement: () =>
    import("@tokuly/api/gen/tokuly/engagement/v1/engagement_pb.js").then(
      (f) => f.EngagementEventSchema,
    ),
  quest: () =>
    import("@tokuly/api/gen/tokuly/quest/v1/quest_pb.js").then((f) => f.QuestEventSchema),
  plans: () =>
    import("@tokuly/api/gen/tokuly/plans/v1/plans_pb.js").then((f) => f.PlansEventSchema),
  school: () =>
    import("@tokuly/api/gen/tokuly/school/v1/school_pb.js").then((f) => f.SchoolEventSchema),
  spaces: () =>
    import("@tokuly/api/gen/tokuly/spaces/v1/spaces_pb.js").then((f) => f.SpacesEventSchema),
  community: () =>
    import("@tokuly/api/gen/tokuly/community/v1/community_pb.js").then(
      (f) => f.CommunityEventSchema,
    ),
  ask: () => import("@tokuly/api/gen/tokuly/ask/v1/ask_pb.js").then((f) => f.AskEventSchema),
  emoji: () =>
    import("@tokuly/api/gen/tokuly/emoji/v1/emoji_pb.js").then((f) => f.EmojiEventSchema),
  moments: () =>
    import("@tokuly/api/gen/tokuly/moments/v1/moments_pb.js").then((f) => f.MomentsEventSchema),
  feed: () => import("@tokuly/api/gen/tokuly/feed/v1/feed_pb.js").then((f) => f.FeedEventSchema),
} as const;
