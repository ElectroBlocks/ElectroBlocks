<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";

  onMount(() => {
    goto("/demos", { replaceState: true });
  });
</script>

<svelte:head>
  <title>ElectroBlocks - Demos</title>
</svelte:head>

<div class="redirect-shell">
  <p>Redirecting to <a href="/demos">Demo Projects</a>...</p>
</div>

<style>
  .redirect-shell {
    height: calc(100vh - 56px);
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f7f8fc;
    color: #525975;
    font-size: 0.92rem;
    font-weight: 600;
  }

  .redirect-shell a {
    color: #505bda;
    font-weight: 700;
  }
</style>
