import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { initializeAnalytics, isSupported } from "firebase/analytics";
import config from "app-config";
import authStore from "../stores/auth.store";
import is_browser from "../helpers/is_browser";

let analyticsInitialized = false;
let authListenerInitialized = false;

export function ensureFirebaseApp(): FirebaseApp {
  const app = getApps().length > 0 ? getApp() : initializeApp(config.firebase);

  if (is_browser() && !analyticsInitialized) {
    analyticsInitialized = true;
    isSupported()
      .then((supported) => {
        if (supported) {
          initializeAnalytics(app);
        }
      })
      .catch(() => {
        // Ignore analytics failures in restricted or offline environments.
      });
  }

  return app;
}

export function initFirebaseAuth(): void {
  if (!is_browser() || authListenerInitialized) {
    return;
  }

  authListenerInitialized = true;
  const app = ensureFirebaseApp();
  const auth = getAuth(app);

  onAuthStateChanged(auth, (user) => {
    if (!user) {
      authStore.set({
        isLoggedIn: false,
        uid: null,
        firebaseControlled: true,
        displayName: null,
        email: null,
        photoURL: null,
        providerIds: [],
      });
      return;
    }

    authStore.set({
      isLoggedIn: true,
      uid: user.uid,
      firebaseControlled: true,
      displayName: user.displayName ?? null,
      email: user.email ?? null,
      photoURL: user.photoURL ?? null,
      providerIds: user.providerData
        .map((provider) => provider.providerId)
        .filter((id): id is string => Boolean(id)),
    });
  });
}
