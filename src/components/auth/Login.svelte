<script lang="ts">
  import { goto } from "$app/navigation";
  import {
    mdiAccountOutline,
    mdiAlertCircleOutline,
    mdiLoading,
    mdiLogout,
    mdiMonitor,
  } from "@mdi/js";
  import Icon from "../Icon.svelte";
  import authStore from "../../stores/auth.store";
  import { getAuthErrorMessage, loginGoogleUser, logout } from "../../firebase/auth";

  let {
    redirectOnSuccess = true,
    onSuccess,
  }: {
    redirectOnSuccess?: boolean;
    onSuccess?: () => void;
  } = $props();

  let loading = $state(false);
  let signingOut = $state(false);
  let errorMessage = $state<string | null>(null);
  let avatarFailed = $state(false);

  let displayLabel = $derived(
    $authStore.displayName || $authStore.email?.split("@")[0] || "ElectroBlocks User"
  );

  let initials = $derived(
    displayLabel
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "EB"
  );

  async function handleGoogleLogin() {
    if (loading) return;
    loading = true;
    errorMessage = null;

    try {
      await loginGoogleUser();
      onSuccess?.();
      if (redirectOnSuccess) {
        await goto("/simulator");
      }
    } catch (error) {
      errorMessage = getAuthErrorMessage(error);
    } finally {
      loading = false;
    }
  }

  async function handleSignOut() {
    if (signingOut) return;
    signingOut = true;
    errorMessage = null;

    try {
      await logout();
    } catch {
      errorMessage = "Unable to sign out right now. Please try again.";
    } finally {
      signingOut = false;
    }
  }
</script>

<div class="auth-panel">
  {#if $authStore.isLoggedIn}
    <div class="signed-in-box">
      <div class="signed-in-user">
        {#if $authStore.photoURL && !avatarFailed}
          <img
            src={$authStore.photoURL}
            alt={displayLabel}
            class="user-avatar"
            referrerpolicy="no-referrer"
            onerror={() => (avatarFailed = true)}
          />
        {:else}
          <span class="user-avatar initials" aria-hidden="true">{initials}</span>
        {/if}
        <div class="user-details">
          <strong>{displayLabel}</strong>
          {#if $authStore.email}
            <span>{$authStore.email}</span>
          {/if}
        </div>
      </div>

      <div class="signed-in-actions">
        <a href="/simulator" class="action-btn primary" onclick={() => onSuccess?.()}>
          <Icon path={mdiMonitor} size={18} />
          <span>Open Simulator</span>
        </a>
        <a href="/settings/myprofile" class="action-btn secondary" onclick={() => onSuccess?.()}>
          <Icon path={mdiAccountOutline} size={18} />
          <span>My Profile</span>
        </a>
        <button
          type="button"
          class="action-btn danger"
          disabled={signingOut}
          onclick={handleSignOut}
        >
          <Icon path={signingOut ? mdiLoading : mdiLogout} size={18} spinning={signingOut} />
          <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>
    </div>
  {:else}
    <button
      type="button"
      class="google-btn"
      disabled={loading}
      onclick={handleGoogleLogin}
    >
      {#if loading}
        <Icon path={mdiLoading} size={20} spinning={true} />
        <span>Signing in with Google...</span>
      {:else}
        <svg class="google-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
        <span>Continue with Google</span>
      {/if}
    </button>
  {/if}

  {#if errorMessage}
    <div class="auth-error" role="alert">
      <Icon path={mdiAlertCircleOutline} size={18} />
      <span>{errorMessage}</span>
    </div>
  {/if}
</div>

<style>
  .auth-panel {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .auth-panel :global(button) {
    float: none;
    margin-left: 0;
  }

  .auth-panel :global(button:active) {
    transform: none;
  }

  .auth-panel :global(svg) {
    cursor: inherit;
  }

  .google-btn {
    width: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.7rem;
    padding: 0.8rem 1.2rem;
    border-radius: 12px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    color: #16192c;
    font-size: 0.96rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(22, 25, 44, 0.06);
    transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease,
      transform 0.15s ease;
  }

  .google-btn:hover:not(:disabled) {
    background: #f8f9ff;
    border-color: #505bda;
    box-shadow: 0 6px 18px rgba(80, 91, 218, 0.14);
    transform: translateY(-1px);
  }

  .google-btn:disabled {
    opacity: 0.72;
    cursor: wait;
  }

  .google-icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  .auth-error {
    display: flex;
    align-items: flex-start;
    gap: 0.55rem;
    padding: 0.75rem 0.9rem;
    border-radius: 10px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
    font-size: 0.86rem;
    line-height: 1.45;
    text-align: left;
  }

  .signed-in-box {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  .signed-in-user {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.85rem 1rem;
    border-radius: 12px;
    background: #f7f8fc;
    border: 1px solid #e3e6f0;
  }

  .user-avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }

  .user-avatar.initials {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #505bda;
    color: #ffffff;
    font-size: 0.95rem;
    font-weight: 800;
  }

  .user-details {
    display: flex;
    flex-direction: column;
    min-width: 0;
    text-align: left;
  }

  .user-details strong {
    font-size: 0.96rem;
    color: #16192c;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .user-details span {
    font-size: 0.82rem;
    color: #525975;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .signed-in-actions {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .action-btn {
    width: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.7rem 1rem;
    border-radius: 10px;
    font-size: 0.9rem;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    border: 1px solid transparent;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }

  .action-btn.primary {
    background: #505bda;
    color: #ffffff;
  }

  .action-btn.primary:hover {
    background: #3e47bd;
    color: #ffffff;
  }

  .action-btn.secondary {
    background: #ffffff;
    color: #16192c;
    border-color: #d5daf0;
  }

  .action-btn.secondary:hover {
    border-color: #505bda;
    color: #505bda;
  }

  .action-btn.danger {
    background: #ffffff;
    color: #c62828;
    border-color: #f4cccc;
  }

  .action-btn.danger:hover:not(:disabled) {
    background: #fef2f2;
    border-color: #e57373;
  }

  .action-btn:disabled {
    opacity: 0.7;
    cursor: wait;
  }
</style>
