import type { Span } from "@tokuly/core/span";
import { useTranslation } from "react-i18next";
import { ChoiceChips } from "./choice-chips";

/**
 * The one control for the span numbers are read over: the spans the server gives for them
 * (`SPANS` of `@tokuly/core/span`), always in these words. `before` is for periods the page has besides
 * (a recap's month and year). The web has the same component.
 */
export function SpanPicker<T extends Span, B extends string = never>({
  spans,
  value,
  onChange,
  before = [],
  testID,
}: {
  spans: readonly T[];
  value: T | B;
  onChange(value: NoInfer<T | B>): void;
  before?: readonly { value: B; label: string }[];
  /** A span's own is `<testID>-<span>`. */
  testID: string;
}) {
  const { t } = useTranslation("common");
  return (
    <ChoiceChips<T | B>
      rail
      testID={testID}
      label={t("choose.period")}
      value={value}
      onChange={onChange}
      options={[
        ...before,
        ...spans.map((span) => ({ value: span, label: t(`span.${span as Span}`) })),
      ]}
    />
  );
}
