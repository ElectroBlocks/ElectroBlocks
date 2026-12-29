<script lang="ts">
  import { mdiCheckCircleOutline } from "@mdi/js";
  import Icon from "../../../components/Icon.svelte";
  import Login from "../../../components/auth/Login.svelte";
  import authStore from "../../../stores/auth.store";
</script>

<svelte:head>
  <title>ElectroBlocks - Sign In</title>
</svelte:head>

<section class="login-page">
  <div class="login-card">
    <div class="brand-wrap">
      <img src="/logo.png" alt="ElectroBlocks logo" />
    </div>

    <h1>{$authStore.isLoggedIn ? "Your Account" : "Sign in to ElectroBlocks"}</h1>
    <p class="subtitle">
      {#if $authStore.isLoggedIn}
        You are currently signed in. Jump back into the simulator or manage your profile below.
      {:else}
        Save Arduino projects in the cloud, sync your virtual circuit settings, and access your work
        from any device.
      {/if}
    </p>

    {#if !$authStore.isLoggedIn}
      <ul class="benefits">
        <li>
          <Icon path={mdiCheckCircleOutline} size={16} />
          <span>Cloud-saved Blockly projects</span>
        </li>
        <li>
          <Icon path={mdiCheckCircleOutline} size={16} />
          <span>Synced board &amp; theme preferences</span>
        </li>
        <li>
          <Icon path={mdiCheckCircleOutline} size={16} />
          <span>Customizable ElectroBlocks profile</span>
        </li>
      </ul>
    {/if}

    <Login redirectOnSuccess={true} />

    {#if !$authStore.isLoggedIn}
      <p class="footnote">
        Prefer not to sign in? You can still build, simulate, and download projects locally without
        an account.
      </p>
    {/if}
  </div>
</section>

<style>
  .login-page {
    min-height: 100%;
    padding: 2rem 1.25rem;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    background: #f7f8fc;
    box-sizing: border-box;
  }

  .login-card {
    width: 100%;
    max-width: 410px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    border-radius: 18px;
    padding: 2rem 1.75rem;
    box-shadow: 0 12px 32px rgba(22, 25, 44, 0.08);
    text-align: center;
  }

  .brand-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 0.9rem;
  }

  .brand-wrap img {
    height: 44px;
    width: auto;
  }

  h1 {
    margin: 0 0 0.5rem;
    font-size: 1.4rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #16192c;
  }

  .subtitle {
    margin: 0 0 1.25rem;
    font-size: 0.9rem;
    line-height: 1.55;
    color: #525975;
  }

  .benefits {
    list-style: none;
    margin: 0 0 1.35rem;
    padding: 0.85rem 1rem;
    border-radius: 12px;
    background: #f7f8fc;
    border: 1px solid #e6e9f4;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    text-align: left;
  }

  .benefits li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.84rem;
    color: #363c57;
    font-weight: 600;
  }

  .benefits li :global(svg) {
    color: #505bda;
    flex-shrink: 0;
  }

  .footnote {
    margin: 1rem 0 0;
    font-size: 0.8rem;
    line-height: 1.5;
    color: #6b728e;
  }
</style>
