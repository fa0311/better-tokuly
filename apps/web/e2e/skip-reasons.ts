import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";

/** Says at the end of a run why tests were skipped: the list reporter only says that they were. */
export default class SkipReasons implements Reporter {
  readonly #skipped = new Map<string, number>();

  onTestEnd(_test: TestCase, result: TestResult) {
    if (result.status !== "skipped") return;
    const reason = result.annotations.find(({ type }) => type === "skip")?.description;
    if (reason) this.#skipped.set(reason, (this.#skipped.get(reason) ?? 0) + 1);
  }

  onEnd() {
    for (const [reason, count] of this.#skipped) console.log(`  skipped ${count}: ${reason}`);
  }
}
