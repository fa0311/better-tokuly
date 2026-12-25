import { chat, common, create } from "@tokuly/api";
import type { PersonaLook } from "../identity";
import type { Newest } from "../identity/held";
import type { Personas } from "./personas";

/**
 * A `Person` of a conversation: an account, or in an anonymous group a persona's ID alone, whose
 * look is held once (`./personas`). "Is this them?" is asked with `personId`; who is drawn or named
 * is asked of a `Who`, which answers with the look as it is now.
 */

/** Somebody as they are drawn: the account, or a persona's name with its look. */
export type Shown = common.UserSummary & { persona?: PersonaLook };

/** Who a person of one conversation is now. */
export type Who = (person: chat.Person | undefined) => Shown | undefined;

/** The ID somebody goes by: their account's, or their persona's. */
export function personId(person: chat.Person | undefined): string | undefined {
  return person?.who.value === undefined || typeof person.who.value === "string"
    ? person?.who.value
    : person.who.value.id;
}

/** The account of somebody who is shown as one. */
export const accountOf = (person: chat.Person | undefined): common.UserSummary | undefined =>
  person?.who.case === "account" ? person.who.value : undefined;

/** Somebody with an account, as a person of a conversation. */
export const accountPerson = (value: common.UserSummary): chat.Person =>
  create(chat.PersonSchema, { who: { case: "account", value } });

/** A persona, as a person of its conversation. */
export const personaPerson = (value: string): chat.Person =>
  create(chat.PersonSchema, { who: { case: "personaId", value } });

const drawn = new WeakMap<chat.Persona, Shown>();

function shownAs(persona: chat.Persona): Shown {
  let shown = drawn.get(persona);
  if (!shown) {
    const { id, name, emoji, color, deleted } = persona;
    shown = {
      ...create(common.UserSummarySchema, { id, displayName: name, deleted }),
      persona: { emoji, color },
    };
    drawn.set(persona, shown);
  }
  return shown;
}

const NONE: Personas = {};
const asGiven: Newest = (who) => who;

/**
 * Who is who by the looks held of a conversation (`personasQuery`) and, of accounts, by the newest
 * copy known (`useNewest` of the app).
 */
export function whoIs(held: Personas = NONE, newest: Newest = asGiven): Who {
  return (person) => {
    if (person?.who.case !== "personaId") {
      const user = accountOf(person);
      return user && (newest({ user }).user as common.UserSummary);
    }
    const persona = held[person.who.value];
    // Its look came with whatever named it; without one it is somebody, and nobody's name is said.
    return persona && shownAs(persona);
  };
}
