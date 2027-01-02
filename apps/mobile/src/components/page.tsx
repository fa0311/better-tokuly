import { type FirstRead, type TriedRead, triedAgain, unreadBecause } from "@tokuly/core/query";
import { type ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Animated, Text, View, type ViewProps } from "react-native";
import { FillsDown, Unseen } from "#/components/held";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { Notice } from "#/components/notice";
import { useOnline } from "#/components/offline-note";
import { SafeAreaView } from "#/components/safe-area";
import { ShortText } from "#/components/short-text";
import { ListHead, TitlesItself, UnderHeader, useStandsStill } from "#/components/stands-on-top";
import { useIsCurrentPage } from "#/components/tabs";
import { beingPrepared, errorMessage, forAdults, notThere, saysWhyNot } from "#/lib/errors";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { useSaid } from "#/lib/use-said";
import { TryAgain } from "./try-again";

export { notRead } from "@tokuly/core/query";
export { CountBadge, Row, RowBlock, Section } from "./row";

/**
 * A scrolling screen on the app's paper background; pulled down, it reads again (`refresh`). It fills from the top
 * down (`FillsDown`): what stands under a part of unknown size is out of sight until that is there, as on the web.
 * Under a header (`UnderHeader`) the top edge is left alone: the header already keeps clear of the status bar. A screen shown without one (the first launch's server screen) keeps
 * clear of the status bar itself. The controls it begins with have the toasts under them for as long as they are in
 * view, as a list's (`ListHead`).
 */
export function Page({
  children,
  testID,
  refresh,
  foot,
}: {
  children: ReactNode;
  testID?: string;
  refresh?: () => Promise<unknown>;
  /** Below what scrolls, down to the screen's edge, which it keeps clear of itself. */
  foot?: ReactNode;
}) {
  const underHeader = useContext(UnderHeader);
  const titlesItself = useContext(TitlesItself) || !underHeader;
  const standsStill = useStandsStill();
  const seen = useIsCurrentPage();
  const scrolled = useRef(0);
  const begins = useMemo(() => ({ seen, scrolled, form: true }), [seen]);
  return (
    <SafeAreaView
      edges={[...(underHeader ? [] : (["top"] as const)), ...(foot ? [] : (["bottom"] as const))]}
      className="flex-1 bg-bg"
    >
      <KeyboardAwareScrollView
        // Android puts the scrolling view inside the refresh control, so a page that gains one
        // (its first load is over) has a new native view, and the keyboard library follows the
        // one it was mounted with: it would take the page for unscrolled, and jump to its top
        // when a field further down is focused.
        key={refresh ? "refreshes" : "plain"}
        testID={testID}
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={refresh ? <PullRefreshControl refresh={refresh} /> : undefined}
        onScroll={({ nativeEvent }) => {
          scrolled.current = nativeEvent.contentOffset.y;
        }}
        onScrollEndDrag={standsStill}
        onMomentumScrollEnd={standsStill}
        onContentSizeChange={standsStill}
      >
        <TitlesItself.Provider value={titlesItself}>
          <ListHead value={begins}>
            <FillsDown>{children}</FillsDown>
          </ListHead>
        </TitlesItself.Provider>
      </KeyboardAwareScrollView>
      {foot}
    </SafeAreaView>
  );
}

/**
 * A friendly placeholder for a list with nothing in it; `action` is the way out of the emptiness. `compact`:
 * one list among others on a page, or in a sheet.
 */
export function EmptyState({
  emoji,
  title,
  body,
  action,
  alert,
  compact,
  testID,
}: {
  emoji: string;
  title: string;
  body?: string;
  action?: ReactNode;
  compact?: boolean;
  testID?: string;
  /** The title says something went wrong: a screen reader announces it. */
  alert?: boolean;
}) {
  if (compact)
    return (
      // Drawn by hand: the small empty state itself.
      <View
        testID={testID}
        className="flex-row items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 py-3"
      >
        <Text className="text-3xl leading-[42px]">{emoji}</Text>
        <View className="min-w-0 flex-1 gap-0.5">
          <ShortText
            accessibilityRole={alert ? "alert" : undefined}
            className="text-sm font-black text-ink"
          >
            {title}
          </ShortText>
          {body && <Text className="text-xs leading-5 text-ink-soft">{body}</Text>}
          {action && <View className="mt-1.5 flex-row">{action}</View>}
        </View>
      </View>
    );
  return (
    <View testID={testID} className="items-center gap-2 px-6 py-14">
      <Text className="text-6xl leading-[72px]">{emoji}</Text>
      {/* Drawn by hand: the empty state itself. */}
      <ShortText
        accessibilityRole={alert ? "alert" : undefined}
        className="mt-2 text-center text-lg font-black text-ink"
      >
        {title}
      </ShortText>
      {body && <Text className="max-w-xs text-center text-sm leading-5 text-ink-soft">{body}</Text>}
      {action && <View className="mt-3">{action}</View>}
    </View>
  );
}

/**
 * A read that failed, in place of the content: what went wrong in the person's words
 * (`errorMessage`) and the way to try again (`TryAgain`: it stays, busy, until there is an answer); `compact` for a card among others on a page. Without
 * a network it says that, and that the content comes by itself once there is one (`lib/query.ts`). Not
 * for a thing that is not there: that is `Gone`. A screen draws it through `NotRead`, which tells the
 * two apart. Shown on `isLoadingError`, never on `isError`: with rows on screen a failed next page is `LoadMore`'s to say, a failed
 * re-read the query cache's (`lib/query.ts`), and the rows stay.
 */
export function LoadFailed({
  error,
  reads,
  namespace,
  compact,
  testID,
}: {
  error: unknown;
  /** What is asked for again. */
  reads: readonly TriedRead[];
  /** The namespace that holds the area's refusals. */
  namespace?: string;
  /** A card among others on a page (a widget's read), not the page's whole content. */
  compact?: boolean;
  testID?: string;
}) {
  const { t } = useTranslation();
  const offline = useSaid(error, !useOnline());
  const message = offline
    ? t("common:state.offline")
    : errorMessage(error, namespace ? { namespace } : undefined);
  const body = offline ? t("common:state.offlineBody") : undefined;
  // For adults only: nothing went wrong, and trying again shows nothing else.
  const refused = !offline && forAdults(error);
  // Not yet: the screen that shows it asks again by itself.
  const waits = !offline && beingPrepared(error);
  if (!offline && notThere(error))
    return <Gone error={error} namespace={namespace} compact={compact} />;
  if (compact)
    return (
      // A row, as the web's: no taller than the row of a list or the field whose place it takes.
      <View
        testID={testID}
        className="min-h-14 flex-row flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-surface-2 px-4 py-2"
      >
        {/* In a narrow place the other try stands under the words. */}
        <View className="shrink grow basis-44">
          <Text accessibilityRole="alert" className="text-sm font-bold text-ink-soft">
            {message}
          </Text>
          {body && <Text className="text-xs text-ink-soft">{body}</Text>}
        </View>
        <TryAgain size="sm" reads={reads} testID={testID ? `${testID}-retry` : undefined} />
      </View>
    );
  return (
    <View testID={testID}>
      <EmptyState
        alert
        emoji={refused ? "🔞" : waits ? "⏳" : offline ? "📡" : "😵‍💫"}
        title={message}
        body={body}
        action={
          !refused &&
          !waits && <TryAgain reads={reads} testID={testID ? `${testID}-retry` : undefined} />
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
        <ShortText className="text-center text-sm font-bold text-ink-soft">{title}</ShortText>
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
 * A `compact` one has other parts under it, so what comes in place of its `loading` keeps the room
 * that had, as on the web, and nothing under it moves.
 * While a read that failed is read again, by a press or by itself, the failure stays and what its `loading` held
 * back (`Held`) waits once more: the content that comes pushes nothing.
 * Every screen draws its reads through it, so that none can say
 * "nothing here" of what it could not read (`tools/ci/failed-reads.mjs`).
 */
export function NotRead({
  query,
  loading,
  gone,
  compact,
  ...failed
}: {
  /** Several, where the content needs them all: another try asks for those that failed. */
  query: FirstRead | readonly FirstRead[];
  /** `null` where nothing is to show until it has come. */
  loading?: ReactNode;
  /** Where to go when it is gone (`Gone`'s `action`). */
  gone?: ReactNode;
} & Pick<Parameters<typeof LoadFailed>[0], "namespace" | "compact" | "testID">) {
  const reads: readonly FirstRead[] = "refetch" in query ? [query] : query;
  const again = triedAgain(...reads);
  switch (unreadBecause(...reads)) {
    case "failed": {
      const missing = reads.filter((read) => read.isLoadingError);
      return (
        <InRoomOf loading={loading} keeps={compact} again={again}>
          <LoadFailed error={missing[0]?.error} reads={missing} compact={compact} {...failed} />
        </InRoomOf>
      );
    }
    case "loading":
      return loading === undefined ? <Spinner /> : loading;
    default:
      return (
        <InRoomOf loading={loading} keeps={compact} again={again}>
          <Gone
            error={reads.find((read) => notThere(read.error))?.error}
            namespace={failed.namespace}
            action={gone}
            compact={compact}
          />
        </InRoomOf>
      );
  }
}

/**
 * `children` in the place of `loading`. One that `keeps` its room is as large as that was at least: it stays under
 * them, unseen. `again`: what it held back is held back once more.
 */
function InRoomOf({
  loading,
  keeps,
  again,
  children,
}: {
  loading: ReactNode;
  keeps?: boolean;
  again: boolean;
  children: ReactNode;
}) {
  if (!loading) return children;
  if (!keeps)
    return (
      <>
        {children}
        {again && <View style={{ display: "none" }}>{loading}</View>}
      </>
    );
  return (
    // Side by side, the second over the first: the row is as high as the higher one.
    <View className="flex-row items-start">
      <View
        className="w-full shrink-0 opacity-0"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        <Unseen holds={again}>{loading}</Unseen>
      </View>
      <View className="-ml-[100%] w-full shrink-0">{children}</View>
    </View>
  );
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
export function Skeleton({
  className = "h-4 w-full",
  fill = false,
}: {
  className?: string;
  /** Takes the room its parent has left, on the parent's main axis. */
  fill?: boolean;
}) {
  return (
    <Pulse
      className={fill ? "flex-1" : undefined}
      // For tools that wait for a screen to finish loading (`screens/capture.ts`); hidden from people.
      testID="skeleton"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View className={`rounded-control bg-surface-3 ${fill ? "flex-1" : ""} ${className}`} />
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
    <Notice tone="danger" alert>
      {children}
    </Notice>
  );
}
