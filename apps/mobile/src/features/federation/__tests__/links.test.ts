import { targetOf } from "#/features/notifications/target";

describe("the addresses of accounts elsewhere", () => {
  it("open the app's screen from a notification, whatever the server is called", () => {
    for (const address of ["@bob@new.example", "@bob@xn--w8j2f.com", "@bob@new.example:8443"])
      expect(targetOf(`/fediverse/${address}`)).toEqual({
        type: "screen",
        href: `/fediverse/${address}`,
      });
  });

  it("open moving one's account in the app's own screen", () => {
    expect(targetOf("/settings/move")).toEqual({ type: "screen", href: "/settings/move" });
  });
});
