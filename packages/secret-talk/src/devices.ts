import type { chat, identity } from "@tokuly/api";
import type { ClientSource } from "@tokuly/core/query";
import type { TalkDevice } from "./state";

/**
 * What the server adds to the devices that read a talk (which they are comes from the group's keys):
 * when each came, and the sessions behind the viewer's own. Asked again when a device comes or goes.
 */
export const talkDevicesQuery = (
  talks: ClientSource<typeof chat.SecretTalkService>,
  account: ClientSource<typeof identity.AccountService>,
  conversationId: string,
  inGroup: readonly TalkDevice[],
) => ({
  queryKey: [
    "chat",
    "secret-devices",
    conversationId,
    inGroup.map((device) => device.deviceId).join(),
  ],
  staleTime: 0,
  queryFn: async () => {
    const [group, own, { sessions }] = await Promise.all([
      talks().getGroup({ conversationId }),
      talks().listDevices({}),
      account().listSessions({}),
    ]);
    return {
      since: new Map(group.devices.map((device) => [device.deviceId, device.createdAt])),
      own: new Map(
        own.devices.map((device) => [
          device.id,
          sessions.find((session) => session.id === device.sessionId),
        ]),
      ),
    };
  },
});
