<script lang="ts">
  import Player from './Player.svelte';

  import SimDebugger from './SimDebugger.svelte';
  import Icon from '../../Icon.svelte';
  import {
    mdiCrosshairsGps,
    mdiMagnifyMinusOutline,
    mdiMagnifyPlusOutline,
  } from '@mdi/js';

  import { SVG } from '@svgdotjs/svg.js';
  import frameStore from '../../../stores/frame.store';
  import currentFrameStore from '../../../stores/currentFrame.store';
  import settings from '../../../stores/settings.store';
  import { resizeStore, WindowType } from '../../../stores/resize.store';
  import paint from '../../../core/virtual-circuit/paint';
  import update from '../../../core/virtual-circuit/update';
  // What if we made everything a series of components.
  import { onMount, onDestroy, tick } from 'svelte';
  import { onErrorMessage } from '../../../help/alerts';
  import { wait } from '../../../helpers/wait';
  import { arduinoComponentStateToId } from '../../../core/frames/arduino-component-id';
  import { centerCircuit } from '../../../core/virtual-circuit/centerCircuit';
  import { page } from '../../../stores/page.store';
  import { SimulatorMode, simulatorStore } from '../../../stores/arduino.store';


  let container;
  let frames = [];
  let currentFrame = undefined;
  let draw;
  let unsubscribes = [];
  let loopText = '';

  onMount(async () => {
    try {
      await import('@svgdotjs/svg.draggable.js');

      await import('@svgdotjs/svg.panzoom.js');
    } catch (e) {
      onErrorMessage('Please refresh your browser and try again.', e);
    }

    let width = container.clientWidth - 10;
    let height = container.clientHeight - 10;
    let count = 0;
    while (width < 0 || height < 0) {
      console.log('waiting to load');
      width = container.clientWidth - 10;
      height = container.clientHeight - 10;
      await wait(5);
      count += 1;
      if (count > 1000) {
        onErrorMessage('There is not enough room to render the Arduino', {});
        return;
      }
    }

    // THE VIEWBOX MUST BE THE SAME SIZE AS THE COMPONENT OR VIEW
    // OTHERWISE WE DEAL WITH 2 COORDINATE SYSTEMS AND MATRIX MATH
    // DON'T DO IT!!!!!
    draw = SVG()
      .addTo(container)
      .size(container.clientWidth - 10, container.clientHeight - 10)
      .viewbox(0, 0, container.clientWidth - 10, container.clientWidth - 10)
      .panZoom();

    unsubscribes.push(
      frameStore.subscribe((frameContainer) => {
        let oldLastFrame =
          frames.length > 0 ? frames[frames.length - 1] : undefined;
        frames = frameContainer.frames;
        const firstFrame = frames ? frames[0] : undefined;
        const lastFrame = frames ? frames[frames.length - 1] : undefined;
        currentFrame = firstFrame;
        paint(draw, frameContainer, $settings);
        update(draw, firstFrame);

        const oldListOfComponentIds = oldLastFrame
          ? oldLastFrame.components
              .map((f) => {
                try {
                  return arduinoComponentStateToId(f);
                } catch {
                  return '';
                }
              })
              .join('')
          : '';

        const newListOfComponentIds = lastFrame
          ? lastFrame.components
              .map((f) => {
                try {
                  return arduinoComponentStateToId(f);
                } catch {
                  return '';
                }
              })
              .join('')
          : '';

        if (newListOfComponentIds != oldListOfComponentIds) {
          centerCircuit(draw, lastFrame);
        }
      })
    );

    unsubscribes.push(
      currentFrameStore.subscribe((frame) => {
        currentFrame = frame;
        update(draw, currentFrame);
      })
    );

    unsubscribes.push(
      resizeStore.subscribe(async ({ type }) => {
        draw.size(container.clientWidth - 10, container.clientHeight - 10);
        if (type == WindowType.MAIN) {
          await tick();
          await tick();
          reCenter();
        }
      })
    );

    unsubscribes.push(
      page.subscribe(() => {
        if (draw) {
          const lastFrame = frames ? frames[frames.length - 1] : undefined;
          centerCircuit(draw, lastFrame);
        }
      })
    );

    unsubscribes.push(
      currentFrameStore.subscribe((frame) => {
        if (!frame) return;

        if (frame.timeLine.function === 'pre-setup') {
          loopText = 'Setup Code';
          return;
        }

        if (frame.timeLine.function === 'setup') {
          loopText = 'Setup Block';
          return;
        }
        loopText = `Loop: ${frame.timeLine.iteration}`;
      })
    );
  });

  function zoomIn() {
    draw.zoom(draw.zoom() + 0.05);
  }

  function zoomOut() {
    draw.zoom(draw.zoom() - 0.05);
  }

  function reCenter() {
    if (draw) {
      centerCircuit(
        draw,
        frames.length > 0 ? frames[frames.length - 1] : undefined
      );
    }
  }

  onDestroy(() => {
    unsubscribes.forEach((unSubFunc) => unSubFunc());
  });
</script>
<div class="simulator-root">
  {#if $simulatorStore == SimulatorMode.LIVE}
    <Player />
  {/if}
  <div
    style="background-color: {$settings.backgroundColor}"
    id="container"
    class:live={$simulatorStore == SimulatorMode.LIVE}
  >
    <div bind:this={container} id="simulator" class:live={$simulatorStore == SimulatorMode.LIVE}></div>

    <div id="simulator-controls" class="canvas-overlay">
      {#if loopText}
        <div class="loop-pill" aria-live="polite">{loopText}</div>
      {/if}

      <div class="zoom-pill" role="group" aria-label="Circuit canvas controls">
        <button
          type="button"
          class="canvas-btn"
          id="recenter-icon"
          title="Recenter circuit"
          aria-label="Recenter circuit"
          on:click={reCenter}
        >
          <Icon path={mdiCrosshairsGps} size={18} />
        </button>
        <span class="pill-sep" aria-hidden="true"></span>
        <button
          type="button"
          class="canvas-btn"
          title="Zoom out"
          aria-label="Zoom out"
          on:click={zoomOut}
        >
          <Icon path={mdiMagnifyMinusOutline} size={18} />
        </button>
        <button
          type="button"
          class="canvas-btn"
          title="Zoom in"
          aria-label="Zoom in"
          on:click={zoomIn}
        >
          <Icon path={mdiMagnifyPlusOutline} size={18} />
        </button>
      </div>
    </div>

    <SimDebugger />
  </div>
  {#if $simulatorStore == SimulatorMode.VIRTUAL}
    <Player />
  {/if}
</div>

<style>
  .simulator-root {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-sizing: border-box;
  }

  .simulator-root :global(button) {
    float: none;
    margin-left: 0;
  }

  .simulator-root :global(button:active) {
    transform: none;
  }

  .simulator-root :global(svg) {
    cursor: inherit;
  }

  #container {
    flex: 1;
    min-height: 0;
    width: 100%;
    position: relative;
    background-color: #d9e4ec;
    overflow: hidden;
  }

  #simulator {
    width: 100%;
    height: 100%;
    position: relative;
  }

  .canvas-overlay {
    position: absolute;
    left: 12px;
    right: 12px;
    bottom: 12px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    pointer-events: none;
    z-index: 20;
  }

  .loop-pill {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    padding: 0.28rem 0.75rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(6px);
    border: 1px solid rgba(22, 25, 44, 0.1);
    box-shadow: 0 4px 14px rgba(22, 25, 44, 0.08);
    color: #16192c;
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.01em;
    white-space: nowrap;
    pointer-events: auto;
  }

  .zoom-pill {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: 11px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(6px);
    border: 1px solid rgba(22, 25, 44, 0.1);
    box-shadow: 0 4px 14px rgba(22, 25, 44, 0.1);
    pointer-events: auto;
  }

  .pill-sep {
    width: 1px;
    height: 18px;
    background: #e3e6f0;
    margin: 0 2px;
  }

  .canvas-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: #3a405a;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    user-select: none;
    transition: background 0.14s ease, color 0.14s ease;
  }

  .canvas-btn:hover {
    background: #eef0ff;
    color: #505bda;
  }
</style>
