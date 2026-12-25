import type { DescMessage, Message } from "@bufbuild/protobuf";

/** A field below which a wanted message can be, and how its value is read. */
interface Way {
  field: string;
  /** The field is a case of this `oneof`: the message holds `{ case, value }` under its name. */
  oneof?: string;
  many?: "list" | "map";
  schema: DescMessage;
}

/**
 * Finds every message of the types `wanted` in a message of any type, at any depth (in a list, a map
 * or a `oneof` too), by the schemas `protoc-gen-es` generated. What is found is not looked into.
 *
 * protobuf-es has no visitor of its own; its reflection (`reflect()`) wraps every message and copies
 * every list it passes. Here the schema is asked once per type which fields lead to a wanted
 * one, and only those are read, so an answer that can hold none costs a lookup.
 */
export function nestedMessages(
  wanted: readonly DescMessage[],
): (schema: DescMessage, message: Message, found: (message: Message) => void) => void {
  const names = new Set(wanted.map(({ typeName }) => typeName));
  /** By type: whether it is a wanted one or has one below. */
  const leads = new Map<string, boolean>();
  const ways = new Map<string, Way[]>();

  function leadsToWanted(schema: DescMessage): boolean {
    const known = leads.get(schema.typeName);
    if (known !== undefined) return known;
    // Types hold each other in circles (a note quotes a note): each is looked at once.
    const seen = new Map([[schema.typeName, schema]]);
    for (const { typeName, fields } of seen.values()) {
      if (names.has(typeName) || leads.get(typeName)) {
        leads.set(schema.typeName, true);
        return true;
      }
      for (const { message } of fields) if (message) seen.set(message.typeName, message);
    }
    for (const typeName of seen.keys()) leads.set(typeName, false);
    return false;
  }

  function waysOf(schema: DescMessage): Way[] {
    let of = ways.get(schema.typeName);
    if (!of) {
      of = schema.fields.flatMap((field) =>
        field.message && leadsToWanted(field.message)
          ? {
              field: field.localName,
              oneof: field.oneof?.localName,
              many: field.fieldKind === "message" ? undefined : field.fieldKind,
              schema: field.message,
            }
          : [],
      );
      ways.set(schema.typeName, of);
    }
    return of;
  }

  return function visit(schema, message, found) {
    if (names.has(schema.typeName)) return found(message);
    const values = message as unknown as Record<string, unknown>;
    for (const { field, oneof, many, schema: below } of waysOf(schema)) {
      if (oneof) {
        const chosen = values[oneof] as { case?: string; value?: Message };
        if (chosen.case === field && chosen.value) visit(below, chosen.value, found);
        continue;
      }
      const value = values[field];
      if (!value) continue;
      if (many)
        for (const each of many === "list" ? (value as Message[]) : Object.values(value))
          visit(below, each, found);
      else visit(below, value as Message, found);
    }
  };
}
