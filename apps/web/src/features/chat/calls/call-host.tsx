import { toMillis } from "@tokuly/api";
import { ringsFor } from "@tokuly/core/chat";
import { Suspense } from "react";
import { onDemand } from "#/components/on-demand";
import { useMe } from "#/stores/session";
import { useLive } from "../live";
import { useActiveCall } from "./session";

const IncomingCall = onDemand(() =>
  import("./incoming-call").then((module) => module.IncomingCall),
);
const CallScreen = onDemand(
  () => import("./call-screen").then((module) => module.CallScreen),
  "toast",
);

/**
 * Calls, wherever the person is in the app: the sheet that rings for an
 * incoming call and the screen of the call they are in. Mounted once for the
 * signed-in app.
 */
export function CallHost() {
  const myId = useMe()?.user?.id ?? "";
  const calls = useLive((state) => state.calls);
  const active = useActiveCall();
  // One call rings at a time: the one that started first.
  const ringing = Object.values(calls)
    .filter((call) => ringsFor(call, myId) && call.id !== active?.id)
    .sort((a, b) => toMillis(a.startedAt) - toMillis(b.startedAt))[0];

  // Read out as it comes. It is there before anything rings: an open sheet or dialog hides from the reader of the
  // screen what is beside it, but for the live regions it finds as it opens.
  const incoming = (
    <div aria-live="assertive">
      <Suspense fallback={null}>
        {ringing && <IncomingCall key={ringing.id} call={ringing} myId={myId} />}
      </Suspense>
    </div>
  );
  // The call's screen keeps everything outside it from being pressed: what rings then rings in it.
  const covered = active !== null && !active.minimized;
  return (
    <>
      {!covered && incoming}
      <Suspense fallback={null}>
        {active && <CallScreen active={active} incoming={covered && incoming} />}
      </Suspense>
    </>
  );
}
