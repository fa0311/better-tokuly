import { router } from "expo-router";
import type { SettingsRow } from "#/seams/settings";
import { webScreenHref } from "./handoff";

const onWeb = (path: string) => () => router.push(webScreenHref(path) as never);

/**
 * The settings the app does not have yet, in their groups: the web's pages, signed in. A row
 * leaves once the app has its own screen.
 */
export default [
  {
    id: "school",
    onPress: onWeb("/school/settings"),
  },
  {
    id: "dev-authorized",
    onPress: onWeb("/developers/authorized"),
  },
  {
    id: "dev",
    onPress: onWeb("/developers"),
  },
  {
    id: "web",
    onPress: onWeb("/settings"),
  },
] satisfies SettingsRow[];
