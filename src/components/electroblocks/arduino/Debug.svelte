<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { mdiBugOutline, mdiPlay, mdiStop } from "@mdi/js";
  import Icon from "../../Icon.svelte";
  import arduinoStore, {
    PortState,
    portStateStoreSub,
    usbMessageStore,
  } from "../../../stores/arduino.store";
  import { rgbToHex } from "../../../core/blockly/helpers/color.helper";

  interface DebugVariable {
    name: string;
    type: string;
    value: string;
  }

  interface RgbColor {
    red: number;
    green: number;
    blue: number;
  }

  let variables = $state<DebugVariable[]>([]);
  let tempVariables: DebugVariable[] = [];
  let portStatus = $state<PortState>(PortState.CLOSE);
  let inDebugStatement = $state(false);
  let debugStart = $state(false);

  let disableDebugBtn = $derived(portStatus !== PortState.OPEN || !inDebugStatement);

  let debugStatus = $derived.by(() => {
    if (inDebugStatement && portStatus === PortState.OPEN) {
      return { label: "Paused at Breakpoint", tone: "paused" };
    }
    if (debugStart && portStatus === PortState.OPEN) {
      return { label: "Debugging Active", tone: "active" };
    }
    return { label: "Idle", tone: "idle" };
  });

  const unsubscribes: Array<() => void> = [];

  onMount(() => {
    unsubscribes.push(
      portStateStoreSub.subscribe((newPortStatus) => {
        portStatus = newPortStatus;
        if (portStatus === PortState.CLOSE) {
          debugStart = false;
          inDebugStatement = false;
        }
      })
    );

    unsubscribes.push(
      usbMessageStore.subscribe((message) => {
        if (!message) return;

        if (message.message.includes("START_DEBUG")) {
          debugStart = true;
        }

        if (message.type === "Computer") {
          return;
        }

        if (message.message.includes("DEBUG_BLOCK_")) {
          variables = [...tempVariables];
          tempVariables = [];
          inDebugStatement = true;
          return;
        }

        if (!message.message.includes("**(|)")) {
          return;
        }

        const [name = "", type = "", value = ""] = message.message
          .replace("**(|)", "")
          .split("_|_");

        if (!name) return;

        const varIndex = tempVariables.findIndex((v) => v.name === name);
        if (varIndex > -1) {
          tempVariables[varIndex] = { name, type, value };
          return;
        }
        tempVariables.push({ name, type, value });
      })
    );
  });

  onDestroy(() => {
    unsubscribes.forEach((unsub) => unsub());
  });

  function parseRgb(colorString: string): RgbColor {
    const [red = 0, green = 0, blue = 0] = colorString
      .replace("{", "")
      .replace("}", "")
      .split("-")
      .map((part) => Number.parseInt(part, 10) || 0);
    return { red, green, blue };
  }

  function colorValueString(colorString: string): string {
    const { red, green, blue } = parseRgb(colorString);
    return `rgb(${red}, ${green}, ${blue})`;
  }

  function colorValueHex(colorString: string): string {
    return rgbToHex(parseRgb(colorString));
  }

  function parseColorList(colorListString: string): RgbColor[] {
    const cleaned = colorListString.replace("[", "").replace("]", "").trim();
    if (!cleaned) return [];
    return cleaned.split(",").map((item) => parseRgb(item));
  }

  function continueDebug() {
    if (inDebugStatement && portStatus === PortState.OPEN) {
      arduinoStore.sendMessage("continue_debug");
      inDebugStatement = false;
    }
  }

  function stopDebug() {
    if (inDebugStatement && portStatus === PortState.OPEN) {
      arduinoStore.sendMessage("stop_debug");
      inDebugStatement = false;
    }
  }
</script>

<div class="debug-shell">
  <header class="debug-header">
    <div class="debug-title-group">
      <span class={["bug-icon", { active: debugStart }]}>
        <Icon path={mdiBugOutline} size={18} />
      </span>
      <h3>Live Debugger</h3>
      <span class={["debug-pill", debugStatus.tone]}>{debugStatus.label}</span>
    </div>

    <div class="debug-controls">
      <button
        type="button"
        class="debug-btn continue"
        disabled={disableDebugBtn}
        title="Continue execution"
        onclick={continueDebug}
      >
        <Icon path={mdiPlay} size={16} />
        <span>Continue</span>
      </button>
      <button
        type="button"
        class="debug-btn stop"
        disabled={disableDebugBtn}
        title="Stop debugging"
        onclick={stopDebug}
      >
        <Icon path={mdiStop} size={16} />
        <span>Stop</span>
      </button>
    </div>
  </header>

  <div class="table-wrap">
    {#if variables.length === 0}
      <div class="empty-debug">
        No debug variables captured yet. Add a Debug block to your program and connect your Arduino
        to inspect live variable values here.
      </div>
    {:else}
      <table class="variable-table">
        <thead>
          <tr>
            <th>Variable</th>
            <th>Type</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {#each variables as variable (variable.name)}
            <tr>
              <td class="var-name">{variable.name}</td>
              <td><span class="type-chip">{variable.type}</span></td>
              <td class="var-value">
                {#if variable.type === "Colour"}
                  <span class="color-value-row">
                    <span
                      class="color-dot"
                      style="background-color: {colorValueHex(variable.value)};"
                    ></span>
                    <span>{colorValueString(variable.value)}</span>
                  </span>
                {:else if variable.type === "List Colour"}
                  <span class="color-list-row">
                    {#each parseColorList(variable.value) as colorValue, index (index)}
                      <span
                        class="color-list-chip"
                        style="background-color: {rgbToHex(colorValue)};"
                        title={`rgb(${colorValue.red}, ${colorValue.green}, ${colorValue.blue})`}
                      >
                        {index + 1}
                      </span>
                    {/each}
                  </span>
                {:else}
                  {variable.value}
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</div>

<style>
  .debug-shell {
    width: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    box-sizing: border-box;
  }

  .debug-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .debug-shell :global(button:active) {
    transform: none;
  }

  .debug-shell :global(svg) {
    cursor: inherit;
  }

  .debug-header {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    flex-wrap: wrap;
    padding: 0.55rem 0.9rem;
    background: #fafbff;
    border-bottom: 1px solid #e3e6f0;
  }

  .debug-title-group {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .bug-icon {
    display: inline-flex;
    align-items: center;
    color: #6b728e;
  }

  .bug-icon.active {
    color: #15803d;
  }

  .debug-header h3 {
    margin: 0;
    font-size: 0.9rem;
    font-weight: 800;
    color: #16192c;
  }

  .debug-pill {
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 700;
  }

  .debug-pill.idle {
    background: #f1f3fa;
    color: #646b88;
  }

  .debug-pill.active {
    background: #ecfdf5;
    color: #15803d;
  }

  .debug-pill.paused {
    background: #fffbeb;
    color: #b45309;
  }

  .debug-controls {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .debug-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    height: 30px;
    padding: 0 0.65rem;
    border-radius: 8px;
    border: 1px solid transparent;
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .debug-btn.continue {
    background: #ecfdf5;
    border-color: #bbf7d0;
    color: #15803d;
  }

  .debug-btn.continue:hover:not(:disabled) {
    background: #dcfce7;
  }

  .debug-btn.stop {
    background: #fef2f2;
    border-color: #fecaca;
    color: #b91c1c;
  }

  .debug-btn.stop:hover:not(:disabled) {
    background: #fee2e2;
  }

  .debug-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .table-wrap {
    padding: 0.75rem 0.9rem 1rem;
    overflow-x: auto;
  }

  .empty-debug {
    padding: 0.9rem 1rem;
    border-radius: 10px;
    background: #f7f8fc;
    border: 1px dashed #d8ddef;
    font-size: 0.82rem;
    line-height: 1.5;
    color: #646b88;
    text-align: center;
  }

  .variable-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.84rem;
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid #e3e6f0;
  }

  .variable-table th {
    text-align: left;
    padding: 0.55rem 0.75rem;
    background: #f3f5fc;
    color: #3a405a;
    font-size: 0.76rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid #e3e6f0;
  }

  .variable-table td {
    padding: 0.55rem 0.75rem;
    border-bottom: 1px solid #eef0f7;
    color: #16192c;
    background: #ffffff;
  }

  .variable-table tbody tr:last-child td {
    border-bottom: none;
  }

  .variable-table tbody tr:hover td {
    background: #f9faff;
  }

  .var-name {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-weight: 700;
  }

  .type-chip {
    display: inline-block;
    padding: 0.12rem 0.5rem;
    border-radius: 999px;
    background: #eef0ff;
    color: #505bda;
    font-size: 0.73rem;
    font-weight: 700;
  }

  .var-value {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-weight: 600;
  }

  .color-value-row {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
  }

  .color-dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1px solid rgba(22, 25, 44, 0.2);
    flex-shrink: 0;
  }

  .color-list-row {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    flex-wrap: wrap;
  }

  .color-list-chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 0.35rem;
    border-radius: 6px;
    color: #ffffff;
    font-size: 0.72rem;
    font-weight: 700;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(22, 25, 44, 0.18);
  }
</style>
