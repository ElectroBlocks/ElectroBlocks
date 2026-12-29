<script lang="ts">
  import type { Snippet } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "../../../stores/page.store";

  let { children }: { children: Snippet } = $props();

  const settingsRoutes = [
    { value: "/settings", label: "Circuit" },
    { value: "/settings/myprofile", label: "My Profile" },
    { value: "/settings/about", label: "About" },
    { value: "/settings/support", label: "Support" },
    { value: "/settings/feature-request", label: "Feature Requests" },
    { value: "/settings/bugs", label: "Report a bug" },
    { value: "/settings/privacy-policy", label: "Privacy Policy" },
  ];

  let currentValue = $derived.by(() => {
    const normalized = $page.url.pathname.replace(/\/+$/, "") || "/settings";
    const match = settingsRoutes.find((route) => route.value === normalized);
    return match ? match.value : "/settings";
  });

  async function navigate(event: Event) {
    const target = event.currentTarget as HTMLSelectElement;
    if (target.value) {
      await goto(target.value);
    }
  }
</script>

<main class="container-fluid settings-shell">
  <div class="row">
    <div class="col">
      <h2>Settings</h2>
    </div>
  </div>
  <div class="row">
    <div class="col">
      <div class="settings-nav-group">
        <label for="settings-nav-select">Navigation</label>
        <select
          id="settings-nav-select"
          class="form-select"
          value={currentValue}
          onchange={navigate}
        >
          {#each settingsRoutes as route}
            <option value={route.value}>{route.label}</option>
          {/each}
        </select>
      </div>
    </div>
  </div>
  <hr />

  {@render children()}
</main>

<style>
  .settings-shell {
    overflow-y: visible;
    overflow-x: hidden;
    margin-top: 10px;
    margin-bottom: 10px;
  }

  .settings-nav-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .settings-nav-group label {
    font-size: 0.88rem;
    font-weight: 700;
    color: #272d47;
  }
</style>
