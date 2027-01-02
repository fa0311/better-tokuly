import { useStore } from "@tanstack/react-form";
import type { stamp } from "@tokuly/api";
import {
  carryPackEdits,
  LISTING_FIELDS,
  netEarnings,
  type PackListing,
  packChanges,
  packForm,
  packListing,
} from "@tokuly/core/stamps";
import {
  PACK_PRICE_MAX,
  PACK_PRICE_MIN,
  packDescriptionRule,
  packNameRule,
  packTagsRule,
  paidPriceRule,
} from "@tokuly/core/stamps/rules";
import { formatCoins } from "@tokuly/core/wallet";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Heading } from "#/components/block";
import {
  reasonOf,
  SentFields,
  savedWhole,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { NS } from "../data";
import { coins } from "./parts";

/**
 * A pack's listing in a sheet, for a new pack and for one that is changed: its name,
 * description, tags and price. `onSubmit` saves the listing, or of one that is changed only
 * `changes`; the sheet then closes. A refusal stays under its field.
 */
export function PackForm({
  title,
  submitLabel,
  initial,
  limits,
  official,
  onSubmit,
  onClose,
}: {
  title: string;
  submitLabel: string;
  initial?: PackListing;
  /** The range of prices and the platform's share; the server is the judge. */
  limits?: Pick<stamp.CreatorProfile, "minPrice" | "maxPrice" | "feePercent"> | null;
  /** Official packs earn nobody anything, so the earnings line is left out. */
  official?: boolean;
  onSubmit(listing: PackListing, changes: ReturnType<typeof packChanges>): Promise<unknown>;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const min = limits?.minPrice || PACK_PRICE_MIN;
  const max = limits?.maxPrice || PACK_PRICE_MAX;
  const priceRule = paidPriceRule(min, max);
  const range = t("form.priceRange", { min, max: formatCoins(BigInt(max)) });

  const now = packForm(initial);
  // What the server last said: a save sends only what differs from it.
  const before = useRef(now);
  const form = useAppForm({
    defaultValues: before.current,
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSubmit(packListing(value), packChanges(before.current, value));
        if (!initial || savedWhole(formApi, value)) onClose();
        else before.current = value;
      } catch (error) {
        showRefusal(formApi, error, LISTING_FIELDS, NS);
      }
    },
  });
  // The pack read again while the form is open moves it, and with it what was not touched here.
  useEffect(() => {
    if (Object.keys(packChanges(before.current, now)).length === 0) return;
    const values = form.state.values;
    const carried = carryPackEdits(before.current, values, now);
    before.current = now;
    for (const name of Object.keys(carried) as (keyof typeof carried)[])
      if (carried[name] !== values[name]) form.setFieldValue(name, carried[name]);
  }, [form, now]);
  const { submitting } = useSubmitting(form);
  const { paid, price } = useStore(form.store, (state) => state.values);
  const priceFits = reasonOf(priceRule, price) === undefined;

  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="pack-form">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          <form.AppForm>
            <form.SubmitButton testID="pack-save" block>
              {submitLabel}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Heading level={3} centered>
          {title}
        </Heading>
        {/* The sheet closes with the answer: nothing is typed into it meanwhile. */}
        <SentFields sending={submitting}>
          <form.AppField name="name" validators={{ onChange: packNameRule }}>
            {(field) => (
              <field.TextField
                live
                namespace={NS}
                testID="pack-name"
                label={t("form.name")}
                placeholder={t("form.namePlaceholder")}
              />
            )}
          </form.AppField>
          <form.AppField name="description" validators={{ onChange: packDescriptionRule }}>
            {(field) => (
              <field.TextField
                live
                namespace={NS}
                testID="pack-description"
                label={t("form.description")}
                placeholder={t("form.descriptionPlaceholder")}
                multiline
              />
            )}
          </form.AppField>
          <form.AppField name="tags" validators={{ onChange: packTagsRule }}>
            {(field) => (
              <field.TextField
                kind="verbatim"
                namespace={NS}
                testID="pack-tags"
                label={t("form.tags")}
                placeholder={t("form.tagsPlaceholder")}
                maxLength={280}
                hint={t("form.tagsHint")}
              />
            )}
          </form.AppField>
          <Section onSheet>
            <form.AppField name="paid">
              {(field) => (
                <field.Control>
                  {(on: boolean, change) => (
                    <SwitchRow
                      testID="pack-paid"
                      label={t("form.paid")}
                      hint={t("form.paidHint")}
                      value={on}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </Section>
          {paid && (
            <View className="gap-1.5">
              <form.AppField
                name="price"
                // A price out of range is told as the range it must be in.
                validators={{
                  onChange: ({ value }) => (reasonOf(priceRule, value) ? range : undefined),
                }}
              >
                {(field) => (
                  <field.TextField
                    kind="whole"
                    live={price !== ""}
                    namespace={NS}
                    testID="pack-price"
                    label={t("form.price")}
                    maxLength={6}
                    hint={range}
                  />
                )}
              </form.AppField>
              {!official && limits && (
                // Its line is there from the start: a price that becomes right moves nothing.
                <Text
                  testID="pack-net"
                  accessibilityElementsHidden={!priceFits}
                  importantForAccessibility={priceFits ? "auto" : "no-hide-descendants"}
                  className={`px-1 text-sm font-bold text-ink-soft ${priceFits ? "" : "opacity-0"}`}
                >
                  {t("form.earnings", { fee: limits.feePercent })}{" "}
                  <Text className="font-black text-ink">
                    {coins(netEarnings(Number(price), limits.feePercent))}
                  </Text>
                </Text>
              )}
            </View>
          )}
          <form.AppField name="adultsOnly">
            {(field) => (
              <field.Control>
                {(adultsOnly: boolean, change) => (
                  <AdultsOnlySwitch value={adultsOnly} disabled={submitting} onChange={change} />
                )}
              </field.Control>
            )}
          </form.AppField>
        </SentFields>
      </FormScrollView>
    </Sheet>
  );
}
