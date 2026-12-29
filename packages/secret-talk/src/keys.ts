import { DEVICE } from "./store";

/** What each entry of a store is called. */
export const K = {
  device: DEVICE,
  keyPackage: (id: string) => `kp/${id}`,
  group: (conversationId: string) => `group/${conversationId}`,
  pending: (conversationId: string) => `pending/${conversationId}`,
  outgoing: (conversationId: string, clientId: string) => `out/${conversationId}/${clientId}`,
  plain: (conversationId: string, messageId = "") => `plain/${conversationId}/${messageId}`,
  /** A file of a message, encrypted as it was sent. */
  file: (conversationId: string, messageId: string, assetId = "") =>
    `file/${conversationId}/${messageId}/${assetId}`,
  /** Messages on their way (`./waiting`), of every talk. */
  allWaiting: "waiting/",
  waiting: (conversationId: string, clientId = "") => `waiting/${conversationId}/${clientId}`,
  key: (deviceId: string) => `keys/${deviceId}`,
  devices: (conversationId: string) => `devices/${conversationId}`,
  /** Up to which number this device dropped what was unsent. */
  unsent: (conversationId: string) => `unsent/${conversationId}`,
};
