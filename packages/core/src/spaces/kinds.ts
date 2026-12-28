/**
 * The kinds of places people are together in, in their order everywhere, as addresses
 * (`/spaces?kind=`), chips and words (`spaces:together.kinds`) name them. Apart from
 * `together.ts`, so that an address can be read without the API's messages.
 */
export const TOGETHER_IDS = ["room", "hangout", "study", "party", "call"] as const;

export type TogetherKindId = (typeof TOGETHER_IDS)[number];

export const isTogetherKind = (value: unknown): value is TogetherKindId =>
  TOGETHER_IDS.some((id) => id === value);
