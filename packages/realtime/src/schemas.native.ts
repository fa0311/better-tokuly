/**
 * The schema of each domain's event on the phone (Metro takes this file in place of `./schemas.ts`).
 * The app is one bundle that holds the whole generated API already: there is nothing to load later,
 * and so no load that can fail and lose an event.
 */
import * as api from "@tokuly/api";
import type { SCHEMAS as Chunks } from "./schemas.js";

export const SCHEMAS = {
  geo: () => api.geo.GeoEventSchema,
  social: () => api.social.SocialEventSchema,
  chat: () => api.chat.ChatEventSchema,
  notify: () => api.notify.NotifyEventSchema,
  live: () => api.live.LiveEventSchema,
  video: () => api.video.VideoEventSchema,
  notes: () => api.notes.NotesEventSchema,
  media: () => api.media.MediaEventSchema,
  wallet: () => api.wallet.WalletEventSchema,
  engagement: () => api.engagement.EngagementEventSchema,
  quest: () => api.quest.QuestEventSchema,
  plans: () => api.plans.PlansEventSchema,
  school: () => api.school.SchoolEventSchema,
  spaces: () => api.spaces.SpacesEventSchema,
  community: () => api.community.CommunityEventSchema,
  ask: () => api.ask.AskEventSchema,
  emoji: () => api.emoji.EmojiEventSchema,
  moments: () => api.moments.MomentsEventSchema,
  feed: () => api.feed.FeedEventSchema,
} satisfies {
  [Case in keyof typeof Chunks]: () => Awaited<ReturnType<(typeof Chunks)[Case]>>;
};
