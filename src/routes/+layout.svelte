<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import { initFirebaseAuth } from "../firebase/init";

  let { children }: { children: Snippet } = $props();

  onMount(() => {
    initFirebaseAuth();
  });
</script>

{@render children()}
