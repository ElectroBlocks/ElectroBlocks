<script lang="ts">
  import type { Snippet } from "svelte";
  import { mdiClose, mdiGithub, mdiMenu, mdiPlayCircleOutline } from "@mdi/js";
  import Icon from "../../components/Icon.svelte";
  import AccountMenu from "../../components/auth/AccountMenu.svelte";

  let { children }: { children: Snippet } = $props();
  let mobileMenuOpen = $state(false);

  function closeMobileMenu() {
    mobileMenuOpen = false;
  }
</script>

<div class="home-shell">
  <header class="site-header">
    <div class="header-inner">
      <a href="/" class="brand" aria-label="ElectroBlocks Home" onclick={closeMobileMenu}>
        <img src="/logo.png" alt="ElectroBlocks logo" class="brand-logo" />
        <span class="brand-name">ElectroBlocks</span>
      </a>

      <nav class="desktop-nav" aria-label="Primary navigation">
        <a href="/simulator" class="nav-link">Simulator</a>
        <a href="/demos" class="nav-link">Demo Projects</a>
        <a href="/code" class="nav-link">Code</a>
        <a href="/about" class="nav-link">About</a>
        <a href="/simulator" class="btn-cta">
          <Icon path={mdiPlayCircleOutline} size={18} />
          <span>Start Building</span>
        </a>
        <AccountMenu showWorkspaceItems={false} />
      </nav>

      <button
        type="button"
        class="mobile-toggle"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={mobileMenuOpen}
        onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
      >
        <Icon path={mobileMenuOpen ? mdiClose : mdiMenu} size={24} />
      </button>
    </div>

    {#if mobileMenuOpen}
      <nav class="mobile-nav" aria-label="Mobile navigation">
        <a href="/simulator" class="mobile-link" onclick={closeMobileMenu}>Simulator</a>
        <a href="/demos" class="mobile-link" onclick={closeMobileMenu}>Demo Projects</a>
        <a href="/code" class="mobile-link" onclick={closeMobileMenu}>Code</a>
        <a href="/about" class="mobile-link" onclick={closeMobileMenu}>About</a>
        <div class="mobile-account">
          <AccountMenu showWorkspaceItems={false} onNavigate={closeMobileMenu} />
        </div>
        <a href="/simulator" class="btn-cta mobile-cta" onclick={closeMobileMenu}>
          <Icon path={mdiPlayCircleOutline} size={18} />
          <span>Start Building</span>
        </a>
      </nav>
    {/if}
  </header>

  <div class="home-content">
    {@render children()}
  </div>

  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a href="/" class="brand footer-brand-link">
          <img src="/logo.png" alt="ElectroBlocks logo" class="brand-logo small" />
          <span class="brand-name">ElectroBlocks</span>
        </a>
        <p class="footer-tagline">
          Visual block-based programming and real-time virtual circuit simulation for Arduino.
        </p>
        <a
          href="https://github.com/ElectroBlocks/ElectroBlocks"
          target="_blank"
          rel="noopener noreferrer"
          class="github-link"
        >
          <Icon path={mdiGithub} size={18} />
          <span>Open Source on GitHub (GPLv3)</span>
        </a>
      </div>

      <div class="footer-columns">
        <div class="footer-col">
          <h4>Platform</h4>
          <a href="/simulator">Virtual Simulator</a>
          <a href="/demos">Demo Projects</a>
          <a href="/code">Arduino Code View</a>
          <a href="/arduino">Upload to Board</a>
        </div>
        <div class="footer-col">
          <h4>Resources</h4>
          <a href="/about">About ElectroBlocks</a>
          <a href="/settings/support">Support</a>
          <a href="/settings/bugs">Report a Bug</a>
          <a href="/settings/privacy-policy">Privacy Policy</a>
        </div>
      </div>
    </div>
  </footer>
</div>

<style>
  .home-shell {
    --eb-indigo: #505bda;
    --eb-indigo-dark: #3e47bd;
    --eb-indigo-soft: #eef0ff;
    --eb-purple: #8f4cb8;
    --eb-ink: #16192c;
    --eb-muted: #525975;
    --eb-border: #e3e6f0;
    --eb-surface: #ffffff;
    --eb-surface-alt: #f7f8fc;

    height: 100vh;
    width: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    background: var(--eb-surface);
    color: var(--eb-ink);
  }

  /* Neutralize workspace-scoped rules in static/global.css inside the landing shell */
  .home-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .home-shell :global(button:active) {
    transform: none;
  }

  .home-shell :global(svg) {
    cursor: inherit;
  }

  .home-shell :global(a) {
    text-decoration: none;
  }

  .site-header {
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--eb-border);
  }

  .header-inner {
    max-width: 1180px;
    margin: 0 auto;
    padding: 0.8rem 1.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--eb-ink);
  }

  .brand-logo {
    height: 36px;
    width: auto;
    display: block;
  }

  .brand-logo.small {
    height: 28px;
  }

  .brand-name {
    font-size: 1.15rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--eb-ink);
  }

  .desktop-nav {
    display: flex;
    align-items: center;
    gap: 1.5rem;
  }

  .nav-link {
    font-size: 0.92rem;
    font-weight: 600;
    color: var(--eb-muted);
    transition: color 0.15s ease;
  }

  .nav-link:hover {
    color: var(--eb-indigo);
  }

  .btn-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    background: var(--eb-indigo);
    color: #ffffff;
    font-size: 0.9rem;
    font-weight: 700;
    padding: 0.55rem 1.1rem;
    border-radius: 999px;
    box-shadow: 0 4px 14px rgba(80, 91, 218, 0.25);
    transition: background 0.15s ease, transform 0.15s ease;
  }

  .btn-cta:hover {
    background: var(--eb-indigo-dark);
    color: #ffffff;
    transform: translateY(-1px);
  }

  .mobile-toggle {
    display: none;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 1px solid var(--eb-border);
    border-radius: 8px;
    padding: 0.4rem;
    color: var(--eb-ink);
    cursor: pointer;
  }

  .mobile-nav {
    display: none;
    flex-direction: column;
    gap: 0.4rem;
    padding: 0.75rem 1.5rem 1.25rem;
    border-top: 1px solid var(--eb-border);
    background: var(--eb-surface);
  }

  .mobile-link {
    padding: 0.55rem 0.25rem;
    font-weight: 600;
    color: var(--eb-muted);
  }

  .mobile-link:hover {
    color: var(--eb-indigo);
  }

  .mobile-cta {
    margin-top: 0.5rem;
    width: 100%;
  }

  .mobile-account {
    padding: 0.4rem 0;
  }

  .home-content {
    flex: 1 0 auto;
  }

  .site-footer {
    border-top: 1px solid var(--eb-border);
    background: var(--eb-surface-alt);
    margin-top: 4rem;
  }

  .footer-inner {
    max-width: 1180px;
    margin: 0 auto;
    padding: 3rem 1.5rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2.5rem;
  }

  .footer-brand {
    max-width: 360px;
  }

  .footer-brand-link {
    margin-bottom: 0.75rem;
  }

  .footer-tagline {
    margin: 0 0 1rem;
    font-size: 0.9rem;
    color: var(--eb-muted);
    line-height: 1.6;
  }

  .github-link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--eb-indigo);
  }

  .github-link:hover {
    text-decoration: underline;
  }

  .footer-columns {
    display: flex;
    gap: 3.5rem;
    flex-wrap: wrap;
  }

  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    min-width: 140px;
  }

  .footer-col h4 {
    margin: 0 0 0.35rem;
    font-size: 0.85rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--eb-ink);
  }

  .footer-col a {
    font-size: 0.9rem;
    color: var(--eb-muted);
  }

  .footer-col a:hover {
    color: var(--eb-indigo);
  }

  @media (max-width: 860px) {
    .desktop-nav {
      display: none;
    }

    .mobile-toggle {
      display: inline-flex;
    }

    .mobile-nav {
      display: flex;
    }
  }
</style>
