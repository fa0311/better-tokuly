import { realtime as rt, toMillis } from "@tokuly/api";
import { noteServerTime } from "@tokuly/core/server/clock";
import { RealtimeClient } from "@tokuly/realtime";
import { addNetworkStateListener } from "expo-network";
import { AppState } from "react-native";
import { api, versionGate } from "#/lib/api";
import { appVersion, deviceId, platform } from "#/platform/device";

let client: RealtimeClient | null = null;
let device = "";

/** The app's single realtime connection (WebSocket: React Native has no WebTransport). */
export function realtime(): RealtimeClient {
  if (!client) {
    client = new RealtimeClient({
      async getEndpoints() {
        const endpoints = await api().service(rt.RealtimeService).getEndpoints({});
        return {
          webtransportUrl: endpoints.webtransportUrl,
          webtransportCertHashes: endpoints.webtransportCertHashes,
          websocketUrl: endpoints.websocketUrl,
        };
      },
      getAccessToken: () => api().session.accessToken(),
      refreshAccessToken: () => api().session.refresh(),
      platform,
      appVersion,
      deviceId: device,
      webTransport: false,
    });
    client.onVersionMismatch((mismatch) => versionGate.close(mismatch));
    // First of all that listen: whoever reacts to a welcome asks what time it is.
    client.onFrame(({ body }) => {
      if (body.case === "welcome" || body.case === "pong")
        noteServerTime(toMillis(body.value.serverTime));
    });
    // Before anybody draws what an event brought: whoever it names is held as they are now.
    client.onFrame(({ body, schema }) => {
      if (body.value && schema) api().tell(body.value, schema);
    });
    client.setForeground(AppState.currentState === "active");
  }
  return client;
}

/** Learns the install's ID before the first connection (it is read from secure storage). */
export async function prepareRealtime(): Promise<void> {
  device = await deviceId();
}

/** Closes the connection of the account that was active; the next `realtime()` is a new one. */
export function resetRealtime(): void {
  client?.stop();
  client = null;
}

AppState.addEventListener("change", (state) => client?.setForeground(state === "active"));

let networkDown = false;
addNetworkStateListener((state) => {
  if (state.isConnected === false) {
    networkDown = true;
    return;
  }
  if (!networkDown) return;
  networkDown = false;
  client?.networkRestored();
});
