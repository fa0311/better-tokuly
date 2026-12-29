import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Heading } from "#/components/ui/block";
import { useTranslation } from "#/lib/use-translation";
import { StudioPage } from "./studio-page";

/** What someone without a channel sees: the three steps to a first video. */
export function StudioWelcome() {
  const { t } = useTranslation("video");
  const steps = ["studio.welcome.step1", "studio.welcome.step2", "studio.welcome.step3"] as const;
  return (
    <StudioPage>
      <section className="sticker rounded-card bg-surface p-6 text-center">
        <p className="animate-float text-6xl" aria-hidden>
          🎬
        </p>
        {/* Sized to fit one line on a phone: its long katakana word cannot break. */}
        <Heading level={1} className="mt-3">
          {t("studio.welcome.title")}
        </Heading>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          {t("studio.welcome.lead")}
        </p>
        <ol className="mx-auto mt-6 flex max-w-sm flex-col gap-3 text-left">
          {steps.map((key, index) => (
            <li key={key} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-lime font-black text-[#17122b]">
                {index + 1}
              </span>
              <span className="font-bold">{t(key)}</span>
            </li>
          ))}
        </ol>
        <Link
          to="/studio/channels/new"
          className="pressable sticker mt-6 inline-flex h-14 items-center gap-2 rounded-full bg-brand px-7 text-lg font-bold text-on-brand"
        >
          <Plus className="size-5" />
          {t("studio.welcome.action")}
        </Link>
      </section>
    </StudioPage>
  );
}
