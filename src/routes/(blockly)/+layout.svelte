<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { mdiClose } from '@mdi/js';
  import _ from 'lodash';
  import { isPathOnHomePage } from '../../helpers/is-path-on-homepage';
  import Nav from '../../components/electroblocks/Nav.svelte';
  import Blockly from '../../components/electroblocks/Blockly.svelte';
  import Icon from '../../components/Icon.svelte';
  import { resizeStore } from '../../stores/resize.store';
  import { page } from '../../stores/page.store';
  import authStore from '../../stores/auth.store';
  import projectStore from '../../stores/project.store';
  import { getFile, getProject } from '../../firebase/db';
  import { loadProject } from '../../core/blockly/helpers/workspace.helper';
  import { onErrorMessage } from '../../help/alerts';
  import swal from 'sweetalert';


  let showScrollOnRightSide = false;
  let lastPrimaryPath = '/simulator';

  function normalizePath(pathname: string): string {
    return pathname.replace(/\/+$/, '') || '/';
  }

  function isPrimaryWorkspacePath(pathname: string): boolean {
    const normalized = normalizePath(pathname);
    return (
      isPathOnHomePage(normalized) ||
      normalized === '/code' ||
      normalized === '/arduino'
    );
  }

  function getSecondaryPanelTitle(pathname: string): string {
    const normalized = normalizePath(pathname);
    if (normalized === '/settings/myprofile') return 'My Profile';
    if (normalized === '/settings/about' || normalized === '/about') return 'About';
    if (normalized === '/settings/support') return 'Support';
    if (normalized === '/settings/feature-request') return 'Feature Requests';
    if (normalized === '/settings/bugs') return 'Report a Bug';
    if (normalized === '/settings/privacy-policy') return 'Privacy Policy';
    if (normalized.startsWith('/settings')) return 'Settings';
    if (normalized === '/project-settings') return 'Project Settings';
    if (normalized === '/download') return 'Download Center';
    if (normalized === '/login') return 'Sign In';
    if (normalized.startsWith('/block')) return 'Block Help';
    return 'Panel';
  }

  // this controls whether the arduino start block show numbers of times in to execute the loop for the virtual circuit
  // or the loop forever text.  If segment is null that means we are home the home page and that is page that shows virtual circuit
  let showLoopExecutionTimesArduinoStartBlock: boolean;
  $: showLoopExecutionTimesArduinoStartBlock = isPathOnHomePage($page.url.pathname);

  let isSecondaryPanel = false;
  let panelTitle = '';
  let closeTargetLabel = 'Simulator';

  $: {
    const currentPath = $page.url.pathname;
    if (isPrimaryWorkspacePath(currentPath)) {
      lastPrimaryPath = normalizePath(currentPath);
      isSecondaryPanel = false;
    } else {
      isSecondaryPanel = true;
    }
    panelTitle = getSecondaryPanelTitle(currentPath);
  }

  $: closeTargetLabel =
    lastPrimaryPath === '/code'
      ? 'Code'
      : lastPrimaryPath === '/arduino'
        ? 'Upload'
        : 'Simulator';

  async function closeRightPanel() {
    const target = lastPrimaryPath || '/simulator';
    const query =
      $projectStore.projectId && !target.startsWith('/project/')
        ? `?projectid=${$projectStore.projectId}`
        : '';
    await goto(`${target}${query}`);
  }
  let height = '500px';
  let middleFlex = 59.5;
  let rightFlex = 39.5;
  let leftFlex = 0;
  let isResizingLeft = false;
  let isResizingRight = false;

  /**
   * Event is on grabber on is trigger by a mouse down event
   */
  function startResize(side: string) {
    if (side == 'right') {
      isResizingRight = true;
    } else {
      isResizingLeft = true;
    }
  }

  /**
   * Event is on the body so that all mouse up events stop resizing
   */
  function stopResize() {
    isResizingRight = false;
    isResizingLeft = false;
  }

  const resize = (side: string) => {
    return (e : MouseEvent) => {
      if (!isResizingLeft && side == 'left') {
        return;
      }

      if (!isResizingRight && side == 'right') {
        return;
      }

      // Width of the window
      const windowWidth = window.innerWidth;

      // If the either window size is less than 200 px don't resize window
      if (e.clientX < 20 || windowWidth - e.clientX < 20) {
        return;
      }

      // Because e.clientX represents the number of pixels the mouse is to the left
      // Subtract that from the total window size to get the width of the right side
      // Then divide that by total width and multiply by 100 to get the flex size
      // Subtract .5 for the size of the grabber which is 1 flex
      if (side == 'right') {
        rightFlex = ((windowWidth - e.clientX) / windowWidth) * 100;
      } else {
        leftFlex = (e.clientX / windowWidth) * 100;
      }

      // If this is false we should not worry about lesson side of the screen.
      leftFlex = 0;

      // Derive the from right flex calculation
      middleFlex = 100 - rightFlex - leftFlex - 1;

      // Trigger an main windows that need to be resized
      resizeStore.mainWindow();
    };
  };

  /**
   * This is a mouse move event on the main section of the html
   * It will resize the 2 windows,
   * Slight Trottling with debounce
   */
  const resizeRightSide = _.debounce(resize('right'), 2);
  const resizeLeftSide = _.debounce(resize('left'), 2);

  function resizeHeight() {
    // Calculates the height of the window
    // We know that if it's  the home page that we want less height
    // for the main window because we want to display the player component
    const navBarHeight = 56;

    height = window.innerHeight - navBarHeight + 'px';
    // Hack to make sure everything update
    setTimeout(() => {
      resizeStore.mainWindow();
    }, 5);
  }

  const unsubscribes: Array<() => void> = [];
  let isDestroyed = false;
  let loadingProjectId: string | null = null;
  let projectLoadRequestId = 0;

  onMount(() => {
    localStorage.removeItem('no_alert');
    // Wrapped in an onMount because we don't want it executed by the server
    unsubscribes.push(
      page.subscribe(({ url }) => {
        if (
          ['open', 'settings', 'lessons', 'code', 'login'].reduce((found, value) => {
            return found || url.pathname.indexOf(value) >= 0;
          }, false)
        ) {
          showScrollOnRightSide = true;
        } else {
          showScrollOnRightSide = false;
        }
        resizeHeight();
      })
    );

    unsubscribes.push(
      authStore.subscribe(async (auth) => {
        const projectId = $page.url.searchParams.get('projectid');
        if (
          isDestroyed ||
          !auth.isLoggedIn ||
          !auth.uid ||
          !projectId ||
          $projectStore.projectId === projectId ||
          loadingProjectId === projectId
        ) {
          return;
        }

        const requestId = ++projectLoadRequestId;
        loadingProjectId = projectId;

        swal({
          title: 'Loading your project',
          text: 'Please wait...',
          buttons: [false, false],
          closeOnClickOutside: false,
          closeOnEsc: false,
        });

        try {
          const project = await getProject(projectId);
          if (isDestroyed || requestId !== projectLoadRequestId) {
            return;
          }
          if (!project) {
            throw new Error('Project not found');
          }
          const file = await getFile(projectId, auth.uid);
          if (isDestroyed || requestId !== projectLoadRequestId) {
            return;
          }
          await loadProject(file);
          projectStore.set({ project, projectId });
          swal.close();
        } catch (e) {
          if (!isDestroyed && requestId === projectLoadRequestId) {
            swal.close();
            onErrorMessage('Could not open this project. Please try again.', e);
          }
        } finally {
          if (loadingProjectId === projectId && requestId === projectLoadRequestId) {
            loadingProjectId = null;
          }
        }
      })
    );
  });

  onDestroy(() => {
    isDestroyed = true;
    projectLoadRequestId += 1;
    if (loadingProjectId !== null) {
      loadingProjectId = null;
      swal.close();
    }
    unsubscribes.forEach((unsub) => unsub());
  });
</script>

<Nav></Nav>
<svelte:body on:mouseup={stopResize} />
<main
  style="height: {height}"
  on:mousemove={resizeLeftSide}
  on:mousemove={resizeRightSide}
>
  
  <div style="flex: {middleFlex}" id="middle_panel">
    <Blockly {showLoopExecutionTimesArduinoStartBlock} />
  </div>
  <div on:mousedown={() => startResize('right')} class="grabber"></div>
  <div
    style="flex: {rightFlex}"
    class:hide={rightFlex < 15}
    id="right_panel"
  >
    {#if isSecondaryPanel}
      <div class="right-panel-header">
        <h2 class="right-panel-title">{panelTitle}</h2>
        <button
          type="button"
          class="right-panel-close"
          title="Close and return to {closeTargetLabel}"
          aria-label="Close {panelTitle} and return to {closeTargetLabel}"
          on:click={closeRightPanel}
        >
          <Icon path={mdiClose} size={19} />
        </button>
      </div>
    {/if}
    <div
      class="right-panel-body"
      class:scroll={isSecondaryPanel || showScrollOnRightSide}
    >
      <slot />
    </div>
  </div>
</main>

<svelte:window on:resize={resizeHeight} />

<!-- This means we are on the home page and need to display the player component -->
<style>
  /** the container of all the elements */
  main {
    width: 100%;
    display: flex;
    box-sizing: border-box; /** */
  }

  /** div used to resize both items */
  .grabber {
    flex: 1;
    cursor: col-resize;
    background-color: #eff0f1;
    background-position: center center;
    background-repeat: no-repeat;
    background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAeCAYAAADkftS9AAAAIklEQVQoU2M4c+bMfxAGAgYYmwGrIIiDjrELjpo5aiZeMwF+yNnOs5KSvgAAAABJRU5ErkJggg==);
  }
  #right_panel {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    min-width: 0;
  }
  .right-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    height: 48px;
    padding: 0 14px 0 18px;
    background: #ffffff;
    border-bottom: 1px solid #e3e6f0;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .right-panel-header :global(button) {
    float: none;
    margin-left: 0;
  }
  .right-panel-header :global(button:active) {
    transform: none;
  }
  .right-panel-header :global(svg) {
    cursor: inherit;
  }
  .right-panel-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 800;
    letter-spacing: -0.015em;
    color: #16192c;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .right-panel-close {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    border: 1px solid transparent;
    background: transparent;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }
  .right-panel-close:hover {
    background: #f1f3fa;
    color: #16192c;
    border-color: #dfe3f2;
  }
  .right-panel-close:focus-visible {
    outline: 2px solid #505bda;
    outline-offset: 2px;
  }
  .right-panel-body {
    flex: 1;
    min-height: 0;
    width: 100%;
    overflow: hidden;
  }
  .right-panel-body.scroll {
    overflow-y: auto;
  }
  .hide {
    opacity: 0.01;
  }
</style>
