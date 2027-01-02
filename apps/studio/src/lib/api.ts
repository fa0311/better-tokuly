import {
  type Api,
  createApi,
  engagement,
  geo,
  identity,
  live,
  social,
  stamp,
  video,
} from "@tokuly/api";
import { serverClock } from "@tokuly/core/server/clock";
import { API_URL } from "./config";
import { refreshTokenStore } from "./desktop";
import { asNobody } from "./end-session";
import i18n from "./i18n";

/**
 * The studio's API: a native client, so the refresh token comes in the
 * answer body and goes to the keychain (`desktop.ts`), never into a cookie.
 * Requests carry no cookies at all: the webview's cookie jar is not where
 * this app keeps who it is.
 */
export const api: Api = createApi({
  baseUrl: API_URL,
  client: "desktop",
  refreshTokenStore,
  fetch: (input, init) => globalThis.fetch(input, { ...init, credentials: "omit" }),
  language: () => i18n.language,
  clock: serverClock,
  versionGate: asNobody.versionGate,
});

export const authClient = () => api.service(identity.AuthService);
export const channelClient = () => api.service(video.ChannelService);
export const streamClient = () => api.service(live.LiveStreamService);
export const chatClient = () => api.service(live.LiveChatService);
export const clipClient = () => api.service(live.ClipService);
export const videoClient = () => api.service(video.VideoService);
export const analyticsClient = () => api.service(live.LiveAnalyticsService);
export const overlayClient = () => api.service(live.OverlayService);
export const pollClient = () => api.service(live.LivePollService);
export const giftClient = () => api.service(live.LiveGiftService);
export const friendClient = () => api.service(social.FriendService);
export const profileClient = () => api.service(identity.ProfileService);
export const circleClient = () => api.service(social.CircleService);
export const accountClient = () => api.service(identity.AccountService);
export const locationClient = () => api.service(geo.LocationService);
export const engagementClient = () => api.service(engagement.EngagementService);
export const stampStoreClient = () => api.service(stamp.StampStoreService);
export const stampLibraryClient = () => api.service(stamp.StampLibraryService);
