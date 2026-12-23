import { describe, expect, it } from "vitest";
import { signUpProblems } from "./sign-up";

const TODAY = "2026-12-23";
const good = {
  displayName: "はる",
  handle: "haru",
  email: "haru@example.com",
  password: "correct horse battery",
  birthdate: "2009-04-01",
  acceptTerms: true,
};

describe("signUpProblems", () => {
  it("lets a filled-in form through, whatever the age: that is the server's answer", () => {
    expect(signUpProblems(good, TODAY)).toEqual({});
    expect(signUpProblems({ ...good, birthdate: "2020-01-01" }, TODAY)).toEqual({});
  });

  it("names every field of an empty form at once", () => {
    const empty = { displayName: "", handle: "", email: "", password: "", birthdate: "" };
    expect(signUpProblems({ ...empty, acceptTerms: false }, TODAY)).toEqual({
      displayName: "DISPLAY_NAME_INVALID",
      handle: "HANDLE_INVALID",
      email: "EMAIL_INVALID",
      password: "PASSWORD_TOO_SHORT",
      birthdate: "BIRTHDATE_INVALID",
      acceptTerms: "TERMS_REQUIRED",
    });
  });

  it("refuses a birthday that is no date, or not yet", () => {
    for (const birthdate of ["20000402", "2000/4/2", "2026-12-24", "1899-12-31"])
      expect(signUpProblems({ ...good, birthdate }, TODAY)).toEqual({
        birthdate: "BIRTHDATE_INVALID",
      });
  });
});
