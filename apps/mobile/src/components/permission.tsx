import { drawn } from "@tokuly/core/icons";
import { PERMISSION_ICON_SHAPES } from "@tokuly/core/icons/permissions";
import { createLucideIcon } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { useOnAppActive } from "#/lib/app-state";
import i18n from "#/lib/i18n";
import { sticker, useTheme } from "#/lib/theme";
import {
  openPermissionSettings,
  type PermissionKind,
  type PermissionState,
  permissionState,
  requestPermission,
} from "#/platform/permissions";
import { Button } from "./button";
import { confirm } from "./confirm";

/**
 * Asking for a permission, the same way everywhere (docs/develop/ui.md, "Permissions and the first
 * run"): our explanation first (what it is for, what works without it), the system's prompt only
 * from a tap on it, and a refusal shown as a state with the way to the system settings. The web
 * has the same names in `src/components/permission.tsx`.
 */

export type { PermissionKind, PermissionState } from "#/platform/permissions";

export interface PermissionWords {
  /** The question, in place of the kind's general one. */
  title?: string;
  /** Why this screen needs it, in place of the kind's general reason. */
  reason?: string;
  /** What works without it, in place of the kind's general line. */
  fallback?: string;
}

const ICONS = drawn(createLucideIcon, PERMISSION_ICON_SHAPES);

const tp = (key: string, options: Record<string, unknown> = {}) =>
  i18n.t(`permissions:${key}`, options) as string;

function lines(kind: PermissionKind, words: PermissionWords) {
  const name = tp(`kinds.${kind}.name`);
  return {
    name,
    reason: words.reason ?? tp(`kinds.${kind}.body`),
    without: tp("without", { fallback: words.fallback ?? tp(`kinds.${kind}.fallback`) }),
  };
}

/**
 * Makes sure `kind` is allowed before a feature uses it, from a tap: true at once when it already
 * is; otherwise our explanation, then the system's prompt from its button. Already refused, it
 * offers the system settings and answers false; refused just now, it answers false and the feature
 * goes on without (the screen shows what works instead).
 */
export async function askPermission(
  kind: PermissionKind,
  words: PermissionWords = {},
): Promise<boolean> {
  const state = await permissionState(kind);
  if (state === "granted") return true;
  const { name, reason, without } = lines(kind, words);
  if (state === "ask") {
    const yes = await confirm({
      title: words.title ?? tp(`kinds.${kind}.title`),
      description: `${reason}\n${without}`,
      confirmLabel: tp("allow"),
      cancelLabel: tp("later"),
    });
    if (!yes) return false;
    return (await requestPermission(kind)) === "granted";
  }
  const open = await confirm({
    title: tp("denied.title", { name }),
    description: `${state === "denied" ? tp("denied.app", { name }) : tp("denied.unsupported", { name })}\n${without}`,
    confirmLabel: tp("openSettings"),
    cancelLabel: tp("later"),
  });
  if (open) void openPermissionSettings();
  return false;
}

/**
 * The permission's state as it changes (coming back from the system settings), and `ask` for a
 * tap. `checking` until the system has answered.
 */
export function usePermission(
  kind: PermissionKind,
  words: PermissionWords = {},
): { state: PermissionState | "checking"; ask(): Promise<boolean>; refresh(): void } {
  const [state, setState] = useState<PermissionState | "checking">("checking");
  const [check, setCheck] = useState(0);
  const [back, setBack] = useState(0);
  useOnAppActive(() => setBack((n) => n + 1));
  // `check` and `back` read it again.
  useEffect(() => {
    let live = true;
    void permissionState(kind).then((now) => live && setState(now));
    return () => {
      live = false;
    };
  }, [kind, check, back]);
  return {
    state,
    ask: async () => {
      const granted = await askPermission(kind, words);
      setCheck((n) => n + 1);
      return granted;
    },
    refresh: () => setCheck((n) => n + 1),
  };
}

/**
 * The explanation, or the refused state, in the screen itself, where a screen has nothing to show
 * without the permission (a camera, a recorder): the button opens the system's prompt at once,
 * since this is our explanation; refused, it opens the system settings. `alternatives` is what
 * works without it.
 */
export function PermissionNote({
  kind,
  state: given,
  onAllowed,
  reason,
  fallback,
  extra,
  alternatives,
  testID,
}: PermissionWords & {
  kind: PermissionKind;
  /** From `usePermission`. */
  state: Exclude<PermissionState, "granted"> | "checking";
  onAllowed(): void;
  /** A further line under the reason (the microphone asked next). */
  extra?: string;
  alternatives?: ReactNode;
  testID?: string;
}) {
  const { t } = useTranslation("permissions");
  const { colors } = useTheme();
  const [asking, setAsking] = useState(false);
  // What the system's prompt just answered. Android shows it without the app leaving the
  // foreground, so nothing re-reads `state`: without this a refusal left "allow" on screen,
  // a button that then did nothing.
  const [refused, setRefused] = useState<Exclude<PermissionState, "granted" | "ask">>();
  const state = given === "ask" && refused ? refused : given;
  const checking = state === "checking";
  const words = lines(kind, { reason, fallback });
  const Icon = ICONS[kind];
  const allow = async () => {
    setAsking(true);
    const answer = await requestPermission(kind);
    setAsking(false);
    if (answer === "granted") onAllowed();
    else if (answer !== "ask") setRefused(answer);
  };
  const title =
    state === "denied" || state === "unsupported"
      ? t("denied.title", { name: words.name })
      : t(`kinds.${kind}.title`);
  const body =
    state === "denied"
      ? t("denied.app", { name: words.name })
      : state === "unsupported"
        ? t("denied.unsupported", { name: words.name })
        : [words.reason, extra].filter(Boolean).join(" ");
  return (
    <View
      testID={testID ?? `permission-${kind}`}
      className="items-center gap-3 px-6 py-6"
      // Whoever has allowed it is not asked: out of sight until the system has answered.
      style={{ opacity: checking ? 0 : 1 }}
      pointerEvents={checking ? "none" : "auto"}
      accessibilityElementsHidden={checking}
      importantForAccessibility={checking ? "no-hide-descendants" : "auto"}
    >
      <View
        className="size-16 items-center justify-center rounded-3xl bg-sun"
        style={sticker(colors)}
      >
        <Icon size={32} color="#17122b" />
      </View>
      <Heading level={1} centered>
        {title}
      </Heading>
      <Text className="text-center text-base text-ink-soft">{body}</Text>
      <Text className="text-center text-sm text-ink-faint">{words.without}</Text>
      {state === "ask" && (
        <Button center testID="permission-allow" loading={asking} onPress={allow}>
          {t("allow")}
        </Button>
      )}
      {(state === "denied" || state === "unsupported") && (
        <Button center testID="permission-settings" onPress={() => void openPermissionSettings()}>
          {t("openSettings")}
        </Button>
      )}
      {alternatives}
    </View>
  );
}
