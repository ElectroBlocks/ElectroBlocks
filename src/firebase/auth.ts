import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type UserCredential,
} from "firebase/auth";
import { ensureFirebaseApp } from "./init";

export const loginGoogleUser = async (): Promise<UserCredential> => {
  const app = ensureFirebaseApp();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  return await signInWithPopup(auth, provider);
};

export const logout = async (): Promise<void> => {
  const app = ensureFirebaseApp();
  const auth = getAuth(app);

  await signOut(auth);
};

/**
 * Maps Firebase Auth errors to friendly user-facing messages.
 * Returns null when the user intentionally cancelled/closed the sign-in popup.
 */
export function getAuthErrorMessage(error: unknown): string | null {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.";
    case "auth/network-request-failed":
      return "Network error while signing in. Please check your internet connection and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Google Sign-In in Firebase settings.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait a moment and try again.";
    default:
      return "Unable to sign in right now. Please try again in a moment.";
  }
}
