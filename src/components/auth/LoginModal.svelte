<script lang="ts">
  import { mdiCheckCircleOutline, mdiClose } from "@mdi/js";
  import Icon from "../Icon.svelte";
  import Login from "./Login.svelte";

  let {
    open = false,
    onClose,
  }: {
    open: boolean;
    onClose: () => void;
  } = $props();

  function handleKeydown(event: KeyboardEvent) {
    if (open && event.key === "Escape") {
      onClose();
    }
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    class="modal-backdrop"
    role="presentation"
    onclick={handleBackdropClick}
  >
    <div
      class="modal-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <button
        type="button"
        class="modal-close"
        aria-label="Close sign in dialog"
        onclick={onClose}
      >
        <Icon path={mdiClose} size={20} />
      </button>

      <div class="modal-brand">
        <img src="/logo.png" alt="ElectroBlocks logo" />
      </div>

      <h2 id="login-modal-title">Sign in to ElectroBlocks</h2>
      <p class="modal-subtitle">
        Use your Google account to save projects in the cloud and keep your preferences synced.
      </p>

      <ul class="benefits">
        <li>
          <Icon path={mdiCheckCircleOutline} size={16} />
          <span>Save and reopen Arduino projects from anywhere</span>
        </li>
        <li>
          <Icon path={mdiCheckCircleOutline} size={16} />
          <span>Sync board and virtual circuit settings automatically</span>
        </li>
        <li>
          <Icon path={mdiCheckCircleOutline} size={16} />
          <span>Manage your ElectroBlocks profile</span>
        </li>
      </ul>

      <Login redirectOnSuccess={false} onSuccess={onClose} />

      <p class="modal-footnote">
        No account is required to build, simulate, or download projects locally.
      </p>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2000;
    background: rgba(18, 22, 41, 0.56);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.25rem;
  }

  .modal-card {
    position: relative;
    width: 100%;
    max-width: 420px;
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e3e6f0;
    box-shadow: 0 24px 60px rgba(15, 19, 40, 0.25);
    padding: 2rem 1.85rem 1.65rem;
    text-align: center;
    color: #16192c;
  }

  .modal-card :global(button) {
    float: none;
    margin-left: 0;
  }

  .modal-card :global(button:active) {
    transform: none;
  }

  .modal-card :global(svg) {
    cursor: inherit;
  }

  .modal-close {
    position: absolute;
    top: 0.9rem;
    right: 0.9rem;
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: transparent;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .modal-close:hover {
    background: #f1f3fa;
    color: #16192c;
  }

  .modal-brand {
    display: flex;
    justify-content: center;
    margin-bottom: 0.85rem;
  }

  .modal-brand img {
    height: 44px;
    width: auto;
  }

  h2 {
    margin: 0 0 0.45rem;
    font-size: 1.35rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #16192c;
  }

  .modal-subtitle {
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

  .modal-footnote {
    margin: 1rem 0 0;
    font-size: 0.78rem;
    color: #6b728e;
    line-height: 1.45;
  }
</style>
