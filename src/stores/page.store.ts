import { page as currentPage } from "$app/state";
import { toStore } from "svelte/store";

// Read both reactive properties so legacy store subscribers follow navigation.
export const page = toStore(() => ({
  url: currentPage.url,
  params: currentPage.params,
}));
