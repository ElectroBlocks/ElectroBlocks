<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import * as Blockly from "blockly";
  import _ from "lodash";
  import {
    mdiAlertCircleOutline,
    mdiCheck,
    mdiCheckCircleOutline,
    mdiContentSaveOutline,
    mdiLoading,
    mdiRestore,
  } from "@mdi/js";
  import Icon from "../../../components/Icon.svelte";
  import { defaultSetting } from "../../../firebase/model";
  import type { Settings } from "../../../firebase/model";
  import { fbSaveSettings } from "../../../firebase/db";
  import authStore from "../../../stores/auth.store";
  import settingsStore from "../../../stores/settings.store";
  import { MicroControllerType } from "../../../core/microcontroller/microcontroller";
  import { ledColors } from "../../../blocks/led/virtual-circuit";
  import { createFrames } from "../../../core/blockly/registerEvents";
  import { getBlockByType } from "../../../core/blockly/helpers/block.helper";

  let uid = $state<string | null>(null);
  let settings = $state<Settings | null>(null);
  let previousSettings = $state<Settings | null>(null);
  let saving = $state(false);
  let saveMessage = $state<string | null>(null);
  let errorMessage = $state<string | null>(null);

  const unsubscribes: Array<() => void> = [];

  onMount(() => {
    unsubscribes.push(
      settingsStore.subscribe((newSettings) => {
        if (newSettings) {
          settings = { ...newSettings };
        }
      })
    );

    unsubscribes.push(
      authStore.subscribe((auth) => {
        uid = auth.uid ?? null;
      })
    );
  });

  onDestroy(() => {
    unsubscribes.forEach((unsub) => unsub());
  });

  function selectLedColor(color: string) {
    if (!settings) return;
    settings.ledColor = color;
  }

  function needsDarkCheck(color: string): boolean {
    return color === "white" || color === "yellow";
  }

  async function onSaveSettings(event: SubmitEvent) {
    event.preventDefault();
    if (!settings) return;
    await saveSettings(
      {
        ...settings,
        maxTimePerMove: Math.max(1, Number(settings.maxTimePerMove) || defaultSetting.maxTimePerMove),
      },
      "Settings saved successfully."
    );
  }

  async function onReset() {
    const resetCopy: Settings = { ...defaultSetting };
    settings = resetCopy;
    await saveSettings(resetCopy, "Settings reset to defaults.");
  }

  async function saveSettings(nextSettings: Settings, successText: string) {
    if (saving) return;

    saveMessage = null;
    errorMessage = null;

    if (_.isEqual(previousSettings, nextSettings)) {
      saveMessage = successText;
      return;
    }

    saving = true;
    try {
      if (uid) {
        await fbSaveSettings(uid, nextSettings);
      }

      settingsStore.set({ ...nextSettings });
      previousSettings = { ...nextSettings };
      saveMessage = successText;

      const loopBlock = getBlockByType("arduino_loop");
      if (loopBlock) {
        createFrames({
          type: Blockly.Events.MOVE,
          blockId: loopBlock.id,
        });
      }
    } catch {
      errorMessage = "Unable to save your settings right now. Please try again shortly.";
    } finally {
      saving = false;
    }
  }
</script>

<svelte:head>
  <title>ElectroBlocks - Virtual Circuit Settings</title>
</svelte:head>

<div class="circuit-settings">
  {#if settings}
    <form class="settings-card" onsubmit={onSaveSettings}>
      <div class="card-section">
        <h3>Hardware &amp; Simulation</h3>

        <div class="field-group">
          <label for="boardType">Microcontroller Board</label>
          <select id="boardType" bind:value={settings.boardType} disabled={saving}>
            <option value={MicroControllerType.ARDUINO_UNO}>Arduino Uno</option>
            <option value={MicroControllerType.ARDUINO_MEGA}>Arduino Mega</option>
          </select>
        </div>

        <div class="field-group">
          <label for="max-time-per-move">Milliseconds Per Move</label>
          <input
            id="max-time-per-move"
            type="number"
            min="1"
            step="1"
            bind:value={settings.maxTimePerMove}
            disabled={saving}
          />
          <span class="field-hint">Controls playback speed between simulated steps.</span>
        </div>
      </div>

      <div class="section-divider" aria-hidden="true"></div>

      <div class="card-section">
        <h3>Appearance</h3>

        <label class="toggle-row" for="custom-led-toggle">
          <div>
            <span class="toggle-title">Custom LED Color</span>
            <span class="field-hint">Override the default color used for simulated LEDs.</span>
          </div>
          <span class="switch-wrap">
            <input
              id="custom-led-toggle"
              type="checkbox"
              bind:checked={settings.customLedColor}
              disabled={saving}
            />
            <span class="switch-track" aria-hidden="true"></span>
          </span>
        </label>

        {#if settings.customLedColor}
          <div class="swatch-grid" role="radiogroup" aria-label="Choose custom LED color">
            {#each ledColors as color (color)}
              <button
                type="button"
                id={color}
                data-color={color}
                role="radio"
                aria-checked={settings.ledColor === color}
                aria-label={`${color} LED color`}
                title={color}
                class={[
                  "color-swatch",
                  {
                    selected: settings.ledColor === color,
                    light: needsDarkCheck(color),
                  },
                ]}
                style="background-color: {color};"
                onclick={() => selectLedColor(color)}
              >
                {#if settings.ledColor === color}
                  <Icon
                    path={mdiCheck}
                    size={16}
                    color={needsDarkCheck(color) ? "#16192c" : "#ffffff"}
                  />
                {/if}
              </button>
            {/each}
          </div>
        {/if}

        <div class="color-pickers-grid">
          <div class="field-group">
            <label for="touch-skin-color">Touch Sensor Finger Color</label>
            <div class="color-input-box">
              <input
                id="touch-skin-color"
                type="color"
                bind:value={settings.touchSkinColor}
                disabled={saving}
              />
              <span class="color-hex">{settings.touchSkinColor}</span>
            </div>
          </div>

          <div class="field-group">
            <label for="background-color">Simulator Background</label>
            <div class="color-input-box">
              <input
                id="background-color"
                type="color"
                bind:value={settings.backgroundColor}
                disabled={saving}
              />
              <span class="color-hex">{settings.backgroundColor}</span>
            </div>
          </div>
        </div>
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

      <div class="form-actions">
        <button type="submit" class="btn-save" disabled={saving}>
          <Icon
            path={saving ? mdiLoading : mdiContentSaveOutline}
            size={17}
            spinning={saving}
          />
          <span>{saving ? "Saving..." : "Save Preferences"}</span>
        </button>

        <button type="button" class="btn-reset" disabled={saving} onclick={onReset}>
          <Icon path={mdiRestore} size={17} />
          <span>Reset Defaults</span>
        </button>
      </div>
    </form>
  {/if}
</div>

<style>
  .circuit-settings {
    padding-bottom: 1rem;
  }

  .circuit-settings :global(button) {
    float: none;
    margin-left: 0;
  }

  .circuit-settings :global(button:active) {
    transform: none;
  }

  .circuit-settings :global(svg) {
    cursor: inherit;
  }

  .settings-card {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    padding: 1.25rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
  }

  .card-section {
    display: flex;
    flex-direction: column;
    gap: 0.95rem;
  }

  .card-section h3 {
    margin: 0;
    font-size: 0.95rem;
    font-weight: 800;
    color: #16192c;
  }

  .section-divider {
    height: 1px;
    background: #eef0f7;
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

  .field-group select,
  .field-group input[type="number"] {
    width: 100%;
    padding: 0.62rem 0.8rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    font-family: inherit;
    font-size: 0.9rem;
    color: #16192c;
    background: #ffffff;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .field-group select:focus,
  .field-group input[type="number"]:focus {
    outline: none;
    border-color: #505bda;
    box-shadow: 0 0 0 3px rgba(80, 91, 218, 0.14);
  }

  .field-hint {
    display: block;
    font-size: 0.78rem;
    color: #6b728e;
    line-height: 1.4;
  }

  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 0.9rem;
    border-radius: 11px;
    background: #f7f8fc;
    border: 1px solid #e6e9f4;
    cursor: pointer;
  }

  .toggle-title {
    display: block;
    font-size: 0.86rem;
    font-weight: 700;
    color: #16192c;
  }

  .switch-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .switch-wrap input {
    position: absolute;
    opacity: 0;
    width: 42px;
    height: 24px;
    margin: 0;
    cursor: pointer;
  }

  .switch-track {
    width: 42px;
    height: 24px;
    border-radius: 999px;
    background: #cfd5e6;
    position: relative;
    transition: background 0.16s ease;
  }

  .switch-track::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 4px rgba(22, 25, 44, 0.22);
    transition: transform 0.16s ease;
  }

  .switch-wrap input:checked + .switch-track {
    background: #505bda;
  }

  .switch-wrap input:checked + .switch-track::after {
    transform: translateX(18px);
  }

  .switch-wrap input:focus-visible + .switch-track {
    outline: 2px solid #505bda;
    outline-offset: 2px;
  }

  .swatch-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.55rem;
    padding: 0.25rem 0;
  }

  .color-swatch {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 2px solid transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: transform 0.14s ease, box-shadow 0.14s ease;
  }

  .color-swatch.light {
    border-color: #cfd5ec;
  }

  .color-swatch:hover {
    transform: scale(1.08);
  }

  .color-swatch.selected {
    box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #505bda;
  }

  .color-pickers-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 0.85rem;
  }

  .color-input-box {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.4rem 0.65rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    background: #ffffff;
  }

  .color-input-box input[type="color"] {
    width: 32px;
    height: 28px;
    border: none;
    background: transparent;
    padding: 0;
    cursor: pointer;
  }

  .color-hex {
    font-family: menlo, inconsolata, monospace;
    font-size: 0.82rem;
    font-weight: 600;
    color: #3a405a;
    text-transform: uppercase;
  }

  .feedback {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.7rem 0.9rem;
    border-radius: 10px;
    font-size: 0.86rem;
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

  .form-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .btn-save {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.64rem 1.15rem;
    border-radius: 10px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.88rem;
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

  .btn-reset {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.62rem 1rem;
    border-radius: 10px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    color: #3a405a;
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .btn-reset:hover:not(:disabled) {
    border-color: #b45309;
    color: #b45309;
    background: #fffbeb;
  }

  .btn-reset:disabled {
    opacity: 0.65;
    cursor: wait;
  }
</style>
