import { create } from "@bufbuild/protobuf";
import { live } from "@tokuly/api";

const { ChatAudience, LinkPolicy } = live;

/** Slow mode choices in seconds; `chatSettings.slow.<key>` names them. */
export const SLOW_MODES = [
  { seconds: 0, key: "off" },
  { seconds: 5, key: "s5" },
  { seconds: 10, key: "s10" },
  { seconds: 30, key: "s30" },
  { seconds: 60, key: "s60" },
  { seconds: 300, key: "s300" },
] as const;

/** Who may write in a stream's chat; `chatSettings.audiences.<key>` and `<key>Hint` say it. */
export const CHAT_AUDIENCES = [
  { value: ChatAudience.EVERYONE, key: "everyone" },
  { value: ChatAudience.MEMBERS, key: "members" },
  { value: ChatAudience.SUBSCRIBERS, key: "subscribers" },
] as const;

/** The rules a new stream's chat starts with. */
export function defaultChatSettings(): live.ChatSettings {
  return create(live.ChatSettingsSchema, {
    enabled: true,
    audience: ChatAudience.EVERYONE,
    linkPolicy: LinkPolicy.ALLOW,
    stampsEnabled: true,
  });
}
