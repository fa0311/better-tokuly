import { useStore } from "@tanstack/react-form";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { admin, type common, wallet } from "@tokuly/api";
import { shownAccount } from "@tokuly/core/hosts";
import { formatCoins, parseCoins, uniqueById, walletKeys } from "@tokuly/core/wallet";
import { ADJUSTMENT_REASON_MAX, adjustmentReasonRule } from "@tokuly/core/wallet/rules";
import { ArrowLeft, Search, SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { useDebounce } from "use-debounce";
import { UserHandle, UserName, useHandleOf, useNewest } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { PAGE_SIZE, walletAdminClient } from "../api";
import { LedgerList } from "../ledger";
import { Fact, Stat } from "../parts";
import { AdjustmentRows } from "./adjustments";
import { useIsWide, useWalletStaffAccess } from "./hooks";
import { FilterChips, Pane, UserLine } from "./parts";

const userAdminClient = () => api().service(admin.UserAdminService);

/** Largest correction the API takes in one go, either way. */
const ADJUSTMENT_MAX = 100_000_000n;

/**
 * Support view of anyone's wallet: find the account (by name, handle, email
 * or ID), then see its balances and ledger and, as an admin, correct a
 * balance. Search and wallet sit side by side on wide screens.
 */
export function UserWallets({
  userId,
  onSelect,
}: {
  userId?: string;
  onSelect(userId?: string): void;
}) {
  const handleOf = useHandleOf();
  const { t } = useTranslation("wallet");
  const wide = useIsWide();
  const [text, setText] = useState("");
  const [query] = useDebounce(text.trim(), 300);
  const search = useQuery({
    queryKey: walletKeys.admin.userSearch(query),
    queryFn: () => userAdminClient().searchUsers({ query, page: { limit: query ? 25 : 10 } }),
  });
  const users = (search.data?.users ?? []).flatMap((found) =>
    found.user ? [{ ...found, user: found.user }] : [],
  );

  const finder = (
    <div className="min-w-0">
      <label className="flex h-12 items-center gap-2 rounded-control border-2 border-line bg-surface px-4 focus-within:border-brand">
        <Search className="size-5 shrink-0 text-ink-faint" />
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t("staff.users.searchPlaceholder")}
          aria-label={t("staff.users.search")}
          maxLength={100}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-faint"
          autoCapitalize="none"
          spellCheck={false}
        />
      </label>
      <Pane className="mt-3" title={query ? t("staff.users.results") : t("staff.users.newest")}>
        {search.isPending ? (
          <div className="flex flex-col gap-2 p-3">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-12" />
            ))}
          </div>
        ) : readFailed(search) ? (
          <LoadFailed error={search.error} retry={() => void search.refetch()} namespace="wallet" />
        ) : users.length > 0 ? (
          <ul className="divide-y-2 divide-line">
            {users.map((found) => (
              <li key={found.user.id}>
                <button
                  type="button"
                  onClick={() => onSelect(found.user.id)}
                  aria-current={found.user.id === userId ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-2",
                    found.user.id === userId && "bg-brand-soft",
                  )}
                >
                  <Avatar user={found.user} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-black">
                      <UserName user={found.user} link={false} />
                    </span>
                    <span className="block truncate text-xs text-ink-soft">
                      {handleOf({ user: found.user })}
                      {found.email ? ` · ${shownAccount(found.email)}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            emoji="🔍"
            title={t("staff.users.noResults")}
            body={t("staff.users.noResultsBody")}
          />
        )}
      </Pane>
    </div>
  );

  if (!wide) {
    // One thing at a time on a phone: the search, or the wallet that was picked.
    return userId ? (
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="mb-3 -ml-2"
          icon={<ArrowLeft className="size-4" />}
          onClick={() => onSelect(undefined)}
        >
          {t("staff.users.backToSearch")}
        </Button>
        <UserWallet key={userId} userId={userId} />
      </div>
    ) : (
      finder
    );
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
      {finder}
      {userId ? (
        <UserWallet key={userId} userId={userId} />
      ) : (
        <Pane>
          <EmptyState emoji="👈" title={t("staff.users.pick")} body={t("staff.users.pickBody")} />
        </Pane>
      )}
    </div>
  );
}

type AccountFilter = "all" | "coins" | "earnings";

const ACCOUNTS: Record<AccountFilter, wallet.LedgerAccount> = {
  all: wallet.LedgerAccount.UNSPECIFIED,
  coins: wallet.LedgerAccount.COINS,
  earnings: wallet.LedgerAccount.EARNINGS,
};

/** One account's wallet: balances, lifetime figures, the ledger and (for admins) corrections. */
function UserWallet({ userId }: { userId: string }) {
  const { t } = useTranslation("wallet");
  const access = useWalletStaffAccess();
  const [filter, setFilter] = useState<AccountFilter>("all");
  const [adjusting, setAdjusting] = useState<{ attempt: number; open: boolean }>({
    attempt: 0,
    open: false,
  });

  const summary = useQuery({
    queryKey: walletKeys.admin.userWallet(userId),
    queryFn: () => walletAdminClient().getUserWallet({ userId }),
  });
  const account = ACCOUNTS[filter];
  const ledger = useInfiniteQuery({
    queryKey: walletKeys.admin.userLedger(userId, account),
    queryFn: ({ pageParam }) =>
      walletAdminClient().listUserLedgerEntries({
        userId,
        account,
        page: { limit: PAGE_SIZE, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const adjustments = useInfiniteQuery({
    queryKey: walletKeys.admin.adjustments(userId),
    queryFn: ({ pageParam }) =>
      walletAdminClient().listAdjustments({
        userId,
        page: { limit: PAGE_SIZE, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    enabled: access.admin,
  });
  const entries = uniqueById(ledger.data?.pages.flatMap((page) => page.entries) ?? []);
  const corrections = uniqueById(adjustments.data?.pages.flatMap((page) => page.adjustments) ?? []);

  if (summary.isPending) return <Skeleton className="h-96 rounded-2xl" />;
  if (readFailed(summary)) {
    return (
      <Pane>
        <LoadFailed error={summary.error} retry={() => void summary.refetch()} namespace="wallet" />
      </Pane>
    );
  }
  const data = summary.data;
  const balance = data.balance;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Pane
        title={t("staff.users.walletTitle")}
        aside={
          access.admin && (
            <Button
              size="sm"
              variant="secondary"
              icon={<SlidersHorizontal className="size-4" />}
              onClick={() =>
                setAdjusting((previous) => ({ attempt: previous.attempt + 1, open: true }))
              }
            >
              {t("staff.adjust.open")}
            </Button>
          )
        }
      >
        <div className="p-4">
          <UserLine user={data.user} />
          <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3">
            <Stat label={t("staff.users.coins")}>
              <Coins amount={balance?.coins ?? 0n} className="text-xl" />
            </Stat>
            <Stat label={t("staff.users.earnings")}>
              <Coins amount={balance?.earnings ?? 0n} className="text-xl" />
            </Stat>
            <Stat label={t("staff.users.pendingPayout")}>{formatCoins(data.pendingPayout)}</Stat>
            <Stat label={t("staff.users.lifetimePurchased")}>
              {formatCoins(data.lifetimePurchased)}
            </Stat>
            <Stat label={t("staff.users.lifetimeEarned")}>{formatCoins(data.lifetimeEarned)}</Stat>
            <Stat label={t("staff.users.lifetimePaidOut")}>
              {formatCoins(data.lifetimePaidOut)}
            </Stat>
          </dl>
        </div>
      </Pane>

      <Pane title={t("staff.users.ledger")}>
        <div className="border-b-2 border-line px-4 py-2.5">
          <FilterChips<AccountFilter>
            label={t("staff.users.ledgerFilter")}
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: t("history.filters.all") },
              { value: "coins", label: t("history.filters.coins") },
              { value: "earnings", label: t("history.filters.earnings") },
            ]}
          />
        </div>
        <div className="p-1.5">
          {ledger.isPending ? (
            <div className="flex flex-col gap-2 p-1.5">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-14" />
              ))}
            </div>
          ) : entries.length > 0 ? (
            <>
              <LedgerList entries={entries} grouped links={false} />
              <LoadMore query={ledger} />
            </>
          ) : (
            <EmptyState emoji="🪙" title={t("staff.users.ledgerEmpty")} />
          )}
        </div>
      </Pane>

      {access.admin && corrections.length > 0 && (
        <Pane title={t("staff.users.adjustments")}>
          <AdjustmentRows adjustments={corrections} showUser={false} />
          <LoadMore query={adjustments} />
        </Pane>
      )}

      {access.admin && adjusting.attempt > 0 && data.user && (
        <AdjustDialog
          key={adjusting.attempt}
          open={adjusting.open}
          onOpenChange={(open) => setAdjusting((previous) => ({ ...previous, open }))}
          user={data.user}
          coins={balance?.coins ?? 0n}
          earnings={balance?.earnings ?? 0n}
        />
      )}
    </div>
  );
}

/** What a correction adds to the balance, as typed so far. */
const deltaOf = ({ direction, amount }: { direction: "add" | "remove"; amount: string }) =>
  (direction === "add" ? 1n : -1n) * (parseCoins(amount) ?? 0n);

/**
 * A manual correction of a balance: what, how much and why, then a second
 * look at exactly what will happen before it is carried out. Mounted fresh
 * per correction, which is also one idempotent attempt.
 */
function AdjustDialog({
  open,
  onOpenChange,
  user,
  coins,
  earnings,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  user: common.UserSummary;
  coins: bigint;
  earnings: bigint;
}) {
  const newest = useNewest();
  const { t } = useTranslation(["wallet", "common"]);
  const queryClient = useQueryClient();
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [step, setStep] = useState<"form" | "review">("form");
  const formId = useId();
  const form = useAppForm({
    defaultValues: {
      account: "coins" as "coins" | "earnings",
      direction: "add" as "add" | "remove",
      amount: "",
      reason: "",
    },
    onSubmit: async ({ value, formApi }) => {
      if (step === "form") return setStep("review");
      try {
        await walletAdminClient().adjustBalance({
          userId: user.id,
          account:
            value.account === "coins" ? wallet.LedgerAccount.COINS : wallet.LedgerAccount.EARNINGS,
          delta: deltaOf(value),
          reason: value.reason.trim(),
          idempotencyKey,
        });
        void queryClient.invalidateQueries({ queryKey: walletKeys.admin.userWallet(user.id) });
        void queryClient.invalidateQueries({
          queryKey: ["wallet", "admin", "userLedger", user.id],
        });
        void queryClient.invalidateQueries({ queryKey: walletKeys.admin.allAdjustments });
        toast.success(t("staff.adjust.done"));
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, {}, "wallet");
        setStep("form");
        // The balance may have moved under us: show the current one.
        void queryClient.invalidateQueries({ queryKey: walletKeys.admin.userWallet(user.id) });
      }
    },
  });
  const values = useStore(form.store, (state) => state.values);
  const sending = useStore(form.store, (state) => state.isSubmitting);
  const balanceOf = (account: "coins" | "earnings") => (account === "coins" ? coins : earnings);
  const current = balanceOf(values.account);
  const delta = deltaOf(values);
  /** What is wrong with the amount, against the balance it is for. */
  const amountProblem = (typed: typeof values): string | undefined => {
    const parsed = parseCoins(typed.amount);
    if (parsed === undefined || parsed <= 0n) return t("staff.adjust.amountInvalid");
    if (parsed > ADJUSTMENT_MAX)
      return t("staff.adjust.amountTooLarge", { max: formatCoins(ADJUSTMENT_MAX) });
    const balance = balanceOf(typed.account);
    if (typed.direction === "remove" && parsed > balance)
      return t("staff.adjust.amountAboveBalance", { balance: formatCoins(balance) });
    return undefined;
  };

  return (
    <form.AppForm>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        dismissible={!sending}
        title={step === "form" ? t("staff.adjust.title") : t("staff.adjust.reviewTitle")}
        description={
          step === "form"
            ? t("staff.adjust.lead", { handle: newest({ user }).user?.handle ?? "" })
            : t("staff.adjust.reviewLead")
        }
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => (step === "form" ? onOpenChange(false) : setStep("form"))}
              disabled={sending}
            >
              {step === "form" ? t("common:actions.cancel") : t("common:actions.back")}
            </Button>
            <form.SubmitButton
              form={formId}
              variant={step === "review" && values.direction === "remove" ? "danger" : "primary"}
            >
              {step === "form" ? t("staff.adjust.toReview") : t("staff.adjust.confirm")}
            </form.SubmitButton>
          </>
        }
      >
        <form.Form id={formId}>
          {step === "form" ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <span className="px-1 text-sm font-bold text-ink-soft">
                  {t("staff.adjust.account")}
                </span>
                <form.AppField name="account">
                  {(field) => (
                    <field.Control>
                      {(value: "coins" | "earnings", change) => (
                        <FilterChips<"coins" | "earnings">
                          label={t("staff.adjust.account")}
                          value={value}
                          onChange={change}
                          options={[
                            {
                              value: "coins",
                              label: t("staff.adjust.accountCoins", {
                                balance: formatCoins(coins),
                              }),
                            },
                            {
                              value: "earnings",
                              label: t("staff.adjust.accountEarnings", {
                                balance: formatCoins(earnings),
                              }),
                            },
                          ]}
                        />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="px-1 text-sm font-bold text-ink-soft">
                  {t("staff.adjust.direction")}
                </span>
                <form.AppField name="direction">
                  {(field) => (
                    <field.Control>
                      {(value: "add" | "remove", change) => (
                        <FilterChips<"add" | "remove">
                          label={t("staff.adjust.direction")}
                          value={value}
                          onChange={change}
                          options={[
                            { value: "add", label: t("staff.adjust.add") },
                            { value: "remove", label: t("staff.adjust.remove") },
                          ]}
                        />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
              </div>
              <form.AppField
                name="amount"
                validators={{
                  onChangeListenTo: ["account", "direction"],
                  onChange: ({ fieldApi }) => amountProblem(fieldApi.form.state.values),
                }}
              >
                {(field) => (
                  <field.TextField
                    label={t("staff.adjust.amount")}
                    inputMode="numeric"
                    autoComplete="off"
                  />
                )}
              </form.AppField>
              <form.AppField name="reason" validators={{ onChange: adjustmentReasonRule }}>
                {(field) => (
                  <field.TextArea
                    namespace="wallet"
                    label={t("staff.adjust.reason")}
                    hint={t("staff.adjust.reasonHint")}
                    maxLength={ADJUSTMENT_REASON_MAX}
                  />
                )}
              </form.AppField>
            </div>
          ) : (
            <dl className="divide-y-2 divide-line">
              <Fact label={t("staff.adjust.user")}>
                <UserName user={user} link={false} />{" "}
                <UserHandle user={user} className="text-ink-soft" />
              </Fact>
              <Fact label={t("staff.adjust.account")}>
                {t(
                  values.account === "coins" ? "history.filters.coins" : "history.filters.earnings",
                )}
              </Fact>
              <Fact label={t("staff.adjust.change")}>
                <Coins amount={delta} signed className="text-xl" />
              </Fact>
              <Fact label={t("staff.adjust.result")}>
                {formatCoins(current)} →{" "}
                <span className="font-black">{formatCoins(current + delta)}</span>
              </Fact>
              <Fact label={t("staff.adjust.reason")}>
                <span className="whitespace-pre-wrap">{values.reason.trim()}</span>
              </Fact>
            </dl>
          )}
        </form.Form>
      </Dialog>
    </form.AppForm>
  );
}
