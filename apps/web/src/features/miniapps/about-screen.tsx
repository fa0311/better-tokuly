import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { grantOf, miniAppHref, miniAppKeys } from "@tokuly/core/miniapps";
import { MINIAPPS_ANSWERS } from "@tokuly/core/miniapps/answers";
import { Flag, MoreHorizontal, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdultsRating } from "#/components/adults-rating";
import { UserRow } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button, buttonLook } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { HeaderButton, Page, Skeleton } from "#/components/ui/page";
import { ShareToChat } from "#/features/chat";
import { EmojiText } from "#/features/emoji";
import { ReportDialog } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { type dev, localized, miniAppClient, NS, useMiniApp } from "./api";
import { AppIcon } from "./app-icon";
import { AdultsOnly, CommandList, Sensitive } from "./parts";

/** `/miniapps/<id>/about`: what a mini app is for and may be given, opening and removing it. */
export function AboutScreen({ appId }: { appId: string }) {
  const { t } = useTranslation(NS);
  const [reporting, setReporting] = useState(false);
  const query = useMiniApp(appId);
  const miniApp = query.data?.miniApp;
  return (
    <Page
      title={t("about.title")}
      back="/miniapps"
      actions={
        <Menu
          title={miniApp?.name ?? t("about.title")}
          trigger={
            <HeaderButton label={t("menu.open")}>
              <MoreHorizontal className="size-5" />
            </HeaderButton>
          }
          actions={[
            {
              label: t("menu.report"),
              icon: <Flag className="size-4" />,
              danger: true,
              disabled: !miniApp,
              onSelect: () => setReporting(true),
            },
          ]}
        />
      }
    >
      <AdultsRating on={miniApp?.adultsOnly} />
      {notRead(query) || !miniApp ? (
        <NotRead
          query={query}
          namespace={NS}
          loading={
            <div className="flex flex-col gap-4">
              <Skeleton className="h-20" />
              <Skeleton className="h-64" />
            </div>
          }
        />
      ) : (
        <About miniApp={miniApp} granted={query.data.grantedScopes} mine={query.data.mine} />
      )}
      <ReportDialog
        subject={{ type: common.SubjectType.APP, id: appId }}
        open={reporting}
        onOpenChange={setReporting}
        label={miniApp?.name ?? ""}
      />
    </Page>
  );
}

function About({
  miniApp,
  granted,
  mine,
}: {
  miniApp: dev.MiniApp;
  granted: string[];
  mine: boolean;
}) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [sharing, setSharing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { appId, name } = miniApp;
  const remove = useMutation({
    mutationFn: () => miniAppClient().removeMiniApp({ appId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: miniAppKeys.copies(appId) });
      void queryClient.invalidateQueries({ queryKey: miniAppKeys.mine });
      say(MINIAPPS_ANSWERS, "about.removed");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  return (
    <div className="flex flex-col gap-4" data-testid="mini-app-about">
      <div className="flex items-center gap-4">
        <AppIcon icon={miniApp.icon} name={name} className="size-20 rounded-3xl text-3xl" />
        <div className="min-w-0">
          <Heading level={1}>
            <EmojiText text={name} />
          </Heading>
          {miniApp.adultsOnly && <AdultsOnly className="my-1" />}
          {miniApp.description && (
            <p className="text-sm break-words text-ink-soft">
              <EmojiText text={miniApp.description} />
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        {/* A page load: the mini app's page allows its one origin in a policy of its own. */}
        <a
          href={miniAppHref(appId, { origin: miniApp.origin })}
          className={cn(buttonLook({ block: true }), "min-w-0 flex-1")}
          data-testid="mini-app-open"
        >
          {t("about.open")}
        </a>
        <Button
          variant="secondary"
          block
          className="min-w-0 flex-1"
          icon={<Send className="size-4" />}
          onClick={() => setSharing(true)}
        >
          {t("about.send")}
        </Button>
      </div>
      {miniApp.commands.length > 0 && (
        <Card className="flex flex-col gap-3 p-4">
          <Heading level={3}>{t("about.commands")}</Heading>
          <p className="text-sm text-ink-soft">{t("about.commandsLead")}</p>
          <CommandList commands={miniApp.commands} />
        </Card>
      )}
      <Card className="flex flex-col gap-3 p-4">
        <Heading level={3}>{t("about.grants")}</Heading>
        {miniApp.scopes.length === 0 ? (
          <p className="text-sm text-ink-soft">{t("about.noGrants")}</p>
        ) : (
          <>
            <p className="text-sm text-ink-soft">{t("about.grantsLead")}</p>
            <ul className="flex flex-col gap-2" data-testid="mini-app-grants">
              {miniApp.scopes.map(({ scope, description, sensitive }) => (
                <li
                  key={scope}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-surface-2 px-3.5 py-3 text-sm font-bold"
                >
                  {localized(description, i18n.language)}
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    {sensitive && <Sensitive />}
                    {grantOf(scope, granted) && (
                      <Chip className="bg-lime text-[#17122b]">
                        {t(
                          grantOf(scope, granted) === "all" ? "about.granted" : "about.readGranted",
                        )}
                      </Chip>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      <Card className="flex flex-col gap-3 p-4">
        <Heading level={3}>{t("about.developer")}</Heading>
        <UserRow user={miniApp.developer} />
        <p className="text-sm text-ink-soft">
          {t("about.site")}:{" "}
          <span className="font-mono text-xs break-all">{shownAddress(miniApp.origin)}</span>
        </p>
      </Card>
      <Button
        variant="ghost"
        icon={<Trash2 className="size-4" />}
        disabled={!mine && granted.length === 0}
        onClick={() => setRemoving(true)}
        className="self-start"
      >
        {t("about.remove")}
      </Button>
      <ShareToChat
        open={sharing}
        onOpenChange={setSharing}
        share={{ url: `${window.location.origin}${miniAppHref(appId)}` }}
        title={name}
      />
      <ConfirmDialog
        open={removing}
        onOpenChange={setRemoving}
        title={t("about.removeTitle", { name })}
        description={t("about.removeLead")}
        confirmLabel={t("about.remove")}
        danger
        send={() => remove.mutateAsync()}
      />
    </div>
  );
}
