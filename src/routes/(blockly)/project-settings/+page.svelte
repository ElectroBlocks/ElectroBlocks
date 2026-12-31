<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import {
    mdiAlertCircleOutline,
    mdiCheck,
    mdiCheckCircleOutline,
    mdiCodeBraces,
    mdiContentSaveOutline,
    mdiDownload,
    mdiLanguagePython,
    mdiLoading,
    mdiXml,
  } from "@mdi/js";
  import Icon from "../../../components/Icon.svelte";
  import Login from "../../../components/auth/Login.svelte";
  import TagInput from "../../../components/projects/TagInput.svelte";
  import authStore from "../../../stores/auth.store";
  import projectStore from "../../../stores/project.store";
  import codeStore from "../../../stores/code.store";
  import { addProject, getProjects, saveProject } from "../../../firebase/db";
  import {
    MAX_TAGS_PER_PROJECT,
    addTagToList,
    getTagSummaries,
    normalizeTag,
    normalizeTags,
  } from "../../../helpers/project-tags";
  import { workspaceToXML } from "../../../core/blockly/helpers/workspace.helper";
  import { saveDownloadFile } from "../../../core/blockly/helpers/file.helper";

  let projectName = $state("");
  let projectDescription = $state("");
  let projectTags = $state<string[]>([]);
  let tagDraft = $state("");
  let suggestedTags = $state<string[]>([]);
  let loadedTagsUid = $state<string | null>(null);
  let saving = $state(false);
  let saveMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);
  let downloadedKey = $state<"xml" | "cpp" | "python" | null>(null);

  let cCode = "";
  let pythonCode = "";
  let downloadResetTimer: ReturnType<typeof setTimeout> | null = null;
  const unsubscribes: Array<() => void> = [];

  onMount(() => {
    unsubscribes.push(
      projectStore.subscribe((projectInfo) => {
        if (projectInfo.project) {
          projectName = projectInfo.project.name ?? "";
          projectDescription = projectInfo.project.description ?? "";
          projectTags = normalizeTags(projectInfo.project.tags);
        } else {
          projectName = "";
          projectDescription = "";
          projectTags = [];
        }
        tagDraft = "";
      })
    );

    unsubscribes.push(
      authStore.subscribe(async (auth) => {
        if (!auth.firebaseControlled) return;
        if (!auth.isLoggedIn || !auth.uid) {
          loadedTagsUid = null;
          suggestedTags = [];
          return;
        }
        if (loadedTagsUid === auth.uid) return;
        const uid = auth.uid;
        loadedTagsUid = uid;
        try {
          const projects = await getProjects(uid);
          if ($authStore.uid !== uid) return;
          suggestedTags = getTagSummaries(projects).map((item) => item.tag);
        } catch {
          if (loadedTagsUid === uid) {
            loadedTagsUid = null;
          }
          suggestedTags = [];
        }
      })
    );

    unsubscribes.push(
      codeStore.subscribe((newCode) => {
        cCode = newCode.cLang ?? "";
        pythonCode = newCode.pythonLang ?? "";
      })
    );
  });

  onDestroy(() => {
    unsubscribes.forEach((unsub) => unsub());
    if (downloadResetTimer) {
      clearTimeout(downloadResetTimer);
    }
  });

  function getSafeBaseName(fallback: string): string {
    const slug = projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return slug || fallback;
  }

  function markDownloaded(key: "xml" | "cpp" | "python") {
    downloadedKey = key;
    if (downloadResetTimer) clearTimeout(downloadResetTimer);
    downloadResetTimer = setTimeout(() => {
      downloadedKey = null;
    }, 1600);
  }

  async function saveFile(event: SubmitEvent) {
    event.preventDefault();
    if (saving || !$authStore.uid) return;

    const trimmedName = projectName.trim();
    if (!trimmedName) {
      errorMessage = "Please enter a name for your project before saving.";
      saveMessage = null;
      return;
    }

    let normalizedTags = normalizeTags(projectTags);
    const pendingTag = normalizeTag(tagDraft);
    if (pendingTag) {
      const addResult = addTagToList(normalizedTags, pendingTag);
      if (addResult.added) {
        normalizedTags = addResult.tags;
        projectTags = normalizedTags;
        tagDraft = "";
      } else if (addResult.reason === "duplicate") {
        tagDraft = "";
      } else if (addResult.reason === "limit") {
        errorMessage = `You can add up to ${MAX_TAGS_PER_PROJECT} tags per project.`;
        saveMessage = null;
        return;
      }
    }

    saving = true;
    saveMessage = null;
    errorMessage = null;

    try {
      if (!$projectStore.projectId || !$projectStore.project) {
        const { projectId, project } = await addProject({
          name: trimmedName,
          description: projectDescription.trim(),
          userId: $authStore.uid,
          updated: null,
          created: null,
          canShare: false,
          tags: normalizedTags,
        });
        projectStore.set({ project, projectId });
        suggestedTags = normalizeTags([...suggestedTags, ...normalizedTags], Infinity);
        saveMessage = "Project created and saved to your account.";
        return;
      }

      const projectToSave = {
        ...$projectStore.project,
        name: trimmedName,
        description: projectDescription.trim(),
        tags: normalizedTags,
      };
      await saveProject(projectToSave, $projectStore.projectId);
      projectStore.set({
        projectId: $projectStore.projectId,
        project: projectToSave,
      });
      suggestedTags = normalizeTags([...suggestedTags, ...normalizedTags], Infinity);
      saveMessage = "Project details saved.";
    } catch {
      errorMessage = "Unable to save your project right now. Please try again in a few minutes.";
    } finally {
      saving = false;
    }
  }

  function downloadCode(type: "c++" | "python") {
    const isCpp = type === "c++";
    const content = isCpp ? cCode : pythonCode;
    const ext = isCpp ? ".ino" : ".py";
    const baseName = getSafeBaseName("electroblocks_code");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    saveDownloadFile(blob, `${baseName}${ext}`);
    markDownloaded(isCpp ? "cpp" : "python");
  }

  function downloadProject() {
    const baseName = getSafeBaseName("electroblocks_project");
    const blob = new Blob([workspaceToXML()], {
      type: "application/xml;charset=utf-8",
    });
    saveDownloadFile(blob, `${baseName}.xml`);
    markDownloaded("xml");
  }
</script>

<svelte:head>
  <title>ElectroBlocks - Project Settings</title>
</svelte:head>

<main class="project-settings-shell">
  {#if $authStore.isLoggedIn}
    <form class="panel-card" onsubmit={saveFile}>
      <div class="card-header-copy">
        <h3>Cloud Project Details</h3>
        <p>
          {$projectStore.projectId
            ? "Update your project title and notes, then save to sync with your account."
            : "Give your workspace a name to save it to your ElectroBlocks account."}
        </p>
      </div>

      <div class="field-group">
        <label for="project-name">Project Name</label>
        <input
          id="project-name"
          type="text"
          bind:value={projectName}
          placeholder="e.g., Smart Traffic Light"
          disabled={saving}
        />
      </div>

      <div class="field-group">
        <label for="project-description">Description</label>
        <textarea
          id="project-description"
          rows="4"
          bind:value={projectDescription}
          placeholder="Add notes about your circuit wiring or how this project works..."
          disabled={saving}
        ></textarea>
      </div>

      <div class="field-group">
        <label for="project-tags">Tags <span class="label-optional">(optional)</span></label>
        <TagInput
          id="project-tags"
          tags={projectTags}
          bind:draft={tagDraft}
          suggestions={suggestedTags}
          disabled={saving}
          placeholder="e.g., Robotics, LEDs, Classwork..."
          onChange={(nextTags) => {
            projectTags = nextTags;
          }}
        />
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

      <button type="submit" class="btn-save" disabled={saving}>
        <Icon
          path={saving ? mdiLoading : mdiContentSaveOutline}
          size={17}
          spinning={saving}
        />
        <span>{saving ? "Saving..." : $projectStore.projectId ? "Save Changes" : "Save Project"}</span>
      </button>
    </form>

    <section class="panel-card" aria-labelledby="export-heading">
      <div class="card-header-copy">
        <h3 id="export-heading">Export &amp; Download</h3>
        <p>Download a local backup of your workspace blocks or the generated source code.</p>
      </div>

      <div class="export-list">
        <button type="button" class="export-row" onclick={downloadProject}>
          <span class="export-icon xml">
            <Icon path={mdiXml} size={19} />
          </span>
          <span class="export-copy">
            <strong>Project File (.xml)</strong>
            <span>Reopen or share your Blockly workspace</span>
          </span>
          <span class={["export-action", { done: downloadedKey === "xml" }]}>
            <Icon path={downloadedKey === "xml" ? mdiCheck : mdiDownload} size={17} />
          </span>
        </button>

        <button type="button" class="export-row" onclick={() => downloadCode("c++")}>
          <span class="export-icon cpp">
            <Icon path={mdiCodeBraces} size={19} />
          </span>
          <span class="export-copy">
            <strong>Arduino C++ Code (.ino)</strong>
            <span>Ready for the Arduino IDE</span>
          </span>
          <span class={["export-action", { done: downloadedKey === "cpp" }]}>
            <Icon path={downloadedKey === "cpp" ? mdiCheck : mdiDownload} size={17} />
          </span>
        </button>

        <button type="button" class="export-row" onclick={() => downloadCode("python")}>
          <span class="export-icon python">
            <Icon path={mdiLanguagePython} size={19} />
          </span>
          <span class="export-copy">
            <strong>Python Code (.py)</strong>
            <span>Generated Python script for this project</span>
          </span>
          <span class={["export-action", { done: downloadedKey === "python" }]}>
            <Icon path={downloadedKey === "python" ? mdiCheck : mdiDownload} size={17} />
          </span>
        </button>
      </div>
    </section>
  {:else}
    <div class="logged-out-card">
      <h3>Sign in to save projects</h3>
      <p>
        Sign in with Google to save projects to the cloud. Prefer to keep files locally? Visit the
        <a href="/download" class="inline-link">Download Center</a> to export your project or code
        without an account.
      </p>
      <Login redirectOnSuccess={false} />
    </div>
  {/if}
</main>

<style>
  .project-settings-shell {
    padding: 1.15rem 1.2rem 1.75rem;
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    box-sizing: border-box;
  }

  .project-settings-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .project-settings-shell :global(button:active) {
    transform: none;
  }

  .project-settings-shell :global(svg) {
    cursor: inherit;
  }

  .panel-card {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
  }

  .card-header-copy h3 {
    margin: 0 0 0.25rem;
    font-size: 0.98rem;
    font-weight: 800;
    color: #16192c;
  }

  .card-header-copy p {
    margin: 0;
    font-size: 0.83rem;
    line-height: 1.5;
    color: #646b88;
  }

  .field-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .field-group label {
    font-size: 0.85rem;
    font-weight: 700;
    color: #272d47;
  }

  .label-optional {
    font-weight: 500;
    color: #6b728e;
  }

  .field-group input,
  .field-group textarea {
    width: 100%;
    padding: 0.65rem 0.8rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    font-family: inherit;
    font-size: 0.9rem;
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

  .feedback {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 0.9rem;
    border-radius: 10px;
    font-size: 0.85rem;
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

  .btn-save {
    width: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.68rem 1.15rem;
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

  .export-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .export-row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.75rem 0.85rem;
    border-radius: 12px;
    border: 1px solid #e3e6f0;
    background: #fafbff;
    text-align: left;
    cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease, transform 0.14s ease;
  }

  .export-row:hover {
    border-color: #c5caf2;
    background: #f4f6ff;
    transform: translateY(-1px);
  }

  .export-icon {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .export-icon.xml {
    background: #eef0ff;
    color: #505bda;
  }

  .export-icon.cpp {
    background: #e6f6f5;
    color: #0e7c7b;
  }

  .export-icon.python {
    background: #fef3c7;
    color: #b45309;
  }

  .export-copy {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .export-copy strong {
    font-size: 0.88rem;
    font-weight: 700;
    color: #16192c;
  }

  .export-copy span {
    font-size: 0.78rem;
    color: #646b88;
  }

  .export-action {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .export-row:hover .export-action {
    color: #505bda;
    border-color: #c5caf2;
  }

  .export-action.done {
    background: #ecfdf5;
    border-color: #bbf7d0;
    color: #15803d;
  }

  .logged-out-card {
    padding: 1.5rem;
    border-radius: 14px;
    background: #f7f8fc;
    border: 1px solid #e3e6f0;
    text-align: center;
  }

  .logged-out-card h3 {
    margin: 0 0 0.45rem;
    font-size: 1.1rem;
    font-weight: 800;
    color: #16192c;
  }

  .logged-out-card p {
    margin: 0 0 1.2rem;
    font-size: 0.88rem;
    line-height: 1.55;
    color: #525975;
  }

  .inline-link {
    color: #505bda;
    font-weight: 700;
    text-decoration: underline;
  }
</style>
