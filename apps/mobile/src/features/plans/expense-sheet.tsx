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
  planKeys,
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
import { Check } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { reasonOf, showRefusal, useAppForm } from "#/components/form";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead } from "#/components/page";
import { RemoveButton } from "#/components/remove-button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Tabs } from "#/components/tabs";
import { Field, KindInput } from "#/components/text-field";
import { useMe } from "#/features/session/store";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { asViewer, showPlanError } from "./actions";
import { planClient } from "./data";

/**
 * Records who paid what and how it is divided, as the web's expense dialog:
 * equally, by exact amounts, or by weights (2 : 1 : 1). Only people who are
 * going can pay or hold a share. `expense` is the one being changed; unset
 * for a new one.
 */
export function ExpenseSheet({
  plan,
  expense,
  visible,
  onClose,
}: {
  plan: plans.Plan;
  expense?: plans.Expense;
  visible: boolean;
  onClose(): void;
}) {
  // A community's plan carries the first few going; the expense is split among everyone who is.
  const going = useQuery({
    ...planQueries.going(planClient, plan.id),
    enabled: visible && Boolean(plan.community),
  });
  const everyone = plan.community ? going.data && withEveryoneGoing(plan, going.data) : plan;
  return (
    <Sheet visible={visible} onClose={onClose} testID="expense-sheet">
      {/* A fresh form each time it opens, from the expense as it is now. */}
      {visible &&
        (everyone ? (
          <ExpenseForm plan={everyone} expense={expense} onDone={onClose} />
        ) : (
          <NotRead query={going} namespace="plans" compact />
        ))}
    </Sheet>
  );
}

function ExpenseForm({
  plan,
  expense,
  onDone,
}: {
  plan: plans.Plan;
  expense?: plans.Expense;
  onDone(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const me = useMe();
  const myId = me?.user?.id ?? "";
  const queryClient = useQueryClient();
  const currency = expenseCurrency(plan, expense);
  const people = expensePeople(plan, expense);
  /** What is wrong with who the expense is for and how it is divided. */
  const splitWords = (value: ExpenseDraft): string | undefined => {
    const wrong = splitProblem(value, readExpense(value, people, currency));
    if (!wrong) return undefined;
    return wrong.key === "exact"
      ? t("split.form.errors.exact", { rest: formatMoney(wrong.rest, currency, i18n.language) })
      : t(`split.form.errors.${wrong.key}`);
  };

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: planKeys.expenses(plan.id) });
    void queryClient.invalidateQueries({ queryKey: planKeys.split(plan.id) });
    void queryClient.invalidateQueries({ queryKey: planKeys.plan(plan.id) });
  };
  const save = useMutation({
    mutationFn: (value: ExpenseDraft) => {
      const input = toExpenseInput(value, readExpense(value, people, currency), currency);
      return asViewer<{ expense?: plans.Expense }>((service) =>
        expense
          ? service.updateExpense({ expenseId: expense.id, expense: input })
          : service.addExpense({ planId: plan.id, expense: input }),
      );
    },
    onSuccess: (response) => {
      if (!response) return;
      refresh();
      say(PLANS_ANSWERS, expense ? "split.saved" : "split.added");
      onDone();
    },
  });
  const form = useAppForm({
    defaultValues: expenseDraft(plan, expense, myId),
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, EXPENSE_FIELD_OF_REASON, "plans");
      }
    },
  });
  const draft = useStore(form.store, (state) => state.values);
  const read = readExpense(draft, people, currency);
  const remove = useMutation({
    mutationFn: () =>
      asViewer((service) => service.removeExpense({ expenseId: expense?.id ?? "" })),
    onSuccess: (response) => {
      if (!response) return;
      refresh();
      say(PLANS_ANSWERS, "split.removed");
      onDone();
    },
    onError: showPlanError,
  });

  const toggle = (user: common.UserSummary) =>
    form.setFieldValue(
      "included",
      draft.included.includes(user.id)
        ? draft.included.filter((id) => id !== user.id)
        : [...draft.included, user.id],
    );

  const remainder = hasRemainder(draft, read);
  return (
    <FormScrollView
      contentContainerClassName="gap-4 px-2 pb-4"
      footer={
        <>
          <form.AppForm>
            <form.SubmitButton testID="expense-save" block disabled={remove.isPending}>
              {expense ? t("split.form.save") : t("split.form.add")}
            </form.SubmitButton>
          </form.AppForm>
          {expense && (
            <RemoveButton
              testID="expense-delete"
              loading={remove.isPending}
              onPress={() => remove.mutate()}
            >
              {t("split.form.delete")}
            </RemoveButton>
          )}
        </>
      }
    >
      <Text className="text-center text-lg font-black text-ink">
        {expense ? t("split.form.editTitle") : t("split.form.title")}
      </Text>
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
            testID="expense-title"
            labelTestID="expense-title-label"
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
            testID="expense-amount"
            label={t("split.form.amount", { currency })}
            placeholder="0"
          />
        )}
      </form.AppField>

      <Field label={t("split.form.payer")}>
        <View className="flex-row flex-wrap gap-2">
          {people.map((user) => {
            const selected = draft.payerId === user.id;
            return (
              <Pressable
                key={user.id}
                testID={`expense-payer-${user.id}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => form.setFieldValue("payerId", user.id)}
                className={`flex-row items-center gap-1.5 rounded-full border-2 py-1 pr-3 pl-1 ${
                  selected ? "border-ink bg-brand-soft" : "border-line bg-surface"
                }`}
              >
                <UserFace link={false} user={user} size="xs" />
                <Text className="text-sm font-black text-ink">
                  {user.id === myId
                    ? t("split.form.me", { name: nameOf({ user: user }) })
                    : nameOf({ user: user })}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Field>

      <Field label={t("split.form.how")}>
        <form.AppField name="method">
          {(field) => (
            <Tabs<SplitMethodKey>
              testID="expense-method"
              value={draft.method}
              onChange={(method) => field.handleChange(method)}
              items={[
                { value: "equal", label: t("split.form.equal") },
                { value: "exact", label: t("split.form.exact") },
                { value: "shares", label: t("split.form.shares") },
              ]}
            />
          )}
        </form.AppField>
        <View className="gap-1">
          {people.map((user) => {
            const on = draft.included.includes(user.id);
            const index = read.included.findIndex((other) => other.id === user.id);
            return (
              // Drawn by hand: a tick box with the amount beside it, as tall without a field to write it in.
              <View
                key={user.id}
                className={`min-h-[52px] flex-row items-center gap-2 rounded-2xl px-2 py-1.5 ${on ? "bg-surface-2" : ""}`}
              >
                <Pressable
                  testID={`expense-person-${user.id}`}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={nameOf({ user: user })}
                  onPress={() => toggle(user)}
                  className="min-h-10 flex-1 flex-row items-center gap-2.5"
                >
                  <View
                    className={`size-7 items-center justify-center rounded-lg border-2 ${
                      on ? "border-ink bg-lime" : "border-line"
                    }`}
                  >
                    {on && <Check size={16} strokeWidth={3} color={INK_ON_BRIGHT} />}
                  </View>
                  <UserFace link={false} user={user} size="xs" />
                  <UserName link={false} user={user} size="md" className="font-bold text-ink" />
                </Pressable>
                {on && draft.method === "exact" && (
                  <form.AppField name={`exact.${user.id}`}>
                    {(field) => (
                      <KindInput
                        kind="decimal"
                        testID={`expense-exact-${user.id}`}
                        accessibilityLabel={t("split.form.exactFor", { name: nameOf({ user }) })}
                        placeholder="0"
                        placeholderTextColor={colors["ink-faint"]}
                        value={draft.exact[user.id] ?? ""}
                        onChangeText={(value) => field.handleChange(value)}
                        className="h-10 w-24 rounded-xl py-0 border-2 border-line bg-surface px-3 text-right font-bold text-ink"
                      />
                    )}
                  </form.AppField>
                )}
                {on && draft.method === "shares" && (
                  <form.AppField name={`weights.${user.id}`}>
                    {(field) => (
                      <KindInput
                        kind="whole"
                        testID={`expense-weight-${user.id}`}
                        accessibilityLabel={t("split.form.weightFor", { name: nameOf({ user }) })}
                        value={draft.weights[user.id] ?? "1"}
                        onChangeText={(value) => field.handleChange(value)}
                        className="h-10 w-14 rounded-xl py-0 border-2 border-line bg-surface px-2 text-center font-bold text-ink"
                      />
                    )}
                  </form.AppField>
                )}
                {on && draft.method !== "exact" && (
                  <Text className="w-20 text-right text-sm font-bold text-ink-soft">
                    {sharePreview(draft, read, index, currency, i18n.language)}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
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
          {(field) => <field.Errors live namespace="plans" />}
        </form.AppField>
        <View
          style={{ opacity: remainder ? 1 : 0 }}
          accessibilityElementsHidden={!remainder}
          importantForAccessibility={remainder ? "auto" : "no-hide-descendants"}
        >
          <Text className="px-1 text-xs text-ink-faint">{t("split.form.remainder")}</Text>
        </View>
        <Text className="px-1 text-xs text-ink-faint">{t("split.form.goingOnly")}</Text>
      </Field>
    </FormScrollView>
  );
}
