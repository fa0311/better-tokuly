import { useQuery } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { ownAddress } from "@tokuly/core/hosts";
import { Copy } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { Skeleton } from "#/components/ui/page";
import { api } from "#/lib/api";
import { copyAndSay } from "#/lib/clipboard";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";

const friendClient = () => api().service(social.FriendService);

/** My invite: its link as a QR code, to copy or share. The friends page and the first run. */
export function InviteCard() {
  const { t } = useTranslation(["friends", "common"]);
  const errorWords = useErrorWords();
  const { data, error, refetch, isRefetching } = useQuery(friendQueries.invite(friendClient));
  const [qr, setQr] = useState<string | null>(null);
  const url = data?.invite?.url;

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    QRCode.toDataURL(url, {
      margin: 1,
      width: 480,
      color: { dark: "#17122b", light: "#ffffff" },
    }).then((dataUrl) => {
      if (!cancelled) setQr(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  const copy = async () => {
    if (!url) return;
    await copyAndSay(url);
  };
  const share = async () => {
    if (!url) return;
    if (navigator.share)
      await navigator
        .share({ title: "Tokuly", text: t("friends:invite.share"), url })
        .catch(() => {});
    else await copy();
  };

  if (error && !data)
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <Heading>{t("friends:invite.title")}</Heading>
        <p className="text-sm text-ink-soft">{errorWords.message(error)}</p>
        <Button variant="secondary" loading={isRefetching} onClick={() => void refetch()}>
          {t("common:actions.retry")}
        </Button>
      </Card>
    );

  return (
    <Card className="flex flex-col items-center gap-4 text-center">
      <Heading>{t("friends:invite.title")}</Heading>
      <p className="max-w-xs text-sm text-ink-soft">{t("friends:invite.lead")}</p>
      <div className="sticker grid size-60 place-items-center rounded-3xl bg-white p-3">
        {qr ? (
          <img src={qr} alt={t("friends:invite.title")} className="size-full" />
        ) : (
          <Skeleton className="size-full" />
        )}
      </div>
      {url && (
        <p className="max-w-full truncate rounded-full bg-surface-2 px-4 py-2 text-sm font-bold">
          {ownAddress(url)}
        </p>
      )}
      <div className="flex gap-2">
        <Button
          variant="secondary"
          icon={<Copy className="size-4" />}
          onClick={copy}
          disabled={!url}
        >
          {t("friends:invite.copy")}
        </Button>
        <Button onClick={share} disabled={!url}>
          {t("common:actions.share")}
        </Button>
      </div>
      {data?.invite && data.invite.introCount > 0 && (
        <p className="text-sm font-bold text-brand">
          {t("friends:invite.intros", { count: data.invite.introCount })}
        </p>
      )}
    </Card>
  );
}
