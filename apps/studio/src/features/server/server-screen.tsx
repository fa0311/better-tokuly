import { checkServer, type VersionMismatch } from "@tokuly/api";
import { ownAddress } from "@tokuly/core/hosts";
import { serverAddress } from "@tokuly/core/server";
import { ArrowLeft, Radio, Server } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { TextInput } from "#/components/fields";
import { ALLOW_LOCAL_HTTP, OFFERED_SERVER, SERVER_URL, switchServer } from "#/lib/config";

type Problem = "invalid" | "insecure" | "unreachable" | "notTokuly" | "notKept" | VersionMismatch;

/**
 * Which Tokuly server the studio talks to, asked on first launch and from the
 * sign-in screen, as Misskey and Mastodon clients do: `tokuly.example` or a
 * full address. It is checked to be a Tokuly server before it is kept.
 */
export function ServerScreen({ onBack }: { onBack?: () => void }) {
  const { t } = useTranslation("studio");
  const [input, setInput] = useState(ownAddress(SERVER_URL || OFFERED_SERVER));
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const address = serverAddress(input, { allowLocalHttp: ALLOW_LOCAL_HTTP });
    if ("problem" in address) return setProblem(address.problem);
    if (address.origin === SERVER_URL) return onBack?.();
    setChecking(true);
    setProblem(null);
    const check = await checkServer(address.origin);
    if (check !== "ok") {
      setChecking(false);
      return setProblem(check);
    }
    if (!switchServer(address.origin)) {
      setChecking(false);
      setProblem("notKept");
    }
  };

  return (
    <main className="grid h-full place-items-center overflow-y-auto p-6" data-testid="server">
      <form
        className="sticker flex w-full max-w-md flex-col gap-5 rounded-card bg-surface p-7"
        onSubmit={(event) => void submit(event)}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand text-on-brand">
            <Radio className="size-6" />
          </span>
          <span className="text-xl font-black">{t("appName")}</span>
        </div>
        <div>
          <h1 className="text-2xl leading-snug font-black">{t("server.title")}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("server.lead")}</p>
        </div>
        <TextInput
          label={t("server.label")}
          kind="host"
          value={input}
          onText={setInput}
          placeholder="tokuly.example"
          data-testid="server-input"
          error={
            problem === null
              ? undefined
              : problem === "CLIENT_OUTDATED" || problem === "SERVER_OUTDATED"
                ? t(`errors:${problem}`)
                : t(`server.${problem}`)
          }
        />
        <Button type="submit" icon={<Server />} loading={checking}>
          {checking ? t("server.checking") : t("server.submit")}
        </Button>
        {onBack && (
          <Button type="button" variant="ghost" size="sm" icon={<ArrowLeft />} onClick={onBack}>
            {t("server.back")}
          </Button>
        )}
      </form>
    </main>
  );
}
