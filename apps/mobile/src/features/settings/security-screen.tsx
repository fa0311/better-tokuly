import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, identity, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { signOutSessions } from "@tokuly/core/session";
import { TOTP_FIELD_OF_REASON, totpOrRecoveryCodeRule } from "@tokuly/core/session/rules";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { router } from "expo-router";
import {
  Globe,
  Laptop,
  MonitorSmartphone,
  ShieldCheck,
  ShieldOff,
  Smartphone,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { refuseFields, useAppForm, useSubmitting } from "#/components/form";
import { FillsDown, Held, HeldBack, HeldScope } from "#/components/held";
import { FlashList } from "#/components/list";
import { NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { SectionSlice } from "#/components/row";
import { SafeAreaView } from "#/components/safe-area";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { adoptTotp } from "./data";
import { PasskeysSection } from "./passkeys-section";
import { securityKeys } from "./security-keys";
import { RecentSecurityEvents } from "./security-log";
import { IconTile } from "./setting-icon";

/** What stands in the devices' box: a device, or under them the button that signs all others out. */
type DeviceRow = { id: string; session?: identity.Session };

/**
 * How the account is protected: passkeys, two-step verification and the devices
 * signed in to it, approving another device's sign-in, and what happened
 * to its sign-in lately, as on the web. It is one list, whose rows are the devices: an account
 * may have hundreds, and only those near the screen are drawn.
 */
export function SecurityScreen() {
  const { t } = useTranslation("settings");
  const { read, sessions, others, revoke, askFirst } = useSessions();
  const rows: DeviceRow[] = sessions.map((session) => ({ id: session.id, session }));
  if (others.length > 1) rows.push({ id: "others" });
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      {/* What the list begins with holds back its rows and its end, as the parts of a `Page` do what is under them. */}
      <HeldScope>
        <FlashList
          testID="security-screen"
          data={rows}
          keyExtractor={(row) => row.id}
          getItemType={(row) => (row.session ? "device" : "others")}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 48 }}
          ListHeaderComponent={
            <View className={`gap-4 ${notRead(read) ? "" : "pb-2"}`}>
              <FillsDown>
                <PasskeysSection />
                <TotpSection />
                <DevicesHead read={read} />
              </FillsDown>
            </View>
          }
          renderItem={({ item: { session }, index }) => (
            <HeldBack>
              <SectionSlice first={index === 0} last={index === rows.length - 1}>
                {session ? (
                  <SessionRow
                    session={session}
                    disabled={revoke.isPending}
                    onRevoke={(name) =>
                      askFirst(t("security.sessions.revokeTitle", { name }), [session])
                    }
                  />
                ) : (
                  <View className="items-start px-2 py-2">
                    <Button
                      testID="session-revoke-others"
                      size="sm"
                      variant="ghost"
                      tint="danger"
                      disabled={revoke.isPending}
                      onPress={() => askFirst(t("security.sessions.revokeOthersTitle"), others)}
                    >
                      {t("security.sessions.revokeOthers")}
                    </Button>
                  </View>
                )}
              </SectionSlice>
            </HeldBack>
          )}
          ListFooterComponent={
            <HeldBack className="gap-4 pt-4">
              {/* What is read for down here holds back nothing over it. */}
              <HeldScope>
                <Section>
                  <Row
                    testID="security-device"
                    leading={<IconTile icon={MonitorSmartphone} tint="lime" />}
                    title={t("security.device.linkTitle")}
                    note={t("security.device.linkHint")}
                    onPress={() => router.push("/settings/device-login")}
                  />
                </Section>
                <RecentSecurityEvents />
              </HeldScope>
            </HeldBack>
          }
        />
      </HeldScope>
    </SafeAreaView>
  );
}

/** Two-step verification: on (set up on its own screen) or off (with a code). */
function TotpSection() {
  const { t } = useTranslation(["settings", "common"]);
  const me = useMe();
  const [disabling, setDisabling] = useState(false);
  if (!me) return null;
  const on = me.totpEnabled;
  return (
    <Section title={t("settings:security.totp.title")} lead={t("settings:security.totp.lead")}>
      <View className="gap-3 p-4">
        <View className="flex-row items-center gap-3">
          <IconTile icon={on ? ShieldCheck : ShieldOff} tint={on ? "lime" : undefined} />
          <View className="flex-1">
            <Chip testID="totp-state" tone={on ? "lime" : "gray"}>
              {on ? t("settings:security.totp.on") : t("settings:security.totp.off")}
            </Chip>
          </View>
          <Button
            testID={on ? "totp-disable" : "totp-enable"}
            size="sm"
            variant={on ? "secondary" : "lime"}
            onPress={() => (on ? setDisabling(true) : router.push("/settings/totp"))}
          >
            {on ? t("settings:security.totp.disable") : t("settings:security.totp.enable")}
          </Button>
        </View>
        <Text className="text-sm text-ink-soft">
          {on ? t("settings:security.totp.onHint") : t("settings:security.totp.offHint")}
        </Text>
        {/* Mounted anew each time: a code typed and thought better of does not stay. */}
        {on && disabling && <DisableTotp onClose={() => setDisabling(false)} />}
      </View>
    </Section>
  );
}

/** Off again takes a code, of the app or one of the recovery codes. */
function DisableTotp({ onClose }: { onClose(): void }) {
  const { t } = useTranslation(["settings", "common"]);
  const query = useQueryClient();
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { code: "" },
    onSubmit: async ({ value, formApi }) => {
      setRefused(undefined);
      try {
        const done = await asAccount(async (account) => {
          await account.api
            .service(identity.AccountService)
            .disableTotp({ code: value.code.trim() });
          await adoptTotp(account, false);
          return true;
        });
        if (!done) return;
        onClose();
        void query.invalidateQueries({ queryKey: securityKeys.events });
        say(SETTINGS_ANSWERS, "security.totp.disabled");
      } catch (error) {
        setRefused(refuseFields(formApi, error, TOTP_FIELD_OF_REASON, "settings"));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="totp-disable-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-4 pt-2 pb-6"
        footer={
          <View className="flex-row justify-end gap-2">
            <Button variant="ghost" disabled={submitting} onPress={onClose}>
              {t("common:actions.cancel")}
            </Button>
            <form.AppForm>
              <form.SubmitButton testID="totp-disable-confirm" variant="danger">
                {t("settings:security.totp.disableConfirm")}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        }
      >
        <Heading lead={t("settings:security.totp.disableLead")}>
          {t("settings:security.totp.disableTitle")}
        </Heading>
        <form.AppField name="code" validators={{ onChange: totpOrRecoveryCodeRule }}>
          {(field) => (
            <field.TwoStepCode
              namespace="settings"
              testID="totp-disable-code"
              label={t("settings:security.totp.disableCode")}
            />
          )}
        </form.AppField>
        <FormError>{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}

function platformIcon(platform = common.Platform.UNSPECIFIED) {
  if (platform === common.Platform.IOS || platform === common.Platform.ANDROID) return Smartphone;
  return platform === common.Platform.DESKTOP ? Laptop : Globe;
}

/** The devices signed in to the account, this one first; any other can be signed out. */
function useSessions() {
  const { t } = useTranslation(["settings", "common"]);
  const query = useQueryClient();
  const read = useQuery({
    queryKey: securityKeys.sessions,
    queryFn: () => api().service(identity.AccountService).listSessions({}),
  });
  const { data } = read;
  const revoke = useMutation({
    mutationFn: async (sessions: identity.Session[]) => {
      const account = currentAccount();
      if (!account) return;
      await signOutSessions(
        account.api.service(identity.AccountService),
        sessions.filter((session) => session.id !== account.sessionId),
      );
    },
    onSuccess: (_, sessions) =>
      say(
        SETTINGS_ANSWERS,
        sessions.length === 1 ? "security.sessions.revoked" : "security.sessions.revokedOthers",
      ),
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
    // Signing a device out is an event of the log under this list.
    onSettled: () =>
      Promise.all([
        query.invalidateQueries({ queryKey: securityKeys.sessions }),
        query.invalidateQueries({ queryKey: securityKeys.events }),
      ]),
  });
  const askFirst = (title: string, sessions: identity.Session[]) =>
    void confirm({
      title: title,
      description: t("settings:security.sessions.revokeBody"),
      confirmLabel: t("settings:security.sessions.revokeConfirm"),
      danger: true,
      send: () => revoke.mutateAsync(sessions),
    });

  const sessions = [...(data?.sessions ?? [])].sort(
    (a, b) =>
      Number(b.current) - Number(a.current) || toMillis(b.lastActiveAt) - toMillis(a.lastActiveAt),
  );
  const others = sessions.filter((session) => !session.current);
  return { read, sessions, others, revoke, askFirst };
}

/** The heading over the devices, and what stands in their place until they are there. */
function DevicesHead({ read }: { read: ReturnType<typeof useSessions>["read"] }) {
  const { t } = useTranslation("settings");
  const words = { title: t("security.sessions.title"), lead: t("security.sessions.lead") };
  // A list that could not be read is not "no devices".
  return notRead(read) ? (
    <Section {...words}>
      <NotRead
        query={read}
        namespace="settings"
        compact
        loading={
          <Held>
            <Spinner />
          </Held>
        }
      />
    </Section>
  ) : (
    <Heading level={4} lead={words.lead}>
      {words.title}
    </Heading>
  );
}

function SessionRow({
  session,
  disabled,
  onRevoke,
}: {
  session: identity.Session;
  disabled: boolean;
  onRevoke(name: string): void;
}) {
  const { t } = useTranslation("settings");
  const name = session.client?.deviceName || t("security.unknownDevice");
  const place = session.location || session.ip;
  const when = session.current
    ? t("security.sessions.activeNow")
    : compactAge(i18n, toMillis(session.lastActiveAt));
  return (
    <Row
      testID="session-row"
      leading={<IconTile icon={platformIcon(session.client?.platform)} tint="sky" />}
      title={name}
      note={place ? `${place} · ${when}` : when}
      below={
        (session.addedBySwitch || session.parked) && (
          <View className="mt-1 flex-row flex-wrap gap-1">
            {session.addedBySwitch && (
              <Chip tone="gray">{t("security.sessions.addedBySwitch")}</Chip>
            )}
            {session.parked && <Chip tone="sun">{t("security.sessions.parked")}</Chip>}
          </View>
        )
      }
    >
      {session.current ? (
        <Chip tone="lime">{t("security.sessions.current")}</Chip>
      ) : (
        <Button
          testID={`session-revoke-${session.id}`}
          size="sm"
          variant="secondary"
          disabled={disabled}
          onPress={() => onRevoke(name)}
        >
          {t("security.sessions.revoke")}
        </Button>
      )}
    </Row>
  );
}
