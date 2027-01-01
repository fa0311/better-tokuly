import { drawn } from "@tokuly/core/icons";
import { PERMISSION_ICON_SHAPES } from "@tokuly/core/icons/permissions";
import { createLucideIcon } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import { IconTile } from "#/components/ui/icon-tile";
import { cn } from "#/lib/cn";
import {
  browserFamily,
  type PermissionKind,
  type PermissionState,
  permissionState,
  requestPermission,
  watchPermissionState,
} from "#/lib/permissions";
import { useTranslation } from "#/lib/use-translation";
import { enqueuePermission } from "./permission-queue";

/**
 * Asking for a permission, the same way everywhere (docs/develop/ui.md, "Permissions and the first
 * run"): our explanation first (what it is for, what works without it), the browser's prompt only
 * from a tap on it, and a refusal shown as a state with the steps for this browser. The app has the
 * same names in `src/components/permission.tsx`.
 */

export type { PermissionKind, PermissionState } from "#/lib/permissions";

export interface PermissionWords {
  /** The question, in place of the kind's general one. */
  title?: string;
  /** Why this screen needs it, in place of the kind's general reason. */
  reason?: string;
  /** What works without it, in place of the kind's general line. */
  fallback?: string;
}

const ICONS = drawn(createLucideIcon, PERMISSION_ICON_SHAPES);

/**
 * Makes sure `kind` is allowed before a feature uses it, from a tap: true at once when it already
 * is; otherwise our explanation, then the browser's prompt from its button. Already refused, it
 * shows how to allow it in this browser and answers false; refused just now, it answers false and
 * the feature goes on without (the screen shows what works instead).
 */
export async function askPermission(
  kind: PermissionKind,
  words: PermissionWords = {},
): Promise<boolean> {
  const state = await permissionState(kind);
  if (state === "granted") return true;
  return new Promise((resolve) =>
    enqueuePermission({
      ...words,
      kind,
      view: state === "ask" ? "explain" : state === "denied" ? "refused" : "unsupported",
      resolve,
    }),
  );
}

export function PermissionFace({ kind }: { kind: PermissionKind }) {
  const Icon = ICONS[kind];
  return (
    <IconTile look="raised" tint="bg-sun" size="3xl" className="mx-auto mb-3">
      <Icon />
    </IconTile>
  );
}

/**
 * The permission's state as it changes (in the browser's settings, another tab), and `ask` for a
 * tap. `checking` until the browser has answered.
 */
export function usePermission(
  kind: PermissionKind,
  words: PermissionWords = {},
): { state: PermissionState | "checking"; ask(): Promise<boolean> } {
  const [state, setState] = useState<PermissionState | "checking">("checking");
  useEffect(() => watchPermissionState(kind, setState), [kind]);
  return {
    state,
    ask: async () => {
      const granted = await askPermission(kind, words);
      setState(await permissionState(kind));
      return granted;
    },
  };
}

/**
 * The explanation, or the refused state, in the page itself, where a screen has nothing to show
 * without the permission (a camera, a recorder): the button opens the browser's prompt at once,
 * since this is our explanation. `alternatives` is what works without it.
 */
export function PermissionNote({
  kind,
  state,
  onAllowed,
  reason,
  fallback,
  extra,
  alternatives,
  className,
}: PermissionWords & {
  kind: PermissionKind;
  /** From `usePermission`, or what opening the device said. */
  state: Exclude<PermissionState, "granted"> | "checking";
  onAllowed(): void;
  /** A further line under the reason (the microphone asked next). */
  extra?: string;
  alternatives?: ReactNode;
  className?: string;
}) {
  const { t, ready } = useTranslation("permissions");
  const [asking, setAsking] = useState(false);
  const name = t(`kinds.${kind}.name`);
  const allow = async () => {
    setAsking(true);
    const answer = await requestPermission(kind);
    setAsking(false);
    if (answer === "granted") onAllowed();
  };
  const title =
    state === "denied"
      ? t("denied.title", { name })
      : state === "unsupported"
        ? name
        : t(`kinds.${kind}.title`);
  const body =
    state === "denied"
      ? t(`browser.${browserFamily()}`, { name })
      : state === "unsupported"
        ? t("denied.unsupported", { name })
        : [reason ?? t(`kinds.${kind}.body`), extra].filter(Boolean).join(" ");
  return (
    <div
      // Out of sight until its words are there: it is opened by a tap, after the page had its own. And until the
      // browser has answered: whoever has allowed it is not asked.
      className={cn(
        "flex flex-col items-center gap-3 p-6 text-center",
        (!ready || state === "checking") && "invisible",
        className,
      )}
      data-testid={`permission-${kind}`}
      data-state={state}
    >
      <PermissionFace kind={kind} />
      <p className="text-lg font-black">{title}</p>
      <p className="max-w-80 text-sm text-ink-soft">{body}</p>
      <p className="max-w-80 text-xs text-ink-faint">
        {t("without", { fallback: fallback ?? t(`kinds.${kind}.fallback`) })}
      </p>
      {state === "ask" && (
        <Button onClick={allow} loading={asking} data-testid="permission-allow">
          {t("allow")}
        </Button>
      )}
      {alternatives}
    </div>
  );
}
