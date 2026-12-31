<script lang="ts">
  import { fade } from "svelte/transition";
  import { goto } from "$app/navigation";
  import {
    mdiCheck,
    mdiCodeBraces,
    mdiCogOutline,
    mdiContentSaveOutline,
    mdiDownload,
    mdiFilePlusOutline,
    mdiFolderOpen,
    mdiInformationOutline,
    mdiLoading,
    mdiMemory,
    mdiMonitor,
    mdiViewGridOutline,
    mdiWrenchOutline,
  } from "@mdi/js";
  import authStore from "../../stores/auth.store";
  import projectStore from "../../stores/project.store";
  import { page } from "$app/state";
  import { isPathOnHomePage } from "../../helpers/is-path-on-homepage";
  import {
    hasActiveWorkspace,
    resetWorkspace,
    workspaceToXML,
  } from "../../core/blockly/helpers/workspace.helper";
  import { saveProject } from "../../firebase/db";
  import { wait } from "../../helpers/wait";
  import { onConfirm, onErrorMessage } from "../../help/alerts";
  import { tooltip } from "../../helpers/tooltip.action";
  import Icon from "../Icon.svelte";
  import AccountMenu from "../auth/AccountMenu.svelte";

  const navTooltipStyle = {
    position: "bottom",
    align: "center",
    animation: "slide",
    theme: "nav-tooltip",
  };

  let saving = $state(false);
  let showSaveSuccess = $state(false);

  let params = $derived($projectStore.projectId ? `?projectid=${$projectStore.projectId}` : "");
  let pathname = $derived(page.url.pathname);
  let isSimulatorActive = $derived(isPathOnHomePage(pathname));
  let isCodeActive = $derived(pathname.includes("/code"));
  let isUploadActive = $derived(pathname.includes("/arduino"));
  let isProjectsActive = $derived(pathname.startsWith("/projects"));
  let isDemosActive = $derived(pathname.startsWith("/demos") || pathname.startsWith("/open"));
  let isDownloadActive = $derived(pathname.includes("/download"));
  let isSettingsActive = $derived(pathname.includes("/settings"));
  let isAboutActive = $derived(pathname.includes("/about"));
  let isProjectSettingsActive = $derived(pathname.includes("/project-settings"));

  async function onNewFileClick() {
    const workspaceMounted = hasActiveWorkspace();

    if ($authStore.isLoggedIn && $projectStore.project && $projectStore.projectId) {
      const confirmNewFile = await onConfirm(
        "We are about to save your current project and create a new one. Would you like to continue?"
      );

      if (!confirmNewFile) {
        return;
      }

      try {
        if (workspaceToXML()) {
          await saveProject($projectStore.project, $projectStore.projectId);
        }
        projectStore.set({ projectId: null, project: null });
        localStorage.removeItem("reload_once_workspace");
        await goto("/simulator");
        if (workspaceMounted) {
          await resetWorkspace();
        }
      } catch (e) {
        onErrorMessage("Error saving your project. Please try again.", e);
      }
      return;
    }

    const confirmNewFile = await onConfirm(
      "You are creating a new file, which will erase your current workspace. Would you like to continue?"
    );
    if (!confirmNewFile) {
      return;
    }

    if (workspaceMounted) {
      await resetWorkspace();
    } else {
      localStorage.removeItem("reload_once_workspace");
      await goto("/simulator");
    }
  }

  async function onSaveClick() {
    if (!$projectStore.projectId || !$projectStore.project) {
      await goto("/project-settings");
      return;
    }

    if (!hasActiveWorkspace() && !workspaceToXML()) {
      await goto(`/simulator?projectid=${encodeURIComponent($projectStore.projectId)}`);
      return;
    }

    if (saving) return;
    saving = true;

    try {
      await saveProject($projectStore.project, $projectStore.projectId);
      showSaveSuccess = true;
      await wait(1600);
      showSaveSuccess = false;
    } catch (e) {
      onErrorMessage("Error saving your project. Please try again.", e);
    } finally {
      saving = false;
    }
  }
</script>

<nav class="workspace-nav" aria-label="Workspace navigation">
  <div class="nav-left">
    <a href="/" class="brand-link" title="Back to Home" use:tooltip={navTooltipStyle}>
      <img class="brand-logo" src="/logo.png" alt="ElectroBlocks" />
      <span class="brand-title">ElectroBlocks</span>
    </a>

    {#if $authStore.isLoggedIn && $projectStore.project?.name}
      <span class="brand-divider" aria-hidden="true"></span>
      <a
        href="/project-settings"
        class={["project-pill", { active: isProjectSettingsActive }]}
        title="Project Settings"
        use:tooltip={navTooltipStyle}
      >
        <Icon path={mdiWrenchOutline} size={14} />
        <span>{$projectStore.project.name}</span>
      </a>
    {/if}
  </div>

  <div class="nav-tabs" role="navigation" aria-label="Workspace views">
    <a
      href="/simulator{params}"
      class={["nav-tab", { active: isSimulatorActive }]}
      title="Simulator"
      use:tooltip={navTooltipStyle}
    >
      <Icon path={mdiMonitor} size={18} />
      <span class="tab-label">Simulator</span>
    </a>

    <a
      href="/code{params}"
      class={["nav-tab", { active: isCodeActive }]}
      title="Arduino Code"
      use:tooltip={navTooltipStyle}
    >
      <Icon path={mdiCodeBraces} size={18} />
      <span class="tab-label">Code</span>
    </a>

    <a
      href="/arduino{params}"
      class={["nav-tab", { active: isUploadActive }]}
      title="Upload to Board"
      use:tooltip={navTooltipStyle}
    >
      <Icon path={mdiMemory} size={18} />
      <span class="tab-label">Upload</span>
    </a>

    <a
      href="/projects"
      class={["nav-tab", { active: isProjectsActive }]}
      title="My Projects"
      use:tooltip={navTooltipStyle}
    >
      <Icon path={mdiFolderOpen} size={18} />
      <span class="tab-label">Projects</span>
    </a>

    <a
      href="/demos"
      class={["nav-tab", { active: isDemosActive }]}
      title="Demo Projects"
      use:tooltip={navTooltipStyle}
    >
      <Icon path={mdiViewGridOutline} size={18} />
      <span class="tab-label">Demos</span>
    </a>
  </div>

  <div class="nav-right">
    <div class="icon-actions">
      <button
        type="button"
        class="icon-btn"
        title="New File"
        aria-label="New File"
        use:tooltip={navTooltipStyle}
        onclick={onNewFileClick}
      >
        <Icon path={mdiFilePlusOutline} size={19} />
      </button>

      {#if $authStore.isLoggedIn}
        <button
          type="button"
          class={["icon-btn", { saved: showSaveSuccess }]}
          title={$projectStore.projectId ? "Save Project" : "Save Project As..."}
          aria-label="Save Project"
          use:tooltip={navTooltipStyle}
          disabled={saving}
          onclick={onSaveClick}
        >
          <Icon
            path={saving ? mdiLoading : showSaveSuccess ? mdiCheck : mdiContentSaveOutline}
            size={19}
            spinning={saving}
          />
        </button>
      {/if}

      <a
        href="/download"
        class={["icon-btn", { active: isDownloadActive }]}
        title="Download File"
        aria-label="Download File"
        use:tooltip={navTooltipStyle}
      >
        <Icon path={mdiDownload} size={19} />
      </a>

      <a
        href="/settings"
        class={["icon-btn", { active: isSettingsActive }]}
        title="Settings"
        aria-label="Settings"
        use:tooltip={navTooltipStyle}
      >
        <Icon path={mdiCogOutline} size={19} />
      </a>

      <a
        href="/about"
        class={["icon-btn", { active: isAboutActive }]}
        title="About"
        aria-label="About"
        use:tooltip={navTooltipStyle}
      >
        <Icon path={mdiInformationOutline} size={19} />
      </a>
    </div>

    <span class="nav-divider" aria-hidden="true"></span>

    <AccountMenu showWorkspaceItems={true} />
  </div>
</nav>

{#if showSaveSuccess}
  <div transition:fade class="save-toast" role="status" aria-live="polite">
    <Icon path={mdiCheck} size={16} />
    <span>Project saved</span>
  </div>
{/if}

<style>
  .workspace-nav {
    width: 100%;
    height: 56px;
    padding: 0 14px;
    background: #ffffff;
    border-bottom: 1px solid #e3e6f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    box-sizing: border-box;
    position: relative;
    z-index: 500;
  }

  .workspace-nav :global(button) {
    float: none;
    margin-left: 0;
  }

  .workspace-nav :global(button:active) {
    transform: none;
  }

  .workspace-nav :global(svg) {
    cursor: inherit;
  }

  .workspace-nav :global(a) {
    text-decoration: none;
  }

  .nav-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex-shrink: 0;
  }

  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #16192c;
    padding: 4px 6px 4px 2px;
    border-radius: 8px;
    transition: opacity 0.15s ease;
  }

  .brand-link:hover {
    opacity: 0.85;
  }

  .brand-logo {
    height: 32px;
    width: auto;
    display: block;
  }

  .brand-title {
    font-size: 1rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #16192c;
  }

  .brand-divider {
    width: 1px;
    height: 22px;
    background: #e3e6f0;
  }

  .project-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 165px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #f4f6fc;
    border: 1px solid #e3e6f0;
    color: #3a405a;
    font-size: 0.8rem;
    font-weight: 700;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .project-pill span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .project-pill:hover,
  .project-pill.active {
    border-color: #505bda;
    color: #505bda;
    background: #eef0ff;
  }

  .nav-tabs {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border-radius: 12px;
    background: #f3f5fb;
    border: 1px solid #e7eaf4;
  }

  .nav-tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 9px;
    color: #525975;
    font-size: 0.85rem;
    font-weight: 700;
    white-space: nowrap;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  }

  .nav-tab:hover {
    color: #16192c;
    background: rgba(255, 255, 255, 0.7);
  }

  .nav-tab.active {
    background: #ffffff;
    color: #505bda;
    box-shadow: 0 2px 6px rgba(22, 25, 44, 0.08);
  }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .icon-actions {
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }

  .icon-btn {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: transparent;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  .icon-btn:hover:not(:disabled) {
    background: #f2f4fb;
    color: #16192c;
  }

  .icon-btn.active {
    background: #eef0ff;
    color: #505bda;
    border-color: #d6dbfa;
  }

  .icon-btn.saved {
    background: #ecfdf5;
    color: #15803d;
  }

  .icon-btn:disabled {
    opacity: 0.65;
    cursor: wait;
  }

  .nav-divider {
    width: 1px;
    height: 24px;
    background: #e3e6f0;
    margin: 0 2px;
  }

  .save-toast {
    position: fixed;
    left: 50%;
    top: 68px;
    transform: translateX(-50%);
    z-index: 1800;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 999px;
    background: #16192c;
    color: #ffffff;
    font-size: 0.85rem;
    font-weight: 700;
    box-shadow: 0 10px 26px rgba(22, 25, 44, 0.22);
  }

  :global(.tooltip.nav-tooltip) {
    margin-top: 10px;
    z-index: 1600;
  }

  @media (max-width: 1180px) {
    .brand-title {
      display: none;
    }
  }

  @media (max-width: 980px) {
    .tab-label {
      display: none;
    }

    .nav-tab {
      padding: 0 9px;
    }

    .project-pill,
    .brand-divider {
      display: none;
    }
  }

  @media (max-width: 640px) {
    .workspace-nav {
      padding: 0 8px;
      gap: 6px;
    }

    .icon-btn {
      width: 30px;
      height: 30px;
    }
  }
</style>
