import { describe, expect, it } from "vitest";
import { CONTACTS_PER_CALL, contactCalls, contactEmail, contactEmails } from "./contacts";

describe("the address book as the server matches it", () => {
  it("hashes an address the way the server stored it: trimmed and lowercased", () => {
    expect(contactEmail("  Hana@Example.ORG ")).toBe("hana@example.org");
    expect(contactEmail("hana@とくりー.ゆき.com")).toBe("hana@xn--y8j6b9ett.xn--w8j2f.com");
  });

  it("leaves out what is not an email address", () => {
    expect(contactEmail("+81 90 1234 5678")).toBeNull();
    expect(contactEmail("hana@")).toBeNull();
    expect(contactEmail("")).toBeNull();
  });

  it("sends each address once, and no more than a search may", () => {
    expect(contactEmails(["a@x.jp", "A@x.jp ", "090", "b@x.jp"])).toEqual({
      emails: ["a@x.jp", "b@x.jp"],
      left: 0,
    });
    const many = Array.from({ length: CONTACTS_PER_CALL * 2 + 3 }, (_, at) => `p${at}@x.jp`);
    const { emails, left } = contactEmails(many);
    expect(emails).toHaveLength(CONTACTS_PER_CALL * 2);
    expect(left).toBe(3);
    expect(contactCalls(emails).map((call) => call.length)).toEqual([
      CONTACTS_PER_CALL,
      CONTACTS_PER_CALL,
    ]);
  });
});
