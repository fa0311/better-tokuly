import { expect, it } from "vitest";
import { type AudienceOffer, audienceOf, offeredAudiences } from "./index";

const OFFER: AudienceOffer<number> = { private: 5, chosen: 9, friends: 4, public: 1 };

it("offers what the place offers, from the widest to the narrowest", () => {
  expect(offeredAudiences(OFFER)).toEqual(["public", "friends", "chosen", "private"]);
});

it("reads a value the place does not offer as its narrowest choice", () => {
  expect(audienceOf(OFFER, 4)).toBe("friends");
  expect(audienceOf(OFFER, 7)).toBe("private");
  expect(audienceOf({ friends: 1, closeFriends: 2 }, 0)).toBe("closeFriends");
});
