import { useQueryClient } from "@tanstack/react-query";
import { common, create, identity } from "@tokuly/api";
import {
  AUDIENCES,
  type AudienceName,
  audienceName,
  type ExtrasAudiences,
  type ExtrasPatch,
  profileKeys,
  saveProfileExtras,
} from "@tokuly/core/profile";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import { SelectField } from "#/components/form-rows";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useSessionStore } from "#/features/session/store";
import { adoptMe } from "../data";

export const NS = "profileBook";

/** One part of the プロフ帳: what it holds now, as the server has it. */
export interface PartProps {
  extras: identity.ProfileExtras;
}

/**
 * What a part's form was made from (`base`), and its save, as the account that is signed in now,
 * which sends only what differs from `base` and puts what the server stored into the session. The
 * account may be read again while the form is open; `base` stays until the part was saved, so that
 * what was left alone does not count as changed. A refusal is thrown, for the part's form to place.
 */
export function usePart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const query = useQueryClient();
  const [base, setBase] = useState(extras);
  const save = async (patch: ExtrasPatch, audiences: Partial<ExtrasAudiences> = {}) => {
    const stored = await asAccount(async (account) => {
      const response = await saveProfileExtras(
        () => account.api.service(identity.AccountService),
        base,
        patch,
        audiences,
      );
      const now = response.extras ?? create(identity.ProfileExtrasSchema);
      const { state } = useSessionStore.getState();
      if (state.status === "signedIn" && state.sessionId === account.sessionId)
        adoptMe(account, { ...state.me, extras: now });
      return now;
    });
    if (!stored) return undefined;
    // A field still in focus would pull the page back to itself when its saved text arrives.
    Keyboard.dismiss();
    setBase(stored);
    void query.invalidateQueries({ queryKey: profileKeys.profiles });
    toast.success(t("saved"));
    return stored;
  };
  return { base, save };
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
  const current = audienceName(value);
  return (
    <SelectField<AudienceName>
      testID={testID}
      label={t("whoSees")}
      hint={what}
      value={current}
      options={AUDIENCES.map((name) => ({
        value: name,
        label: t(`audience.${name}`),
      }))}
      onChange={(name) => onChange(common.Visibility[name])}
    />
  );
}

/** The foot of a part: its save button (`children`), and what stands beside it. */
export function SaveBar({ beside, children }: { beside?: ReactNode; children: ReactNode }) {
  return (
    <View className="flex-row flex-wrap items-center justify-between gap-2 p-4">
      <View className="flex-row flex-wrap gap-2">{beside}</View>
      {children}
    </View>
  );
}

/** Keys for rows that have none of their own yet, so an edited row stays itself when others move. */
export function useRowKeys(): () => string {
  const next = useRef(0);
  return () => `new-${next.current++}`;
}
