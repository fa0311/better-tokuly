import { useHoldPage } from "#/lib/use-hold-page";
import { LeaveQuestionDialog } from "./leave-question";
import { useVoice } from "./session";

/** Runs while someone is signed in: keeps the page while they talk, and asks before one room is left for another. */
export default function VoiceBackground() {
  // A reload would put the person out of the room.
  useHoldPage(useVoice((state) => state.active !== null));
  return <LeaveQuestionDialog />;
}
