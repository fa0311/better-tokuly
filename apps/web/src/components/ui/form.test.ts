import { Code, ConnectError } from "@connectrpc/connect";
import { FieldApi, FormApi } from "@tanstack/react-form";
import { describe, expect, it } from "vitest";
import { refuseFields } from "./form";

describe("refuseFields", () => {
  const refusal = () =>
    new ConnectError("too many", Code.InvalidArgument, { "x-tokuly-error": "CAPACITY_INVALID" });

  it("puts the refusal under its field when the field is on screen", () => {
    const form = new FormApi({ defaultValues: { capacity: "10001" } });
    form.mount();
    new FieldApi({ form, name: "capacity", validators: { onChange: () => undefined } }).mount();
    expect(refuseFields(form, refusal(), { CAPACITY_INVALID: "capacity" })).toBeUndefined();
    expect(form.getFieldMeta("capacity")?.errorMap.onServer).toBe("CAPACITY_INVALID");
  });

  it("gives it back for the whole form when the field is folded away", () => {
    const form = new FormApi({ defaultValues: { capacity: "10001" } });
    form.mount();
    const unmount = new FieldApi({ form, name: "capacity" }).mount();
    unmount();
    expect(refuseFields(form, refusal(), { CAPACITY_INVALID: "capacity" })).toBeTruthy();
  });
});
