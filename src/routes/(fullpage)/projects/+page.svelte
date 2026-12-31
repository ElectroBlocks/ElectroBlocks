<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import { goto } from "$app/navigation";
  import {
    mdiAlertCircleOutline,
    mdiArrowLeft,
    mdiArrowRight,
    mdiCheck,
    mdiClockOutline,
    mdiClose,
    mdiCloudUploadOutline,
    mdiDeleteOutline,
    mdiFolderOpenOutline,
    mdiLoading,
    mdiMagnify,
    mdiPencilOutline,
    mdiTagEditOutline,
    mdiTagMultipleOutline,
    mdiTagOutline,
    mdiTagPlusOutline,
    mdiViewGridOutline,
  } from "@mdi/js";
  import type { Timestamp } from "firebase/firestore";
  import Icon from "../../../components/Icon.svelte";
  import Login from "../../../components/auth/Login.svelte";
  import TagInput from "../../../components/projects/TagInput.svelte";
  import authStore from "../../../stores/auth.store";
  import projectStore from "../../../stores/project.store";
  import {
    batchUpdateProjectTags,
    deleteProject,
    getProjects,
    updateProjectTags,
  } from "../../../firebase/db";
  import type { Project } from "../../../firebase/model";
  import {
    MAX_TAGS_PER_PROJECT,
    MAX_TAG_LENGTH,
    addTagToList,
    filterProjects,
    getTagStyleVars,
    getTagSummaries,
    getUntaggedCount,
    hasTag,
    normalizeTag,
    normalizeTags,
    removeTagFromList,
    renameTagInList,
  } from "../../../helpers/project-tags";
  import { onConfirm, onErrorMessage } from "../../../help/alerts";

  let projectList = $state<[Project, string][]>([]);
  let loadingProjects = $state(false);
  let loadError = $state(false);
  let loadedUid = $state<string | null>(null);
  let projectSearch = $state("");
  let selectedTags = $state<string[]>([]);
  let untaggedOnly = $state(false);
  let openingProjectId = $state<string | null>(null);
  let deletingProjectId = $state<string | null>(null);

  let editingTagsProjectId = $state<string | null>(null);
  let cardTagDraft = $state("");
  let savingTagsProjectIds = $state<string[]>([]);
  let showManageTags = $state(false);
  let renamingTag = $state<string | null>(null);
  let renameDraft = $state("");
  let busyManagingTag = $state<string | null>(null);

  let isDraggingFile = $state(false);
  let fileInputEl = $state<HTMLInputElement | null>(null);

  let hasPendingTagSaves = $derived(savingTagsProjectIds.length > 0);
  let tagSummaries = $derived(getTagSummaries(projectList));
  let allUserTagNames = $derived(tagSummaries.map((item) => item.tag));
  let untaggedCount = $derived(getUntaggedCount(projectList));

  let filteredProjects = $derived(
    filterProjects(projectList, {
      search: projectSearch,
      selectedTags,
      untaggedOnly,
    })
  );

  let visibleProjects = $derived.by(() => {
    if (!editingTagsProjectId) return filteredProjects;
    if (filteredProjects.some(([, id]) => id === editingTagsProjectId)) {
      return filteredProjects;
    }

    const visibleIds = new Set(filteredProjects.map(([, id]) => id));
    visibleIds.add(editingTagsProjectId);
    return projectList.filter(([, id]) => visibleIds.has(id));
  });

  let hasActiveFilters = $derived(
    projectSearch.trim() !== "" || selectedTags.length > 0 || untaggedOnly
  );

  let simulatorHref = $derived(
    $projectStore.projectId ? `/simulator?projectid=${$projectStore.projectId}` : "/simulator"
  );

  let unSubAuth: (() => void) | null = null;

  onMount(() => {
    unSubAuth = authStore.subscribe(async (auth) => {
      if (!auth.firebaseControlled) return;

      if (!auth.isLoggedIn || !auth.uid) {
        loadedUid = null;
        loadError = false;
        projectList = [];
        selectedTags = [];
        untaggedOnly = false;
        editingTagsProjectId = null;
        cardTagDraft = "";
        savingTagsProjectIds = [];
        showManageTags = false;
        renamingTag = null;
        renameDraft = "";
        busyManagingTag = null;
        loadingProjects = false;
        return;
      }

      if (loadedUid === auth.uid) {
        return;
      }

      loadedUid = auth.uid;
      await updateProjectList(auth.uid);
    });
  });

  onDestroy(() => {
    unSubAuth?.();
  });

  function isSavingTags(projectId: string): boolean {
    return savingTagsProjectIds.includes(projectId);
  }

  async function updateProjectList(uid = $authStore.uid) {
    if (!uid) return;
    loadingProjects = true;
    loadError = false;
    try {
      const fetched = await getProjects(uid);
      if ($authStore.uid !== uid) return;
      projectList = [...fetched];
      pruneStaleFilters();
    } catch (e) {
      if ($authStore.uid !== uid) return;
      if (loadedUid === uid) {
        loadedUid = null;
      }
      loadError = true;
      onErrorMessage("Could not load your saved projects. Please refresh and try again.", e);
    } finally {
      if ($authStore.uid === uid || !$authStore.uid) {
        loadingProjects = false;
      }
    }
  }

  function isTagSelected(tag: string): boolean {
    const key = tag.toLowerCase();
    return selectedTags.some((item) => item.toLowerCase() === key);
  }

  function toggleTagFilter(tag: string) {
    const key = tag.toLowerCase();
    untaggedOnly = false;

    if (selectedTags.some((item) => item.toLowerCase() === key)) {
      selectedTags = selectedTags.filter((item) => item.toLowerCase() !== key);
    } else {
      selectedTags = [...selectedTags, tag];
    }
  }

  function selectAllFilter() {
    selectedTags = [];
    untaggedOnly = false;
  }

  function toggleUntaggedFilter() {
    if (untaggedOnly) {
      untaggedOnly = false;
    } else {
      selectedTags = [];
      untaggedOnly = true;
    }
  }

  function clearAllFilters() {
    projectSearch = "";
    selectedTags = [];
    untaggedOnly = false;
  }

  function pruneStaleFilters() {
    const validTagKeys = new Set(
      getTagSummaries(projectList).map((summary) => summary.tag.toLowerCase())
    );
    selectedTags = selectedTags.filter((tag) => validTagKeys.has(tag.toLowerCase()));
    if (untaggedOnly && getUntaggedCount(projectList) === 0) {
      untaggedOnly = false;
    }
    if (renamingTag && !validTagKeys.has(renamingTag.toLowerCase())) {
      cancelRenamingTag();
    }
    if (validTagKeys.size === 0) {
      showManageTags = false;
      cancelRenamingTag();
    }
  }

  function syncActiveProjectStore(projectId: string, nextTags: string[]) {
    if ($projectStore.projectId === projectId && $projectStore.project) {
      projectStore.set({
        projectId,
        project: {
          ...$projectStore.project,
          tags: nextTags,
        },
      });
    }
  }

  async function flushPendingCardTagDraft(projectId: string): Promise<boolean> {
    const pendingTag = normalizeTag(cardTagDraft);
    if (!pendingTag) {
      cardTagDraft = "";
      return true;
    }

    const existingEntry = projectList.find(([, id]) => id === projectId);
    if (!existingEntry) {
      cardTagDraft = "";
      return true;
    }

    const addResult = addTagToList(existingEntry[0].tags, pendingTag);
    if (addResult.added) {
      cardTagDraft = "";
      const saved = await handleProjectTagsChange(projectId, addResult.tags);
      if (!saved) {
        cardTagDraft = pendingTag;
      }
      return saved;
    }

    if (addResult.reason === "duplicate") {
      cardTagDraft = "";
      return true;
    }

    if (addResult.reason === "limit") {
      onErrorMessage(
        `You can add up to ${MAX_TAGS_PER_PROJECT} tags per project.`,
        "Tag limit reached"
      );
      return false;
    }

    cardTagDraft = "";
    return true;
  }

  async function toggleEditTags(projectId: string) {
    if (
      busyManagingTag !== null ||
      deletingProjectId === projectId ||
      openingProjectId === projectId
    ) {
      return;
    }

    if (editingTagsProjectId === projectId) {
      if (isSavingTags(projectId)) return;
      const ok = await flushPendingCardTagDraft(projectId);
      if (!ok) return;
      editingTagsProjectId = null;
      pruneStaleFilters();
      return;
    }

    if (editingTagsProjectId) {
      if (isSavingTags(editingTagsProjectId)) return;
      const ok = await flushPendingCardTagDraft(editingTagsProjectId);
      if (!ok) return;
    }

    cardTagDraft = "";
    editingTagsProjectId = projectId;
    pruneStaleFilters();
  }

  async function handleProjectTagsChange(
    projectId: string,
    nextTags: string[]
  ): Promise<boolean> {
    const uid = $authStore.uid;
    if (!uid || busyManagingTag || isSavingTags(projectId)) return false;

    const normalized = normalizeTags(nextTags);
    const existingEntry = projectList.find(([, id]) => id === projectId);
    if (!existingEntry) return false;
    const previousTags = normalizeTags(existingEntry[0].tags);

    projectList = projectList.map(([project, id]) =>
      id === projectId ? [{ ...project, tags: normalized }, id] : [project, id]
    );
    pruneStaleFilters();
    savingTagsProjectIds = [...savingTagsProjectIds, projectId];

    try {
      const saved = await updateProjectTags(projectId, normalized);
      if ($authStore.uid !== uid) return false;
      projectList = projectList.map(([project, id]) =>
        id === projectId ? [{ ...project, tags: saved }, id] : [project, id]
      );
      syncActiveProjectStore(projectId, saved);
      pruneStaleFilters();
      return true;
    } catch (e) {
      if ($authStore.uid !== uid) return false;
      projectList = projectList.map(([project, id]) =>
        id === projectId ? [{ ...project, tags: previousTags }, id] : [project, id]
      );
      pruneStaleFilters();
      onErrorMessage("Could not update project tags right now. Please try again.", e);
      return false;
    } finally {
      savingTagsProjectIds = savingTagsProjectIds.filter((id) => id !== projectId);
    }
  }

  function startRenamingTag(tag: string) {
    renamingTag = tag;
    renameDraft = tag;
  }

  function cancelRenamingTag() {
    renamingTag = null;
    renameDraft = "";
  }

  async function commitRenameTag(oldTag: string) {
    const uid = $authStore.uid;
    if (!uid || busyManagingTag || hasPendingTagSaves) return;

    const nextTag = normalizeTag(renameDraft);
    if (!nextTag || nextTag === oldTag) {
      cancelRenamingTag();
      return;
    }

    const updates: Array<{ projectId: string; tags: string[] }> = [];
    const updatedMap = new Map<string, string[]>();

    for (const [project, projectId] of projectList) {
      if (hasTag(project.tags, oldTag) || hasTag(project.tags, nextTag)) {
        const currentTags = normalizeTags(project.tags);
        const nextTags = renameTagInList(currentTags, oldTag, nextTag);
        const changed =
          nextTags.length !== currentTags.length ||
          nextTags.some((tag, i) => tag !== currentTags[i]);
        if (changed) {
          updates.push({ projectId, tags: nextTags });
          updatedMap.set(projectId, nextTags);
        }
      }
    }

    if (updates.length === 0) {
      cancelRenamingTag();
      return;
    }

    busyManagingTag = oldTag;
    try {
      await batchUpdateProjectTags(updates);
      if ($authStore.uid !== uid) return;
      projectList = projectList.map(([project, projectId]) => {
        const nextTags = updatedMap.get(projectId);
        return nextTags ? [{ ...project, tags: nextTags }, projectId] : [project, projectId];
      });

      if ($projectStore.projectId && updatedMap.has($projectStore.projectId)) {
        syncActiveProjectStore(
          $projectStore.projectId,
          updatedMap.get($projectStore.projectId)!
        );
      }

      if (isTagSelected(oldTag) || isTagSelected(nextTag)) {
        const oldKey = oldTag.toLowerCase();
        const nextKey = nextTag.toLowerCase();
        selectedTags = normalizeTags(
          selectedTags.map((tag) => {
            const key = tag.toLowerCase();
            return key === oldKey || key === nextKey ? nextTag : tag;
          }),
          Infinity
        );
      }

      cancelRenamingTag();
      pruneStaleFilters();
    } catch (e) {
      if ($authStore.uid !== uid) return;
      onErrorMessage("Could not rename that tag right now. Please try again.", e);
    } finally {
      if (busyManagingTag === oldTag) {
        busyManagingTag = null;
      }
    }
  }

  async function deleteTagGlobally(tagToDelete: string, count: number) {
    const uid = $authStore.uid;
    if (!uid || busyManagingTag || hasPendingTagSaves) return;

    const confirmed = await onConfirm(
      `Remove the tag "${tagToDelete}" from ${count} ${count === 1 ? "project" : "projects"}? Your projects will not be deleted.`
    );
    if (!confirmed || $authStore.uid !== uid || busyManagingTag || hasPendingTagSaves) {
      return;
    }

    const updates: Array<{ projectId: string; tags: string[] }> = [];
    const updatedMap = new Map<string, string[]>();

    for (const [project, projectId] of projectList) {
      if (hasTag(project.tags, tagToDelete)) {
        const nextTags = removeTagFromList(project.tags, tagToDelete);
        updates.push({ projectId, tags: nextTags });
        updatedMap.set(projectId, nextTags);
      }
    }

    if (updates.length === 0) return;

    busyManagingTag = tagToDelete;
    try {
      await batchUpdateProjectTags(updates);
      if ($authStore.uid !== uid) return;
      projectList = projectList.map(([project, projectId]) => {
        const nextTags = updatedMap.get(projectId);
        return nextTags ? [{ ...project, tags: nextTags }, projectId] : [project, projectId];
      });

      if ($projectStore.projectId && updatedMap.has($projectStore.projectId)) {
        syncActiveProjectStore(
          $projectStore.projectId,
          updatedMap.get($projectStore.projectId)!
        );
      }

      selectedTags = selectedTags.filter(
        (tag) => tag.toLowerCase() !== tagToDelete.toLowerCase()
      );
      if (renamingTag?.toLowerCase() === tagToDelete.toLowerCase()) {
        cancelRenamingTag();
      }
      pruneStaleFilters();
    } catch (e) {
      if ($authStore.uid !== uid) return;
      onErrorMessage("Could not remove that tag right now. Please try again.", e);
    } finally {
      if (busyManagingTag === tagToDelete) {
        busyManagingTag = null;
      }
    }
  }

  function isValidWorkspaceXml(xmlText: string): boolean {
    if (!xmlText.trim()) return false;
    try {
      const parser = new DOMParser();
      const parsed = parser.parseFromString(xmlText, "application/xml");
      if (parsed.getElementsByTagName("parsererror").length > 0) {
        return false;
      }
      return parsed.documentElement?.localName?.toLowerCase() === "xml";
    } catch {
      return false;
    }
  }

  async function processLocalFile(file: File | undefined) {
    if (!file) return;

    const confirmed = await onConfirm(
      `Do you want to load "${file.name}"? This will replace your current workspace.`
    );
    if (!confirmed) {
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      onErrorMessage("Please upload a valid ElectroBlocks project file (.xml).", reader.error);
    };
    reader.onload = async (evt) => {
      if (evt.target?.readyState !== 2) return;
      if (evt.target.error || typeof evt.target.result !== "string") {
        onErrorMessage("Please upload a valid ElectroBlocks project file (.xml).", evt.target.error);
        return;
      }

      if (!isValidWorkspaceXml(evt.target.result)) {
        onErrorMessage(
          "Please upload a valid ElectroBlocks project file (.xml).",
          "Invalid workspace XML"
        );
        return;
      }

      projectStore.set({ project: null, projectId: null });
      localStorage.setItem("reload_once_workspace", evt.target.result);
      await goto("/simulator");
    };

    reader.readAsText(file);
  }

  async function handleFileInputChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    await processLocalFile(file);
    input.value = "";
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    isDraggingFile = true;
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();
    isDraggingFile = false;
  }

  async function handleDrop(event: DragEvent) {
    event.preventDefault();
    isDraggingFile = false;
    const file = event.dataTransfer?.files?.[0];
    await processLocalFile(file);
  }

  function formatDate(timestamp: Timestamp | Date | null | undefined): string {
    if (!timestamp) return "Recently updated";

    const date =
      timestamp instanceof Date
        ? timestamp
        : typeof timestamp.seconds === "number"
          ? new Date(timestamp.seconds * 1000)
          : null;

    if (!date || Number.isNaN(date.getTime())) {
      return "Recently updated";
    }

    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  async function onDeleteProject(projectId: string, projectName: string) {
    const uid = $authStore.uid;
    if (!uid || deletingProjectId || isSavingTags(projectId) || busyManagingTag !== null) {
      return;
    }
    const confirmed = await onConfirm(
      `Are you sure you want to delete "${projectName || "this project"}"? This cannot be undone.`
    );
    if (
      !confirmed ||
      $authStore.uid !== uid ||
      deletingProjectId ||
      isSavingTags(projectId) ||
      busyManagingTag !== null
    ) {
      return;
    }

    deletingProjectId = projectId;
    try {
      await deleteProject(projectId, uid);
      if ($authStore.uid !== uid) return;
      if ($projectStore.projectId === projectId) {
        projectStore.set({ project: null, projectId: null });
      }
      if (editingTagsProjectId === projectId) {
        editingTagsProjectId = null;
        cardTagDraft = "";
      }
      await updateProjectList(uid);
    } catch (e) {
      if ($authStore.uid !== uid) return;
      onErrorMessage("Unable to delete this project right now. Please try again shortly.", e);
    } finally {
      if (deletingProjectId === projectId) {
        deletingProjectId = null;
      }
    }
  }

  async function openProject(projectId: string) {
    if (
      openingProjectId ||
      isSavingTags(projectId) ||
      busyManagingTag !== null ||
      (editingTagsProjectId !== null && isSavingTags(editingTagsProjectId))
    ) {
      return;
    }

    if (editingTagsProjectId) {
      const ok = await flushPendingCardTagDraft(editingTagsProjectId);
      if (!ok) return;
      editingTagsProjectId = null;
    }

    openingProjectId = projectId;
    try {
      if ($projectStore.projectId === projectId) {
        projectStore.set({ project: null, projectId: null });
      }
      await goto(`/simulator?projectid=${encodeURIComponent(projectId)}`);
    } catch (e) {
      onErrorMessage("Could not open this project. Please try again.", e);
    } finally {
      openingProjectId = null;
    }
  }
</script>

<svelte:head>
  <title>ElectroBlocks - My Projects</title>
</svelte:head>

<div class="projects-shell">
  <div class="projects-container">
    <!-- Top Header -->
    <header class="page-header">
      <div>
        <a href={simulatorHref} class="back-link">
          <Icon path={mdiArrowLeft} size={16} />
          <span>Back to Simulator</span>
        </a>
        <h1>My Projects</h1>
        <p class="page-subtitle">
          Resume your cloud-saved projects, organize them with tags, or open a local ElectroBlocks
          project file from your computer.
        </p>
      </div>

      <div
        class={["upload-dropzone", { dragging: isDraggingFile }]}
        role="region"
        aria-label="Upload local ElectroBlocks project"
        ondragover={handleDragOver}
        ondragleave={handleDragLeave}
        ondrop={handleDrop}
      >
        <input
          bind:this={fileInputEl}
          id="file-upload"
          type="file"
          accept=".xml,text/xml,application/xml"
          class="sr-only"
          onchange={handleFileInputChange}
        />
        <div class="upload-icon">
          <Icon path={mdiCloudUploadOutline} size={24} />
        </div>
        <div class="upload-copy">
          <strong>Open a local project</strong>
          <span>Drop an <code>.xml</code> file here or browse your computer</span>
        </div>
        <button
          type="button"
          class="btn-upload"
          onclick={() => fileInputEl?.click()}
        >
          Choose File
        </button>
      </div>
    </header>

    <!-- User's Cloud Projects -->
    <section class="content-section" aria-labelledby="my-projects-heading">
      {#if !$authStore.firebaseControlled}
        <div class="state-card">
          <Icon path={mdiLoading} size={22} spinning={true} />
          <span>Checking account status...</span>
        </div>
      {:else if $authStore.isLoggedIn}
        <div class="section-header">
          <div>
            <h2 id="my-projects-heading">Your Saved Projects</h2>
            <p class="section-meta">
              {#if loadingProjects}
                Loading your cloud projects...
              {:else if hasActiveFilters}
                Showing {visibleProjects.length} of {projectList.length}
                {projectList.length === 1 ? "project" : "projects"}
              {:else}
                {projectList.length} {projectList.length === 1 ? "project" : "projects"} saved to
                your account
              {/if}
            </p>
          </div>

          {#if projectList.length > 0}
            <div class="search-field">
              <Icon path={mdiMagnify} size={18} />
              <input
                type="search"
                bind:value={projectSearch}
                placeholder="Search by name, notes, or tag..."
                aria-label="Search your saved projects"
              />
              {#if projectSearch}
                <button
                  type="button"
                  class="clear-input-btn"
                  aria-label="Clear project search"
                  onclick={() => (projectSearch = "")}
                >
                  <Icon path={mdiClose} size={15} />
                </button>
              {/if}
            </div>
          {/if}
        </div>

        {#if !loadingProjects && projectList.length > 0}
          {#if tagSummaries.length > 0}
            <div class="filters-bar">
              <div class="filter-group" role="group" aria-label="Filter projects by tag">
                <button
                  type="button"
                  class={["filter-pill", { active: !untaggedOnly && selectedTags.length === 0 }]}
                  aria-pressed={!untaggedOnly && selectedTags.length === 0}
                  onclick={selectAllFilter}
                >
                  <span>All</span>
                  <span class="pill-count">{projectList.length}</span>
                </button>

                {#each tagSummaries as { tag, count } (tag.toLowerCase())}
                  <button
                    type="button"
                    class={["filter-pill", "tag-filter-pill", { active: isTagSelected(tag) }]}
                    style={getTagStyleVars(tag)}
                    aria-pressed={isTagSelected(tag)}
                    onclick={() => toggleTagFilter(tag)}
                  >
                    <span class="pill-dot" aria-hidden="true"></span>
                    <span>{tag}</span>
                    <span class="pill-count">{count}</span>
                  </button>
                {/each}

                {#if untaggedCount > 0}
                  <button
                    type="button"
                    class={["filter-pill", "untagged-pill", { active: untaggedOnly }]}
                    aria-pressed={untaggedOnly}
                    onclick={toggleUntaggedFilter}
                  >
                    <span>Untagged</span>
                    <span class="pill-count">{untaggedCount}</span>
                  </button>
                {/if}
              </div>

              <button
                type="button"
                class={["btn-manage-tags", { active: showManageTags }]}
                aria-expanded={showManageTags}
                onclick={() => {
                  showManageTags = !showManageTags;
                  if (!showManageTags) cancelRenamingTag();
                }}
              >
                <Icon path={mdiTagMultipleOutline} size={16} />
                <span>Manage Tags</span>
              </button>
            </div>

            {#if showManageTags}
              <div class="manage-tags-panel" role="region" aria-label="Manage project tags">
                <div class="manage-tags-header">
                  <div>
                    <h3>Manage Tags</h3>
                    <p>Rename or remove a tag across all of your saved projects.</p>
                  </div>
                  <button
                    type="button"
                    class="clear-input-btn"
                    aria-label="Close tag manager"
                    onclick={() => {
                      showManageTags = false;
                      cancelRenamingTag();
                    }}
                  >
                    <Icon path={mdiClose} size={17} />
                  </button>
                </div>

                <div class="manage-tags-list">
                  {#each tagSummaries as { tag, count } (tag.toLowerCase())}
                    <div class="manage-tag-row">
                      {#if renamingTag === tag}
                        <form
                          class="rename-tag-form"
                          onsubmit={(event) => {
                            event.preventDefault();
                            commitRenameTag(tag);
                          }}
                        >
                          <input
                            type="text"
                            bind:value={renameDraft}
                            maxlength={MAX_TAG_LENGTH}
                            aria-label="New name for tag {tag}"
                            disabled={busyManagingTag === tag}
                            onkeydown={(event) => {
                              if (event.key === "Escape") {
                                cancelRenamingTag();
                              }
                            }}
                          />
                          <button
                            type="submit"
                            class="manage-icon-btn confirm"
                            title="Save tag name"
                            aria-label="Save tag name"
                            disabled={
                              busyManagingTag === tag ||
                              hasPendingTagSaves ||
                              !normalizeTag(renameDraft)
                            }
                          >
                            <Icon
                              path={busyManagingTag === tag ? mdiLoading : mdiCheck}
                              size={16}
                              spinning={busyManagingTag === tag}
                            />
                          </button>
                          <button
                            type="button"
                            class="manage-icon-btn"
                            title="Cancel rename"
                            aria-label="Cancel rename"
                            disabled={busyManagingTag === tag}
                            onclick={cancelRenamingTag}
                          >
                            <Icon path={mdiClose} size={16} />
                          </button>
                        </form>
                      {:else}
                        <div class="manage-tag-info">
                          <span class="card-tag-chip static" style={getTagStyleVars(tag)}>
                            {tag}
                          </span>
                          <span class="manage-tag-count">
                            {count} {count === 1 ? "project" : "projects"}
                          </span>
                        </div>
                        <div class="manage-tag-actions">
                          <button
                            type="button"
                            class="manage-icon-btn"
                            title="Rename tag"
                            aria-label="Rename tag {tag}"
                            disabled={busyManagingTag !== null || hasPendingTagSaves}
                            onclick={() => startRenamingTag(tag)}
                          >
                            <Icon path={mdiPencilOutline} size={15} />
                          </button>
                          <button
                            type="button"
                            class="manage-icon-btn danger"
                            title="Remove tag from all projects"
                            aria-label="Remove tag {tag} from all projects"
                            disabled={busyManagingTag !== null || hasPendingTagSaves}
                            onclick={() => deleteTagGlobally(tag, count)}
                          >
                            <Icon
                              path={busyManagingTag === tag ? mdiLoading : mdiDeleteOutline}
                              size={15}
                              spinning={busyManagingTag === tag}
                            />
                          </button>
                        </div>
                      {/if}
                    </div>
                  {/each}
                </div>
              </div>
            {/if}
          {:else}
            <div class="tags-hint-bar">
              <Icon path={mdiTagOutline} size={16} />
              <span>
                Organize your projects with tags &mdash; click <strong>Add tag</strong> on any
                project card to add labels like <code>Robotics</code>, <code>LEDs</code>, or
                <code>Classwork</code>.
              </span>
            </div>
          {/if}
        {/if}

        {#if loadingProjects}
          <div class="state-card">
            <Icon path={mdiLoading} size={22} spinning={true} />
            <span>Loading your saved projects...</span>
          </div>
        {:else if loadError}
          <div class="state-card empty">
            <Icon path={mdiAlertCircleOutline} size={26} />
            <div>
              <strong>Could not load your saved projects</strong>
              <p>There was a problem connecting to your account. Please try again.</p>
            </div>
            <button
              type="button"
              class="btn-subtle"
              onclick={() => {
                if ($authStore.uid) {
                  loadedUid = $authStore.uid;
                  updateProjectList($authStore.uid);
                }
              }}
            >
              Try again
            </button>
          </div>
        {:else if projectList.length === 0}
          <div class="state-card empty">
            <Icon path={mdiFolderOpenOutline} size={26} />
            <div>
              <strong>No saved projects yet</strong>
              <p>
                Build something in the simulator and click the Save button in the top bar to keep
                it in the cloud.
              </p>
            </div>
            <a href="/demos" class="btn-subtle">
              <Icon path={mdiViewGridOutline} size={16} />
              <span>Browse Demos</span>
            </a>
          </div>
        {:else if visibleProjects.length === 0}
          <div class="state-card empty">
            <Icon path={mdiMagnify} size={24} />
            <div>
              <strong>No matching projects</strong>
              <p>
                {#if projectSearch.trim() && (selectedTags.length > 0 || untaggedOnly)}
                  No saved projects matched "{projectSearch.trim()}" with the selected tag filters.
                {:else if untaggedOnly}
                  Every saved project already has at least one tag.
                {:else if selectedTags.length > 0}
                  No saved projects have all of the selected tags: {selectedTags.join(", ")}.
                {:else}
                  No saved projects matched "{projectSearch.trim()}".
                {/if}
              </p>
            </div>
            <button type="button" class="btn-subtle" onclick={clearAllFilters}>
              Clear filters
            </button>
          </div>
        {:else}
          <div class="saved-projects-grid">
            {#each visibleProjects as [project, projectId] (projectId)}
              <article class={["saved-card", { "editing-tags": editingTagsProjectId === projectId }]}>
                <div class="saved-card-body">
                  <div class="saved-card-top">
                    <h3>{project.name || "Untitled Project"}</h3>
                    {#if $projectStore.projectId === projectId}
                      <span class="active-badge">Active</span>
                    {/if}
                  </div>
                  {#if project.description}
                    <p class="saved-description">{project.description}</p>
                  {/if}

                  <div class="card-tags-row">
                    {#each normalizeTags(project.tags) as tag (tag.toLowerCase())}
                      <button
                        type="button"
                        class={["card-tag-chip", { active: isTagSelected(tag) }]}
                        style={getTagStyleVars(tag)}
                        title={isTagSelected(tag) ? `Remove "${tag}" filter` : `Filter by "${tag}"`}
                        aria-pressed={isTagSelected(tag)}
                        onclick={() => toggleTagFilter(tag)}
                      >
                        {tag}
                      </button>
                    {/each}

                    <button
                      type="button"
                      class={["btn-edit-tags", { active: editingTagsProjectId === projectId }]}
                      aria-expanded={editingTagsProjectId === projectId}
                      disabled={
                        busyManagingTag !== null ||
                        deletingProjectId === projectId ||
                        openingProjectId === projectId ||
                        (editingTagsProjectId !== null && isSavingTags(editingTagsProjectId))
                      }
                      onclick={() => toggleEditTags(projectId)}
                    >
                      <Icon
                        path={editingTagsProjectId === projectId
                          ? mdiCheck
                          : normalizeTags(project.tags).length > 0
                            ? mdiTagEditOutline
                            : mdiTagPlusOutline}
                        size={13}
                      />
                      <span>
                        {editingTagsProjectId === projectId
                          ? "Done"
                          : normalizeTags(project.tags).length > 0
                            ? "Edit"
                            : "Add tag"}
                      </span>
                    </button>
                  </div>

                  {#if editingTagsProjectId === projectId}
                    <div class="card-tag-editor">
                      <div class="card-tag-editor-header">
                        <span>Tags</span>
                        {#if isSavingTags(projectId)}
                          <span class="tag-saving-status">
                            <Icon path={mdiLoading} size={13} spinning={true} />
                            <span>Saving...</span>
                          </span>
                        {/if}
                      </div>
                      <TagInput
                        tags={normalizeTags(project.tags)}
                        bind:draft={cardTagDraft}
                        suggestions={allUserTagNames}
                        compact={true}
                        disabled={isSavingTags(projectId) || busyManagingTag !== null}
                        placeholder="Type a tag and press Enter..."
                        onChange={(nextTags) => handleProjectTagsChange(projectId, nextTags)}
                      />
                    </div>
                  {/if}

                  <div class="saved-date">
                    <Icon path={mdiClockOutline} size={14} />
                    <span>Updated {formatDate(project.updated)}</span>
                  </div>
                </div>

                <div class="saved-card-actions">
                  <button
                    type="button"
                    class="btn-open-project"
                    disabled={
                      openingProjectId !== null ||
                      deletingProjectId === projectId ||
                      isSavingTags(projectId) ||
                      busyManagingTag !== null
                    }
                    onclick={() => openProject(projectId)}
                  >
                    {#if openingProjectId === projectId}
                      <Icon path={mdiLoading} size={16} spinning={true} />
                      <span>Opening...</span>
                    {:else}
                      <span>Open</span>
                      <Icon path={mdiArrowRight} size={15} />
                    {/if}
                  </button>

                  <button
                    type="button"
                    class="btn-delete-project"
                    title="Delete project"
                    aria-label="Delete {project.name || 'project'}"
                    disabled={
                      deletingProjectId !== null ||
                      openingProjectId === projectId ||
                      isSavingTags(projectId) ||
                      busyManagingTag !== null
                    }
                    onclick={() => onDeleteProject(projectId, project.name)}
                  >
                    <Icon
                      path={deletingProjectId === projectId ? mdiLoading : mdiDeleteOutline}
                      size={18}
                      spinning={deletingProjectId === projectId}
                    />
                  </button>
                </div>
              </article>
            {/each}
          </div>
        {/if}
      {:else}
        <div class="signed-out-card">
          <div class="signed-out-icon">
            <Icon path={mdiFolderOpenOutline} size={30} />
          </div>
          <h2 id="my-projects-heading">Sign in to access your cloud projects</h2>
          <p class="signed-out-copy">
            Save your ElectroBlocks circuits to the cloud and reopen them from any browser. You can
            still open local <code>.xml</code> files above or explore built-in demos without an
            account.
          </p>
          <div class="signed-out-login">
            <Login redirectOnSuccess={false} />
          </div>
          <a href="/demos" class="demos-link">
            <Icon path={mdiViewGridOutline} size={16} />
            <span>Explore Demo Projects</span>
            <Icon path={mdiArrowRight} size={15} />
          </a>
        </div>
      {/if}
    </section>
  </div>
</div>

<style>
  .projects-shell {
    height: calc(100vh - 56px);
    width: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    background: #f7f8fc;
    color: #16192c;
    box-sizing: border-box;
  }

  /* Neutralize workspace-scoped legacy button/svg rules in static/global.css */
  .projects-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .projects-shell :global(button:active) {
    transform: none;
  }

  .projects-shell :global(svg) {
    cursor: inherit;
  }

  .projects-shell :global(a) {
    text-decoration: none;
  }

  .projects-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.75rem 1.5rem 3.5rem;
    display: flex;
    flex-direction: column;
    gap: 2.25rem;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  /* Header & Upload */
  .page-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.5rem;
    flex-wrap: wrap;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #e3e6f0;
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.84rem;
    font-weight: 700;
    color: #505bda;
    margin-bottom: 0.55rem;
    transition: opacity 0.15s ease;
  }

  .back-link:hover {
    opacity: 0.8;
  }

  .page-header h1 {
    margin: 0 0 0.35rem;
    font-size: clamp(1.6rem, 2.4vw, 2.05rem);
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #16192c;
  }

  .page-subtitle {
    margin: 0;
    max-width: 560px;
    font-size: 0.92rem;
    line-height: 1.55;
    color: #525975;
  }

  .upload-dropzone {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    padding: 0.9rem 1.1rem;
    border-radius: 14px;
    border: 1.5px dashed #cfd5ec;
    background: #ffffff;
    transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
  }

  .upload-dropzone.dragging {
    border-color: #505bda;
    background: #eef0ff;
    box-shadow: 0 0 0 4px rgba(80, 91, 218, 0.12);
  }

  .upload-icon {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    background: #eef0ff;
    color: #505bda;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .upload-copy {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .upload-copy strong {
    font-size: 0.88rem;
    font-weight: 700;
    color: #16192c;
  }

  .upload-copy span {
    font-size: 0.78rem;
    color: #646b88;
  }

  .upload-copy code,
  .signed-out-copy code,
  .tags-hint-bar code {
    font-size: 0.76rem;
    padding: 0.05rem 0.3rem;
    border-radius: 4px;
    background: #f1f3fa;
    color: #3a405a;
  }

  .btn-upload {
    padding: 0.55rem 0.95rem;
    border-radius: 10px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.84rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s ease;
  }

  .btn-upload:hover {
    background: #3e47bd;
  }

  /* Section chrome */
  .content-section {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .section-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .section-header h2 {
    margin: 0 0 0.2rem;
    font-size: 1.3rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #16192c;
  }

  .section-meta {
    margin: 0;
    font-size: 0.84rem;
    color: #646b88;
  }

  .search-field {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    width: 100%;
    max-width: 310px;
    padding: 0 0.75rem;
    height: 40px;
    border-radius: 11px;
    border: 1px solid #d8ddef;
    background: #ffffff;
    color: #646b88;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .search-field:focus-within {
    border-color: #505bda;
    box-shadow: 0 0 0 3px rgba(80, 91, 218, 0.14);
    color: #505bda;
  }

  .search-field input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    font-family: inherit;
    font-size: 0.88rem;
    color: #16192c;
  }

  .search-field input::placeholder {
    color: #8b92ad;
  }

  .clear-input-btn {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    border: none;
    background: transparent;
    color: #646b88;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
  }

  .clear-input-btn:hover {
    background: #f1f3fa;
    color: #16192c;
  }

  /* Tag Filter Bar & Manager */
  .filters-bar {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.85rem;
    flex-wrap: wrap;
  }

  .filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    flex: 1;
    min-width: 0;
  }

  .filter-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.38rem 0.78rem;
    border-radius: 999px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    color: #525975;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .filter-pill:hover {
    border-color: #505bda;
    color: #505bda;
  }

  .filter-pill.active {
    background: #505bda;
    border-color: #505bda;
    color: #ffffff;
  }

  .tag-filter-pill .pill-dot {
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: var(--tag-active-bg);
    flex-shrink: 0;
  }

  .tag-filter-pill:hover {
    border-color: var(--tag-active-bg);
    color: var(--tag-text);
    background: var(--tag-bg);
  }

  .tag-filter-pill.active {
    background: var(--tag-active-bg);
    border-color: var(--tag-active-bg);
    color: #ffffff;
  }

  .tag-filter-pill.active .pill-dot {
    background: rgba(255, 255, 255, 0.9);
  }

  .untagged-pill.active {
    background: #3a405a;
    border-color: #3a405a;
    color: #ffffff;
  }

  .pill-count {
    font-size: 0.74rem;
    font-weight: 700;
    padding: 0.04rem 0.38rem;
    border-radius: 999px;
    background: rgba(22, 25, 44, 0.07);
    color: inherit;
  }

  .filter-pill.active .pill-count {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
  }

  .btn-manage-tags {
    display: inline-flex;
    align-items: center;
    gap: 0.38rem;
    padding: 0.4rem 0.8rem;
    border-radius: 10px;
    border: 1px solid #d8ddef;
    background: #ffffff;
    color: #3a405a;
    font-size: 0.81rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .btn-manage-tags:hover,
  .btn-manage-tags.active {
    border-color: #505bda;
    color: #505bda;
    background: #eef0ff;
  }

  .manage-tags-panel {
    padding: 1.05rem 1.2rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #d6dbfa;
    box-shadow: 0 8px 22px rgba(22, 25, 44, 0.05);
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .manage-tags-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  .manage-tags-header h3 {
    margin: 0 0 0.15rem;
    font-size: 0.95rem;
    font-weight: 800;
    color: #16192c;
  }

  .manage-tags-header p {
    margin: 0;
    font-size: 0.8rem;
    color: #646b88;
  }

  .manage-tags-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
    gap: 0.6rem;
  }

  .manage-tag-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.55rem;
    padding: 0.5rem 0.65rem;
    border-radius: 10px;
    background: #f8f9fd;
    border: 1px solid #e6e9f4;
  }

  .manage-tag-info {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }

  .manage-tag-count {
    font-size: 0.76rem;
    font-weight: 600;
    color: #6b728e;
    white-space: nowrap;
  }

  .manage-tag-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    flex-shrink: 0;
  }

  .rename-tag-form {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    width: 100%;
  }

  .rename-tag-form input {
    flex: 1;
    min-width: 0;
    height: 30px;
    padding: 0 0.55rem;
    border-radius: 8px;
    border: 1px solid #505bda;
    background: #ffffff;
    font-family: inherit;
    font-size: 0.82rem;
    color: #16192c;
    outline: none;
  }

  .manage-icon-btn {
    width: 28px;
    height: 28px;
    padding: 0;
    border-radius: 7px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .manage-icon-btn:hover:not(:disabled) {
    border-color: #505bda;
    color: #505bda;
    background: #eef0ff;
  }

  .manage-icon-btn.confirm {
    border-color: #bbf7d0;
    background: #ecfdf5;
    color: #15803d;
  }

  .manage-icon-btn.confirm:hover:not(:disabled) {
    border-color: #15803d;
    background: #15803d;
    color: #ffffff;
  }

  .manage-icon-btn.danger:hover:not(:disabled) {
    border-color: #e57373;
    background: #fef2f2;
    color: #c62828;
  }

  .manage-icon-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .tags-hint-bar {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.7rem 0.95rem;
    border-radius: 12px;
    background: #ffffff;
    border: 1px dashed #cfd5ec;
    color: #525975;
    font-size: 0.82rem;
    line-height: 1.45;
  }

  .tags-hint-bar strong {
    color: #505bda;
  }

  /* States */
  .state-card {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    flex-wrap: wrap;
    padding: 1.25rem 1.4rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    color: #525975;
    font-size: 0.9rem;
    font-weight: 600;
  }

  .state-card.empty strong {
    display: block;
    color: #16192c;
    font-size: 0.95rem;
    font-weight: 700;
    margin-bottom: 0.15rem;
  }

  .state-card.empty p {
    margin: 0;
    font-size: 0.84rem;
    font-weight: 500;
    color: #646b88;
  }

  .state-card .btn-subtle {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.48rem 0.9rem;
    border-radius: 9px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    color: #272d47;
    font-size: 0.83rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease;
  }

  .state-card .btn-subtle:hover {
    border-color: #505bda;
    color: #505bda;
  }

  /* Signed-out state */
  .signed-out-card {
    max-width: 540px;
    margin: 1rem auto 0;
    padding: 2.25rem 2rem;
    border-radius: 18px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    box-shadow: 0 12px 30px rgba(22, 25, 44, 0.05);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 0.85rem;
  }

  .signed-out-icon {
    width: 58px;
    height: 58px;
    border-radius: 16px;
    background: #eef0ff;
    color: #505bda;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .signed-out-card h2 {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #16192c;
  }

  .signed-out-copy {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.55;
    color: #525975;
  }

  .signed-out-login {
    width: 100%;
    max-width: 320px;
    margin-top: 0.35rem;
  }

  .demos-link {
    margin-top: 0.35rem;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.86rem;
    font-weight: 700;
    color: #505bda;
    transition: opacity 0.15s ease;
  }

  .demos-link:hover {
    opacity: 0.8;
  }

  /* Saved Projects Grid */
  .saved-projects-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
    gap: 1rem;
  }

  .saved-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.15rem 1.2rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .saved-card:hover {
    border-color: #c5caf2;
    box-shadow: 0 10px 24px rgba(22, 25, 44, 0.06);
  }

  .saved-card.editing-tags {
    border-color: #505bda;
    box-shadow: 0 10px 26px rgba(80, 91, 218, 0.1);
  }

  .saved-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    margin-bottom: 0.35rem;
  }

  .saved-card-top h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
    color: #16192c;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .active-badge {
    flex-shrink: 0;
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    background: #eef0ff;
    color: #505bda;
    font-size: 0.72rem;
    font-weight: 700;
  }

  .saved-description {
    margin: 0 0 0.65rem;
    font-size: 0.84rem;
    line-height: 1.45;
    color: #525975;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  /* Card Tags */
  .card-tags-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    margin-bottom: 0.65rem;
  }

  .card-tag-chip {
    display: inline-flex;
    align-items: center;
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    background: var(--tag-bg);
    border: 1px solid var(--tag-border);
    color: var(--tag-text);
    font-size: 0.73rem;
    font-weight: 700;
    line-height: 1.3;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  .card-tag-chip.static {
    cursor: default;
  }

  .card-tag-chip:not(.static):hover,
  .card-tag-chip.active {
    background: var(--tag-active-bg);
    border-color: var(--tag-active-bg);
    color: #ffffff;
  }

  .btn-edit-tags {
    display: inline-flex;
    align-items: center;
    gap: 0.22rem;
    padding: 0.16rem 0.5rem;
    border-radius: 999px;
    border: 1px dashed #cfd5ec;
    background: transparent;
    color: #646b88;
    font-size: 0.73rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .btn-edit-tags:hover:not(:disabled),
  .btn-edit-tags.active {
    border-style: solid;
    border-color: #505bda;
    background: #eef0ff;
    color: #505bda;
  }

  .btn-edit-tags:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .card-tag-editor {
    margin: 0.2rem 0 0.75rem;
    padding: 0.65rem 0.7rem;
    border-radius: 10px;
    background: #f8f9fd;
    border: 1px solid #e3e6f4;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .card-tag-editor-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.74rem;
    font-weight: 800;
    color: #525975;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .tag-saving-status {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    text-transform: none;
    letter-spacing: normal;
    font-weight: 700;
    color: #505bda;
  }

  .saved-date {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.78rem;
    color: #6b728e;
    font-weight: 600;
  }

  .saved-card-actions {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }

  .btn-open-project {
    flex: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    height: 36px;
    padding: 0 0.9rem;
    border-radius: 9px;
    border: none;
    background: #eef0ff;
    color: #505bda;
    font-size: 0.84rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .btn-open-project:hover:not(:disabled) {
    background: #505bda;
    color: #ffffff;
  }

  .btn-open-project:disabled {
    opacity: 0.65;
    cursor: wait;
  }

  .btn-delete-project {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    border: 1px solid #f0d8d8;
    background: #ffffff;
    color: #c62828;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .btn-delete-project:hover:not(:disabled) {
    background: #fef2f2;
    border-color: #e57373;
  }

  .btn-delete-project:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  @media (max-width: 720px) {
    .projects-container {
      padding: 1.25rem 1rem 2.5rem;
    }

    .upload-dropzone {
      width: 100%;
      flex-wrap: wrap;
    }

    .btn-upload {
      width: 100%;
    }

    .search-field {
      max-width: none;
    }
  }
</style>
