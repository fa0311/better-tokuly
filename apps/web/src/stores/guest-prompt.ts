import { isUnauthenticated } from "@tokuly/api";
import { create } from "zustand";
import { useSessionStore } from "#/stores/session";

/**
 * Whether the sign-up prompt is open: someone without an account pressed
 * something that takes one (a like, a comment, a follow). One prompt for
 * every such action, shown by the guest layout.
 */
export const useGuestPrompt = create<{ open: boolean }>(() => ({ open: false }));

export function askToSignUp(): void {
  useGuestPrompt.setState({ open: true });
}

export function closeGuestPrompt(): void {
  useGuestPrompt.setState({ open: false });
}

/**
 * Someone without an account pressed something that takes one, and the server
 * said so: the prompt opens. Only right after a press (the browser's "user
 * activation"), so that a refused read while a page loads stays quiet. Called
 * wherever a refusal surfaces: a failed mutation, and every error worded for
 * the person (`errorMessage`).
 */
export function noticeRefusal(error: unknown): void {
  if (typeof window === "undefined" || !isUnauthenticated(error)) return;
  if (useSessionStore.getState().state.status !== "signedOut") return;
  // Absent in older browsers: there every refusal of a guest opens the prompt.
  if (navigator.userActivation && !navigator.userActivation.isActive) return;
  // Not while rendering: an error may be worded there.
  queueMicrotask(askToSignUp);
}
