<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import { goto } from "$app/navigation";
  import {
    mdiArrowLeft,
    mdiArrowRight,
    mdiClockOutline,
    mdiClose,
    mdiCloudUploadOutline,
    mdiDeleteOutline,
    mdiFolderOpenOutline,
    mdiLoading,
    mdiMagnify,
  } from "@mdi/js";
  import type { Timestamp } from "firebase/firestore";
  import Icon from "../../../components/Icon.svelte";
  import { lessons, type Lesson } from "../../../lessons/lessons";
  import { loadProject } from "../../../core/blockly/helpers/workspace.helper";
  import authStore from "../../../stores/auth.store";
  import projectStore from "../../../stores/project.store";
  import {
    deleteProject,
    getFile,
    getProject,
    getProjects,
  } from "../../../firebase/db";
  import type { Project } from "../../../firebase/model";
  import { onConfirm, onErrorMessage } from "../../../help/alerts";

  type Difficulty = "Easy" | "Medium" | "Hard";

  interface DemoProject extends Lesson {
    category: string;
    difficulty: Difficulty;
  }

  function getDifficultyLabel(levelImage: string): Difficulty {
    if (levelImage.includes("hard")) return "Hard";
    if (levelImage.includes("medium")) return "Medium";
    return "Easy";
  }

  const categories = ["All", ...lessons.map((group) => group.title)];
  const difficulties: Array<"All" | Difficulty> = ["All", "Easy", "Medium", "Hard"];

  const allDemos: DemoProject[] = lessons.flatMap((group) =>
    group.lessons.map((lesson) => ({
      ...lesson,
      category: group.title,
      difficulty: getDifficultyLabel(lesson.levelImage),
    }))
  );

  let projectList = $state<[Project, string][]>([]);
  let loadingProjects = $state(false);
  let loadedUid = $state<string | null>(null);
  let projectSearch = $state("");
  let openingProjectId = $state<string | null>(null);
  let deletingProjectId = $state<string | null>(null);

  let demoSearch = $state("");
  let selectedCategory = $state("All");
  let selectedDifficulty = $state<"All" | Difficulty>("All");

  let isDraggingFile = $state(false);
  let fileInputEl = $state<HTMLInputElement | null>(null);

  let filteredProjects = $derived.by(() => {
    const query = projectSearch.trim().toLowerCase();
    if (!query) return projectList;
    return projectList.filter(([project]) => {
      const name = project.name?.toLowerCase() ?? "";
      const description = project.description?.toLowerCase() ?? "";
      return name.includes(query) || description.includes(query);
    });
  });

  let filteredDemos = $derived.by(() => {
    const query = demoSearch.trim().toLowerCase();
    return allDemos.filter((demo) => {
      if (selectedCategory !== "All" && demo.category !== selectedCategory) {
        return false;
      }
      if (selectedDifficulty !== "All" && demo.difficulty !== selectedDifficulty) {
        return false;
      }
      if (query) {
        return (
          demo.title.toLowerCase().includes(query) ||
          demo.category.toLowerCase().includes(query)
        );
      }
      return true;
    });
  });

  let hasActiveDemoFilters = $derived(
    demoSearch.trim() !== "" || selectedCategory !== "All" || selectedDifficulty !== "All"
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
        projectList = [];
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

  async function updateProjectList(uid = $authStore.uid) {
    if (!uid) return;
    loadingProjects = true;
    try {
      const fetched = await getProjects(uid);
      projectList = [...fetched];
    } catch (e) {
      onErrorMessage("Could not load your saved projects. Please refresh and try again.", e);
    } finally {
      loadingProjects = false;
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
    reader.onload = async (evt) => {
      if (evt.target?.readyState !== 2) return;
      if (evt.target.error || typeof evt.target.result !== "string") {
        onErrorMessage("Please upload a valid ElectroBlocks project file (.xml).", evt.target.error);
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

  async function goToExample(file: string) {
    localStorage.removeItem("reload_once_workspace");
    await goto(`/simulator?example_project=${encodeURIComponent(file)}`);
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
    if (deletingProjectId) return;
    const confirmed = await onConfirm(
      `Are you sure you want to delete "${projectName || "this project"}"? This cannot be undone.`
    );
    if (!confirmed) return;

    deletingProjectId = projectId;
    try {
      await deleteProject(projectId, $authStore.uid);
      if ($projectStore.projectId === projectId) {
        projectStore.set({ project: null, projectId: null });
      }
      await updateProjectList();
    } catch (e) {
      onErrorMessage("Unable to delete this project right now. Please try again shortly.", e);
    } finally {
      deletingProjectId = null;
    }
  }

  async function openProject(projectId: string) {
    if (openingProjectId) return;
    openingProjectId = projectId;
    try {
      await goto(`/simulator?projectid=${projectId}`);
      const project = await getProject(projectId);
      const file = await getFile(projectId, $authStore.uid);
      loadProject(file);
      projectStore.set({ project, projectId });
    } catch (e) {
      onErrorMessage("Could not open this project. Please try again.", e);
    } finally {
      openingProjectId = null;
    }
  }

  function clearDemoFilters() {
    demoSearch = "";
    selectedCategory = "All";
    selectedDifficulty = "All";
  }
</script>

<svelte:head>
  <title>ElectroBlocks - Projects &amp; Demos</title>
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
        <h1>Projects &amp; Demos</h1>
        <p class="page-subtitle">
          Open a project from your computer, resume your cloud-saved work, or explore interactive
          Arduino circuit demos.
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
    {#if $authStore.isLoggedIn}
      <section class="content-section" aria-labelledby="my-projects-heading">
        <div class="section-header">
          <div>
            <h2 id="my-projects-heading">Your Saved Projects</h2>
            <p class="section-meta">
              {#if loadingProjects}
                Loading your cloud projects...
              {:else}
                {projectList.length} {projectList.length === 1 ? "project" : "projects"} saved to your
                account
              {/if}
            </p>
          </div>

          {#if projectList.length > 0}
            <div class="search-field">
              <Icon path={mdiMagnify} size={18} />
              <input
                type="search"
                bind:value={projectSearch}
                placeholder="Search your projects..."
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

        {#if loadingProjects}
          <div class="state-card">
            <Icon path={mdiLoading} size={22} spinning={true} />
            <span>Loading your saved projects...</span>
          </div>
        {:else if projectList.length === 0}
          <div class="state-card empty">
            <Icon path={mdiFolderOpenOutline} size={26} />
            <div>
              <strong>No saved projects yet</strong>
              <p>
                Build something in the simulator and click the Save button in the top bar to keep it
                in the cloud.
              </p>
            </div>
          </div>
        {:else if filteredProjects.length === 0}
          <div class="state-card empty">
            <Icon path={mdiMagnify} size={24} />
            <div>
              <strong>No matching projects</strong>
              <p>No saved projects matched "{projectSearch}".</p>
            </div>
            <button type="button" class="btn-subtle" onclick={() => (projectSearch = "")}>
              Clear search
            </button>
          </div>
        {:else}
          <div class="saved-projects-grid">
            {#each filteredProjects as [project, projectId] (projectId)}
              <article class="saved-card">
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
                  <div class="saved-date">
                    <Icon path={mdiClockOutline} size={14} />
                    <span>Updated {formatDate(project.updated)}</span>
                  </div>
                </div>

                <div class="saved-card-actions">
                  <button
                    type="button"
                    class="btn-open-project"
                    disabled={openingProjectId !== null || deletingProjectId === projectId}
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
                    disabled={deletingProjectId !== null || openingProjectId === projectId}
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
      </section>
    {/if}

    <!-- Demo Projects Gallery -->
    <section class="content-section" aria-labelledby="demo-projects-heading">
      <div class="section-header">
        <div>
          <h2 id="demo-projects-heading">Demo Projects</h2>
          <p class="section-meta">
            Showing {filteredDemos.length} of {allDemos.length} interactive Arduino circuits
          </p>
        </div>

        <div class="search-field">
          <Icon path={mdiMagnify} size={18} />
          <input
            type="search"
            bind:value={demoSearch}
            placeholder="Search demos..."
            aria-label="Search demo projects"
          />
          {#if demoSearch}
            <button
              type="button"
              class="clear-input-btn"
              aria-label="Clear demo search"
              onclick={() => (demoSearch = "")}
            >
              <Icon path={mdiClose} size={15} />
            </button>
          {/if}
        </div>
      </div>

      <div class="filters-bar">
        <div class="filter-group" role="group" aria-label="Filter demos by category">
          {#each categories as category}
            <button
              type="button"
              class={["filter-pill", { active: selectedCategory === category }]}
              aria-pressed={selectedCategory === category}
              onclick={() => (selectedCategory = category)}
            >
              {category}
            </button>
          {/each}
        </div>

        <div class="filter-group difficulty-group" role="group" aria-label="Filter demos by difficulty">
          {#each difficulties as level}
            <button
              type="button"
              class={[
                "filter-pill",
                "difficulty-pill",
                level.toLowerCase(),
                { active: selectedDifficulty === level },
              ]}
              aria-pressed={selectedDifficulty === level}
              onclick={() => (selectedDifficulty = level)}
            >
              {level === "All" ? "All Levels" : level}
            </button>
          {/each}
        </div>
      </div>

      {#if filteredDemos.length === 0}
        <div class="state-card empty">
          <Icon path={mdiMagnify} size={24} />
          <div>
            <strong>No demos match those filters</strong>
            <p>Try switching categories, difficulty level, or clearing your search.</p>
          </div>
          {#if hasActiveDemoFilters}
            <button type="button" class="btn-subtle" onclick={clearDemoFilters}>
              Clear filters
            </button>
          {/if}
        </div>
      {:else}
        <div class="demos-grid">
          {#each filteredDemos as demo (`${demo.category}-${demo.file}-${demo.title}`)}
            <button
              type="button"
              class="demo-card"
              onclick={() => goToExample(demo.file)}
            >
              <div class="demo-media">
                <img src={demo.image} alt={demo.title} loading="lazy" />
                <span class="category-chip">{demo.category}</span>
              </div>
              <div class="demo-body">
                <div class="demo-meta">
                  <h3>{demo.title}</h3>
                  <span class="difficulty-badge" data-level={demo.difficulty.toLowerCase()}>
                    <img src={demo.levelImage} alt="" aria-hidden="true" />
                    <span>{demo.difficulty}</span>
                  </span>
                </div>
                <span class="demo-cta">
                  <span>Open in Simulator</span>
                  <Icon path={mdiArrowRight} size={15} />
                </span>
              </div>
            </button>
          {/each}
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

  .upload-copy code {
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
    max-width: 300px;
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

  .btn-subtle {
    margin-left: auto;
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

  .btn-subtle:hover {
    border-color: #505bda;
    color: #505bda;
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
    margin: 0 0 0.6rem;
    font-size: 0.84rem;
    line-height: 1.45;
    color: #525975;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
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

  /* Filter Pills */
  .filters-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
    flex-wrap: wrap;
  }

  .filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .filter-pill {
    padding: 0.42rem 0.85rem;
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

  .difficulty-pill.easy.active {
    background: #15803d;
    border-color: #15803d;
  }

  .difficulty-pill.medium.active {
    background: #b45309;
    border-color: #b45309;
  }

  .difficulty-pill.hard.active {
    background: #b91c1c;
    border-color: #b91c1c;
  }

  /* Demo Cards Grid */
  .demos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1.35rem;
  }

  .demo-card {
    display: flex;
    flex-direction: column;
    text-align: left;
    padding: 0;
    border: 1px solid #e3e6f0;
    border-radius: 16px;
    background: #ffffff;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
  }

  .demo-card:hover {
    transform: translateY(-3px);
    border-color: #c5caf2;
    box-shadow: 0 14px 32px rgba(22, 25, 44, 0.08);
  }

  .demo-media {
    position: relative;
    aspect-ratio: 16 / 10;
    width: 100%;
    background: #e9eef5;
    overflow: hidden;
  }

  .demo-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.25s ease;
  }

  .demo-card:hover .demo-media img {
    transform: scale(1.03);
  }

  .category-chip {
    position: absolute;
    top: 0.75rem;
    left: 0.75rem;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    background: rgba(22, 25, 44, 0.78);
    backdrop-filter: blur(4px);
    color: #ffffff;
    font-size: 0.73rem;
    font-weight: 700;
  }

  .demo-body {
    padding: 1rem 1.15rem 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    flex: 1;
    justify-content: space-between;
  }

  .demo-meta {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.65rem;
  }

  .demo-meta h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.3;
    color: #16192c;
  }

  .difficulty-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 700;
    flex-shrink: 0;
  }

  .difficulty-badge img {
    width: 14px;
    height: 14px;
    object-fit: contain;
  }

  .difficulty-badge[data-level="easy"] {
    background: #ecfdf5;
    color: #15803d;
  }

  .difficulty-badge[data-level="medium"] {
    background: #fffbeb;
    color: #b45309;
  }

  .difficulty-badge[data-level="hard"] {
    background: #fef2f2;
    color: #b91c1c;
  }

  .demo-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.84rem;
    font-weight: 700;
    color: #505bda;
  }

  .demo-card:hover .demo-cta {
    gap: 0.5rem;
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
