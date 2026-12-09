import { Bell, Camera, MapPin, Mic, Smartphone } from "lucide-react";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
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

const ICONS: Record<PermissionKind, typeof Camera> = {
  location: MapPin,
  camera: Camera,
  microphone: Mic,
  notifications: Bell,
  motion: Smartphone,
};

interface Pending extends PermissionWords {
  id: number;
  kind: PermissionKind;
  /** `explain`: before the browser's prompt; `refused`: how to allow it again. */
  view: "explain" | "refused" | "unsupported";
  resolve(granted: boolean): void;
}

let pending: Pending[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const changed = () => {
  for (const listener of listeners) listener();
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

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
  return new Promise((resolve) => {
    pending = [
      ...pending,
      {
        ...words,
        id: nextId++,
        kind,
        view: state === "ask" ? "explain" : state === "denied" ? "refused" : "unsupported",
        resolve,
      },
    ];
    changed();
  });
}

function settle(id: number, granted: boolean) {
  const entry = pending.find((item) => item.id === id);
  if (!entry) return;
  pending = pending.filter((item) => item !== entry);
  changed();
  entry.resolve(granted);
}

/** Where `askPermission` draws its explanation: once, in the root layout. */
export function PermissionHost() {
  const questions = useSyncExternalStore(
    subscribe,
    () => pending,
    () => pending,
  );
  const first = questions[0];
  return first ? <PermissionDialog key={first.id} question={first} /> : null;
}

function PermissionDialog({ question }: { question: Pending }) {
  const { t } = useTranslation("permissions");
  const [open, setOpen] = useState(true);
  const [asking, setAsking] = useState(false);
  const { kind } = question;
  const name = t(`kinds.${kind}.name`);
  const close = (granted: boolean) => {
    setOpen(false);
    settle(question.id, granted);
  };
  const allow = async () => {
    setAsking(true);
    const state = await requestPermission(kind);
    setAsking(false);
    close(state === "granted");
  };
  const recheck = async () => close((await permissionState(kind)) === "granted");

  if (question.view === "explain") {
    return (
      <Dialog
        open={open}
        onOpenChange={(next) => !next && close(false)}
        dismissible={!asking}
        title={question.title ?? t(`kinds.${kind}.title`)}
        description={question.reason ?? t(`kinds.${kind}.body`)}
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)} disabled={asking}>
              {t("later")}
            </Button>
            <Button onClick={allow} loading={asking} data-testid="permission-allow">
              {t("allow")}
            </Button>
          </>
        }
      >
        <PermissionFace kind={kind} />
        <p className="text-center text-sm text-ink-soft" data-testid="permission-fallback">
          {t("without", { fallback: question.fallback ?? t(`kinds.${kind}.fallback`) })}
        </p>
      </Dialog>
    );
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && close(false)}
      title={question.view === "refused" ? t("denied.title", { name }) : name}
      description={
        question.view === "refused"
          ? t(`browser.${browserFamily()}`, { name })
          : t("denied.unsupported", { name })
      }
      footer={
        question.view === "refused" ? (
          <>
            <Button variant="ghost" onClick={() => close(false)}>
              {t("later")}
            </Button>
            <Button variant="secondary" onClick={recheck}>
              {t("retry")}
            </Button>
          </>
        ) : undefined
      }
    >
      <p className="text-center text-sm text-ink-soft" data-testid="permission-refused">
        {question.fallback ?? t(`kinds.${kind}.fallback`)}
      </p>
    </Dialog>
  );
}

function PermissionFace({ kind }: { kind: PermissionKind }) {
  const Icon = ICONS[kind];
  return (
    <span className="sticker mx-auto mb-3 grid size-16 place-items-center rounded-3xl bg-sun text-[#17122b]">
      <Icon className="size-8" />
    </span>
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
  const { t } = useTranslation("permissions");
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
      className={cn("flex flex-col items-center gap-3 p-6 text-center", className)}
      data-testid={`permission-${kind}`}
      data-state={state}
    >
      <PermissionFace kind={kind} />
      <p className="text-lg font-black">{title}</p>
      <p className="max-w-80 text-sm text-ink-soft">{body}</p>
      {state !== "checking" && (
        <p className="max-w-80 text-xs text-ink-faint">
          {t("without", { fallback: fallback ?? t(`kinds.${kind}.fallback`) })}
        </p>
      )}
      {state === "ask" && (
        <Button onClick={allow} loading={asking} data-testid="permission-allow">
          {t("allow")}
        </Button>
      )}
      {alternatives}
    </div>
  );
}
