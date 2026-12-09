import { act, waitFor } from "@testing-library/react-native";
import { toast } from "sonner-native";
import { answerConfirm, pendingConfirms } from "#/components/confirm";

export { answerConfirm, pendingConfirms };

/**
 * Every toast of the test, whatever its kind (`toast`, `toast.success`, `toast.error`): called
 * with the message, and its description when it has one (`jest.setup.ts` mocks `sonner-native`).
 */
export const said = (toast as unknown as { __said: jest.Mock }).__said;

/** Waits for a `confirm()` question and answers it (the newest), as the person would. */
export async function answerNextConfirm(yes: boolean) {
  await waitFor(() => expect(pendingConfirms().length).toBeGreaterThan(0));
  await act(async () => answerConfirm(yes));
}
