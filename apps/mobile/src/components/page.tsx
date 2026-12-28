import { type FirstRead, unreadBecause } from "@tokuly/core/query";
import { languageDirection, normalizeLanguage } from "@tokuly/i18n/language";
import { HeaderHeightContext } from "expo-router/react-navigation";
import { ChevronRight, ExternalLink } from "lucide-react-native";
import { type ReactNode, useContext, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Animated, Pressable, Text, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { useOnline } from "#/components/offline-note";
import { errorMessage, forAdults, notThere, saysWhyNot } from "#/lib/errors";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";

export { notRead } from "@tokuly/core/query";

/**
 * A scrolling screen on the app's paper background; pulled down, it reads again (`refresh`).
 * Under a header the top edge is left alone: the header already keeps clear of the status bar,
 * and on Android the safe area view pads by the whole inset wherever it sits, which left a blank
 * band under every header. A screen shown without one (the first launch's server screen) keeps
 * clear of the status bar itself.
 */
export function Page({
  children,
  testID,
  refresh,
}: {
  children: ReactNode;
  testID?: string;
  refresh?: () => Promise<unknown>;
}) {
  // The stack tells each screen its header's height: nothing outside one, 0 when it is hidden.
  const underHeader = (useContext(HeaderHeightContext) ?? 0) > 0;
  return (
    <SafeAreaView edges={underHeader ? ["bottom"] : ["top", "bottom"]} className="flex-1 bg-bg">
      <KeyboardAwareScrollView
        // Android puts the scrolling view inside the refresh control, so a page that gains one
        // (its first load is over) has a new native view, and the keyboard library follows the
        // one it was mounted with: it would take the page for unscrolled, and jump to its top
        // when a field further down is focused.
        key={refresh ? "refreshes" : "plain"}
        testID={testID}
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={refresh ? <PullRefreshControl refresh={refresh} /> : undefined}
      >
        {children}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

/** A heading over a group of rows, and a line on what they are about (`lead`). */
export function Section({
  title,
  lead,
  children,
}: {
  title?: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-2">
      {title && (
        <Text className="px-1 text-xs font-black tracking-wider text-ink-soft uppercase">
          {title}
        </Text>
      )}
      {lead && <Text className="-mt-1 px-1 text-xs text-ink-soft">{lead}</Text>}
      <View className="overflow-hidden rounded-card bg-surface">{children}</View>
    </View>
  );
}

/**
 * A tappable row of a `Section`: what it opens, a hint under it, and what
 * waits behind it (`badge`). `danger` rows act instead of opening something.
 */
export function Row({
  icon,
  label,
  hint,
  badge,
  danger,
  attention,
  onWeb,
  onPress,
  testID,
}: {
  icon?: ReactNode;
  label: string;
  hint?: string;
  badge?: number;
  danger?: boolean;
  /** The hint says what waits behind the row for an answer: it stands out, with a dot. */
  attention?: boolean;
  /** It opens a page of the web, inside the app. */
  onWeb?: boolean;
  onPress?(): void;
  testID?: string;
}) {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation(["common", "mobile"]);
  const direction = languageDirection(normalizeLanguage(i18n.language));
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityHint={onWeb ? t("mobile:settings.webNote") : undefined}
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 border-b border-line px-4 py-3 active:bg-surface-2"
    >
      {icon}
      <View className="flex-1">
        <Text
          style={{ writingDirection: "auto" }}
          className={`text-base font-bold ${danger ? "text-danger" : "text-ink"}`}
        >
          {label}
        </Text>
        {hint && (
          <Text className={`text-xs ${attention ? "font-bold text-danger" : "text-ink-soft"}`}>
            {hint}
          </Text>
        )}
      </View>
      {badge ? <CountBadge count={badge} /> : null}
      {attention && <View className="size-2.5 rounded-full bg-pink" />}
      {onWeb && <ExternalLink size={18} color={colors["ink-faint"]} />}
      {!danger && !onWeb && (
        <ChevronRight
          style={{ transform: [{ scaleX: direction === "rtl" ? -1 : 1 }] }}
          size={18}
          color={colors["ink-faint"]}
        />
      )}
    </Pressable>
  );
}

/** A small pink count: what is unread or waits. */
export function CountBadge({ count }: { count: number }) {
  return (
    <View className="min-w-5 items-center rounded-full bg-pink px-1.5">
      <Text className="text-[11px] font-black text-white">{count > 99 ? "99+" : count}</Text>
    </View>
  );
}

/** A friendly placeholder for a list with nothing in it; `action` is the way out of the emptiness. */
export function EmptyState({
  emoji,
  title,
  body,
  action,
  alert,
}: {
  emoji: string;
  title: string;
  body?: string;
  action?: ReactNode;
  /** The title says something went wrong: a screen reader announces it. */
  alert?: boolean;
}) {
  return (
    <View className="items-center gap-2 px-6 py-14">
      <Text className="text-6xl leading-[72px]">{emoji}</Text>
      <Text
        accessibilityRole={alert ? "alert" : undefined}
        className="mt-2 text-center text-lg font-black text-ink"
      >
        {title}
      </Text>
      {body && <Text className="max-w-xs text-center text-sm leading-5 text-ink-soft">{body}</Text>}
      {action && <View className="mt-3">{action}</View>}
    </View>
  );
}

/**
 * A read that failed, in place of the content: what went wrong in the person's words
 * (`errorMessage`) and the way to try again; `compact` for a card among others on a page. Without
 * a network it says that, and that the content comes by itself once there is one (`lib/query.ts`). Not
 * for a thing that is not there: that is `Gone`. A screen draws it through `NotRead`, which tells the
 * two apart. Shown on `isLoadingError`, never on `isError`: with rows on screen a failed next page is `LoadMore`'s to say, a failed
 * re-read the query cache's (`lib/query.ts`), and the rows stay.
 */
export function LoadFailed({
  error,
  retry,
  namespace,
  compact,
  testID,
}: {
  error: unknown;
  retry(): void;
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  /** A card among others on a page (a widget's read), not the page's whole content. */
  compact?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation();
  const online = useOnline();
  const message = online
    ? errorMessage(error, namespace ? { namespace } : undefined)
    : t("common:state.offline");
  const body = online ? undefined : t("common:state.offlineBody");
  // For adults only: nothing went wrong, and trying again shows nothing else.
  const refused = online && forAdults(error);
  if (online && notThere(error))
    return <Gone error={error} namespace={namespace} compact={compact} />;
  if (compact)
    return (
      <View testID={testID} className="items-center gap-3 rounded-2xl bg-surface-2 px-4 py-5">
        <Text accessibilityRole="alert" className="text-center text-sm font-bold text-ink-soft">
          {message}
        </Text>
        {body && <Text className="text-center text-xs text-ink-soft">{body}</Text>}
        <View>
          <Button
            size="sm"
            variant="secondary"
            testID={testID ? `${testID}-retry` : undefined}
            onPress={retry}
          >
            {t("common:actions.retry")}
          </Button>
        </View>
      </View>
    );
  return (
    <View testID={testID}>
      <EmptyState
        alert
        emoji={refused ? "🔞" : online ? "😵‍💫" : "📡"}
        title={message}
        body={body}
        action={
          !refused && (
            <Button
              variant="secondary"
              testID={testID ? `${testID}-retry` : undefined}
              onPress={retry}
            >
              {t("common:actions.retry")}
            </Button>
          )
        }
      />
    </View>
  );
}

/**
 * What is not there for this person: deleted, taken down, over, or not theirs to see. The server does
 * not always tell which, so it is said in the same words everywhere; given the `error` of the read, a
 * reason the server did tell keeps its own words. `action` is where to go instead.
 */
export function Gone({
  error,
  namespace,
  action,
  compact,
  testID = "gone",
}: {
  error?: unknown;
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  action?: ReactNode;
  compact?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation("common");
  const told = saysWhyNot(error);
  const title = told ? errorMessage(error, namespace ? { namespace } : undefined) : t("state.gone");
  if (compact)
    return (
      <View testID={testID} className="items-center gap-1 rounded-2xl bg-surface-2 px-4 py-5">
        <Text className="text-center text-sm font-bold text-ink-soft">{title}</Text>
        {!told && <Text className="text-center text-xs text-ink-soft">{t("state.goneBody")}</Text>}
        {action && <View className="mt-2">{action}</View>}
      </View>
    );
  return (
    <View testID={testID}>
      <EmptyState
        emoji={told ? "🔒" : "🫥"}
        title={title}
        body={told ? undefined : t("state.goneBody")}
        action={action}
      />
    </View>
  );
}

/**
 * In place of the content while `notRead(query)`: `loading` (a spinner, or the screen's own
 * skeleton) while it is on its way, `Gone` when it is not there for this person (in the server's own reason, if it told one), `LoadFailed` with
 * its other try when the read failed. A read that has come without the thing in it says `Gone` too.
 * Every screen draws its reads through it, so that none can say
 * "nothing here" of what it could not read (`tools/ci/failed-reads.mjs`).
 */
export function NotRead({
  query,
  loading = <Spinner />,
  gone,
  compact,
  ...failed
}: {
  /** Several, where the content needs them all: another try asks for those that failed. */
  query: FirstRead | readonly FirstRead[];
  loading?: ReactNode;
  /** Where to go when it is gone (`Gone`'s `action`). */
  gone?: ReactNode;
} & Pick<Parameters<typeof LoadFailed>[0], "namespace" | "compact" | "testID">) {
  const reads: readonly FirstRead[] = "refetch" in query ? [query] : query;
  switch (unreadBecause(...reads)) {
    case "failed": {
      const missing = reads.filter((read) => read.isLoadingError);
      return (
        <LoadFailed
          error={missing[0]?.error}
          retry={() => {
            for (const read of missing) void read.refetch();
          }}
          compact={compact}
          {...failed}
        />
      );
    }
    case "loading":
      return loading;
    default:
      return (
        <Gone
          error={reads.find((read) => notThere(read.error))?.error}
          namespace={failed.namespace}
          action={gone}
          compact={compact}
        />
      );
  }
}

export function Spinner() {
  const { colors } = useTheme();
  return (
    <View className="items-center py-8">
      <ActivityIndicator color={colors.brand} />
    </View>
  );
}

/**
 * Where content is on its way, the shape of it, gently pulsing, as the web's `Skeleton`: a first
 * load shows the screen's layout instead of a spinner on an empty page. `Spinner` stays for
 * more of a list arriving under what is shown.
 */
export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <Pulse
      // For tools that wait for a screen to finish loading (`screens/capture.ts`); hidden from people.
      testID="skeleton"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View className={`rounded-control bg-surface-3 ${className}`} />
    </Pulse>
  );
}

/** Fades in and out, gently, for as long as it is there: something goes on, nobody knows how long. */
export function Pulse({ children, ...props }: ViewProps) {
  const opacity = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);
  return (
    <Animated.View {...props} style={{ opacity }}>
      {children}
    </Animated.View>
  );
}

/** A list's first load: rows of a face and two lines. */
export function ListSkeleton({ rows = 5, testID }: { rows?: number; testID?: string }) {
  return (
    <View testID={testID} className="gap-5 p-4">
      {Array.from({ length: rows }, (_, index) => (
        <View key={index} className="flex-row gap-3">
          <Skeleton className="h-11 w-11 rounded-full" />
          <View className="flex-1 gap-2 pt-1">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </View>
        </View>
      ))}
    </View>
  );
}

/** A profile's first load: the banner, the face and the lines under it. */
export function ProfileSkeleton() {
  return (
    <View testID="profile-skeleton" className="gap-3">
      <Skeleton className="aspect-[3/1] w-full rounded-none" />
      <View className="-mt-10 gap-3 px-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="h-3.5 w-full" />
      </View>
    </View>
  );
}

/** What went wrong, in the place of what it kept from being shown. A form says it in a `FormError`. */
export function ErrorNote({ children }: { children: string }) {
  return (
    <Text
      accessibilityRole="alert"
      className="rounded-control bg-danger/10 px-4 py-3 text-sm font-bold text-danger"
    >
      {children}
    </Text>
  );
}
