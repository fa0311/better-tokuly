import type { SignOutCleanup } from "#/seams/sign-out";
import { useVoice, voice } from "./session";

/** The room or call the account is in ends with it, and the next person hears nothing of it. */
export default {
  forget() {
    void voice.leave({ wayBack: false });
    useVoice.setState({ exit: null });
  },
} satisfies SignOutCleanup;
