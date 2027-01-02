import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { common, plans } from "@tokuly/api";
import {
  type ExpenseDraft,
  expenseCurrency,
  expenseDraft,
  expensePeople,
  formatMoney,
  hasRemainder,
  parseMoney,
  planQueries,
  readExpense,
  type SplitMethodKey,
  sharePreview,
  splitProblem,
  toExpenseInput,
  withEveryoneGoing,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import {
  EXPENSE_FIELD_OF_REASON,
  EXPENSE_TITLE_MAX,
  expenseTitleRule,
} from "@tokuly/core/plans/rules";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Dialog } from "#/components/ui/dialog";
import { KindInput } from "#/components/ui/field";
import { reasonOf, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { keys, planClient } from "../api";

type Method = SplitMethodKey;

/**
 * Records who paid what and how it is divided: equally, by exact amounts, or
 * by weights (2 : 1 : 1). Only people who are going can pay or hold a share.
 */
export function ExpenseDialog(props: ExpenseDialogProps) {
  const { plan, open } = props;
  const { t } = useTranslation("plans");
  // A community's plan carries the first few going; the expense is split among everyone who is.
  const going = useQuery({
    ...planQueries.going(planClient, plan.id),
    enabled: open && Boolean(plan.community),
  });
  if (!plan.community) return <LoadedExpenseDialog {...props} />;
  if (!open) return null;
  if (!going.data)
    return (
      <Dialog
        open
        onOpenChange={props.onOpenChange}
        title={t(props.expense ? "split.form.editTitle" : "split.form.title")}
      >
        <NotRead
          compact
          query={going}
          namespace="plans"
          loading={<Skeleton className="h-52 rounded-card" />}
        />
      </Dialog>
    );
  return <LoadedExpenseDialog {...props} plan={withEveryoneGoing(plan, going.data)} />;
}

interface ExpenseDialogProps {
  plan: plans.Plan;
  /** The expense being changed; unset for a new one. */
  expense?: plans.Expense;
  open: boolean;
  onOpenChange(open: boolean): void;
}

function LoadedExpenseDialog({ plan, expense, open, onOpenChange }: ExpenseDialogProps) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const me = useMe();
  const queryClient = useQueryClient();
  const currency = expenseCurrency(plan, expense);
  const myId = me?.user?.id ?? "";
  const people = expensePeople(plan, expense);

  const form = useAppForm({
    defaultValues: expenseDraft(plan, expense, myId),
    onSubmit: async ({ value, formApi }) => {
      const input = toExpenseInput(value, readExpense(value, people, currency), currency);
      try {
        if (expense) await planClient().updateExpense({ expenseId: expense.id, expense: input });
        else await planClient().addExpense({ planId: plan.id, expense: input });
        refresh();
        if (!expense || savedWhole(formApi, value)) onOpenChange(false);
        say(PLANS_ANSWERS, expense ? "split.saved" : "split.added");
      } catch (error) {
        showRefusal(formApi, error, EXPENSE_FIELD_OF_REASON, "plans");
      }
    },
  });
  const draft = useStore(form.store, (state) => state.values);
  const read = readExpense(draft, people, currency);
  const { included } = read;
  /** What is wrong with who the expense is for and how it is divided. */
  const splitWords = (value: ExpenseDraft): string | undefined => {
    const wrong = splitProblem(value, readExpense(value, people, currency));
    if (!wrong) return undefined;
    return wrong.key === "exact"
      ? t("split.form.errors.exact", { rest: formatMoney(wrong.rest, currency, i18n.language) })
      : t(`split.form.errors.${wrong.key}`);
  };

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: keys.expenses(plan.id) });
    void queryClient.invalidateQueries({ queryKey: keys.split(plan.id) });
    void queryClient.invalidateQueries({ queryKey: keys.plan(plan.id) });
  };
  const remove = useMutation({
    mutationFn: () => planClient().removeExpense({ expenseId: expense?.id ?? "" }),
    onSuccess: () => {
      refresh();
      onOpenChange(false);
      say(PLANS_ANSWERS, "split.removed");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "plans" })),
  });

  const toggle = (user: common.UserSummary) =>
    form.setFieldValue(
      "included",
      draft.included.includes(user.id)
        ? draft.included.filter((id) => id !== user.id)
        : [...draft.included, user.id],
    );
  const preview = (index: number): string =>
    sharePreview(draft, read, index, currency, i18n.language);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={expense ? t("split.form.editTitle") : t("split.form.title")}
        cancelLabel={false}
        aside={
          expense && {
            label: t("split.form.delete"),
            removes: true,
            loading: remove.isPending,
            onClick: () => remove.mutate(),
          }
        }
        submitLabel={expense ? t("split.form.save") : t("split.form.add")}
        submitProps={{ disabled: remove.isPending }}
      >
        <form.AppField
          name="title"
          validators={{
            onChange: ({ value }) =>
              value.trim() ? reasonOf(expenseTitleRule, value) : t("split.form.errors.title"),
          }}
        >
          {(field) => (
            <field.TextField
              namespace="plans"
              label={t("split.form.what")}
              placeholder={t("split.form.whatPlaceholder")}
              maxLength={EXPENSE_TITLE_MAX}
            />
          )}
        </form.AppField>
        <form.AppField
          name="amount"
          validators={{
            onChange: ({ value }) =>
              parseMoney(value, currency) === null ? t("split.form.errors.amount") : undefined,
          }}
        >
          {(field) => (
            <field.TextField
              kind="decimal"
              namespace="plans"
              label={t("split.form.amount", { currency })}
              placeholder="0"
            />
          )}
        </form.AppField>
        <div className="flex flex-col gap-2">
          <p className="px-1 text-sm font-bold text-ink-soft">{t("split.form.payer")}</p>
          {/* One row however many are going, as in the app. */}
          <ChoiceChips
            label={t("split.form.payer")}
            value={draft.payerId}
            onChange={(payerId) => form.setFieldValue("payerId", payerId)}
            options={people.map((user) => ({
              value: user.id,
              label: (
                <span className="flex items-center gap-1.5">
                  <Avatar user={user} size="xs" />
                  {user.id === myId
                    ? t("split.form.me", { name: nameOf({ user }) })
                    : nameOf({ user })}
                </span>
              ),
            }))}
          />
        </div>

        <div className="flex flex-col gap-2">
          <p className="px-1 text-sm font-bold text-ink-soft">{t("split.form.how")}</p>
          <form.AppField name="method">
            {(field) => (
              <Tabs<Method>
                value={field.state.value}
                onChange={field.handleChange}
                items={[
                  { value: "equal", label: t("split.form.equal") },
                  { value: "exact", label: t("split.form.exact") },
                  { value: "shares", label: t("split.form.shares") },
                ]}
              />
            )}
          </form.AppField>
          <ul className="flex flex-col gap-1">
            {people.map((user) => {
              const on = draft.included.includes(user.id);
              const index = included.findIndex((other) => other.id === user.id);
              return (
                // Drawn by hand: a tick box with the amount beside it, as tall without a field to write it in.
                <li
                  key={user.id}
                  className={cn(
                    "flex min-h-13 items-center gap-2 rounded-2xl px-2 py-1.5",
                    on && "bg-surface-2",
                  )}
                >
                  {/* biome-ignore lint/a11y/useSemanticElements: the whole row is the tick box. */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    aria-label={nameOf({ user })}
                    onClick={() => toggle(user)}
                    className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-lg border-2",
                        on ? "border-ink bg-lime text-[#17122b]" : "border-ink-faint",
                      )}
                    >
                      {on && <Check className="size-4" strokeWidth={3} />}
                    </span>
                    <Avatar user={user} size="xs" />
                    <span className="truncate font-bold">
                      <UserName user={user} link={false} />
                    </span>
                  </button>
                  {on && draft.method === "exact" && (
                    <form.AppField name={`exact.${user.id}`}>
                      {(field) => (
                        <KindInput
                          kind="decimal"
                          aria-label={t("split.form.exactFor", { name: nameOf({ user }) })}
                          placeholder="0"
                          value={field.state.value ?? ""}
                          onText={field.handleChange}
                          className="h-10 w-24 rounded-xl border-2 border-line bg-surface px-3 text-right font-bold focus:border-brand focus:outline-none"
                        />
                      )}
                    </form.AppField>
                  )}
                  {on && draft.method === "shares" && (
                    <form.AppField name={`weights.${user.id}`}>
                      {(field) => (
                        <KindInput
                          kind="whole"
                          aria-label={t("split.form.weightFor", { name: nameOf({ user }) })}
                          value={field.state.value ?? "1"}
                          onText={field.handleChange}
                          className="h-10 w-14 rounded-xl border-2 border-line bg-surface px-2 text-center font-bold focus:border-brand focus:outline-none"
                        />
                      )}
                    </form.AppField>
                  )}
                  {on && draft.method !== "exact" && (
                    <span className="w-20 shrink-0 text-right text-sm font-bold text-ink-soft">
                      {preview(index)}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {/* Read again with every part of it: the sum still missing is said while the parts are typed. */}
          <form.AppField
            name="included"
            validators={{
              onChangeListenTo: [
                "amount",
                "method",
                ...people.flatMap(({ id }) => [`exact.${id}`, `weights.${id}`] as const),
              ],
              onChange: ({ value, fieldApi }) =>
                splitWords({ ...fieldApi.form.state.values, included: value }),
            }}
          >
            {(field) => <field.Errors namespace="plans" live />}
          </form.AppField>
          <p
            className={cn("px-1 text-xs text-ink-faint", !hasRemainder(draft, read) && "invisible")}
          >
            {t("split.form.remainder")}
          </p>
          <p className="px-1 text-xs text-ink-faint">{t("split.form.goingOnly")}</p>
        </div>
      </FormDialog>
    </form.AppForm>
  );
}
