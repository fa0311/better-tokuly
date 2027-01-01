import {
  type Action,
  type Client,
  type PostKind,
  SUBJECT_ACTIONS,
  type SubjectKind,
  type Subjects,
} from "./subjects";
import type { ActionId } from "./vocabulary";

/** For the tests only: a thing of every kind, with everything it can have. */

const AT = { lat: 35.68, lng: 139.76 };
const POSTS: readonly PostKind[] = [
  "note",
  "short",
  "video",
  "stream",
  "story",
  "moment",
  "vlog",
  "question",
];

export const SAMPLES: { readonly [K in SubjectKind]: readonly Subjects[K][] } = {
  friend: [{ id: "u1", handle: "aoi", sosId: "x1" }],
  place: [{ id: "s1" }],
  point: [{ ...AT, name: "駅" }],
  me: [{}],
  start: [{}],
  post: POSTS.flatMap((kind) =>
    [false, true].map((channel) => ({
      kind,
      id: "0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b",
      onMap: true,
      placeId: "s1",
      author: { handle: "aoi", channel },
    })),
  ),
  plan: [{ id: "l1", at: AT }],
  community: [{ handle: "cats" }],
  group: [{ conversationId: "c1" }],
  gathering: [{ id: "g1", memberIds: ["u1", "u2"], at: { ...AT, name: "駅" } }],
  room: [{ id: "r1" }, { id: "k1", friendId: "u1" }],
  ownPin: [{}],
  media: [{ file: "/media/a.webp" }],
};

export interface Lead {
  subject: SubjectKind;
  action: ActionId;
  /** Where it leads, or `undefined` for one that is the app's own function. */
  path: string | undefined;
  /** The issue its target waits for in this app. */
  waits: number | undefined;
}

/** Every action of every sample as `client` has it, those that wait included. */
export function leads(client: Client): Lead[] {
  return (Object.keys(SUBJECT_ACTIONS) as SubjectKind[]).flatMap((kind) => leadsOf(kind, client));
}

function leadsOf<K extends SubjectKind>(kind: K, client: Client): Lead[] {
  const actions: readonly Action<K>[] = SUBJECT_ACTIONS[kind];
  return SAMPLES[kind].flatMap((subject: Subjects[K]) =>
    actions
      .filter((action) => action.fits?.(subject) !== false)
      .map((action) => ({
        subject: kind,
        action: action.id,
        path: action.path?.(subject),
        waits: (typeof action.waits === "function" ? action.waits(subject) : action.waits)?.[
          client
        ],
      })),
  );
}
