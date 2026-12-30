import { writable } from "svelte/store";

export interface AuthState {
  isLoggedIn: boolean;
  uid: string | null;
  firebaseControlled: boolean;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  providerIds: string[];
}

export const initialAuthState: AuthState = {
  isLoggedIn: false,
  uid: null,
  firebaseControlled: false,
  displayName: null,
  email: null,
  photoURL: null,
  providerIds: [],
};

const authStore = writable<AuthState>(initialAuthState);

export default {
  subscribe: authStore.subscribe,
  set: authStore.set,
};
