import { describe, expect, it } from "vitest";
import { withoutFormFields } from "./form-in-address";

const at = (address: string) => withoutFormFields(new URL(address, "https://tokuly.example"));

describe("withoutFormFields", () => {
  it("drops everything typed into a sign-in form and keeps what the page reads", () => {
    expect(at("/login?identifier=mio&password=secret&totpCode=")).toBe("/login");
    expect(at("/login?redirect=%2Fq%2Fmio%3Fx%3D1&password=secret&add=true")).toBe(
      "/login?redirect=%2Fq%2Fmio%3Fx%3D1&add=true",
    );
    expect(at("/signup?invite=ABC&email=a%40b.example&birthdate=2000-04-02&password=x")).toBe(
      "/signup?invite=ABC",
    );
    expect(at("/reset-password?token=t&newPassword=secret")).toBe("/reset-password?token=t");
  });

  it("knows the page with a slash at its end, and a name written in escapes", () => {
    expect(at("/login/?p%61ssword=secret")).toBe("/login/");
  });

  it("drops every copy of a name given twice", () => {
    expect(at("/login?password=a&password=b")).toBe("/login");
  });

  it("drops a secret from the address of any other page, and only that", () => {
    expect(at("/settings/account?currentPassword=a&newPassword=b&tab=1")).toBe(
      "/settings/account?tab=1",
    );
  });

  it("leaves an address without any of it alone", () => {
    expect(at("/login")).toBeUndefined();
    expect(at("/login?redirect=%2Fmap&add=true")).toBeUndefined();
    expect(at("/reset-password?token=t")).toBeUndefined();
    expect(at("/oauth/authorize?client_id=a&code_challenge=b&state=c")).toBeUndefined();
    expect(at("/search?q=password")).toBeUndefined();
  });

  it("never leads to another site", () => {
    expect(at("https://tokuly.example//evil.example/?password=a")).toBe("/evil.example/");
  });
});
