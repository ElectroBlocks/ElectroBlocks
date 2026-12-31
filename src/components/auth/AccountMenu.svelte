<script lang="ts">
  import {
    mdiAccountOutline,
    mdiChevronDown,
    mdiCogOutline,
    mdiFolderOpen,
    mdiLoading,
    mdiLogin,
    mdiLogout,
    mdiWrenchOutline,
  } from "@mdi/js";
  import Icon from "../Icon.svelte";
  import LoginModal from "./LoginModal.svelte";
  import authStore from "../../stores/auth.store";
  import { logout } from "../../firebase/auth";
  import { onErrorMessage } from "../../help/alerts";

  let {
    showWorkspaceItems = true,
    onNavigate,
  }: {
    showWorkspaceItems?: boolean;
    onNavigate?: () => void;
  } = $props();

  let menuOpen = $state(false);
  let loginModalOpen = $state(false);
  let signingOut = $state(false);
  let avatarFailed = $state(false);
  let containerEl = $state<HTMLDivElement | null>(null);

  let displayName = $derived(
    $authStore.displayName || $authStore.email?.split("@")[0] || "Account"
  );

  let shortName = $derived(displayName.split(/\s+/)[0] || displayName);

  let initials = $derived(
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "EB"
  );

  $effect(() => {
    // Reset image fallback whenever the signed-in user changes.
    $authStore.photoURL;
    avatarFailed = false;
  });

  function closeMenu() {
    menuOpen = false;
  }

  function handleNavClick() {
    closeMenu();
    onNavigate?.();
  }

  function handleWindowClick(event: MouseEvent) {
    if (!menuOpen || !containerEl) return;
    if (event.target instanceof Node && !containerEl.contains(event.target)) {
      menuOpen = false;
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (menuOpen && event.key === "Escape") {
      menuOpen = false;
    }
  }

  async function handleSignOut() {
    if (signingOut) return;
    signingOut = true;
    try {
      await logout();
      menuOpen = false;
      onNavigate?.();
    } catch (error) {
      onErrorMessage("Unable to sign out right now. Please try again.", error);
    } finally {
      signingOut = false;
    }
  }
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeydown} />

<div class="account-menu" bind:this={containerEl}>
  {#if !$authStore.firebaseControlled}
    <span class="auth-skeleton" aria-hidden="true"></span>
  {:else if $authStore.isLoggedIn}
    <button
      type="button"
      class={["profile-trigger", { open: menuOpen }]}
      aria-haspopup="menu"
      aria-expanded={menuOpen}
      aria-label="Open account menu"
      onclick={() => (menuOpen = !menuOpen)}
    >
      {#if $authStore.photoURL && !avatarFailed}
        <img
          src={$authStore.photoURL}
          alt={displayName}
          class="avatar-img"
          referrerpolicy="no-referrer"
          onerror={() => (avatarFailed = true)}
        />
      {:else}
        <span class="avatar-initials" aria-hidden="true">{initials}</span>
      {/if}
      <span class="profile-name">{shortName}</span>
      <span class={["chevron", { rotated: menuOpen }]}>
        <Icon path={mdiChevronDown} size={18} />
      </span>
    </button>

    {#if menuOpen}
      <div class="dropdown-panel" role="menu">
        <div class="dropdown-header">
          {#if $authStore.photoURL && !avatarFailed}
            <img
              src={$authStore.photoURL}
              alt={displayName}
              class="avatar-img large"
              referrerpolicy="no-referrer"
              onerror={() => (avatarFailed = true)}
            />
          {:else}
            <span class="avatar-initials large" aria-hidden="true">{initials}</span>
          {/if}
          <div class="header-meta">
            <strong>{displayName}</strong>
            {#if $authStore.email}
              <span>{$authStore.email}</span>
            {/if}
          </div>
        </div>

        <div class="dropdown-list">
          <a
            href="/settings/myprofile"
            class="dropdown-item"
            role="menuitem"
            onclick={handleNavClick}
          >
            <Icon path={mdiAccountOutline} size={18} />
            <span>My Profile</span>
          </a>
          <a
            href="/projects"
            class="dropdown-item"
            role="menuitem"
            onclick={handleNavClick}
          >
            <Icon path={mdiFolderOpen} size={18} />
            <span>My Projects</span>
          </a>
          {#if showWorkspaceItems}
            <a
              href="/project-settings"
              class="dropdown-item"
              role="menuitem"
              onclick={handleNavClick}
            >
              <Icon path={mdiWrenchOutline} size={18} />
              <span>Project Settings</span>
            </a>
            <a
              href="/settings"
              class="dropdown-item"
              role="menuitem"
              onclick={handleNavClick}
            >
              <Icon path={mdiCogOutline} size={18} />
              <span>Preferences</span>
            </a>
          {/if}
        </div>

        <div class="dropdown-divider"></div>

        <div class="dropdown-list">
          <button
            type="button"
            class="dropdown-item danger"
            role="menuitem"
            disabled={signingOut}
            onclick={handleSignOut}
          >
            <Icon path={signingOut ? mdiLoading : mdiLogout} size={18} spinning={signingOut} />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </div>
    {/if}
  {:else}
    <button
      type="button"
      class="signin-trigger"
      onclick={() => (loginModalOpen = true)}
    >
      <Icon path={mdiLogin} size={17} />
      <span>Sign In</span>
    </button>
  {/if}
</div>

<LoginModal open={loginModalOpen} onClose={() => (loginModalOpen = false)} />

<style>
  .account-menu {
    position: relative;
    display: inline-flex;
    align-items: center;
  }

  .account-menu :global(button) {
    float: none;
    margin-left: 0;
  }

  .account-menu :global(button:active) {
    transform: none;
  }

  .account-menu :global(svg) {
    cursor: inherit;
  }

  .auth-skeleton {
    display: inline-block;
    width: 86px;
    height: 34px;
    border-radius: 999px;
    background: linear-gradient(90deg, #eef0f7 25%, #f6f7fc 50%, #eef0f7 75%);
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite linear;
  }

  @keyframes shimmer {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  .signin-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.42rem;
    height: 36px;
    padding: 0 0.95rem;
    border-radius: 999px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    box-shadow: 0 3px 10px rgba(80, 91, 218, 0.24);
    transition: background 0.15s ease, transform 0.15s ease;
  }

  .signin-trigger:hover {
    background: #3e47bd;
    transform: translateY(-1px);
  }

  .profile-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    height: 36px;
    padding: 3px 10px 3px 4px;
    border-radius: 999px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    color: #16192c;
    font-size: 0.85rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
  }

  .profile-trigger:hover,
  .profile-trigger.open {
    border-color: #505bda;
    background: #f7f8ff;
  }

  .avatar-img,
  .avatar-initials {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .avatar-img {
    object-fit: cover;
    display: block;
  }

  .avatar-initials {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #505bda;
    color: #ffffff;
    font-size: 0.72rem;
    font-weight: 800;
  }

  .avatar-img.large,
  .avatar-initials.large {
    width: 38px;
    height: 38px;
    font-size: 0.86rem;
  }

  .profile-name {
    max-width: 110px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chevron {
    display: inline-flex;
    align-items: center;
    color: #646b88;
    transition: transform 0.15s ease;
  }

  .chevron.rotated {
    transform: rotate(180deg);
  }

  .dropdown-panel {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 1500;
    width: 248px;
    background: #ffffff;
    border: 1px solid #dfe3f2;
    border-radius: 14px;
    box-shadow: 0 16px 40px rgba(22, 25, 44, 0.16);
    padding: 0.5rem;
    text-align: left;
  }

  .dropdown-header {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.55rem 0.65rem 0.75rem;
    border-bottom: 1px solid #eef0f7;
    margin-bottom: 0.35rem;
  }

  .header-meta {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .header-meta strong {
    font-size: 0.88rem;
    font-weight: 700;
    color: #16192c;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .header-meta span {
    font-size: 0.76rem;
    color: #646b88;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dropdown-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .dropdown-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 0.7rem;
    border-radius: 9px;
    border: none;
    background: transparent;
    color: #272d47;
    font-size: 0.86rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: background 0.12s ease, color 0.12s ease;
  }

  .dropdown-item:hover:not(:disabled) {
    background: #f2f4fc;
    color: #505bda;
  }

  .dropdown-item.danger {
    color: #c62828;
  }

  .dropdown-item.danger:hover:not(:disabled) {
    background: #fef2f2;
    color: #b71c1c;
  }

  .dropdown-item:disabled {
    opacity: 0.65;
    cursor: wait;
  }

  .dropdown-divider {
    height: 1px;
    background: #eef0f7;
    margin: 0.35rem 0.25rem;
  }

  @media (max-width: 720px) {
    .profile-name {
      display: none;
    }

    .profile-trigger {
      padding: 3px 6px 3px 4px;
    }
  }
</style>
