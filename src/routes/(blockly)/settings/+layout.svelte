<script lang="ts">
  import type { Snippet } from "svelte";
  import { goto } from "$app/navigation";
  import { page } from "../../../stores/page.store";

  let { children }: { children: Snippet } = $props();

  const settingsRoutes = [
    { value: "/settings", label: "Circuit Preferences" },
    { value: "/settings/myprofile", label: "My Profile" },
    { value: "/settings/about", label: "About" },
    { value: "/settings/support", label: "Support" },
    { value: "/settings/feature-request", label: "Feature Requests" },
    { value: "/settings/bugs", label: "Report a Bug" },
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

<main class="settings-shell">
  <div class="settings-nav-group">
    <label for="settings-nav-select">Section</label>
    <select
      id="settings-nav-select"
      class="settings-select"
      value={currentValue}
      onchange={navigate}
    >
      {#each settingsRoutes as route}
        <option value={route.value}>{route.label}</option>
      {/each}
    </select>
  </div>

  <div class="settings-divider" aria-hidden="true"></div>

  <div class="settings-content">
    {@render children()}
  </div>
</main>

<style>
  .settings-shell {
    padding: 1rem 1.2rem 1.5rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow-x: hidden;
  }

  .settings-nav-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .settings-nav-group label {
    font-size: 0.82rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #525975;
  }

  .settings-select {
    width: 100%;
    padding: 0.6rem 0.8rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    font-family: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    color: #16192c;
    cursor: pointer;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .settings-select:focus {
    outline: none;
    border-color: #505bda;
    box-shadow: 0 0 0 3px rgba(80, 91, 218, 0.14);
  }

  .settings-divider {
    height: 1px;
    background: #e3e6f0;
  }

  .settings-content {
    min-width: 0;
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
