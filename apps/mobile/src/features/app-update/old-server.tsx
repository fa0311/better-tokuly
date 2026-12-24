import { useQueryClient } from "@tanstack/react-query";
import { checkServer } from "@tokuly/api";
import { ownName } from "@tokuly/core/hosts";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { toast } from "#/components/toast";
import { api, versionGate } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";
import { realtime } from "#/lib/realtime";
import { Blocked } from "./blocked";

/**
 * The server is older than the app (a server of somebody's own, not updated yet): says which one,
 * and asks it again when the person wants to know. What was on screen is still under it.
 */
export function OldServer({ otherServer }: { otherServer: React.ReactNode }) {
  const { t } = useTranslation("common");
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState(false);

  async function askAgain() {
    setAsking(true);
    const check = await checkServer(SERVER_URL);
    setAsking(false);
    if (check !== "ok") {
      toast(
        t(check === "unreachable" || check === "notTokuly" ? "errors:network" : `errors:${check}`),
      );
      // It went past the app meanwhile: now it is the app that has to be updated.
      if (check === "CLIENT_OUTDATED") versionGate.close(check);
      return;
    }
    versionGate.open();
    const { session } = api();
    // A start it refused left nobody signed in, with the token kept.
    if (session.state.status === "signedOut" && session.state.resumable) await session.refresh();
    if (session.state.status === "signedIn") realtime().start();
    void queryClient.invalidateQueries();
  }

  return (
    <Blocked
      testID="server-update-required"
      title={t("version.oldServerTitle")}
      body={t("version.oldServerAppBody", { server: ownName(new URL(SERVER_URL).host) })}
    >
      <Button testID="server-retry" size="lg" block loading={asking} onPress={askAgain}>
        {t("version.retry")}
      </Button>
      {otherServer}
    </Blocked>
  );
}
