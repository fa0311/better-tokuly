#!/usr/bin/env node
// Tests of `sent-questions.mjs`: what it reports and what it lets pass.
import { deepEqual } from "node:assert/strict";
import { test } from "node:test";
import { sentQuestions } from "./sent-questions.mjs";

/** The lines reported of a screen's body. */
const reported = (body) =>
  sentQuestions([{ name: "screen.tsx", text: `export function Screen() {\n${body}\n}` }]).map(
    (line) => Number(line.split(":")[1]) - 1,
  );

test("a dialog whose yes sends, by itself or through a function of the file", () => {
  deepEqual(reported("return <ConfirmDialog onConfirm={() => remove.mutate()} />;"), [1]);
  deepEqual(
    reported(`const go = async () => { await noteClient().deleteNote({}); };
      return <ConfirmDialog onConfirm={go} />;`),
    [2],
  );
});

test("a confirm() that is over before what it asked about is sent", () => {
  deepEqual(
    reported(`const ask = async () => {
      if (!(await confirm({ title }))) return;
      remove.mutate();
    };`),
    [2],
  );
  deepEqual(reported("confirm({ title }).then((yes) => yes && remove.mutate());"), [1]);
  deepEqual(reported("confirm({ title, onConfirm: () => void remove.mutate() });"), [1]);
});

test("a send that ends a refusal as if it were a yes", () => {
  deepEqual(
    reported(`const go = async () => { try { await end(); } catch (error) { toast(error); } };
      return <ConfirmDialog send={go} />;`),
    [2],
  );
  deepEqual(reported("confirm({ title, send: () => end().catch(toast) });"), [1]);
});

test("a mutation that closes the question itself at a refusal", () => {
  const asked = (then, close = "(open) => !open && setGone(undefined)") =>
    reported(`const close = () => setGone((now) => ({ ...now, open: false }));
      const remove = useMutation({ ${then} });
      return <ConfirmDialog onOpenChange={${close}} send={async () => gone && remove.mutateAsync(gone)} />;`);
  deepEqual(asked("onSettled: () => setGone(undefined)"), [3]);
  deepEqual(
    asked("onError: (error) => { close(); toast(error); }", "(open) => !open && close()"),
    [3],
  );
  // The Studio's dialog has `onClose`.
  deepEqual(
    reported(`const remove = useMutation({ onError: () => setGone(false) });
      return <ConfirmDialog onClose={() => setGone(false)} send={() => remove.mutateAsync()} />;`),
    [2],
  );
  // Done, or a new price in the open question: it stays at a refusal.
  deepEqual(asked("onSuccess: () => setGone(undefined), onError: toast"), []);
  deepEqual(asked("onError: () => setGone((now) => ({ ...now, price }))"), []);
});

test("what passes: a send that tells its refusal, a yes that sends nothing, a form, a reason", () => {
  deepEqual(reported("return <ConfirmDialog send={() => remove.mutateAsync()} />;"), []);
  deepEqual(reported("confirm({ title, send: () => end().catch(refusedBy(toast)) });"), []);
  deepEqual(
    reported(`const go = async () => {
        try { await end(); } catch (error) { toast(error); return REFUSED; }
      };
      return <ConfirmDialog send={go} />;`),
    [],
  );
  deepEqual(reported("return <ConfirmDialog onConfirm={() => router.push(there)} />;"), []);
  deepEqual(reported("return <ConfirmDialog onConfirm={() => void submitForm(form)} />;"), []);
  deepEqual(
    reported(`// Sends by itself: the upload has its own place.
      confirm({ title, onConfirm: () => upload.mutate() });`),
    [],
  );
});
