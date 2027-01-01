import { useLocalSearchParams } from "expo-router";
import { ownPath } from "#/features/session/routing";
import { SignUpScreen } from "#/features/session/sign-up-screen";

/** A new account beside the one in use, going on at `next` (a path of the app). */
export default function CreateAccount() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  return <SignUpScreen add next={ownPath(next)} />;
}
