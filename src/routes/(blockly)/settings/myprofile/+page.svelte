<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import {
    mdiAlertCircleOutline,
    mdiCheckCircleOutline,
    mdiFolderOpen,
    mdiLoading,
    mdiLogout,
    mdiShieldCheckOutline,
  } from "@mdi/js";
  import Icon from "../../../../components/Icon.svelte";
  import Login from "../../../../components/auth/Login.svelte";
  import authStore from "../../../../stores/auth.store";
  import { getUserProfile, saveUserProfile } from "../../../../firebase/db";
  import { logout } from "../../../../firebase/auth";

  let username = $state("");
  let bio = $state("");
  let loadingProfile = $state(false);
  let saving = $state(false);
  let signingOut = $state(false);
  let saveMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);
  let avatarFailed = $state(false);
  let loadedUid = $state<string | null>(null);

  let displayLabel = $derived(
    $authStore.displayName || username || $authStore.email?.split("@")[0] || "ElectroBlocks User"
  );

  let initials = $derived(
    displayLabel
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "EB"
  );

  let providerLabel = $derived(
    $authStore.providerIds.includes("google.com") ? "Google Account" : "Authenticated Account"
  );

  let unsubscribe: (() => void) | null = null;

  onMount(() => {
    unsubscribe = authStore.subscribe(async (auth) => {
      if (!auth.firebaseControlled) return;

      if (!auth.isLoggedIn || !auth.uid) {
        loadedUid = null;
        username = "";
        bio = "";
        loadingProfile = false;
        return;
      }

      if (loadedUid === auth.uid) {
        return;
      }

      loadedUid = auth.uid;
      avatarFailed = false;
      loadingProfile = true;
      errorMessage = null;

      try {
        const userInfo = await getUserProfile(auth.uid);
        username = userInfo.username ?? "";
        bio = userInfo.bio ?? "";
      } catch {
        errorMessage = "Could not load your saved profile details. You can still update them below.";
      } finally {
        loadingProfile = false;
      }
    });
  });

  onDestroy(() => {
    unsubscribe?.();
  });

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (saving || !$authStore.uid) return;

    saving = true;
    saveMessage = null;
    errorMessage = null;

    try {
      await saveUserProfile(username.trim(), bio.trim(), $authStore.uid);
      saveMessage = "Profile saved successfully.";
    } catch {
      errorMessage = "Unable to save your profile right now. Please try again.";
    } finally {
      saving = false;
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

<svelte:head>
  <title>ElectroBlocks - My Profile</title>
</svelte:head>

<div class="profile-wrap">
  {#if !$authStore.firebaseControlled}
    <div class="status-card">
      <Icon path={mdiLoading} size={22} spinning={true} />
      <span>Checking account status...</span>
    </div>
  {:else if $authStore.isLoggedIn}
    <div class="identity-card">
      {#if $authStore.photoURL && !avatarFailed}
        <img
          src={$authStore.photoURL}
          alt={displayLabel}
          class="profile-avatar"
          referrerpolicy="no-referrer"
          onerror={() => (avatarFailed = true)}
        />
      {:else}
        <span class="profile-avatar initials" aria-hidden="true">{initials}</span>
      {/if}

      <div class="identity-info">
        <h3>{displayLabel}</h3>
        {#if $authStore.email}
          <p class="identity-email">{$authStore.email}</p>
        {/if}
        <span class="provider-pill">
          <Icon path={mdiShieldCheckOutline} size={14} />
          <span>{providerLabel}</span>
        </span>
      </div>
    </div>

    <form class="profile-form" onsubmit={save}>
      <div class="field-group">
        <label for="username">Username</label>
        <input
          id="username"
          type="text"
          bind:value={username}
          placeholder="Choose a display username"
          disabled={loadingProfile || saving}
        />
      </div>

      <div class="field-group">
        <label for="bio">Bio</label>
        <textarea
          id="bio"
          rows="4"
          bind:value={bio}
          placeholder="Tell others a little about what you build with ElectroBlocks..."
          disabled={loadingProfile || saving}
        ></textarea>
      </div>

      {#if saveMessage}
        <div class="feedback success" role="status">
          <Icon path={mdiCheckCircleOutline} size={18} />
          <span>{saveMessage}</span>
        </div>
      {/if}

      {#if errorMessage}
        <div class="feedback error" role="alert">
          <Icon path={mdiAlertCircleOutline} size={18} />
          <span>{errorMessage}</span>
        </div>
      {/if}

      <div class="form-actions">
        <button type="submit" class="btn-save" disabled={loadingProfile || saving}>
          {#if saving}
            <Icon path={mdiLoading} size={17} spinning={true} />
            <span>Saving...</span>
          {:else}
            <span>Save Profile</span>
          {/if}
        </button>

        <a href="/projects" class="btn-link">
          <Icon path={mdiFolderOpen} size={17} />
          <span>My Projects</span>
        </a>
      </div>
    </form>

    <div class="danger-zone">
      <div>
        <strong>Sign out</strong>
        <p>Sign out of your ElectroBlocks account on this browser.</p>
      </div>
      <button
        type="button"
        class="btn-signout"
        disabled={signingOut}
        onclick={handleSignOut}
      >
        <Icon path={signingOut ? mdiLoading : mdiLogout} size={17} spinning={signingOut} />
        <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
      </button>
    </div>
  {:else}
    <div class="logged-out-card">
      <h3>Sign in to view your profile</h3>
      <p>Sign in with your Google account to manage your username, bio, and saved projects.</p>
      <Login redirectOnSuccess={false} />
    </div>
  {/if}
</div>

<style>
  .profile-wrap {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    padding-bottom: 1.5rem;
  }

  .profile-wrap :global(button) {
    float: none;
    margin-left: 0;
  }

  .profile-wrap :global(button:active) {
    transform: none;
  }

  .profile-wrap :global(svg) {
    cursor: inherit;
  }

  .status-card {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 1.25rem;
    border-radius: 14px;
    background: #f7f8fc;
    border: 1px solid #e3e6f0;
    color: #525975;
    font-weight: 600;
  }

  .identity-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.15rem;
    border-radius: 14px;
    background: #f7f8fc;
    border: 1px solid #e3e6f0;
  }

  .profile-avatar {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }

  .profile-avatar.initials {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #505bda;
    color: #ffffff;
    font-size: 1.15rem;
    font-weight: 800;
  }

  .identity-info {
    min-width: 0;
  }

  .identity-info h3 {
    margin: 0 0 0.15rem;
    font-size: 1.08rem;
    font-weight: 800;
    color: #16192c;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .identity-email {
    margin: 0 0 0.45rem;
    font-size: 0.85rem;
    color: #525975;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .provider-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    background: #eef0ff;
    color: #505bda;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .profile-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
  }

  .field-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .field-group label {
    font-size: 0.86rem;
    font-weight: 700;
    color: #272d47;
  }

  .field-group input,
  .field-group textarea {
    width: 100%;
    padding: 0.65rem 0.8rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    font-family: inherit;
    font-size: 0.92rem;
    color: #16192c;
    background: #ffffff;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .field-group input:focus,
  .field-group textarea:focus {
    outline: none;
    border-color: #505bda;
    box-shadow: 0 0 0 3px rgba(80, 91, 218, 0.14);
  }

  .field-group input:disabled,
  .field-group textarea:disabled {
    background: #f5f6fa;
    color: #6b728e;
  }

  .feedback {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 0.9rem;
    border-radius: 10px;
    font-size: 0.86rem;
    font-weight: 600;
  }

  .feedback.success {
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
    color: #15803d;
  }

  .feedback.error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  .form-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .btn-save {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.65rem 1.25rem;
    border-radius: 10px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease;
  }

  .btn-save:hover:not(:disabled) {
    background: #3e47bd;
  }

  .btn-save:disabled {
    opacity: 0.68;
    cursor: wait;
  }

  .btn-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.62rem 1rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    color: #272d47;
    font-size: 0.88rem;
    font-weight: 700;
    text-decoration: none;
    transition: border-color 0.15s ease, color 0.15s ease;
  }

  .btn-link:hover {
    border-color: #505bda;
    color: #505bda;
  }

  .danger-zone {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    padding: 1.1rem 1.25rem;
    border-radius: 14px;
    border: 1px solid #f4d2d2;
    background: #fffafa;
  }

  .danger-zone strong {
    display: block;
    font-size: 0.92rem;
    color: #16192c;
  }

  .danger-zone p {
    margin: 0.15rem 0 0;
    font-size: 0.82rem;
    color: #646b88;
  }

  .btn-signout {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.58rem 1rem;
    border-radius: 10px;
    border: 1px solid #f2b8b5;
    background: #ffffff;
    color: #c62828;
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .btn-signout:hover:not(:disabled) {
    background: #fef2f2;
    border-color: #e57373;
  }

  .btn-signout:disabled {
    opacity: 0.65;
    cursor: wait;
  }

  .logged-out-card {
    padding: 1.5rem;
    border-radius: 14px;
    background: #f7f8fc;
    border: 1px solid #e3e6f0;
    text-align: center;
  }

  .logged-out-card h3 {
    margin: 0 0 0.4rem;
    font-size: 1.1rem;
    font-weight: 800;
    color: #16192c;
  }

  .logged-out-card p {
    margin: 0 0 1.15rem;
    font-size: 0.88rem;
    color: #525975;
    line-height: 1.5;
  }
</style>
