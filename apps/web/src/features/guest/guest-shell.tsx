import { Link, useLocation } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import { toast } from "sonner";
import { Dialog } from "#/components/ui/dialog";
import { Logo } from "#/components/ui/logo";
import { OpenInApp } from "#/features/pwa";
import { useTranslation } from "#/lib/use-translation";
import { closeGuestPrompt, useGuestPrompt } from "#/stores/guest-prompt";

const primary =
  "pressable sticker inline-flex h-11 shrink-0 items-center rounded-full bg-brand px-5 font-black text-on-brand";
const quiet =
  "pressable inline-flex h-11 shrink-0 items-center rounded-full px-4 font-black hover:bg-surface-2";

/**
 * The frame of a public page for someone without an account: the logo, the
 * way in, and the page itself, read-only. No tab bar, no bell and nothing in
 * the background: all of those belong to an account. Whatever on the page
 * takes an account opens the one prompt here (`askToSignUp`), and both ways
 * in come back to this page.
 */
export default function GuestShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation("auth");
  const redirect = useLocation({ select: (location) => location.pathname + location.searchStr });
  const open = useGuestPrompt((state) => state.open);
  // The refusal's own toast (「ログインが必要です」) says less than the prompt does: it leaves.
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => toast.dismiss(), 0);
    return () => window.clearTimeout(timer);
  }, [open]);
  // Leaving the page (one of the ways in, the logo) closes the prompt with it.
  useEffect(() => closeGuestPrompt, []);
  const ways = (
    <>
      <Link to="/login" search={{ redirect }} className={quiet} data-testid="guest-sign-in">
        {t("guest.signIn")}
      </Link>
      <Link to="/signup" search={{ redirect }} className={primary} data-testid="guest-sign-up">
        {t("guest.signUp")}
      </Link>
    </>
  );
  return (
    <div className="flex h-dvh flex-col bg-bg" data-testid="guest-shell">
      <header className="pt-safe z-20 flex shrink-0 items-center gap-1 border-b-2 border-ink bg-surface px-3 py-2">
        <Link to="/" aria-label="Tokuly" className="mr-auto flex min-w-0 items-center">
          <Logo className="h-8" />
        </Link>
        {ways}
      </header>
      {/* A phone with the app opens the same page there, as from every other page without a session. */}
      <OpenInApp className="block shrink-0 bg-surface-2 py-1.5 text-center" />
      <main className="relative min-h-0 flex-1">{children}</main>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) closeGuestPrompt();
        }}
        title={t("guest.prompt.title")}
        description={t("guest.prompt.body")}
        footer={
          <span onClickCapture={closeGuestPrompt} className="flex gap-2">
            {ways}
          </span>
        }
      >
        <p className="text-sm leading-relaxed text-ink-soft" data-testid="guest-prompt">
          {t("guest.prompt.back")}
        </p>
      </Dialog>
    </div>
  );
}
