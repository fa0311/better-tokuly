import { useNavigate } from "@tanstack/react-router";
import { MessageCircle, PenLine, Sparkles } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { PickChat } from "#/features/chat";
import { openCompose } from "#/features/notes";
import { clearShared, handShared, readShared, type SharedIn } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";

/**
 * `/share-in`: what another app shared with the installed web app (the manifest's
 * `share_target`), and where it goes on: a chat, a new note or a new story, the same choices
 * as the phone app's share screen. The composer of the choice opens with it attached; nothing
 * is sent from here. `text` is what the address carried when no service worker kept the share
 * (its files are lost then).
 */
export function ShareInScreen({ text }: { text?: string }) {
  const { t } = useTranslation("pwa");
  const navigate = useNavigate();
  const [shared, setShared] = useState<SharedIn | null>();
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    let live = true;
    void readShared()
      .catch(() => undefined)
      .then((kept) => {
        if (live) setShared(kept ?? (text ? { text, files: [] } : null));
      });
    return () => {
      live = false;
    };
  }, [text]);

  if (shared === undefined)
    return (
      <Page title={t("shareIn.title")} back="/map">
        <Skeleton className="h-20 rounded-card" />
      </Page>
    );
  if (shared === null || (!shared.text && shared.files.length === 0))
    return (
      <Page title={t("shareIn.title")} back="/map">
        <EmptyState emoji="📮" title={t("shareIn.empty")} body={t("shareIn.emptyBody")} />
      </Page>
    );

  /** Gives the share to a composer and forgets the copy that waited. */
  const hand = (to: Parameters<typeof handShared>[0]) => {
    handShared(to, shared);
    void clearShared();
  };
  const media = shared.files.filter(
    (file) => file.type.startsWith("image/") || file.type.startsWith("video/"),
  );

  return (
    <Page title={t("shareIn.title")} back="/map">
      <Card className="p-4" data-testid="shared-in">
        {shared.files.length > 0 && (
          <p className="font-black">{t("shareIn.files", { count: shared.files.length })}</p>
        )}
        {shared.text && (
          <p className="line-clamp-4 text-sm break-words whitespace-pre-wrap text-ink-soft">
            {shared.text}
          </p>
        )}
      </Card>

      <Heading level={3} className="mt-6 mb-2 px-1">
        {t("shareIn.where")}
      </Heading>
      <ul className="flex flex-col gap-2">
        <Choice
          icon={<MessageCircle className="size-5" />}
          tint="bg-sky"
          title={t("shareIn.chat")}
          hint={t("shareIn.chatHint")}
          onChoose={() => setPicking(true)}
        />
        <Choice
          icon={<PenLine className="size-5" />}
          tint="bg-lime"
          title={t("shareIn.note")}
          hint={t("shareIn.noteHint")}
          onChoose={() => {
            hand("note");
            void navigate({ to: "/notes", replace: true }).then(() =>
              openCompose({ text: shared.text }),
            );
          }}
        />
        {media.length > 0 && (
          <Choice
            icon={<Sparkles className="size-5" />}
            tint="bg-pink"
            title={t("shareIn.story")}
            hint={t("shareIn.storyHint")}
            onChoose={() => {
              hand("story");
              void navigate({ to: "/lookback", search: { kind: "story" }, replace: true });
            }}
          />
        )}
      </ul>

      <div className="mt-6 flex justify-center">
        <Button
          variant="ghost"
          onClick={() => {
            void clearShared();
            void navigate({ to: "/map", replace: true });
          }}
        >
          {t("shareIn.dismiss")}
        </Button>
      </div>

      <PickChat
        open={picking}
        onOpenChange={setPicking}
        title={t("shareIn.pickChat")}
        confirmLabel={t("shareIn.toChat")}
        onPicked={(conversationId) => {
          hand(`chat:${conversationId}`);
          void navigate({ to: "/chat/$conversationId", params: { conversationId }, replace: true });
        }}
      />
    </Page>
  );
}

function Choice({
  icon,
  tint,
  title,
  hint,
  onChoose,
}: {
  icon: ReactNode;
  tint: string;
  title: string;
  hint: string;
  onChoose(): void;
}) {
  return (
    <li className="sticker rounded-card bg-surface">
      <Row
        leading={
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink text-[#17122b] ${tint}`}
          >
            {icon}
          </span>
        }
        title={title}
        note={hint}
        leads
        onClick={onChoose}
      />
    </li>
  );
}
