<script>
  import { onMount, tick } from 'svelte';
  import { resizeStore } from '../../stores/resize.store';

  const GRABBER_HEIGHT = 20;
  const MIN_PANE_HEIGHT = 100;

  // Height of top window in px
  let top = 0;
  // Target height of bottom window in px
  let bottom = 160;
  // true if resizing windows
  let isResizing = false;
  // container element
  let mainSection;
  let resizeNotifyId = 0;
  let windowResizeTimer;

  /**
   * Event is on grabber and is triggered by a mouse down event
   */
  function startResize() {
    isResizing = true;
  }

  /**
   * Event is on the body so that all mouse up events stop resizing
   */
  function stopResize() {
    isResizing = false;
  }

  async function notifySideWindowResize() {
    const id = ++resizeNotifyId;
    await tick();
    if (id === resizeNotifyId && mainSection) {
      resizeStore.sideWindow();
    }
  }

  function updatePaneSizes(targetBottom = bottom) {
    if (!mainSection) {
      return;
    }

    const mainHeight = mainSection.clientHeight;
    if (mainHeight <= GRABBER_HEIGHT) {
      return;
    }

    const maxBottom = Math.max(
      MIN_PANE_HEIGHT,
      mainHeight - GRABBER_HEIGHT - MIN_PANE_HEIGHT
    );
    const clampedBottom = Math.min(
      Math.max(targetBottom, MIN_PANE_HEIGHT),
      maxBottom
    );
    const nextTop = Math.max(0, mainHeight - GRABBER_HEIGHT - clampedBottom);

    if (nextTop !== top || clampedBottom !== bottom) {
      top = nextTop;
      bottom = clampedBottom;
      void notifySideWindowResize();
    }
  }

  const onResize = (e) => {
    resize(e.clientY);
  };

  function onResizeWindow() {
    clearTimeout(windowResizeTimer);
    windowResizeTimer = setTimeout(() => {
      updatePaneSizes(bottom);
    }, 5);
  }

  /**
   * Mouse move event on the main section to resize the two panes
   */
  const resize = (clientY) => {
    if (!isResizing || !mainSection) {
      return;
    }

    const mainRect = mainSection.getBoundingClientRect();
    const mainHeight = mainSection.clientHeight;
    if (mainHeight <= GRABBER_HEIGHT) {
      return;
    }

    // Keep both panes within MIN_PANE_HEIGHT bounds while clamping smoothly
    const maxTop = Math.max(0, mainHeight - GRABBER_HEIGHT - MIN_PANE_HEIGHT);
    const minTop = Math.min(MIN_PANE_HEIGHT, maxTop);
    const rawTop = Math.round(clientY - mainRect.top - GRABBER_HEIGHT / 2);
    const nextTop = Math.min(Math.max(rawTop, minTop), maxTop);
    const nextBottom = Math.max(
      MIN_PANE_HEIGHT,
      mainHeight - nextTop - GRABBER_HEIGHT
    );

    if (nextTop !== top || nextBottom !== bottom) {
      top = nextTop;
      bottom = nextBottom;
      // Trigger any side windows that need to be resized after DOM updates
      void notifySideWindowResize();
    }
  };

  onMount(() => {
    let resizeObserver;
    const syncHeight = () => updatePaneSizes(bottom);

    syncHeight();
    const rafId = requestAnimationFrame(syncHeight);

    if (typeof ResizeObserver !== 'undefined' && mainSection) {
      resizeObserver = new ResizeObserver(syncHeight);
      resizeObserver.observe(mainSection);
    }

    return () => {
      resizeNotifyId += 1;
      cancelAnimationFrame(rafId);
      clearTimeout(windowResizeTimer);
      resizeObserver?.disconnect();
    };
  });
</script>

<svelte:body on:mouseup={stopResize} />

<main
  on:mouseleave={stopResize}
  on:mousemove={onResize}
  bind:this={mainSection}
  id="split-container"
>
  <section style="height: {top}px" id="top">
    <slot class="sections" name="top" />
  </section>
  <div on:mousedown={startResize} id="grabber"></div>
  <section id="bottom">
    <slot name="bottom" />
  </section>
</main>
<svelte:window on:resize={onResizeWindow} />

<style>
  main {
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  #top {
    flex-shrink: 0;
    overflow: hidden;
  }

  #bottom {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  /** the div used to resize the windows */
  #grabber {
    height: 20px;
    flex-shrink: 0;
    width: 100%;
    cursor: row-resize;
    background-color: #eff0f1;
    background-position: center center;
    background-repeat: no-repeat;
    background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAFCAMAAABl/6zIAAAABlBMVEUAAADMzMzIT8AyAAAAAXRSTlMAQObYZgAAABRJREFUeAFjYGRkwIMJSeMHlBkOABP7AEGzSuPKAAAAAElFTkSuQmCC);
  }
</style>
