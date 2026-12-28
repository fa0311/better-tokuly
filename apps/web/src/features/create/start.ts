import type { common } from "@tokuly/api";
import type { StartKind } from "@tokuly/core/spaces/kinds";
import type { PartyOf } from "#/features/video/party/party-form";
import { useCreate } from "./store";

/** What the one form that starts being together opens with (`StartTogether`). */
export interface Starting {
  /** What is chosen already; it can still be changed. */
  kind: StartKind;
  /** A room is planned rather than opened now. */
  later?: boolean;
  /** Who is asked along already. */
  invited?: common.UserSummary[];
  /** The video the form was opened beside. */
  party?: PartyOf;
}

/** Opens the form over the page, wherever that is. */
export const startTogether = (starting: Starting) => useCreate.setState({ starting });
