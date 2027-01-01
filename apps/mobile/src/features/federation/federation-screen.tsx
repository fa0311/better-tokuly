import { useStore } from "@tanstack/react-form";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { type Api, federation, toDate } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import {
  federationKeys,
  federationQueries,
  typedAccount,
  unavailableText,
} from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import { remoteAccountRule } from "@tokuly/core/federation/rules";
import { formatDate } from "@tokuly/core/format";
import { ownAccount, shownAccount, shownName } from "@tokuly/core/hosts";
import { Ban, KeyRound, MoreHorizontal, Share2, UserMinus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { submitForm, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Held, useHeld } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Page, Row, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { errorMessage, notThere } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { RemoteAccountRow, RemoteAccountView } from "./remote-account";

const service = (from: Api) => from.service(federation.FederationService);

/**
 * The account on Misskey, Mastodon and other servers, as on the web
 * (`settings/federation`): the switch, the address, finding and following
 * accounts elsewhere, the followers there, the servers hidden, the signing key, and what is shared.
 */
export function FederationScreen() {
  const { t } = useTranslation("federation");
  const { colors } = useTheme();
  const query = useQueryClient();
  const read = useQuery(federationQueries.settings(() => service(api())));
  const [saving, setSaving] = useState(false);
  const settings = read.data?.settings;
  if (!settings) return <NotRead query={read} />;
  const unavailable = unavailableText(settings.unavailableReason);

  const save = async (enabled: boolean) => {
    // The change is the account's that made it, even if another one is active by the answer.
    const account = currentAccount();
    if (!account) return;
    setSaving(true);
    try {
      const response = await service(account.api).updateFederationSettings({ enabled });
      if (!isActive(account)) return;
      query.setQueryData(federationKeys.settings, response);
      void query.invalidateQueries({ queryKey: federationKeys.followers });
      say(FEDERATION_ANSWERS, enabled ? "toast.on" : "toast.off");
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "federation" }));
      return REFUSED;
    } finally {
      if (isActive(account)) setSaving(false);
    }
  };
  const turnOff = () =>
    void confirm({
      title: t("off.title"),
      description: t("off.body"),
      confirmLabel: t("off.confirm"),
      danger: true,
      send: () => save(false),
    });

  return (
    <Page
      testID="federation-screen"
      refresh={() => query.refetchQueries({ queryKey: federationKeys.all, type: "active" })}
    >
      <Section title={t("group")} lead={t("lead")}>
        <SwitchRow
          testID="federation-toggle"
          label={t("toggle")}
          hint={
            unavailable
              ? t(unavailable)
              : settings.enabled
                ? t("onHint", { address: ownAccount(settings.address) })
                : t("offHint")
          }
          value={settings.enabled}
          disabled={saving || (!settings.enabled && !!unavailable)}
          onChange={(next) => (next ? void save(true) : turnOff())}
        />
      </Section>
      {settings.enabled && (
        <Section title={t("address.label")}>
          <View className="px-4 pt-3">
            <Text selectable className="font-mono text-base font-bold text-ink">
              {ownAccount(settings.address)}
            </Text>
          </View>
          <Row
            testID="federation-share"
            leading={<Share2 size={20} color={colors.ink} />}
            title={t("address.share")}
            onPress={() => void Share.share({ message: settings.address })}
          />
        </Section>
      )}
      {settings.enabled && <Following />}
      {settings.enabled && <Followers />}
      {settings.enabled && <HiddenServers />}
      {settings.enabled && <SigningKey settings={settings} />}
      <Section title={t("what.title")}>
        <View className="gap-2 px-4 py-3">
          <Text className="text-sm text-ink">{t("what.goes")}</Text>
          <Text className="text-sm text-ink-soft">{t("what.stays")}</Text>
        </View>
      </Section>
    </Page>
  );
}

/** Finding an account elsewhere by address, and the ones the caller follows. */
function Following() {
  const { t } = useTranslation("federation");
  const [address, setAddress] = useState("");
  const client = () => service(api());
  const found = useQuery({ ...federationQueries.account(client, address), enabled: !!address });
  const following = useInfiniteQuery(federationQueries.following(client));
  const rows = following.data?.pages.flatMap((page) => page.accounts) ?? [];
  const form = useAppForm({
    defaultValues: { account: "" },
    onSubmit: ({ value }) => setAddress(typedAccount(value.account)),
  });
  const typed = useStore(form.store, (state) => state.values.account.trim() !== "");
  const { blocked } = useSubmitting(form);
  return (
    <>
      <Section title={t("following.search")} lead={t("following.searchHint")}>
        <View className="gap-3 p-4">
          <form.AppField name="account" validators={{ onChange: remoteAccountRule }}>
            {(field) => (
              <field.TextField
                kind="account"
                namespace="federation"
                testID="federation-search"
                label={t("following.search")}
                placeholder={t("following.placeholder")}
                sends
                returnKeyType="search"
              />
            )}
          </form.AppField>
          <Button
            testID="federation-find"
            variant="secondary"
            disabled={!typed || blocked}
            // The search the form began, for as long as the other server takes.
            loading={found.isFetching}
            onPress={() => void submitForm(form)}
          >
            {t("following.find")}
          </Button>
        </View>
        {address && found.data?.account ? <RemoteAccountView account={found.data.account} /> : null}
        {address && notThere(found.error) ? (
          <Text className="px-4 pb-3 text-sm font-bold text-danger">
            {errorMessage(found.error, { namespace: "federation" })}
          </Text>
        ) : address && found.error ? (
          <View className="px-4 pb-3">
            <NotRead compact query={found} loading={null} namespace="federation" />
          </View>
        ) : null}
      </Section>
      <Section title={t("following.title")}>
        {notRead(following) ? (
          <NotRead
            query={following}
            namespace="federation"
            compact
            loading={
              <Held>
                <Spinner />
              </Held>
            }
          />
        ) : rows.length === 0 ? (
          <Text className="px-4 py-3 text-sm text-ink-soft">{t("following.empty")}</Text>
        ) : (
          rows.map((account) => (
            <RemoteAccountView key={account.actorUrl} account={account} compact />
          ))
        )}
        <LoadMore button query={following} />
      </Section>
    </>
  );
}

/** The servers the caller hides, each one a tap from being shown again (as the account that taps). */
function HiddenServers() {
  const { t } = useTranslation("federation");
  const query = useQueryClient();
  const hidden = useInfiniteQuery(federationQueries.hiddenServers(() => service(api())));
  const [showing, setShowing] = useState(false);
  const hosts = hidden.data?.pages.flatMap((page) => page.hosts) ?? [];
  useHeld(hidden);
  if (hidden.isLoadingError)
    return (
      <Section title={t("servers.title")}>
        <NotRead query={hidden} namespace="federation" compact />
      </Section>
    );
  if (hosts.length === 0) return null;
  const show = async (host: string) => {
    const account = currentAccount();
    if (!account) return;
    setShowing(true);
    try {
      await service(account.api).unhideRemoteServer({ host });
      if (!isActive(account)) return;
      void query.invalidateQueries({ queryKey: federationKeys.all });
      say(FEDERATION_ANSWERS, "servers.shown", { host: shownName(host) });
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "federation" }));
    } finally {
      if (isActive(account)) setShowing(false);
    }
  };
  return (
    <Section title={t("servers.title")}>
      {hosts.map((host) => (
        <Row key={host} testID="hidden-server" title={shownName(host)}>
          <Button
            testID="hidden-server-show"
            variant="ghost"
            size="sm"
            disabled={showing}
            onPress={() => void show(host)}
          >
            {t("servers.unhide")}
          </Button>
        </Row>
      ))}
      <LoadMore button query={hidden} />
    </Section>
  );
}

/** Who follows the caller from elsewhere: each can be removed, or removed for good. */
function Followers() {
  const { t } = useTranslation("federation");
  const { colors } = useTheme();
  const query = useQueryClient();
  const followers = useInfiniteQuery(federationQueries.followers(() => service(api())));
  const rows = followers.data?.pages.flatMap((page) => page.followers) ?? [];
  const [opened, setOpened] = useState<federation.RemoteFollower>();
  const remove = async (follower: federation.RemoteFollower, block: boolean) => {
    const account = currentAccount();
    if (!account) return;
    try {
      await service(account.api).removeRemoteFollower({ followerId: follower.id, block });
      if (!isActive(account)) return;
      void query.invalidateQueries({ queryKey: federationKeys.all });
      say(FEDERATION_ANSWERS, block ? "followers.blocked" : "followers.removed");
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "federation" }));
      return REFUSED;
    }
  };
  const ask = (follower: federation.RemoteFollower, block: boolean) => {
    const address = shownAccount(follower.address);
    void confirm({
      title: block
        ? t("followers.blockTitle", { address })
        : t("followers.removeTitle", { address }),
      description: block ? t("followers.blockBody") : t("followers.removeBody"),
      confirmLabel: block ? t("followers.block") : t("followers.remove"),
      danger: block,
      send: () => remove(follower, block),
    });
  };
  return (
    <Section title={t("followers.title")}>
      {!followers.data ? (
        <NotRead
          query={followers}
          namespace="federation"
          compact
          loading={
            <Held>
              <Spinner />
            </Held>
          }
        />
      ) : rows.length === 0 ? (
        <Text className="px-4 py-3 text-sm text-ink-soft">{t("followers.empty")}</Text>
      ) : (
        rows.map((follower) => (
          <RemoteAccountRow
            key={follower.id}
            testID="remote-follower"
            account={follower}
            suspended={follower.suspended}
          >
            <IconButton
              testID={`follower-more-${follower.id}`}
              label={t("followers.actions", { address: shownAccount(follower.address) })}
              icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
              onPress={() => setOpened(follower)}
            />
          </RemoteAccountRow>
        ))
      )}
      <LoadMore button query={followers} />
      <ActionSheet
        visible={opened !== undefined}
        title={shownAccount(opened?.address ?? "")}
        onClose={() => setOpened(undefined)}
        actions={
          opened
            ? [
                {
                  key: "remove",
                  label: t("followers.remove"),
                  icon: <UserMinus size={20} color={colors.ink} />,
                  onPress: () => ask(opened, false),
                },
                {
                  key: "block",
                  label: t("followers.block"),
                  icon: <Ban size={20} color={colors["word-danger"]} />,
                  destructive: true,
                  onPress: () => ask(opened, true),
                },
              ]
            : []
        }
      />
    </Section>
  );
}

/** The key the account signs with to other servers: when it was made, and a new one in its place. */
function SigningKey({ settings }: { settings: federation.FederationSettings }) {
  const { t, i18n } = useTranslation("federation");
  const { colors } = useTheme();
  const query = useQueryClient();
  const made = formatDate(i18n.language, toDate(settings.keyCreatedAt), "date");
  const rotate = async () => {
    const account = currentAccount();
    if (!account) return;
    try {
      const response = await service(account.api).rotateFederationKey({});
      if (!isActive(account)) return;
      query.setQueryData(
        federationKeys.settings,
        (old: federation.GetFederationSettingsResponse | undefined) =>
          old && { ...old, settings: response.settings },
      );
      say(FEDERATION_ANSWERS, "key.rotated");
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "federation" }));
      return REFUSED;
    }
  };
  return (
    <Section title={t("key.title")}>
      <Row
        testID="federation-key-rotate"
        leading={<KeyRound size={20} color={colors.ink} />}
        title={t("key.rotate")}
        note={made && t("key.created", { when: made })}
        onPress={() =>
          void confirm({
            title: t("key.confirmTitle"),
            description: t("key.confirmBody"),
            confirmLabel: t("key.confirm"),
            send: () => rotate(),
          })
        }
      />
    </Section>
  );
}
