/**
 * The kinds of places people are together in, in their order everywhere, as addresses
 * (`/spaces?kind=`), chips and words (`spaces:together.kinds`) name them. Apart from
 * `together.ts`, so that an address can be read without the API's messages.
 */
export const TOGETHER_IDS = ["room", "hangout", "study", "party", "call"] as const;

export type TogetherKindId = (typeof TOGETHER_IDS)[number];

/** What the one form starts: everything but a group's call, which its group starts with one press. */
export const START_IDS = ["room", "hangout", "study", "party"] as const;

export type StartKind = (typeof START_IDS)[number];

/** What a group starts with everyone in it: its voice room is there already. */
export const FROM_GROUP = ["party", "study"] as const satisfies readonly StartKind[];

/** What to start where a list is narrowed to `kind`: that, or a room. */
export const startOf = (kind: TogetherKindId | undefined): StartKind =>
  START_IDS.find((id) => id === kind) ?? "room";

export const isTogetherKind = (value: unknown): value is TogetherKindId =>
  TOGETHER_IDS.some((id) => id === value);
