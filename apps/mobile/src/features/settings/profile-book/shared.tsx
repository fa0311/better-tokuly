import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, create, errorReason, identity } from "@tokuly/api";
import {
  type AudienceName,
  audienceName,
  changedAudiences,
  type ExtrasAudiences,
  offeredAudiences,
  profileKeys,
  saveProfileExtras,
} from "@tokuly/core/profile";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import * as v from "valibot";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { TextField, type TextFieldProps } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe, useSessionStore } from "#/features/session/store";
import { errorMessage, reasonText } from "#/lib/errors";
import { adoptMe } from "../data";

export const NS = "profileBook";

/** One part of the プロフ帳: what it holds now, as the server has it. */
export interface PartProps {
  extras: identity.ProfileExtras;
}

interface Save {
  patch: Parameters<typeof saveProfileExtras>[1];
  audiences?: Partial<ExtrasAudiences>;
}

/**
 * Saves a part as the account that is signed in now and puts what the server stored into its
 * session; `onSaved` gets it for the part's draft. A refusal is said (`onRefused` takes the ones
 * that belong under a field, by returning true).
 */
export function useSavePart(
  { extras }: PartProps,
  onSaved: (extras: identity.ProfileExtras) => void,
  onRefused?: (reason: string | undefined, message: string) => boolean,
) {
  const { t } = useTranslation(NS);
  const query = useQueryClient();
  // What the draft was made from. The account may be read again while a draft is open: an audience
  // left alone in it must not count as chosen because the server's is another one by now.
  const base = useRef(extras);
  return useMutation({
    mutationFn: ({ patch, audiences = {} }: Save) =>
      asAccount(async (account) => {
        const saved =
          (
            await saveProfileExtras(
              () => account.api.service(identity.AccountService),
              patch,
              changedAudiences(base.current, audiences),
            )
          ).extras ?? create(identity.ProfileExtrasSchema);
        const { state } = useSessionStore.getState();
        if (state.status === "signedIn" && state.sessionId === account.sessionId)
          adoptMe(account, { ...state.me, extras: saved });
        return saved;
      }),
    onSuccess: (saved) => {
      if (!saved) return;
      base.current = saved;
      onSaved(saved);
      void query.invalidateQueries({ queryKey: profileKeys.profiles });
      toast.success(t("saved"));
    },
    onError: (error) => {
      const message = errorMessage(error, { namespace: NS });
      if (!onRefused?.(errorReason(error), message)) toast.error(message);
    },
  });
}

/**
 * Whether every value keeps its rule. What is wrong first is said in a toast as well: its field
 * may be a page above the save button.
 */
export function allValid(checks: readonly (readonly [v.GenericSchema, unknown])[]): boolean {
  for (const [rule, value] of checks) {
    const reason = v.safeParse(rule, value).issues?.[0]?.message;
    if (reason === undefined) continue;
    toast.error(reasonText(reason, { namespace: NS }) ?? errorMessage(undefined));
    return false;
  }
  return true;
}

/**
 * A text field with the server's rule for it (`@tokuly/core/profile/rules`): what is wrong is
 * said once the field was left, or once saving was tried (`tried`).
 */
export function RuleField({
  rule,
  tried,
  error,
  onBlur,
  ...field
}: TextFieldProps & { value: string; rule: v.GenericSchema; tried: boolean }) {
  const [left, setLeft] = useState(false);
  const reason = v.safeParse(rule, field.value).issues?.[0]?.message;
  // An empty field that was only passed by is no mistake yet.
  const wrong =
    reason && (tried || (left && field.value !== ""))
      ? reasonText(reason, { namespace: NS })
      : undefined;
  return (
    <TextField
      {...field}
      error={wrong ?? error}
      onBlur={(event) => {
        setLeft(true);
        onBlur?.(event);
      }}
    />
  );
}

/** だれに見せるか of one part, under its field; `what` says which. */
export function AudienceRow({
  what,
  value,
  onChange,
  testID,
}: {
  what?: string;
  value: common.Visibility;
  onChange(value: common.Visibility): void;
  testID: string;
}) {
  const { t } = useTranslation(NS);
  const limited = useMe()?.publicPostingLimited ?? false;
  const current = audienceName(value);
  return (
    <SelectField<AudienceName>
      testID={testID}
      label={t("whoSees")}
      hint={what}
      value={current}
      options={offeredAudiences(limited, current).map((name) => ({
        value: name,
        label: t(`audience.${name}`),
      }))}
      onChange={(name) => onChange(common.Visibility[name])}
    />
  );
}

/** The foot of a part: its save button, and what stands beside it. */
export function SaveBar({
  testID,
  saving,
  disabled,
  onPress,
  children,
}: {
  testID: string;
  saving: boolean;
  disabled?: boolean;
  onPress(): void;
  children?: ReactNode;
}) {
  const { t } = useTranslation(NS);
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-2 p-4">
      <View className="flex-row flex-wrap gap-2">{children}</View>
      <Button
        testID={testID}
        loading={saving}
        disabled={disabled || saving}
        onPress={() => {
          // A field still in focus would pull the page back to itself when its saved text arrives.
          Keyboard.dismiss();
          onPress();
        }}
      >
        {t("save")}
      </Button>
    </View>
  );
}

/** Keys for rows that have none of their own yet, so an edited row stays itself when others move. */
export function useRowKeys(): () => string {
  const next = useRef(0);
  return () => `new-${next.current++}`;
}

/** `rows` with the row of `key` changed. */
export function changeRow<T extends { key: string }>(
  rows: readonly T[],
  key: string,
  patch: Partial<T>,
): T[] {
  return rows.map((row) => (row.key === key ? { ...row, ...patch } : row));
}
