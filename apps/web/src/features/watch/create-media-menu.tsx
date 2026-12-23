import { useNavigate } from "@tanstack/react-router";
import { Clapperboard, Plus, Radio, Zap } from "lucide-react";
import { Menu } from "#/components/ui/menu";
import { useTranslation } from "#/lib/use-translation";

export function CreateMediaMenu() {
  const { t } = useTranslation(["common", "video", "shorts", "live"]);
  const navigate = useNavigate();
  return (
    <Menu
      title={t("common:actions.createMedia")}
      trigger={
        <button
          type="button"
          className="pressable sticker-sm inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-brand px-2.5 text-sm font-black text-on-brand"
          aria-label={t("common:actions.createMedia")}
          title={t("common:actions.createMedia")}
        >
          <Plus aria-hidden className="size-4 sm:size-5" />
          <span className="max-[389px]:sr-only">{t("common:actions.createMedia")}</span>
        </button>
      }
      actions={[
        {
          label: t("video:studio.upload.action"),
          icon: <Clapperboard />,
          onSelect: () => void navigate({ to: "/studio/upload" }),
        },
        {
          label: t("shorts:bar.post"),
          icon: <Zap />,
          onSelect: () => void navigate({ to: "/shorts/new" }),
        },
        {
          label: t("live:browse.goLive"),
          icon: <Radio />,
          onSelect: () =>
            void navigate({ to: "/studio/live/$streamId", params: { streamId: "new" } }),
        },
      ]}
    />
  );
}
