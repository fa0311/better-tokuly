import { chat, create } from "@tokuly/api";
import { expect, it } from "vitest";
import { account } from "../testing/person";
import { everybodyIn, hasMoreMembers } from "./contents";
import { personId } from "./person";

const page = (ids: string[]) =>
  create(chat.ListMembersResponseSchema, {
    members: ids.map((id) => ({ user: account(id, id) })),
  });

it("asks for the members only of a secret talk that brought some of them", () => {
  const talk = (kind: chat.ConversationKind, memberCount: number) =>
    create(chat.ConversationSchema, { kind, memberCount, members: [account("aoi", "aoi")] });
  expect(hasMoreMembers(talk(chat.ConversationKind.SECRET_GROUP, 2))).toBe(true);
  expect(hasMoreMembers(talk(chat.ConversationKind.SECRET_GROUP, 1))).toBe(false);
  expect(hasMoreMembers(talk(chat.ConversationKind.GROUP, 2))).toBe(false);
  expect(hasMoreMembers(undefined)).toBe(false);
});

it("knows everybody once, who came since the list was read too", () => {
  const people = everybodyIn(
    [account("aoi", "aoi"), account("new", "new")],
    [page(["aoi", "ren"]), page(["mio"])],
  );
  expect(people.map(personId)).toEqual(["aoi", "ren", "mio", "new"]);
});
