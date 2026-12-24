import { useMutation } from "@tanstack/react-query";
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
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { refusal, ruleProblem } from "#/lib/field-error";
import { NS } from "../data";
import { coins } from "./parts";

type ListingField = (typeof LISTING_FIELDS)[keyof typeof LISTING_FIELDS];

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
  // What the server last said: a save sends only what differs from it. The pack read again while
  // the form is open moves it, and with it what was not touched here.
  const now = packForm(initial);
  const [before, setBefore] = useState(now);
  const [form, setForm] = useState(now);
  if (Object.keys(packChanges(before, now)).length > 0) {
    setBefore(now);
    setForm(carryPackEdits(before, form, now));
  }
  const { name, description, tags, paid, price } = form;
  const [refused, setRefused] = useState<{ field: ListingField; message: string }>();

  const min = limits?.minPrice || PACK_PRICE_MIN;
  const max = limits?.maxPrice || PACK_PRICE_MAX;
  const range = t("form.priceRange", { min, max: formatCoins(BigInt(max)) });
  const problems = {
    name: ruleProblem(packNameRule, name, NS),
    description: ruleProblem(packDescriptionRule, description, NS),
    tags: ruleProblem(packTagsRule, tags, NS),
    // A price out of range is told as the range it must be in.
    price: paid && ruleProblem(paidPriceRule(min, max), price, NS) ? range : undefined,
  };
  const errorOf = (field: ListingField, typed: string) =>
    (typed && problems[field]) || (refused?.field === field ? refused.message : undefined);

  const save = useMutation({
    mutationFn: () => onSubmit(packListing(form), packChanges(before, form)),
    onSuccess: onClose,
    onError: (error) => {
      const { field, message } = refusal(error, LISTING_FIELDS, NS);
      if (field) setRefused({ field, message });
      else toast.error(message);
    },
  });
  /** A field typed in again is no longer the one that was refused. */
  const typed = (field: ListingField) => (text: string) => {
    if (refused?.field === field) setRefused(undefined);
    setForm((current) => ({ ...current, [field]: text }));
  };
  // The sheet closes with the answer: nothing is typed into it meanwhile.
  const editable = !save.isPending;

  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="pack-form">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {title}
        </Text>
        <TextField
          testID="pack-name"
          label={t("form.name")}
          placeholder={t("form.namePlaceholder")}
          value={name}
          onChangeText={typed("name")}
          editable={editable}
          error={errorOf("name", name)}
        />
        <TextField
          testID="pack-description"
          label={t("form.description")}
          placeholder={t("form.descriptionPlaceholder")}
          value={description}
          onChangeText={typed("description")}
          editable={editable}
          error={errorOf("description", description)}
          multiline
        />
        <TextField
          testID="pack-tags"
          label={t("form.tags")}
          placeholder={t("form.tagsPlaceholder")}
          value={tags}
          onChangeText={typed("tags")}
          editable={editable}
          maxLength={280}
          autoCapitalize="none"
          hint={t("form.tagsHint")}
          error={errorOf("tags", tags)}
        />
        <View className="overflow-hidden rounded-card bg-surface-2">
          <SwitchRow
            testID="pack-paid"
            label={t("form.paid")}
            hint={t("form.paidHint")}
            value={paid}
            disabled={!editable}
            onChange={(value) => setForm((current) => ({ ...current, paid: value }))}
          />
        </View>
        {paid && (
          <View className="gap-1.5">
            <TextField
              testID="pack-price"
              label={t("form.price")}
              value={price}
              onChangeText={typed("price")}
              editable={editable}
              keyboardType="number-pad"
              maxLength={6}
              hint={range}
              error={errorOf("price", price)}
            />
            {!official && limits && (
              // Its line is there from the start: a price that becomes right moves nothing.
              <Text
                testID="pack-net"
                accessibilityElementsHidden={Boolean(problems.price)}
                importantForAccessibility={problems.price ? "no-hide-descendants" : "auto"}
                className={`px-1 text-sm font-bold text-ink-soft ${problems.price ? "opacity-0" : ""}`}
              >
                {t("form.earnings", { fee: limits.feePercent })}{" "}
                <Text className="font-black text-ink">
                  {coins(netEarnings(Number(price), limits.feePercent))}
                </Text>
              </Text>
            )}
          </View>
        )}
        <AdultsOnlySwitch
          value={form.adultsOnly}
          disabled={!editable}
          onChange={(adultsOnly) => setForm((current) => ({ ...current, adultsOnly }))}
        />
        <Button
          testID="pack-save"
          block
          disabled={Object.values(problems).some(Boolean)}
          loading={save.isPending}
          onPress={() => save.mutate()}
        >
          {submitLabel}
        </Button>
      </ScrollView>
    </Sheet>
  );
}
