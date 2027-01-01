import { useLocalSearchParams } from "expo-router";
import { ownPath } from "#/features/session/routing";
import { SignInScreen } from "#/features/session/sign-in-screen";

/** Signs in to another account beside the one in use, and goes on at `next` (a path of the app). */
export default function AddAccount() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return <SignInScreen add next={ownPath(next)} />;
}
