<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import {
    mdiCheck,
    mdiCodeBraces,
    mdiDownload,
    mdiLanguagePython,
    mdiXml,
  } from "@mdi/js";
  import Icon from "../../../components/Icon.svelte";
  import { workspaceToXML } from "../../../core/blockly/helpers/workspace.helper";
  import codeStore from "../../../stores/code.store";
  import projectStore from "../../../stores/project.store";
  import { saveDownloadFile } from "../../../core/blockly/helpers/file.helper";

  let cCode = "";
  let pythonCode = "";
  let downloadedKey = $state<"xml" | "cpp" | "python" | null>(null);
  let resetTimer: ReturnType<typeof setTimeout> | null = null;
  let unsubCodeStore: (() => void) | null = null;

  onMount(() => {
    unsubCodeStore = codeStore.subscribe((newCode) => {
      cCode = newCode.cLang ?? "";
      pythonCode = newCode.pythonLang ?? "";
    });
  });

  onDestroy(() => {
    unsubCodeStore?.();
    if (resetTimer) {
      clearTimeout(resetTimer);
    }
  });

  function getBaseName(fallback: string): string {
    const projectName = $projectStore.project?.name ?? "";
    const slug = projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return slug || fallback;
  }

  function markDownloaded(key: "xml" | "cpp" | "python") {
    downloadedKey = key;
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      downloadedKey = null;
    }, 1600);
  }

  function downloadProject() {
    const baseName = getBaseName("electroblocks_project");
    const blob = new Blob([workspaceToXML()], {
      type: "application/xml;charset=utf-8",
    });
    saveDownloadFile(blob, `${baseName}.xml`);
    markDownloaded("xml");
  }

  function downloadCode(type: "c++" | "python") {
    const isCpp = type === "c++";
    const baseName = getBaseName(`electroblocks_${Date.now()}`);
    const blob = new Blob([isCpp ? cCode : pythonCode], {
      type: "text/plain;charset=utf-8",
    });
    saveDownloadFile(blob, `${baseName}${isCpp ? ".ino" : ".py"}`);
    markDownloaded(isCpp ? "cpp" : "python");
  }
</script>

<svelte:head>
  <title>ElectroBlocks - Download</title>
</svelte:head>

<main class="download-shell">
  <p class="intro-text">
    Export your current Blockly workspace or download the generated Arduino C++ and Python source
    files directly to your computer.
  </p>

  <div class="download-cards">
    <article class="download-card">
      <div class="card-top">
        <span class="card-icon xml">
          <Icon path={mdiXml} size={22} />
        </span>
        <div>
          <h3>ElectroBlocks Project</h3>
          <span class="file-ext">.xml workspace file</span>
        </div>
      </div>
      <p class="card-desc">
        Save all of your blocks so you can reopen, share, or back up this project later via the
        Projects page.
      </p>
      <button
        type="button"
        class={["btn-download", { done: downloadedKey === "xml" }]}
        onclick={downloadProject}
      >
        <Icon path={downloadedKey === "xml" ? mdiCheck : mdiDownload} size={17} />
        <span>{downloadedKey === "xml" ? "Project Downloaded" : "Download Project (.xml)"}</span>
      </button>
    </article>

    <article class="download-card">
      <div class="card-top">
        <span class="card-icon cpp">
          <Icon path={mdiCodeBraces} size={22} />
        </span>
        <div>
          <h3>Arduino C++ Sketch</h3>
          <span class="file-ext">.ino source file</span>
        </div>
      </div>
      <p class="card-desc">
        Download the generated Arduino C++ code to open, edit, or compile inside the desktop Arduino
        IDE.
      </p>
      <button
        type="button"
        class={["btn-download", { done: downloadedKey === "cpp" }]}
        onclick={() => downloadCode("c++")}
      >
        <Icon path={downloadedKey === "cpp" ? mdiCheck : mdiDownload} size={17} />
        <span>{downloadedKey === "cpp" ? "C++ Code Downloaded" : "Download C++ Code (.ino)"}</span>
      </button>
    </article>

    <article class="download-card">
      <div class="card-top">
        <span class="card-icon python">
          <Icon path={mdiLanguagePython} size={22} />
        </span>
        <div>
          <h3>Python Script</h3>
          <span class="file-ext">.py source file</span>
        </div>
      </div>
      <p class="card-desc">
        Download the generated Python equivalent of your current Blockly program.
      </p>
      <button
        type="button"
        class={["btn-download", { done: downloadedKey === "python" }]}
        onclick={() => downloadCode("python")}
      >
        <Icon path={downloadedKey === "python" ? mdiCheck : mdiDownload} size={17} />
        <span>
          {downloadedKey === "python" ? "Python Code Downloaded" : "Download Python Code (.py)"}
        </span>
      </button>
    </article>
  </div>
</main>

<style>
  .download-shell {
    padding: 1.15rem 1.2rem 1.75rem;
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    box-sizing: border-box;
  }

  .download-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .download-shell :global(button:active) {
    transform: none;
  }

  .download-shell :global(svg) {
    cursor: inherit;
  }

  .intro-text {
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.55;
    color: #525975;
  }

  .download-cards {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .download-card {
    padding: 1.15rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .download-card:hover {
    border-color: #c5caf2;
    box-shadow: 0 8px 22px rgba(22, 25, 44, 0.05);
  }

  .card-top {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }

  .card-icon {
    width: 42px;
    height: 42px;
    border-radius: 11px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .card-icon.xml {
    background: #eef0ff;
    color: #505bda;
  }

  .card-icon.cpp {
    background: #e6f6f5;
    color: #0e7c7b;
  }

  .card-icon.python {
    background: #fef3c7;
    color: #b45309;
  }

  .card-top h3 {
    margin: 0;
    font-size: 0.98rem;
    font-weight: 800;
    color: #16192c;
  }

  .file-ext {
    font-size: 0.78rem;
    font-weight: 600;
    color: #6b728e;
  }

  .card-desc {
    margin: 0;
    font-size: 0.84rem;
    line-height: 1.5;
    color: #525975;
  }

  .btn-download {
    width: 100%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.62rem 1rem;
    border-radius: 10px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s ease;
  }

  .btn-download:hover {
    background: #3e47bd;
  }

  .btn-download.done {
    background: #15803d;
  }
</style>
