import { KeyRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { cn } from "#/lib/cn";
import { refreshTokenStore, systemName, useKeychainPatience } from "#/lib/desktop";

/**
 * On the sign-in screen, once the keychain has kept the person waiting: what the system asks
 * them and why. It stays when they have answered, with what comes then in the same room, so the
 * buttons under it do not move.
 */
export function KeychainNote() {
  const { t } = useTranslation("studio");
  const patience = useKeychainPatience();
  // Of the start: what the keychain is asked for then does not change under the person.
  const [leaving] = useState(() => refreshTokenStore.leaving);
  const mac = systemName() === "macOS";
  if (patience === "quiet") return null;
  const waiting = patience === "waiting";
  return (
    <div
      role="status"
      className="flex gap-3 rounded-2xl bg-brand-soft px-4 py-3 text-sm leading-relaxed"
      data-testid="keychain-note"
    >
      <KeyRound className="mt-0.5 size-5 shrink-0 text-brand-strong" aria-hidden />
      <div className="grid">
        <div className={cn("col-start-1 row-start-1", !waiting && "invisible")}>
          <p className="font-black">{t(mac ? "keychain.macTitle" : "keychain.title")}</p>
          <p className="mt-1">
            {leaving
              ? t(mac ? "keychain.macLeaving" : "keychain.leaving")
              : t(mac ? "keychain.macLead" : "keychain.lead")}
          </p>
          <p className="mt-1">{t("keychain.orSignIn")}</p>
        </div>
        <p className={cn("col-start-1 row-start-1 self-center", waiting && "invisible")}>
          {t("keychain.answered")}
        </p>
      </div>
    </div>
  );
}

const TOAST = "keychain";

/** The same for who is signed in: the system may ask before it keeps a sign-in too. Draws nothing itself. */
export function KeychainToast() {
  const { t } = useTranslation("studio");
  const waiting = useKeychainPatience() === "waiting";
  useEffect(() => {
    if (!waiting) return;
    toast.info(t(systemName() === "macOS" ? "keychain.macKeeping" : "keychain.keeping"), {
      id: TOAST,
      duration: Number.POSITIVE_INFINITY,
    });
    return () => void toast.dismiss(TOAST);
  }, [waiting, t]);
  return null;
}
