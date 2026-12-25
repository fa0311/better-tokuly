import { FieldApi, FormApi } from "@tanstack/form-core";
import { Code, ConnectError } from "@tokuly/api";
import * as v from "valibot";
import { describe, expect, it, vi } from "vitest";
import {
  FORM_OPTIONS,
  isBroken,
  refusedField,
  refuseField,
  shownProblem,
  submitOnce,
  wrongFields,
} from ".";

const required = v.pipe(v.string(), v.nonEmpty("NAME_REQUIRED"));
const taken = new ConnectError("taken", Code.AlreadyExists, { "x-tokuly-error": "LAST_TAKEN" });

/** Two fields that have to be filled. */
function names(send: (value: { first: string; last: string }) => unknown = () => {}) {
  const form = new FormApi({
    ...FORM_OPTIONS,
    defaultValues: { first: "", last: "" },
    onSubmit: ({ value }) => send(value) as Promise<void>,
  });
  form.mount();
  const field = (name: "first" | "last") => {
    const api = new FieldApi({ form, name, validators: { onChange: required } });
    api.mount();
    return api;
  };
  return { form, first: field("first"), last: field("last") };
}

const plain = { live: false, tried: false };

describe("when a field says what is wrong", () => {
  it("waits until the field is left or a submit was tried, unless it is live", () => {
    const { first } = names();
    first.handleChange("a");
    first.handleChange("");
    expect(shownProblem(first.state.meta, plain)).toBeUndefined();
    expect(shownProblem(first.state.meta, { live: true, tried: false })).toBe("NAME_REQUIRED");
    expect(shownProblem(first.state.meta, { live: false, tried: true })).toBe("NAME_REQUIRED");
    first.handleBlur();
    expect(shownProblem(first.state.meta, plain)).toBe("NAME_REQUIRED");
  });
});

describe("a row added to a list", () => {
  /** A list of names, each of which has to be filled. */
  const list = () => {
    const form = new FormApi({ ...FORM_OPTIONS, defaultValues: { names: ["a", "b"] } });
    form.mount();
    const row = (index: number) => {
      const api = new FieldApi({
        form,
        name: `names[${index}]`,
        validators: { onChange: required },
      });
      api.mount();
      return api;
    };
    const shown = (index: number) =>
      shownProblem(form.getFieldMeta(`names[${index}]`)!, {
        live: false,
        tried: form.state.submissionAttempts > 0,
      });
    return { form, row, shown };
  };

  it("says nothing before it was left, whatever the rows around it say", async () => {
    const { form, row, shown } = list();
    row(0);
    const second = row(1);
    second.handleChange("");
    second.handleBlur();
    expect(shown(1)).toBe("NAME_REQUIRED");
    // A row between them: the blank one moves on with what is said of it.
    const inserted = form.insertFieldValue("names", 1, "");
    row(2);
    await inserted;
    expect(form.getFieldMeta("names[1]")?.isTouched).toBe(true);
    expect([shown(1), shown(2)]).toEqual([undefined, "NAME_REQUIRED"]);
    second.handleBlur();
    expect(shown(1)).toBe("NAME_REQUIRED");
  });

  it("nor in a form that stays after it was saved, which starts anew with `reset`", async () => {
    const { form, row, shown } = list();
    row(0);
    row(1);
    await submitOnce(form);
    form.reset(form.state.values);
    const pushed = form.pushFieldValue("names", "");
    row(2);
    await pushed;
    expect(shown(2)).toBeUndefined();
    await submitOnce(form);
    expect(shown(2)).toBe("NAME_REQUIRED");
  });
});

describe("a submit", () => {
  it("that breaks rules names every wrong field and sends nothing", async () => {
    const send = vi.fn();
    const { form } = names(send);
    expect(await submitOnce(form)).toBe(true);
    expect(send).not.toHaveBeenCalled();
    expect(wrongFields(form)).toEqual(["first", "last"]);
    expect(isBroken(form.state)).toBe(true);
  });

  it("is one however often it is pressed while it is on its way, and carries the first press", async () => {
    let answer = () => {};
    const send = vi.fn((_: object) => new Promise<void>((resolve) => (answer = resolve)));
    const { form, first, last } = names(send);
    first.handleChange("a");
    last.handleChange("b");
    const sent = submitOnce(form, { name: "last", value: "yes" });
    expect(await submitOnce(form, { name: "last", value: "no" })).toBe(false);
    await vi.waitFor(() => expect(send).toHaveBeenCalled());
    answer();
    expect(await sent).toBe(true);
    expect(send).toHaveBeenCalledExactlyOnceWith({ first: "a", last: "yes" });
    const again = submitOnce(form);
    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    answer();
    expect(await again).toBe(true);
  });
});

describe("a refusal of the server", () => {
  it("stays under its field until that field changes, and does not break the form", () => {
    const { form, first, last } = names();
    first.handleChange("a");
    last.handleChange("b");
    expect(refusedField(form, taken, { LAST_TAKEN: "last" })).toBe(true);
    expect(shownProblem(last.state.meta, plain)).toBe("LAST_TAKEN");
    expect(isBroken(form.state)).toBe(false);
    last.handleBlur();
    first.handleChange("c");
    expect(shownProblem(last.state.meta, plain)).toBe("LAST_TAKEN");
    last.handleChange("bb");
    expect(shownProblem(last.state.meta, plain)).toBeUndefined();
  });

  it("would go on a mere blur by form-core's own order (1.33.6), which is why it is kept", () => {
    const form = new FormApi({ defaultValues: { last: "b" } });
    form.mount();
    const last = new FieldApi({ form, name: "last", validators: { onChange: required } });
    last.mount();
    refuseField(form, "last", "LAST_TAKEN");
    last.handleBlur();
    expect(last.state.meta.errorMap.onServer).toBeUndefined();
  });

  it("is for the whole form when no field takes it, or the field is not there", () => {
    const { form } = names();
    expect(refusedField(form, taken, {})).toBe(false);
    expect(refusedField(form, new Error("offline"), { LAST_TAKEN: "last" })).toBe(false);
    const folded = new FormApi({ defaultValues: { last: "" } });
    folded.mount();
    expect(refusedField(folded, taken, { LAST_TAKEN: "last" })).toBe(false);
  });
});
