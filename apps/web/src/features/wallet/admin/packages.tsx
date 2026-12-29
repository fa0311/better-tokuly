import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fromDate, type Timestamp, toDate, toMillis, wallet } from "@tokuly/api";
import { formatDate, rangeMark } from "@tokuly/core/format";
import { wholeNumberRule } from "@tokuly/core/text-rules";
import {
  formatCoins,
  formatMoney,
  parseCoins,
  type StateTone,
  walletKeys,
} from "@tokuly/core/wallet";
import {
  packageBonusRule,
  packageCoinsRule,
  packageCurrencyRule,
  packagePriceRule,
  packageSkuRule,
  packageUntilRule,
} from "@tokuly/core/wallet/rules";
import { lightFormat } from "date-fns";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { reasonOf, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { walletAdminClient } from "../api";
import { StatusChip } from "../parts";
import { Cell, ColumnHeads, Pane, RECORD_ROW } from "./parts";

const BADGE_KEYS = {
  none: wallet.PackageBadge.UNSPECIFIED,
  popular: wallet.PackageBadge.POPULAR,
  bestValue: wallet.PackageBadge.BEST_VALUE,
  limited: wallet.PackageBadge.LIMITED,
} as const;

type BadgeKey = keyof typeof BADGE_KEYS;

function badgeKey(badge: wallet.PackageBadge): BadgeKey {
  return (Object.keys(BADGE_KEYS) as BadgeKey[]).find((key) => BADGE_KEYS[key] === badge) ?? "none";
}

/** Whether buyers can see a package right now, and if not, why. */
function saleState(pkg: wallet.CoinPackage, now: number): { key: string; tone: StateTone } {
  if (!pkg.active) return { key: "retired", tone: "neutral" };
  const from = toMillis(pkg.availableFrom);
  const until = toMillis(pkg.availableUntil);
  if (from && now < from) return { key: "scheduled", tone: "info" };
  if (until && now >= until) return { key: "ended", tone: "neutral" };
  return { key: "onSale", tone: "good" };
}

const COLUMNS =
  "minmax(10rem,1.6fr) 4.5rem 4.5rem 5.5rem 4.5rem 3.5rem minmax(0,1fr) 5.5rem 10.5rem";

/** The coin shop's shelf as staff sees it: every package, on sale or not, with create / edit / retire (admins only). */
export function PackageManager() {
  const { t, i18n } = useTranslation("wallet");
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<{
    pkg: wallet.CoinPackage | null;
    attempt: number;
    open: boolean;
  }>({ pkg: null, attempt: 0, open: false });
  // The package being retired or put back. It stays set while the confirmation closes, so the dialog keeps its words.
  const [toggling, setToggling] = useState<{ pkg: wallet.CoinPackage; open: boolean } | null>(null);
  const catalog = useQuery({
    queryKey: walletKeys.admin.packages,
    queryFn: () => walletAdminClient().listAllCoinPackages({}),
  });

  const save = useMutation({
    mutationFn: (pkg: wallet.CoinPackage) => walletAdminClient().saveCoinPackage({ package: pkg }),
    onSuccess: (_response, pkg) => {
      void queryClient.invalidateQueries({ queryKey: walletKeys.admin.packages });
      void queryClient.invalidateQueries({ queryKey: walletKeys.packages });
      toast.success(
        t(pkg.active ? "staff.packages.toast.restored" : "staff.packages.toast.retired"),
      );
      setToggling((current) => current && { ...current, open: false });
    },
    onError: (failure) => toast.error(errorMessage(failure, { namespace: "wallet" })),
  });

  const open = (pkg: wallet.CoinPackage | null) =>
    setEditing((previous) => ({ pkg, attempt: previous.attempt + 1, open: true }));
  const now = Date.now();
  const date = (timestamp: Timestamp | undefined) =>
    formatDate(i18n.language, toDate(timestamp), "dateTimeShort");
  const heads = ["sku", "coins", "bonus", "price", "badge", "order", "window", "state"].map((key) =>
    t(`staff.packages.columns.${key}`),
  );

  return (
    <Pane
      title={t("staff.packages.title")}
      aside={<NewButton onClick={() => open(null)}>{t("staff.packages.create")}</NewButton>}
    >
      {notRead(catalog) ? (
        <NotRead
          query={catalog}
          namespace="wallet"
          loading={
            <div className="flex flex-col gap-2 p-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-12" />
              ))}
            </div>
          }
        />
      ) : catalog.data.packages.length > 0 ? (
        <div>
          <ColumnHeads columns={COLUMNS} heads={[...heads, ""]} />
          <ul className="divide-y-2 divide-line">
            {catalog.data.packages.map((pkg) => {
              const state = saleState(pkg, now);
              const window =
                pkg.availableFrom || pkg.availableUntil
                  ? `${date(pkg.availableFrom) ?? "…"} ${rangeMark(i18n.language)} ${date(pkg.availableUntil) ?? "…"}`
                  : t("staff.packages.always");
              return (
                <li key={pkg.id} className={RECORD_ROW} style={{ gridTemplateColumns: COLUMNS }}>
                  <Cell full label={heads[0] ?? ""}>
                    <span className="font-mono font-bold break-all">{pkg.sku}</span>
                  </Cell>
                  <Cell label={heads[1] ?? ""}>{formatCoins(pkg.coins)}</Cell>
                  <Cell label={heads[2] ?? ""}>
                    {pkg.bonusCoins > 0n ? `+${formatCoins(pkg.bonusCoins)}` : "—"}
                  </Cell>
                  <Cell label={heads[3] ?? ""}>
                    {formatMoney(pkg.priceMinor, pkg.currency, i18n.language)}
                  </Cell>
                  <Cell label={heads[4] ?? ""}>
                    {pkg.badge === wallet.PackageBadge.UNSPECIFIED
                      ? "—"
                      : t(`shop.badge.${badgeKey(pkg.badge)}`)}
                  </Cell>
                  <Cell label={heads[5] ?? ""}>{pkg.sortOrder}</Cell>
                  <Cell label={heads[6] ?? ""}>{window}</Cell>
                  <Cell label={heads[7] ?? ""}>
                    <StatusChip tone={state.tone}>
                      {t(`staff.packages.state.${state.key}`)}
                    </StatusChip>
                  </Cell>
                  <div className="mt-1 flex w-full gap-2 lg:mt-0 lg:w-auto lg:justify-end">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Pencil className="size-3.5" />}
                      aria-label={t("staff.packages.editLabel", { sku: pkg.sku })}
                      onClick={() => open(pkg)}
                    >
                      {t("staff.packages.edit")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={t(
                        pkg.active ? "staff.packages.retireLabel" : "staff.packages.restoreLabel",
                        { sku: pkg.sku },
                      )}
                      onClick={() => setToggling({ pkg, open: true })}
                    >
                      {t(pkg.active ? "staff.packages.retire" : "staff.packages.restore")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <EmptyState
          emoji="📦"
          title={t("staff.packages.empty")}
          body={t("staff.packages.emptyBody")}
        />
      )}

      {editing.attempt > 0 && (
        <PackageEditor
          key={editing.attempt}
          pkg={editing.pkg}
          open={editing.open}
          onOpenChange={(next) => setEditing((previous) => ({ ...previous, open: next }))}
        />
      )}

      {toggling && (
        <ConfirmDialog
          open={toggling.open}
          onOpenChange={(next) => setToggling({ ...toggling, open: next })}
          title={t(
            toggling.pkg.active
              ? "staff.packages.retireConfirm.title"
              : "staff.packages.restoreConfirm.title",
            { sku: toggling.pkg.sku },
          )}
          description={t(
            toggling.pkg.active
              ? "staff.packages.retireConfirm.body"
              : "staff.packages.restoreConfirm.body",
          )}
          confirmLabel={t(toggling.pkg.active ? "staff.packages.retire" : "staff.packages.restore")}
          danger={toggling.pkg.active}
          loading={save.isPending}
          onConfirm={() => save.mutate({ ...toggling.pkg, active: !toggling.pkg.active })}
        />
      )}
    </Pane>
  );
}

/** A timestamp as the value of a `datetime-local` input (local time, to the minute). */
function toInput(timestamp: Timestamp | undefined): string {
  const date = toDate(timestamp);
  if (!date) return "";
  return lightFormat(date, "yyyy-MM-dd'T'HH:mm");
}

function fromInput(value: string): Timestamp | undefined {
  const date = value ? new Date(value) : undefined;
  return date && !Number.isNaN(date.getTime()) ? fromDate(date) : undefined;
}

const codeOf = (currency: string) => currency.trim().toUpperCase();

/** Where the server's word about a package goes. */
const PACKAGE_FIELDS = {
  SKU_INVALID: "sku",
  SKU_TAKEN: "sku",
  COINS_INVALID: "coins",
  BONUS_INVALID: "bonus",
  PRICE_INVALID: "price",
  CURRENCY_INVALID: "currency",
  AVAILABILITY_INVALID: "until",
} as const;

/** Create a package (`pkg` null) or change one. Saving replaces every field of the package. */
function PackageEditor({
  pkg,
  open,
  onOpenChange,
}: {
  pkg: wallet.CoinPackage | null;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t, i18n } = useTranslation(["wallet", "common"]);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      sku: pkg?.sku ?? "",
      coins: pkg ? pkg.coins.toString() : "",
      bonus: pkg ? pkg.bonusCoins.toString() : "0",
      price: pkg ? pkg.priceMinor.toString() : "",
      currency: pkg?.currency ?? "JPY",
      badge: (pkg ? badgeKey(pkg.badge) : "none") as BadgeKey,
      order: pkg ? String(pkg.sortOrder) : "100",
      active: pkg?.active ?? true,
      from: toInput(pkg?.availableFrom),
      until: toInput(pkg?.availableUntil),
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await walletAdminClient().saveCoinPackage({
          package: {
            id: pkg?.id ?? "",
            sku: value.sku.trim(),
            coins: parseCoins(value.coins) ?? 0n,
            bonusCoins: parseCoins(value.bonus) ?? 0n,
            priceMinor: parseCoins(value.price) ?? 0n,
            currency: codeOf(value.currency),
            badge: BADGE_KEYS[value.badge],
            sortOrder: Number(value.order),
            active: value.active,
            availableFrom: fromInput(value.from),
            availableUntil: fromInput(value.until),
          },
        });
        void queryClient.invalidateQueries({ queryKey: walletKeys.admin.packages });
        void queryClient.invalidateQueries({ queryKey: walletKeys.packages });
        toast.success(t(pkg ? "staff.packages.toast.saved" : "staff.packages.toast.created"));
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, PACKAGE_FIELDS, "wallet");
      }
    },
  });
  const pricePreview = ({ price, currency }: { price: string; currency: string }) => {
    const parsed = parseCoins(price);
    return parsed !== undefined && !reasonOf(packageCurrencyRule, currency)
      ? t("staff.packages.form.pricePreview", {
          price: formatMoney(parsed, codeOf(currency), i18n.language),
        })
      : t("staff.packages.form.priceHint");
  };

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={pkg ? t("staff.packages.form.editTitle") : t("staff.packages.form.createTitle")}
        submitLabel={t("common:actions.save")}
      >
        <form.AppField name="sku" validators={{ onChange: packageSkuRule }}>
          {(field) => (
            <field.TextField
              namespace="wallet"
              label={t("staff.packages.form.sku")}
              hint={t("staff.packages.form.skuHint")}
              autoCapitalize="none"
              spellCheck={false}
              autoComplete="off"
            />
          )}
        </form.AppField>

        <div className="grid grid-cols-2 gap-3">
          <form.AppField name="coins" validators={{ onChange: packageCoinsRule }}>
            {(field) => (
              <field.TextField
                namespace="wallet"
                label={t("staff.packages.form.coins")}
                inputMode="numeric"
                autoComplete="off"
              />
            )}
          </form.AppField>
          <form.AppField
            name="bonus"
            validators={{
              onChangeListenTo: ["coins"],
              onChange: ({ value, fieldApi }) =>
                reasonOf(packageBonusRule(fieldApi.form.state.values.coins), value),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="wallet"
                label={t("staff.packages.form.bonus")}
                inputMode="numeric"
                autoComplete="off"
              />
            )}
          </form.AppField>
        </div>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3">
          <form.Subscribe selector={(state) => pricePreview(state.values)}>
            {(preview) => (
              <form.AppField name="price" validators={{ onChange: packagePriceRule }}>
                {(field) => (
                  <field.TextField
                    namespace="wallet"
                    label={t("staff.packages.form.price")}
                    hint={preview}
                    inputMode="numeric"
                    autoComplete="off"
                  />
                )}
              </form.AppField>
            )}
          </form.Subscribe>
          <form.AppField name="currency" validators={{ onChange: packageCurrencyRule }}>
            {(field) => (
              <field.TextField
                namespace="wallet"
                label={t("staff.packages.form.currency")}
                maxLength={3}
                autoCapitalize="characters"
                autoComplete="off"
              />
            )}
          </form.AppField>
        </div>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3">
          <form.AppField name="badge">
            {(field) => (
              <field.Control>
                {(value: BadgeKey, change) => (
                  <SelectField<BadgeKey>
                    label={t("staff.packages.form.badge")}
                    value={value}
                    onChange={change}
                    options={(Object.keys(BADGE_KEYS) as BadgeKey[]).map((key) => ({
                      value: key,
                      label:
                        key === "none"
                          ? t("staff.packages.form.badgeNone")
                          : t(`shop.badge.${key}`),
                    }))}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField
            name="order"
            validators={{
              onChange: wholeNumberRule({
                min: 0,
                max: 1_000_000,
                reason: t("staff.packages.form.orderInvalid"),
              }),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="wallet"
                label={t("staff.packages.form.order")}
                inputMode="numeric"
                autoComplete="off"
              />
            )}
          </form.AppField>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <form.AppField name="from">
            {(field) => (
              <field.TextField
                namespace="wallet"
                label={t("staff.packages.form.from")}
                type="datetime-local"
              />
            )}
          </form.AppField>
          <form.AppField
            name="until"
            validators={{
              onChangeListenTo: ["from"],
              onChange: ({ value, fieldApi }) =>
                reasonOf(packageUntilRule(fieldApi.form.state.values.from), value),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="wallet"
                label={t("staff.packages.form.until")}
                type="datetime-local"
              />
            )}
          </form.AppField>
        </div>
        <p className="-mt-2 px-1 text-xs text-ink-faint">{t("staff.packages.form.windowHint")}</p>
        <form.AppField name="active">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  label={t("staff.packages.form.active")}
                  hint={t("staff.packages.form.activeHint")}
                  checked={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
