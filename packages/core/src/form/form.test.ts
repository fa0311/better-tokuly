import { FieldApi, FormApi } from "@tanstack/form-core";
import { Code, ConnectError } from "@tokuly/api";
import * as v from "valibot";
import { describe, expect, it, vi } from "vitest";
import {
  asPressed,
  changedFrom,
  cutsOf,
  FORM_OPTIONS,
  goesOn,
  isBroken,
  isUnsaved,
  opensAgain,
  refusedField,
  refuseField,
  savedWhole,
  sentFields,
  shownProblem,
  submitOnce,
  withForm,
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

describe("a submit during a check", () => {
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  /** A handle that is asked about 20 ms after it was typed, or at once by a submit; the answer takes 50 ms. */
  const handle = () => {
    const sent: string[] = [];
    const form = new FormApi({
      ...FORM_OPTIONS,
      defaultValues: { handle: "" },
      onSubmit: asPressed(
        ({ value }: { value: { handle: string }; formApi: { store: object } }) =>
          void sent.push(value.handle),
      ),
    });
    form.mount();
    const field = new FieldApi({
      form,
      name: "handle",
      validators: {
        onChangeAsyncDebounceMs: 20,
        onChangeAsync: async ({ value }) => {
          await wait(50);
          return value === "taken" ? "TAKEN" : undefined;
        },
      },
    });
    field.mount();
    return { form, field, sent };
  };

  for (const [when, pause] of [
    ["before the submit has asked", () => Promise.resolve()],
    ["while the answer is on its way", () => wait(15)],
  ] as const) {
    it(`does not send what is typed ${when} until the next press`, async () => {
      const { form, field, sent } = handle();
      field.handleChange("haru");
      const done = submitOnce(form);
      await pause();
      field.handleChange("haruka");
      await done;
      expect(sent).toEqual([]);
      expect(form.state.isSubmitting).toBe(false);
      await submitOnce(form);
      expect(sent).toEqual(["haruka"]);
    });

    it(`sends what is typed ${when} once it was pressed again`, async () => {
      const { form, field, sent } = handle();
      field.handleChange("haru");
      const done = submitOnce(form);
      await pause();
      field.handleChange("haruka");
      expect(await submitOnce(form)).toBe(false);
      await done;
      expect(sent).toEqual(["haruka"]);
    });

    it(`says why not when what is typed ${when} is refused`, async () => {
      const { form, field, sent } = handle();
      field.handleChange("haru");
      const done = submitOnce(form);
      await pause();
      field.handleChange("taken");
      await done;
      expect(sent).toEqual([]);
      expect(field.state.meta.errors).toEqual(["TAKEN"]);
      expect(form.state.isSubmitting).toBe(false);
    });
  }

  it("sends what was there at the press on that one press", async () => {
    const { form, field, sent } = handle();
    field.handleChange("haru");
    await submitOnce(form);
    expect(sent).toEqual(["haru"]);
  });

  it("does not send by itself when the last fault is corrected meanwhile", async () => {
    const { form, field, sent } = handle();
    const tag = new FieldApi({
      form,
      name: "tag" as never,
      validators: { onChange: ({ value }) => (value === "ok" ? undefined : "TAG") },
    });
    tag.mount();
    tag.handleChange("no!" as never);
    field.handleChange("haru");
    const done = submitOnce(form);
    await wait(15);
    tag.handleChange("ok" as never);
    await done;
    expect(sent).toEqual([]);
  });

  it("ends when the field goes away before its check was asked", async () => {
    const { form, field } = handle();
    const unmount = field.mount();
    field.handleChange("haru");
    const done = submitOnce(form);
    await Promise.resolve();
    unmount();
    await done;
    expect(form.state.isSubmitting).toBe(false);
  });
});

describe("a form that adds to a list and stays for the next one", () => {
  const START = { word: "", note: "", day: "", regex: false };

  /** A form whose answer comes when `answer` is called. */
  const adder = () => {
    let answer: (() => void) | undefined;
    let refused = false;
    const form = new FormApi({
      ...FORM_OPTIONS,
      defaultValues: START,
      onSubmit: asPressed(
        async ({
          value,
          formApi,
        }: {
          value: typeof START;
          formApi: Parameters<typeof sentFields<typeof START>>[0];
        }) => {
          await new Promise<void>((resolve) => (answer = resolve));
          if (!refused) sentFields(formApi, value, ["word", "note"], ["day"]);
        },
      ),
    });
    form.mount();
    for (const name of ["word", "note", "day", "regex"] as const)
      new FieldApi({ form, name }).mount();
    const typed = (...words: string[]) => {
      for (const word of words) form.setFieldValue("word", word);
    };
    const press = async (meanwhile: () => void) => {
      const sent = submitOnce(form);
      await vi.waitFor(() => expect(answer).toBeDefined());
      meanwhile();
      answer?.();
      answer = undefined;
      await sent;
    };
    const refuse = (now: boolean) => {
      refused = now;
    };
    return { form, typed, press, refuse };
  };

  for (const [what, since, left] of [
    ["nothing", [], ""],
    ["more at the end", ["cat d", "cat dog"], " dog"],
    ["something before it", ["a cat"], "a "],
    ["a word in its place", ["", "c", "ca", "car"], "car"],
    ["a word in the place of its last letters", ["ca", "car"], "r"],
    ["something that was taken back", ["cats", "cat"], ""],
    ["less", ["c"], ""],
    ["a surrogate pair", ["cat🐈"], "🐈"],
  ] as [string, string[], string][])
    it(`keeps what was typed since: ${what}`, async () => {
      const { form, typed, press } = adder();
      typed("cat");
      await press(() => typed(...since));
      expect(form.state.values.word).toBe(left);
      expect(isUnsaved(form)).toBe(left !== "");
      expect(cutsOf(form)).toBe(left === "" ? 0 : 1);
    });

  it("empties each of its words by itself, and a day only when no other was chosen", async () => {
    const { form, typed, press } = adder();
    typed("cat");
    form.setFieldValue("note", "loud");
    form.setFieldValue("day", "2027-01-02");
    await press(() => form.setFieldValue("note", "loud one"));
    expect(form.state.values).toEqual({ ...START, note: " one" });
    typed("dog");
    form.setFieldValue("day", "2027-01-02");
    await press(() => form.setFieldValue("day", "2027-01-03"));
    expect(form.state.values).toMatchObject({ word: "", day: "2027-01-03" });
  });

  it("leaves every other field as it is now, not as it was sent", async () => {
    const { form, typed, press } = adder();
    typed("cat");
    await press(() => form.setFieldValue("regex", true));
    expect(form.state.values).toEqual({ ...START, regex: true });
  });

  it("counts from the press that was answered, not from one before it that was refused", async () => {
    const { form, typed, press, refuse } = adder();
    typed("cat");
    refuse(true);
    await press(() => typed("car"));
    expect(form.state.values.word).toBe("car");
    refuse(false);
    await press(() => typed("car!"));
    expect(form.state.values.word).toBe("!");
    await press(() => typed("!?"));
    expect(form.state.values.word).toBe("?");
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

  it("says its own words where it tells more than its reason", () => {
    const { form, last } = names();
    expect(refusedField(form, taken, { LAST_TAKEN: "last" }, "taken since 1998")).toBe(true);
    expect(shownProblem(last.state.meta, plain)).toBe("taken since 1998");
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

it("knows which forms of a page hold what was not saved", () => {
  const both = withForm(withForm([], "name", true), "links", true);
  expect(both).toEqual(["name", "links"]);
  expect(withForm(both, "name", true)).toHaveLength(2);
  expect(withForm(both, "name", false)).toEqual(["links"]);
  expect(withForm(["links"], "links", false)).toEqual([]);
});

describe("a form whose change was saved", () => {
  const opened = { first: "a", last: "b" };
  /** A form that changes something, and what a save of it meets: `meanwhile` happens while it is on its way. */
  const changes = (
    meanwhile: (form: ReturnType<typeof make>) => void,
    after: (form: ReturnType<typeof make>, sent: typeof opened) => void,
  ) => {
    const form = make(async (sent) => {
      await Promise.resolve();
      meanwhile(form);
      after(form, sent);
    });
    return form;
  };
  const make = (send: (sent: typeof opened) => Promise<void>) => {
    const form = new FormApi({
      ...FORM_OPTIONS,
      defaultValues: opened,
      onSubmit: ({ value }) => send(value),
    });
    form.mount();
    return form;
  };

  it("closes when nothing was typed since, also when it was typed and taken back", async () => {
    const closes = vi.fn();
    const form = changes(
      () => {
        form.setFieldValue("first", "cat");
        form.setFieldValue("first", "ca");
      },
      (api, sent) => closes(savedWhole(api, sent)),
    );
    form.setFieldValue("first", "ca");
    await form.handleSubmit();
    expect(closes).toHaveBeenCalledExactlyOnceWith(true);
    expect(changedFrom(form, opened)).toBe(opened);
  });

  it("stays with all of it otherwise, and is changed from what was saved", async () => {
    const closes = vi.fn();
    const form = changes(
      () => form.setFieldValue("first", "a"),
      (api, sent) => closes(savedWhole(api, sent)),
    );
    form.setFieldValue("first", "cat");
    await form.handleSubmit();
    expect(closes).toHaveBeenCalledExactlyOnceWith(false);
    expect(changedFrom(form, opened)).toEqual({ first: "cat", last: "b" });
    // Back at the words it was opened with, and those are not what the server has.
    expect(form.state.isDefaultValue).toBe(true);
    expect(isUnsaved(form)).toBe(true);
    form.setFieldValue("first", "cat");
    expect(isUnsaved(form)).toBe(false);
    opensAgain(form);
    form.reset();
    expect(isUnsaved(form)).toBe(false);
    expect(changedFrom(form, opened)).toBe(opened);
  });

  it("goes on from what was stored, with what was typed since", async () => {
    const form = changes(
      () => form.setFieldValue("last", "dog"),
      (api, sent) => goesOn(api, sent, { first: "cat", last: "b" }),
    );
    form.setFieldValue("first", " cat ");
    await form.handleSubmit();
    expect(form.state.values).toEqual({ first: "cat", last: "dog" });
    // Typed: what is read again does not write over it.
    expect(form.state.isTouched).toBe(true);
  });
});
