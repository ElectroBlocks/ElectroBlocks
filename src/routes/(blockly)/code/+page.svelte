<script lang="ts">
  import { onDestroy } from "svelte";
  import hljs from "highlight.js/lib/core";
  import arduinoLang from "highlight.js/lib/languages/arduino";
  import pythonLang from "highlight.js/lib/languages/python";
  import "highlight.js/styles/arduino-light.css";
  import {
    mdiCheck,
    mdiCodeBraces,
    mdiContentCopy,
    mdiDownload,
    mdiLanguagePython,
    mdiMinus,
    mdiPlus,
  } from "@mdi/js";
  import Icon from "../../../components/Icon.svelte";
  import codeStore from "../../../stores/code.store";
  import projectStore from "../../../stores/project.store";
  import { SUPPORTED_LANGUAGES } from "../../../core/microcontroller/microcontroller";
  import { saveDownloadFile } from "../../../core/blockly/helpers/file.helper";

  hljs.registerLanguage("arduino", arduinoLang);
  hljs.registerLanguage("python", pythonLang);

  const MIN_FONT_SIZE = 10;
  const MAX_FONT_SIZE = 28;
  const DEFAULT_FONT_SIZE = 14;

  let language = $state<SUPPORTED_LANGUAGES>(SUPPORTED_LANGUAGES.C);
  let fontSize = $state(DEFAULT_FONT_SIZE);
  let copied = $state(false);
  let downloaded = $state(false);

  let copyTimer: ReturnType<typeof setTimeout> | null = null;
  let downloadTimer: ReturnType<typeof setTimeout> | null = null;

  let isCpp = $derived(language === SUPPORTED_LANGUAGES.C);
  let hljsLanguage = $derived(isCpp ? "arduino" : "python");
  let rawCode = $derived(isCpp ? ($codeStore.cLang ?? "") : ($codeStore.pythonLang ?? ""));
  let normalizedCode = $derived(rawCode.replace(/\r\n/g, "\n").replace(/\n$/, ""));
  let lineCount = $derived(Math.max(1, normalizedCode.split("\n").length));
  let lineNumbers = $derived(Array.from({ length: lineCount }, (_, index) => index + 1));

  let highlightedCode = $derived.by(() => {
    try {
      return hljs.highlight(normalizedCode, { language: hljsLanguage }).value;
    } catch {
      return normalizedCode
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  });

  let libraries = $derived(
    isCpp ? Array.from(new Set(($codeStore.imports ?? []).filter(Boolean))) : []
  );

  onDestroy(() => {
    if (copyTimer) clearTimeout(copyTimer);
    if (downloadTimer) clearTimeout(downloadTimer);
  });

  function zoomIn() {
    fontSize = Math.min(MAX_FONT_SIZE, fontSize + 2);
  }

  function zoomOut() {
    fontSize = Math.max(MIN_FONT_SIZE, fontSize - 2);
  }

  function resetZoom() {
    fontSize = DEFAULT_FONT_SIZE;
  }

  async function copyCode() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(rawCode);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = rawCode;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      copied = true;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copied = false;
      }, 1600);
    } catch {
      // Ignore clipboard permission failures gracefully.
    }
  }

  function downloadCode() {
    const projectName = $projectStore.project?.name ?? "";
    const slug = projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    const baseName = slug || "electroblocks_code";
    const ext = isCpp ? ".ino" : ".py";
    const blob = new Blob([rawCode], { type: "text/plain;charset=utf-8" });
    saveDownloadFile(blob, `${baseName}${ext}`);

    downloaded = true;
    if (downloadTimer) clearTimeout(downloadTimer);
    downloadTimer = setTimeout(() => {
      downloaded = false;
    }, 1600);
  }
</script>

<svelte:head>
  <title>ElectroBlocks - Code</title>
</svelte:head>

<section class="code-shell" aria-label="Generated code viewer">
  <header class="code-toolbar">
    <div class="lang-toggle" role="tablist" aria-label="Code language">
      <button
        type="button"
        role="tab"
        aria-selected={isCpp}
        class={["lang-btn", { active: isCpp }]}
        onclick={() => (language = SUPPORTED_LANGUAGES.C)}
      >
        <Icon path={mdiCodeBraces} size={16} />
        <span>Arduino C++</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!isCpp}
        class={["lang-btn", { active: !isCpp }]}
        onclick={() => (language = SUPPORTED_LANGUAGES.PYTHON)}
      >
        <Icon path={mdiLanguagePython} size={16} />
        <span>Python</span>
      </button>
    </div>

    <div class="toolbar-actions">
      <div class="zoom-group" role="group" aria-label="Code font size">
        <button
          type="button"
          class="tool-icon-btn"
          title="Zoom out"
          aria-label="Decrease font size"
          disabled={fontSize <= MIN_FONT_SIZE}
          onclick={zoomOut}
        >
          <Icon path={mdiMinus} size={16} />
        </button>
        <button
          type="button"
          class="zoom-readout"
          title="Reset font size to 14px"
          aria-label="Reset font size"
          onclick={resetZoom}
        >
          {fontSize}px
        </button>
        <button
          type="button"
          class="tool-icon-btn"
          title="Zoom in"
          aria-label="Increase font size"
          disabled={fontSize >= MAX_FONT_SIZE}
          onclick={zoomIn}
        >
          <Icon path={mdiPlus} size={16} />
        </button>
      </div>

      <button
        type="button"
        class={["action-btn", { success: copied }]}
        title={copied ? "Copied to clipboard" : "Copy code"}
        onclick={copyCode}
      >
        <Icon path={copied ? mdiCheck : mdiContentCopy} size={16} />
        <span>{copied ? "Copied" : "Copy"}</span>
      </button>

      <button
        type="button"
        class={["action-btn", { success: downloaded }]}
        title={isCpp ? "Download Arduino sketch (.ino)" : "Download Python script (.py)"}
        onclick={downloadCode}
      >
        <Icon path={downloaded ? mdiCheck : mdiDownload} size={16} />
        <span>{downloaded ? "Saved" : isCpp ? ".ino" : ".py"}</span>
      </button>
    </div>
  </header>

  <div class="code-scroll">
    <div class="code-grid" style="--code-font-size: {fontSize}px;">
      <div class="line-numbers" aria-hidden="true">
        {#each lineNumbers as num (num)}
          <span>{num}</span>
        {/each}
      </div>
      <pre class="code-pre"><code class="hljs language-{hljsLanguage}">{@html highlightedCode}</code></pre>
    </div>
  </div>

  <footer class="code-footer">
    <span class="meta-item">
      {isCpp ? "Arduino C++" : "Python"} · {lineCount} {lineCount === 1 ? "line" : "lines"}
    </span>

    {#if libraries.length > 0}
      <div class="library-list" title="Arduino libraries required by this sketch">
        <span class="library-label">Libraries:</span>
        {#each libraries as lib}
          <span class="library-chip">{lib}</span>
        {/each}
      </div>
    {/if}
  </footer>
</section>

<style>
  .code-shell {
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    overflow: hidden;
    box-sizing: border-box;
  }

  .code-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .code-shell :global(button:active) {
    transform: none;
  }

  .code-shell :global(svg) {
    cursor: inherit;
  }

  .code-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    flex-wrap: wrap;
    padding: 0.6rem 0.9rem;
    background: #fafbff;
    border-bottom: 1px solid #e3e6f0;
    flex-shrink: 0;
  }

  .lang-toggle {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 3px;
    border-radius: 10px;
    background: #eef0f7;
    border: 1px solid #e3e6f0;
  }

  .lang-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 30px;
    padding: 0 0.7rem;
    border-radius: 7px;
    border: none;
    background: transparent;
    color: #525975;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
  }

  .lang-btn:hover {
    color: #16192c;
  }

  .lang-btn.active {
    background: #ffffff;
    color: #505bda;
    box-shadow: 0 1px 4px rgba(22, 25, 44, 0.08);
  }

  .toolbar-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .zoom-group {
    display: inline-flex;
    align-items: center;
    height: 32px;
    border-radius: 9px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    overflow: hidden;
  }

  .tool-icon-btn {
    width: 28px;
    height: 100%;
    border: none;
    background: transparent;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: background 0.14s ease, color 0.14s ease;
  }

  .tool-icon-btn:hover:not(:disabled) {
    background: #f2f4fc;
    color: #16192c;
  }

  .tool-icon-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .zoom-readout {
    height: 100%;
    padding: 0 0.45rem;
    border: none;
    border-left: 1px solid #eceef6;
    border-right: 1px solid #eceef6;
    background: transparent;
    color: #3a405a;
    font-family: menlo, inconsolata, monospace;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
  }

  .zoom-readout:hover {
    background: #f7f8fc;
    color: #505bda;
  }

  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 32px;
    padding: 0 0.72rem;
    border-radius: 9px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    color: #272d47;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 0.14s ease, color 0.14s ease, background 0.14s ease;
  }

  .action-btn:hover {
    border-color: #505bda;
    color: #505bda;
    background: #f5f6ff;
  }

  .action-btn.success {
    border-color: #bbf7d0;
    background: #ecfdf5;
    color: #15803d;
  }

  .code-scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
    background: #ffffff;
  }

  .code-grid {
    display: flex;
    align-items: stretch;
    min-height: 100%;
    min-width: max-content;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
    font-size: var(--code-font-size);
    line-height: 1.65;
  }

  .line-numbers {
    position: sticky;
    left: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    padding: 14px 12px 14px 14px;
    min-width: 2.6em;
    text-align: right;
    color: #9aa2bc;
    background: #f8f9fd;
    border-right: 1px solid #eaedf6;
    user-select: none;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .line-numbers span {
    display: block;
    font-size: inherit;
    line-height: inherit;
  }

  .code-pre {
    margin: 0;
    padding: 14px 18px;
    flex: 1;
    background: #ffffff;
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    white-space: pre;
    overflow: visible;
    tab-size: 2;
  }

  .code-pre :global(code.hljs) {
    display: block;
    margin: 0;
    padding: 0;
    background: transparent;
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    border-radius: 0;
    overflow-x: visible;
  }

  .code-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
    padding: 0.45rem 0.9rem;
    background: #f7f8fc;
    border-top: 1px solid #e3e6f0;
    font-size: 0.76rem;
    color: #525975;
    flex-shrink: 0;
  }

  .meta-item {
    font-weight: 700;
  }

  .library-list {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    flex-wrap: wrap;
  }

  .library-label {
    font-weight: 700;
    color: #646b88;
  }

  .library-chip {
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: #eef0ff;
    color: #505bda;
    font-weight: 700;
    font-size: 0.72rem;
  }
</style>
