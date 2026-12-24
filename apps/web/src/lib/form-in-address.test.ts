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

  it("knows the page however its address is written, as the router does", () => {
    expect(at("/LOGIN?identifier=mio")).toBe("/LOGIN");
    expect(at("/%6Cogin?identifier=mio")).toBe("/%6Cogin");
    expect(at("/%zz?password=secret")).toBe("/%zz");
  });

  it("drops the fields of the settings that ask for a password", () => {
    expect(at("/settings/account?current=a&next=b")).toBe("/settings/account");
    expect(at("/settings/account?email=a%40b.example")).toBe("/settings/account");
    expect(at("/settings/security?code=123456")).toBe("/settings/security");
    // The page a signed-in device scans the code of: it reads it.
    expect(at("/settings/security/device?code=ABCD")).toBeUndefined();
  });

  it("drops every copy of a name given twice", () => {
    expect(at("/login?password=a&password=b")).toBe("/login");
  });

  it("drops a secret from the address of any other page, and only that", () => {
    expect(at("/search?q=mio&Password=a&NEWPASSWORD=b")).toBe("/search?q=mio");
    expect(at("/search?current=a&code=b&email=c")).toBeUndefined();
  });

  it("leaves an address without any of it alone", () => {
    expect(at("/login")).toBeUndefined();
    expect(at("/login?redirect=%2Fmap&add=true")).toBeUndefined();
    expect(at("/reset-password?token=t")).toBeUndefined();
    expect(at("/oauth/authorize?client_id=a&code_challenge=b&state=c")).toBeUndefined();
    expect(at("/search?q=password")).toBeUndefined();
  });

  it("knows the page behind slashes too many at its start", () => {
    expect(at("https://tokuly.example//login?identifier=mio&password=a&add=true")).toBe(
      "/login?add=true",
    );
  });

  it("drops what is typed inside the address to go on to, at any depth", () => {
    const on = (to: string) => `redirect=${encodeURIComponent(to)}`;
    expect(at(`/login?${on("/q/mio?password=a&x=1#top")}&add=true`)).toBe(
      `/login?${on("/q/mio?x=1#top")}&add=true`,
    );
    expect(at(`/signup?${on(`/login?identifier=mio&${on("/map?newPassword=a")}`)}`)).toBe(
      `/signup?${on(`/login?${on("/map")}`)}`,
    );
    expect(at(`/search?${on("https://evil.example/x?password=a")}`)).toBe(`/search?${on("/x")}`);
    expect(at(`/login?${on("/search?q=password")}`)).toBeUndefined();
    expect(at("/login?redirect=%2F%2F%3A%3A")).toBeUndefined();
  });

  it("never leads to another site", () => {
    expect(at("https://tokuly.example//evil.example/?password=a")).toBe("/evil.example/");
  });
});
