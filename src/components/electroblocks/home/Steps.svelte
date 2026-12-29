<script lang="ts">
  import { onDestroy, onMount, tick } from "svelte";
  import { mdiFormatListNumbered, mdiRepeat } from "@mdi/js";
  import Icon from "../../Icon.svelte";
  import frameStore, { isContinousModeStore } from "../../../stores/frame.store";
  import currentStepStore from "../../../stores/currentStep.store";
  import currentFrameStore from "../../../stores/currentFrame.store";
  import type { ArduinoFrame } from "../../../core/frames/arduino.frame";

  let stepContainer = $state<HTMLElement | null>(null);
  let frames = $state<ArduinoFrame[]>([]);
  let unsubFrames: (() => void) | null = null;

  onMount(() => {
    unsubFrames = frameStore.subscribe((frameContainer) => {
      frames = frameContainer.frames ?? [];
    });
  });

  onDestroy(() => {
    unsubFrames?.();
  });

  $effect(() => {
    const activeIndex = $currentStepStore;
    const isContinuous = $isContinousModeStore;
    if (isContinuous || !stepContainer || frames.length === 0) return;

    // Trigger scroll when step index or frame list updates.
    void activeIndex;
    tick().then(() => {
      const activeStep = stepContainer?.querySelector<HTMLElement>(".step-item.current");
      activeStep?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  });

  function selectStep(index: number) {
    const frame = frames[index];
    if (!frame) return;
    currentFrameStore.set(frame);
    currentStepStore.set(index);
  }
</script>

<div bind:this={stepContainer} id="steps" class="steps-shell">
  <header class="steps-header">
    <div class="steps-title">
      <Icon path={mdiFormatListNumbered} size={17} />
      <span>Execution Steps</span>
    </div>
    <span class={["steps-badge", { continuous: $isContinousModeStore }]}>
      {#if $isContinousModeStore}
        Continuous Mode
      {:else if frames.length === 0}
        0 steps
      {:else}
        Step {Math.min($currentStepStore + 1, frames.length)} of {frames.length}
      {/if}
    </span>
  </header>

  <div class="steps-content">
    {#if $isContinousModeStore}
      <div class="steps-empty">
        <span class="empty-icon continuous">
          <Icon path={mdiRepeat} size={20} />
        </span>
        <div>
          <strong>Continuous loop mode is active</strong>
          <p>Turn off the repeat button in the player bar above to inspect individual steps.</p>
        </div>
      </div>
    {:else if frames.length === 0}
      <div class="steps-empty">
        <div>
          <strong>No simulation steps yet</strong>
          <p>Add blocks to your workspace to step through your circuit frame by frame.</p>
        </div>
      </div>
    {:else}
      <ol class="steps-list">
        {#each frames as frame, i (i)}
          <li>
            <button
              type="button"
              data-step={i}
              class={["step-item", { current: i === $currentStepStore }]}
              aria-current={i === $currentStepStore ? "step" : undefined}
              onclick={() => selectStep(i)}
            >
              <span class="step-num">{i + 1}</span>
              <span class="step-text">{frame.explanation}</span>
            </button>
          </li>
        {/each}
      </ol>
    {/if}
  </div>
</div>

<style>
  .steps-shell {
    width: 100%;
    min-height: 100%;
    background: #ffffff;
    color: #16192c;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
  }

  .steps-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .steps-shell :global(button:active) {
    transform: none;
  }

  .steps-shell :global(svg) {
    cursor: inherit;
  }

  .steps-header {
    position: sticky;
    top: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    padding: 0.5rem 0.9rem;
    background: #fafbff;
    border-bottom: 1px solid #e3e6f0;
  }

  .steps-title {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.84rem;
    font-weight: 800;
    color: #16192c;
  }

  .steps-title :global(svg) {
    color: #505bda;
  }

  .steps-badge {
    padding: 0.16rem 0.55rem;
    border-radius: 999px;
    background: #eef0ff;
    color: #505bda;
    font-size: 0.72rem;
    font-weight: 700;
    white-space: nowrap;
  }

  .steps-badge.continuous {
    background: #f3ecfa;
    color: #8f4cb8;
  }

  .steps-content {
    padding: 0.65rem 0.8rem 1rem;
  }

  .steps-empty {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.9rem 1rem;
    border-radius: 11px;
    background: #f7f8fc;
    border: 1px dashed #d8ddef;
  }

  .empty-icon {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .empty-icon.continuous {
    background: #f3ecfa;
    color: #8f4cb8;
  }

  .steps-empty strong {
    display: block;
    font-size: 0.85rem;
    font-weight: 700;
    color: #16192c;
    margin-bottom: 0.1rem;
  }

  .steps-empty p {
    margin: 0;
    font-size: 0.8rem;
    line-height: 1.45;
    color: #646b88;
  }

  .steps-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .step-item {
    width: 100%;
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    padding: 0.5rem 0.7rem;
    border-radius: 9px;
    border: 1px solid transparent;
    border-left: 3px solid transparent;
    background: transparent;
    color: #272d47;
    font-size: 0.84rem;
    line-height: 1.45;
    text-align: left;
    cursor: pointer;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
  }

  .step-item:hover {
    background: #f5f6fc;
  }

  .step-item.current {
    background: #eef0ff;
    border-color: #d6dbfa;
    border-left-color: #505bda;
    color: #16192c;
    font-weight: 600;
  }

  .step-num {
    min-width: 24px;
    height: 22px;
    padding: 0 0.35rem;
    border-radius: 6px;
    background: #f1f3fa;
    color: #525975;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.73rem;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }

  .step-item.current .step-num {
    background: #505bda;
    color: #ffffff;
  }

  .step-text {
    flex: 1;
    min-width: 0;
    word-break: break-word;
  }
</style>
