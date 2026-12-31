<script lang="ts">
  import { onDestroy } from "svelte";
  import * as Blockly from "blockly";

  import frameStore, {
    isContinousModeStore,
  } from "../../../stores/frame.store";
  import currentFrameStore from "../../../stores/currentFrame.store";
  import currentStepStore, {
    manualStepSelectionStore,
  } from "../../../stores/currentStep.store";
  import settingStore from "../../../stores/settings.store";
  import { onConfirm, onErrorMessage, onSuccess } from "../../../help/alerts";
  import {
    getAllBlocks,
    getBlockByType,
  } from "../../../core/blockly/helpers/block.helper";
  import is_browser from "../../../helpers/is_browser";
  import type { ArduinoFrame } from "../../../core/frames/arduino.frame";
  import { tooltip } from "../../../helpers/tooltip.action";
  import arduinoStore, {
    getFeatures,
    PortState,
    portStateStoreSub,
    restartArduino,
    setupComponents,
    SimulatorMode,
    simulatorStore,
    updateComponents,
  } from "../../../stores/arduino.store";
  import Icon from "../../Icon.svelte";
  import {
    mdiAlertOutline,
    mdiEjectOutline,
    mdiFlash,
    mdiLoading,
    mdiPlay,
    mdiRepeat,
    mdiSkipNext,
    mdiSkipPrevious,
    mdiStop,
    mdiUpload,
  } from "@mdi/js";
  import {
    generateNewFramesWithLoop,
    generateNextFrame as createGenerator,
  } from "../../../core/frames/event-to-frame.factory";
  import { getAllVariables } from "../../../core/blockly/helpers/variable.helper";
  import { transformBlock } from "../../../core/blockly/transformers/block.transformer";
  import { transformVariable } from "../../../core/blockly/transformers/variables.transformer";
  import { MicroControllerType } from "../../../core/microcontroller/microcontroller";
  import codeStore from "../../../stores/code.store";
  import { createFrames } from "../../../core/blockly/registerEvents";
  import { get } from "svelte/store";

  const playerTooltips = {
    position: "top",
    align: "center",
    animation: "slide",
    theme: "player-tooltips",
  };
  let runId = 0; // cancellation token
  let frames: ArduinoFrame[] = [];
  let frameNumber = 0;
  let playing = false;
  let speedDivisor = 1;
  let maxTimePerStep = 1000;
  let isContinuous = false;
  let syncingStepFromPlayer = false;
  $: isContinousModeStore.set(isContinuous);

  // Live Player
  let generator;
  let isPlayingLive = false;
  let frameCount = 0;
  let liveRunId = 0;
  let successfullyCompiledInLiveMode = false;
  let hasUploadedFirmware = false;
  let isInStoppedMode = true;

  const unsubscribes = [];

  $: disablePlayer = frames.length === 0;
  $: canUploadFirmware =
    $simulatorStore == SimulatorMode.LIVE && successfullyCompiledInLiveMode;
  $: scrubProgress =
    frames.length > 1
      ? Math.min(100, Math.max(0, (frameNumber / (frames.length - 1)) * 100))
      : 0;

  function syncStepStore(stepIndex: number) {
    syncingStepFromPlayer = true;
    try {
      currentStepStore.set(stepIndex);
    } finally {
      syncingStepFromPlayer = false;
    }
  }

  let initializedManualSelection = false;

  unsubscribes.push(
    currentStepStore.subscribe((state) => {
      frameNumber = state;
      if (!syncingStepFromPlayer && playing) {
        stopVirtualPlayback();
      }
    }),
    manualStepSelectionStore.subscribe(() => {
      if (!initializedManualSelection) {
        initializedManualSelection = true;
        return;
      }
      if (playing) {
        stopVirtualPlayback();
      }
    }),
  );

  async function exitLiveMode() {
    simulatorStore.set(SimulatorMode.VIRTUAL);
    onStopButton();
    await resetPlayer();
  }

  async function uploadCode() {
    try {
      await arduinoStore.uploadCode(
        $settingStore.boardType,
        $codeStore.cLang,
        $codeStore.imports,
      );
      onSuccess("Coding Uploaded!!");
      // We want to enable usb messages
      simulatorStore.set(SimulatorMode.VIRTUAL);
    } catch (error) {
      if (error.message.includes("No port selected by the user.")) {
        onErrorMessage(
          "Please try again and select a usb port if you wish to go live.",
          error,
        );
        return;
      }
      onErrorMessage("Error uploading code", error);
    }
  }

  function goToLiveMode() {
    simulatorStore.set(SimulatorMode.LIVE);
  }

  async function uploadFirmwareForLiveMode() {
    try {
      var result = await onConfirm(`🚀 Start Live Mode?
Your program will run and can talk to your Arduino.
You'll see messages and results on this page.`);
      if (!result) {
        simulatorStore.set(SimulatorMode.VIRTUAL);
        return;
      }
      const whatHappenned = await arduinoStore.connectWithAndUploadFirmware(
        $settingStore.boardType,
        $codeStore.enableFlags,
      );
      if (whatHappenned == "full upload") {
        onSuccess("Firmware was successfully loaded!");
      }

      hasUploadedFirmware = true;
    } catch (error) {
      if (error.message.includes("No port selected by the user.")) {
        onErrorMessage(
          "Please try again and select a usb port if you wish to go live.",
          error,
          "",
        );
        return;
      }
      onErrorMessage("Error flashing firmware please try again.", error, "");
    }
  }

  unsubscribes.push(
    frameStore.subscribe(async (frameContainer) => {
      if ($simulatorStore != SimulatorMode.LIVE) {
        return;
      }
      isPlayingLive = false;
      // Reseting the frames back to zero.
      frames = frameContainer.frames;
      currentFrameStore.set(frames[0]);
      // Needs to be reset so it triggers a new generator
      frameCount = 0;
      if (!hasUploadedFirmware) return;
      const commandString = await getFeatures();
      const isReadyWithoutCompiling =
        $codeStore.enableFlags.filter((flag) => !commandString.includes(flag))
          .length == 0;
      if (isReadyWithoutCompiling && !isInStoppedMode) {
        await restartArduino();
        await wait(500);
        await onPlayButton();
        return;
      }
      if (isReadyWithoutCompiling) {
        return;
      }
      await onConfirm(
        "Please click on 'Start Live Mode' to recompile the firmware for your new code.",
      );
      hasUploadedFirmware = false; // this means it's not ready to run on the live mode.
    }),
    frameStore.subscribe(async (frameContainer) => {
      if ($simulatorStore == SimulatorMode.LIVE) {
        return;
      }
      await resetPlayer();
    }),
    simulatorStore.subscribe(async (mode) => {
      const loopBlock = getBlockByType("arduino_loop");
      if (!loopBlock) return false;
      if (mode == SimulatorMode.VIRTUAL) {
        hasUploadedFirmware = false;
        // should regenerate if it's only a live coding issue.
        await createFrames({
          type: Blockly.Events.MOVE,
          blockId: loopBlock.id,
        });
        return;
      }
      successfullyCompiledInLiveMode = await createFrames({
        type: Blockly.Events.MOVE,
        blockId: loopBlock.id,
      });
      if (!successfullyCompiledInLiveMode && mode == SimulatorMode.LIVE) {
        onErrorMessage(
          "Your program isn’t ready to run yet.\nLook for blocks with a ⚠️ symbol.",
          {},
          "Can’t start Live mode",
        );
      }
    }),
  );

  unsubscribes.push(
    settingStore.subscribe((newSettings) => {
      maxTimePerStep = newSettings.maxTimePerMove;
    }),
  );

  function setCurrentFrame(nextFrameNumber: number) {
    currentFrameStore.set(frames[nextFrameNumber]);
    syncStepStore(nextFrameNumber);
  }

  const createBlocklyEvent = (blockId) => {
    return {
      blockId: blockId,
      blocks: getAllBlocks().map(transformBlock),
      variables: getAllVariables().map(transformVariable),
      type: "move",
      microController: MicroControllerType.ARDUINO_UNO,
    };
  };

  async function playLive(justNext = false, myRun = liveRunId) {
    try {
      if (
        (!isPlayingLive && !justNext) ||
        $portStateStoreSub != PortState.OPEN
      ) {
        return;
      }
      if ($frameStore.frames.length == 0) {
        onConfirm("Put blocks into the setup block to get started");
        onStopButton();
        return;
      }
      while ($portStateStoreSub == PortState.OPEN && myRun == liveRunId) {
        if (!justNext && !isPlayingLive) {
          return;
        }

        if (frameCount == 0) {
          var event = createBlocklyEvent(getBlockByType("arduino_loop").id);
          generator = createGenerator(event);
          await restartArduino();
          let setupFrameCommands =
            $frameStore.frames[$frameStore.frames.length - 1];
          // We need to register all the sensors before we start generating new frames
          await setupComponents(setupFrameCommands);
        }

        let frame = (await generator.next()).value;
        if (!frame) {
          onStopButton();
          return;
        }

        frameCount += 1;
        currentFrameStore.set(frame);
        await updateComponents(frame);
        await wait(frame.delay);
        await wait(100); // We don't want to blast the usb it will error out.

        if (justNext || myRun != liveRunId || !isPlayingLive) {
          return;
        }
      }
    } catch (error) {
      onStopButton();
      onErrorMessage(
        "There was an error running the code, please download, refresh and try again.",
        error,
      );
    }
  }
  async function nextFrame() {
    isPlayingLive = false;
    isInStoppedMode = true;
    const myRun = ++liveRunId;
    await playLive(true, myRun);
  }
  async function onPlayButton() {
    try {
      if (!arduinoStore.isConnected() || isPlayingLive) return;
      isPlayingLive = true;
      isInStoppedMode = false;
      const myRun = ++liveRunId;
      await playLive(false, myRun);
    } catch (error) {
      onErrorMessage(
        "There was an error running the code, please download, refresh and try again.",
        error,
      );
    }
  }

  function onStopButton() {
    isPlayingLive = false;
    isInStoppedMode = true;
    liveRunId += 1;
    frameCount = 0;
    currentFrameStore.set($frameStore.frames[$frameStore.frames.length - 1]);
  }

  async function play() {
    // Toggle play/stop
    if (playing) {
      stopVirtualPlayback();
      return;
    }

    if (frames.length === 0) return;

    playing = true;
    const myRun = ++runId;

    try {
      // If starting at end (or invalid index), restart from the beginning
      if (isLastFrame() || frameNumber < 0) {
        frameNumber = 0;
      }

      await playLoop(myRun);
    } catch (e) {
      onErrorMessage("Please refresh your browser and try again.", e);
    } finally {
      // Only the active run is allowed to finalize state
      if (runId === myRun) {
        playing = false;
      }
    }
  }

  function stopVirtualPlayback() {
    playing = false;
    runId++; // cancels any in-flight loop
  }

  async function playLoop(myRun: number) {
    while (playing && runId === myRun) {
      // Safety: if frames changed underneath us
      if (frames.length === 0) {
        stopVirtualPlayback();
        return;
      }

      // Clamp frameNumber
      if (frameNumber < 0) frameNumber = 0;
      if (frameNumber >= frames.length) frameNumber = frames.length - 1;

      // Render the current frame deterministically here (don’t rely on $: setCurrentFrame)
      const frame = frames[frameNumber];
      if (!frame) {
        // frames changed underneath us or bad index
        stopVirtualPlayback();
        await resetPlayer();
        return;
      }

      currentFrameStore.set(frame);
      syncStepStore(frameNumber);

      // Wait according to the frame
      const delay = frame?.delay ?? 0;

      if (delay > 0) {
        await wait(delay);
      }
      await moveWait();

      // If we got stopped during awaits, exit cleanly
      if (!playing || runId !== myRun) return;

      // End-of-loop handling before moving past the last frame
      if (frameNumber >= frames.length - 1) {
        if (!isContinuous) {
          await wait(1000);
          if (!playing || runId !== myRun) return;
          // resetPlayer() resets playing, isContinuous, frameNumber, and step stores
          await resetPlayer();
          return;
        }

        // Continuous: generate the next loop’s frames from the last rendered frame
        // Note: $currentFrameStore should still be "frame" here (the last shown frame)
        const newFrames = generateNewFramesWithLoop($currentFrameStore);

        // If generation fails or returns nothing, stop safely
        if (!newFrames || newFrames.length === 0) {
          stopVirtualPlayback();
          await resetPlayer();
          return;
        }

        frames = newFrames;
        frameNumber = 0;

        // Optional: tiny pause between loops (keeps it readable)
        await wait(50);
        continue;
      }

      // Advance
      frameNumber += 1;
    }
  }

  async function resetPlayer() {
    try {
      stopVirtualPlayback(); // cancels any in-flight loop safely
      frames = get(frameStore).frames;
      frameNumber = 0;
      isContinuous = false;
      isContinousModeStore.set(false);
      currentFrameStore.set(frames[frameNumber]);
      syncStepStore(frameNumber);
      getAllBlocks().forEach((b) => b.unselect());
    } catch (e) {
      onErrorMessage("Please refresh your browser and try again.", e);
    }
  }

  function moveSlider() {
    stopVirtualPlayback();
    setCurrentFrame(frameNumber);
  }

  function prev() {
    stopVirtualPlayback();
    if (frameNumber <= 0) {
      return;
    }
    frameNumber -= 1;
    setCurrentFrame(frameNumber);
  }

  function next() {
    stopVirtualPlayback();
    if (isLastFrame()) {
      return;
    }

    frameNumber += 1;
    setCurrentFrame(frameNumber);
  }

  function isLastFrame() {
    return frameNumber >= frames.length - 1;
  }

  function moveWait() {
    return new Promise((resolve) =>
      setTimeout(resolve, maxTimePerStep / speedDivisor),
    );
  }

  function wait(msTime) {
    return new Promise((resolve) => setTimeout(resolve, msTime));
  }

  onDestroy(() => {
    unsubscribes.forEach((unSubFunc) => {
      unSubFunc();
    });
    if (is_browser()) {
      isPlayingLive = false;
      isInStoppedMode = true;
      liveRunId += 1;
      frameCount = 0;
      void resetPlayer();
    }
  });
</script>

<div class="player-shell">
  {#if $portStateStoreSub != PortState.CONNECTING && $simulatorStore == SimulatorMode.VIRTUAL}
    {#if !isContinuous}
      <div id="slide-container" class="scrubber-row">
        <input
          on:input={moveSlider}
          on:change={moveSlider}
          type="range"
          min="0"
          disabled={frames.length === 0 || playing || isContinuous}
          bind:value={frameNumber}
          max={frames.length === 0 ? 0 : frames.length - 1}
          style="--scrub-pct: {scrubProgress}%;"
          class="slider"
          id="scrub-bar"
          aria-label="Simulation step scrubber"
        />
        <span class="step-readout">
          {frames.length === 0 ? "0 / 0" : `${Math.max(1, Math.min(frameNumber + 1, frames.length))} / ${frames.length}`}
        </span>
      </div>
    {/if}

    <div
      id="video-controls-container"
      class:disable={disablePlayer}
      class="controls-bar"
    >
      <div class="controls-spacer" aria-hidden="true"></div>

      <div id="main-player" class="transport-group" role="group" aria-label="Simulation playback controls">
        <button
          type="button"
          class="transport-btn"
          title="Previous Step"
          aria-label="Previous Step"
          disabled={disablePlayer || playing || isContinuous || frameNumber <= 0}
          on:click={prev}
          id="video-debug-backward"
        >
          <Icon path={mdiSkipPrevious} size={20} />
        </button>

        <button
          type="button"
          class={["transport-btn", "primary-play", { playing }]}
          title={playing ? "Stop" : "Play"}
          aria-label={playing ? "Stop simulation" : "Play simulation"}
          disabled={disablePlayer}
          on:click={play}
          id="video-debug-play"
        >
          <Icon path={playing ? mdiStop : mdiPlay} size={22} />
        </button>

        <button
          type="button"
          class="transport-btn"
          title="Next Step"
          aria-label="Next Step"
          disabled={disablePlayer || playing || isContinuous || frameNumber >= frames.length - 1}
          on:click={next}
          id="video-debug-forward"
        >
          <Icon path={mdiSkipNext} size={20} />
        </button>

        <button
          type="button"
          class={["transport-btn", "repeat-btn", { active: isContinuous }]}
          title={isContinuous ? "Continuous Loop On" : "Continuous Loop Off"}
          aria-label="Toggle continuous loop"
          aria-pressed={isContinuous}
          disabled={disablePlayer || playing}
          on:click={async () => {
            if (playing) return;
            if (isContinuous) {
              isContinuous = false;
              frames = $frameStore.frames;
              await resetPlayer();
            } else {
              isContinuous = true;
            }
          }}
        >
          <Icon path={mdiRepeat} size={18} />
        </button>
      </div>

      <div id="side-options" class="hardware-actions">
        {#if !$frameStore.error}
          <button
            type="button"
            class="hw-btn live"
            title="Switch to Live Hardware Mode"
            aria-label="Live Mode"
            on:click={goToLiveMode}
          >
            <Icon path={mdiFlash} size={17} />
            <span class="hw-label">Live</span>
          </button>
          <button
            type="button"
            class="hw-btn upload"
            title="Upload Code to Arduino"
            aria-label="Upload Code"
            on:click={uploadCode}
          >
            <Icon path={mdiUpload} size={17} />
            <span class="hw-label">Upload</span>
          </button>
        {/if}
      </div>
    </div>
  {:else if $portStateStoreSub == PortState.CONNECTING}
    <div class="live-bar connecting">
      <Icon spinning={true} size={20} path={mdiLoading} />
      <span>Connecting to Arduino...</span>
    </div>
  {:else if $simulatorStore == SimulatorMode.LIVE}
    <div class="live-bar" class:disable={disablePlayer}>
      <div class="live-left">
        {#if hasUploadedFirmware && !$frameStore.error}
          <button
            type="button"
            class={["transport-btn", "primary-play", { playing: isPlayingLive }]}
            title={isPlayingLive ? "Stop Live Mode" : "Play Live Mode"}
            aria-label={isPlayingLive ? "Stop Live Mode" : "Play Live Mode"}
            disabled={disablePlayer}
            on:click={isPlayingLive ? onStopButton : onPlayButton}
            id="video-debug-play"
          >
            <Icon path={isPlayingLive ? mdiStop : mdiPlay} size={20} />
          </button>
          <button
            type="button"
            class="transport-btn"
            title="Next Frame"
            aria-label="Next Frame"
            on:click={nextFrame}
          >
            <Icon path={mdiSkipNext} size={20} />
          </button>
          <span class="live-badge">Live Mode Active</span>
        {:else if $frameStore.error}
          <div class="live-warning">
            <Icon path={mdiAlertOutline} size={18} />
            <span>Fix blocks with the ⚠️ warning before starting Live Mode.</span>
          </div>
        {:else}
          <button
            type="button"
            class="btn-start-live"
            on:click={uploadFirmwareForLiveMode}
          >
            <Icon path={mdiFlash} size={17} />
            <span>Start Live Mode</span>
          </button>
        {/if}
      </div>

      <button
        type="button"
        class="btn-exit-live"
        title="Exit Live Mode"
        on:click={exitLiveMode}
      >
        <Icon path={mdiEjectOutline} size={17} />
        <span>Exit Live</span>
      </button>
    </div>
  {/if}
</div>

<style>
  .player-shell {
    width: 100%;
    background: #ffffff;
    border-top: 1px solid #e3e6f0;
    flex-shrink: 0;
    box-sizing: border-box;
  }

  .player-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .player-shell :global(button:active) {
    transform: none;
  }

  .player-shell :global(svg) {
    cursor: inherit;
  }

  .scrubber-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 0.9rem 0.2rem;
  }

  .slider {
    flex: 1;
    -webkit-appearance: none;
    appearance: none;
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(
      to right,
      #505bda 0%,
      #505bda var(--scrub-pct, 0%),
      #dfe3f2 var(--scrub-pct, 0%),
      #dfe3f2 100%
    );
    outline: none;
    cursor: pointer;
  }

  .slider:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #505bda;
    border: 2px solid #ffffff;
    box-shadow: 0 1px 5px rgba(22, 25, 44, 0.28);
    cursor: pointer;
    transition: transform 0.12s ease;
  }

  .slider:not(:disabled)::-webkit-slider-thumb:hover {
    transform: scale(1.15);
  }

  .slider::-moz-range-thumb {
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: #505bda;
    border: 2px solid #ffffff;
    box-shadow: 0 1px 5px rgba(22, 25, 44, 0.28);
    cursor: pointer;
  }

  .step-readout {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.74rem;
    font-weight: 700;
    color: #525975;
    white-space: nowrap;
    min-width: 44px;
    text-align: right;
  }

  .controls-bar {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.9rem 0.55rem;
  }

  .controls-bar.disable {
    opacity: 0.7;
  }

  .transport-group {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
  }

  .transport-btn {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: transparent;
    color: #3a405a;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
  }

  .transport-btn:hover:not(:disabled) {
    background: #f1f3fa;
    color: #16192c;
  }

  .transport-btn:disabled {
    opacity: 0.38;
    cursor: not-allowed;
  }

  .transport-btn.primary-play {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: #505bda;
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(80, 91, 218, 0.28);
  }

  .transport-btn.primary-play:hover:not(:disabled) {
    background: #3e47bd;
    color: #ffffff;
  }

  .transport-btn.primary-play.playing {
    background: #dc2626;
    box-shadow: 0 4px 12px rgba(220, 38, 38, 0.26);
  }

  .transport-btn.primary-play.playing:hover:not(:disabled) {
    background: #b91c1c;
    color: #ffffff;
  }

  .transport-btn.repeat-btn.active {
    background: #f3ecfa;
    border-color: #dec7f2;
    color: #8f4cb8;
  }

  .hardware-actions {
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    gap: 0.4rem;
  }

  .hw-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    height: 30px;
    padding: 0 0.65rem;
    border-radius: 8px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    font-size: 0.76rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .hw-btn.live {
    color: #8f4cb8;
    border-color: #e4d3f5;
    background: #faf6fe;
  }

  .hw-btn.live:hover {
    background: #f3ecfa;
    border-color: #c9a5eb;
  }

  .hw-btn.upload {
    color: #505bda;
    border-color: #d6dbfa;
    background: #f5f6ff;
  }

  .hw-btn.upload:hover {
    background: #eef0ff;
    border-color: #b7bff6;
  }

  .live-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.55rem 0.9rem;
    background: #fafbff;
    border-bottom: 1px solid #e3e6f0;
  }

  .live-bar.connecting {
    justify-content: center;
    color: #505bda;
    font-size: 0.86rem;
    font-weight: 700;
  }

  .live-left {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
  }

  .live-badge {
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background: #ecfdf5;
    color: #15803d;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .live-warning {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    color: #b45309;
    font-size: 0.8rem;
    font-weight: 700;
  }

  .btn-start-live {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 34px;
    padding: 0 0.9rem;
    border-radius: 9px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.14s ease;
  }

  .btn-start-live:hover {
    background: #3e47bd;
  }

  .btn-exit-live {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 32px;
    padding: 0 0.72rem;
    border-radius: 9px;
    border: 1px solid #fecaca;
    background: #fef2f2;
    color: #b91c1c;
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.14s ease;
  }

  .btn-exit-live:hover {
    background: #fee2e2;
  }

  input:invalid {
    box-shadow: none;
  }

  @media (max-width: 1180px) {
    .hw-label {
      display: none;
    }

    .hw-btn {
      padding: 0 0.45rem;
    }
  }
</style>
