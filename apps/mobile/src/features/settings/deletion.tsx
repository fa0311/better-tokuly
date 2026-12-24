import { useMutation } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { CalendarClock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Section } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { FormError, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { refusal } from "#/lib/field-error";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { adoptMe } from "./data";

const DAY_MS = 24 * 3600 * 1000;

/** When the account will be erased, and the way to keep it after all. */
export function DeletionScheduled({ me }: { me: identity.Me }) {
  const { t, i18n } = useTranslation("settings");
  const cancel = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        await account.api.service(identity.AccountService).cancelAccountDeletion({});
        return adoptMe(account, { ...me, deletionScheduledAt: undefined });
      }),
    onSuccess: (kept) => {
      if (kept) toast.success(t("data.deletion.cancelled"));
    },
  });
  const scheduled = toDate(me.deletionScheduledAt);
  if (!scheduled) return null;
  const daysLeft = Math.max(0, Math.ceil((scheduled.getTime() - Date.now()) / DAY_MS));
  return (
    <View className="gap-3">
      <View testID="deletion-scheduled" className="flex-row gap-3 rounded-3xl bg-sun p-4">
        <CalendarClock size={24} color={INK_ON_BRIGHT} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-black" style={{ color: INK_ON_BRIGHT }}>
            {t("data.deletion.scheduled", {
              date: scheduled.toLocaleDateString(i18n.language, { dateStyle: "long" }),
            })}
          </Text>
          <Text className="text-sm leading-relaxed" style={{ color: INK_ON_BRIGHT }}>
            {t("data.deletion.scheduledBody", { count: daysLeft })}
          </Text>
        </View>
      </View>
      <FormError>
        {cancel.error ? errorMessage(cancel.error, { namespace: "settings" }) : undefined}
      </FormError>
      <Button
        testID="deletion-cancel"
        variant="lime"
        block
        loading={cancel.isPending}
        onPress={() => cancel.mutate()}
      >
        {t("data.deletion.cancel")}
      </Button>
    </View>
  );
}

/**
 * Deleting the account. A request only schedules it: the account is erased after the grace
 * period, and can be kept by cancelling before that.
 */
export function DeletionSection({ me }: { me: identity.Me }) {
  const { t } = useTranslation("settings");
  const [asking, setAsking] = useState(false);
  const scheduled = me.deletionScheduledAt !== undefined;
  return (
    <Section
      title={t("data.deletion.title")}
      lead={scheduled ? undefined : t("data.deletion.lead")}
    >
      <View className="p-4">
        {scheduled ? (
          <DeletionScheduled me={me} />
        ) : (
          <Button testID="deletion-start" variant="danger" onPress={() => setAsking(true)}>
            {t("data.deletion.start")}
          </Button>
        )}
      </View>
      {/* Mounted anew each time: a password typed and thought better of does not stay. */}
      {asking && !scheduled && <DeletionSheet me={me} onClose={() => setAsking(false)} />}
    </Section>
  );
}

/** Asks for the reason, the password and the handle, then schedules the deletion. */
function DeletionSheet({ me, onClose }: { me: identity.Me; onClose(): void }) {
  const { t } = useTranslation("settings");
  const handle = me.user?.handle ?? "";
  const [reason, setReason] = useState("");
  const [password, setPassword] = useState("");
  const [typedHandle, setTypedHandle] = useState("");
  const request = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        const response = await account.api
          .service(identity.AccountService)
          .requestAccountDeletion({ currentPassword: password, reason: reason.trim() });
        return adoptMe(account, { ...me, deletionScheduledAt: response.deletionScheduledAt });
      }),
    onSuccess: (done) => {
      if (!done) return;
      onClose();
      toast.success(t("data.deletion.requested"));
    },
  });
  const refused =
    request.error && refusal(request.error, { INVALID_CREDENTIALS: "password" } as const);
  // Typing the handle makes sure this is the account the person means to delete.
  const confirmed = typedHandle.trim().replace(/^@/, "").toLowerCase() === handle.toLowerCase();
  return (
    <Sheet visible onClose={onClose} dismissible={!request.isPending} testID="deletion-sheet">
      <ScrollView keyboardShouldPersistTaps="handled">
        <View className="gap-4 px-4 pt-2 pb-6">
          <View className="gap-1">
            <Text accessibilityRole="header" className="text-lg font-black text-ink">
              {t("data.deletion.dialogTitle")}
            </Text>
            <Text className="text-sm text-ink-soft">{t("data.deletion.dialogLead")}</Text>
          </View>
          <View className="gap-1 rounded-2xl bg-surface-2 p-4">
            {(["grace", "everything", "handle"] as const).map((point) => (
              <Text key={point} className="text-sm leading-relaxed text-ink">
                ・{t(`data.deletion.points.${point}`)}
              </Text>
            ))}
          </View>
          <TextField
            testID="deletion-reason"
            label={t("data.deletion.reason")}
            placeholder={t("data.deletion.reasonPlaceholder")}
            // The server keeps the first 500 characters.
            maxLength={500}
            multiline
            value={reason}
            onChangeText={setReason}
          />
          {me.hasPassword && (
            <TextField
              testID="deletion-password"
              label={t("account.password.current")}
              value={password}
              onChangeText={setPassword}
              error={refused?.field === "password" ? refused.message : undefined}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
            />
          )}
          <TextField
            testID="deletion-handle"
            label={t("data.deletion.typeHandle", { handle })}
            value={typedHandle}
            onChangeText={setTypedHandle}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect={false}
          />
          <FormError>{refused && !refused.field ? refused.message : undefined}</FormError>
          <Button
            testID="deletion-confirm"
            variant="danger"
            block
            loading={request.isPending}
            disabled={!confirmed || (me.hasPassword && !password)}
            onPress={() => request.mutate()}
          >
            {t("data.deletion.confirm")}
          </Button>
          <Button
            testID="deletion-keep"
            variant="ghost"
            block
            disabled={request.isPending}
            onPress={onClose}
          >
            {t("data.deletion.keep")}
          </Button>
        </View>
      </ScrollView>
    </Sheet>
  );
}
