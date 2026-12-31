<script>
  import * as Blockly from 'blockly';
  import { onMount, onDestroy } from 'svelte';

  import { WindowType, resizeStore } from '../../stores/resize.store';
  import startBlockly from '../../core/blockly/startBlockly';
  import currentFrameStore from '../../stores/currentFrame.store';
  import { usbMessageStore } from '../../stores/arduino.store';
  import settingsStore from '../../stores/settings.store';
  import {
    arduinoLoopBlockShowLoopForeverText,
    arduinoLoopBlockShowNumberOfTimesThroughLoop,
  } from '../../core/blockly/helpers/arduino_loop_block.helper';

  import {
    getAllBlocks,
    getBlockById,
  } from '../../core/blockly/helpers/block.helper';
  import { workspaceToXML } from '../../core/blockly/helpers/workspace.helper';
  import { getToolBoxString } from '../../core/blockly/toolboxConfig';
  import { page } from '$app/state';
  import projectStore from '../../stores/project.store';
  import { SUPPORTED_LANGUAGES } from '../../core/microcontroller/microcontroller';

  // Controls whether to show the arduino loop block shows
  // the  loop forever text or loop number of times text
  export let showLoopExecutionTimesArduinoStartBlock = true;

  // The elment that contains blockly
  let blocklyElement;

  $: workspaceInitialize = false;

  const unsubscribes = [];

  // This is ran whenever the showLoopExecutionTimesArduinoStartBlock changeq
  // and blocklyWorkspace is initialized
  $: if (showLoopExecutionTimesArduinoStartBlock && workspaceInitialize) {
    arduinoLoopBlockShowNumberOfTimesThroughLoop();
  } 
  
  $: if (!showLoopExecutionTimesArduinoStartBlock && workspaceInitialize) {
    arduinoLoopBlockShowLoopForeverText();
  }

  onMount(async () => {
    // Hack for debugging blockly
    window.Blockly = Blockly;

    await startBlockly(blocklyElement, $settingsStore.boardType, page.url.searchParams.get('example_project'));

    workspaceInitialize = true;
    if (showLoopExecutionTimesArduinoStartBlock) {
          arduinoLoopBlockShowNumberOfTimesThroughLoop();
        } else if (workspaceInitialize) {
          arduinoLoopBlockShowLoopForeverText();
        }
    resizeBlockly();
    // Hack to make sure that once blockly loads it gets resized
    setTimeout(() => {
      resizeBlockly();
    }, 200);

    unsubscribes.push(
      currentFrameStore.subscribe((frame) => {
        if (!frame) return;
        getAllBlocks().forEach((b) => b.unselect());
        const selectedBlock = getBlockById(frame.blockId);
        if (selectedBlock) {
          selectedBlock.select();
        }
      })
    );

    unsubscribes.push(
      projectStore.subscribe(() => {
        if (showLoopExecutionTimesArduinoStartBlock && workspaceInitialize) {
          arduinoLoopBlockShowNumberOfTimesThroughLoop();
        } else if (workspaceInitialize) {
          arduinoLoopBlockShowLoopForeverText();
        }
      })
    );
  });

  // List for resize main window event and resize blockly
  unsubscribes.push(
    resizeStore.subscribe((event) => {
      if (event.type == WindowType.MAIN) {
        resizeBlockly();
        return;
      }
    })
  );
  

  unsubscribes.push(settingsStore.subscribe((settings) => {
    if (!settings) {
      return;
    }

    blocklyReloadToolbox(getToolBoxString(settings.boardType, SUPPORTED_LANGUAGES.C));
  }));

  unsubscribes.push(
    usbMessageStore.subscribe((m) => {
      if (!m) {
        return;
      }

      if (m.type === 'Computer') {
        return;
      }

      if (m.message.indexOf('DEBUG_BLOCK_') === -1) {
        return;
      }

      const blockId = m.message.replace('DEBUG_BLOCK_', '').trim();

      getAllBlocks().forEach((b) => b.unselect());
      const selectedBlock = getBlockById(blockId);
      if (selectedBlock) {
        selectedBlock.select();
      } else {
        console.log(blockId, 'blockId');
      }
    })
  );

  // The function to resize blockly main window
  function resizeBlockly() {
    Blockly.svgResize(Blockly.getMainWorkspace());
  }

  function blocklyReloadToolbox(xmlToolbox) {
    if (workspaceInitialize) {
      Blockly.getMainWorkspace().updateToolbox(xmlToolbox);
    }
  }

  onDestroy(() => {
    unsubscribes.forEach((unSubFunc) => unSubFunc());
    if (!workspaceInitialize) {
      return;
    }
    const recentBlocks = workspaceToXML();
    localStorage.setItem('reload_once_workspace', recentBlocks);
  });
</script>

<section bind:this={blocklyElement} id="blockly"></section>

<style>
  #blockly {
    height: 100%;
  }

  /* Left-side Blockly toolbox sidebar */
  #blockly :global(.blocklyToolbox) {
    width: 196px;
    min-width: 196px;
    background-color: #ffffff;
    border-right: 1px solid #e3e6f0;
    padding: 10px 8px 18px;
    box-sizing: border-box;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: thin;
    scrollbar-color: #d6dbe9 transparent;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  #blockly :global(.blocklyToolbox::-webkit-scrollbar) {
    width: 5px;
  }

  #blockly :global(.blocklyToolbox::-webkit-scrollbar-track) {
    background: transparent;
  }

  #blockly :global(.blocklyToolbox::-webkit-scrollbar-thumb) {
    background-color: #d6dbe9;
    border-radius: 999px;
  }

  #blockly :global(.blocklyToolbox::-webkit-scrollbar-thumb:hover) {
    background-color: #b9c2d8;
  }

  /* Dragging a block onto the toolbox to delete */
  #blockly :global(.blocklyToolbox.blocklyToolboxDelete) {
    background-color: #fff5f5;
    border-right-color: #fecaca;
  }

  #blockly :global(.blocklyToolbox.blocklyToolboxDelete .blocklyToolboxCategory.eb-toolbox-row) {
    cursor: inherit;
  }

  #blockly :global(.blocklyToolbox svg) {
    cursor: inherit;
  }

  #blockly :global(.blocklyToolboxCategoryGroup) {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    gap: 2px;
  }

  #blockly :global(.blocklyToolboxCategoryContainer) {
    outline: none;
  }

  #blockly :global(.blocklyToolboxCategoryContainer:focus-visible > .eb-toolbox-row) {
    outline: 2px solid #505bda;
    outline-offset: -1px;
  }

  /* Category row */
  #blockly :global(.blocklyToolboxCategory.eb-toolbox-row) {
    position: relative;
    height: auto;
    min-height: 36px;
    line-height: 1.25;
    margin: 0;
    padding: 5px 10px;
    border-radius: 10px;
    border: 1px solid transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    transition:
      background-color 0.15s ease,
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  #blockly :global(.blocklyToolboxCategory.eb-toolbox-row::before) {
    content: "";
    position: absolute;
    left: 2px;
    top: 8px;
    bottom: 8px;
    width: 3px;
    border-radius: 999px;
    background-color: var(--category-accent, #505bda);
    opacity: 0;
    transform: scaleY(0.5);
    transition: opacity 0.16s ease, transform 0.16s ease;
  }

  #blockly :global(.blocklyToolboxCategory.eb-toolbox-row:not(.blocklyToolboxSelected):hover) {
    background-color: #f3f5fb;
    border-color: #eaedf6;
  }

  #blockly :global(.blocklyToolboxCategory.eb-toolbox-row.blocklyToolboxSelected) {
    background-color: #eef0ff;
    background-color: color-mix(in srgb, var(--category-color, #505bda) 13%, #ffffff);
    border-color: color-mix(in srgb, var(--category-accent, #505bda) 28%, transparent);
    box-shadow: 0 1px 3px rgba(22, 25, 44, 0.06);
  }

  #blockly :global(.blocklyToolboxCategory.eb-toolbox-row.blocklyToolboxSelected::before) {
    opacity: 1;
    transform: scaleY(1);
  }

  #blockly :global(.eb-toolbox-row .blocklyTreeRowContentContainer) {
    display: flex;
    align-items: center;
    gap: 9px;
    width: 100%;
    min-width: 0;
    pointer-events: none;
  }

  /* Icon badge */
  #blockly :global(.eb-toolbox-icon-badge) {
    width: 24px;
    height: 24px;
    border-radius: 7px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: #f1f3fa;
    background-color: color-mix(in srgb, var(--category-color, #505bda) 15%, #ffffff);
    color: var(--category-accent, #505bda);
    transition:
      background-color 0.15s ease,
      color 0.15s ease,
      box-shadow 0.15s ease,
      transform 0.15s ease;
  }

  #blockly :global(.eb-toolbox-row:not(.blocklyToolboxSelected):hover .eb-toolbox-icon-badge) {
    background-color: color-mix(in srgb, var(--category-color, #505bda) 22%, #ffffff);
  }

  #blockly :global(.eb-toolbox-row.blocklyToolboxSelected .eb-toolbox-icon-badge) {
    background-color: var(--category-accent, #505bda);
    color: #ffffff;
    box-shadow: 0 2px 5px color-mix(in srgb, var(--category-accent, #505bda) 32%, transparent);
  }

  #blockly :global(.eb-toolbox-icon-svg) {
    width: 15px;
    height: 15px;
    display: block;
  }

  /* Category label */
  #blockly :global(.eb-toolbox-row .blocklyToolboxCategoryLabel) {
    font-family: "Biryani", "Helvetica Neue", sans-serif;
    font-size: 0.82rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.01em;
    color: #3a405a;
    padding: 0;
    margin: 0;
    cursor: inherit;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
    min-width: 0;
    transition: color 0.15s ease;
  }

  #blockly :global(.eb-toolbox-row:hover .blocklyToolboxCategoryLabel) {
    color: #16192c;
  }

  #blockly :global(.eb-toolbox-row.blocklyToolboxSelected .blocklyToolboxCategoryLabel) {
    color: #16192c;
    font-weight: 700;
  }

  /* Collapsible group rows (Add-ons, Sensors) */
  #blockly :global(.eb-toolbox-collapsible.eb-collapsible-open:not(.blocklyToolboxSelected)) {
    background-color: #f7f8fc;
  }

  #blockly :global(.eb-toolbox-chevron) {
    margin-left: auto;
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #7c849f;
    transition: transform 0.18s ease, color 0.15s ease;
  }

  #blockly :global(.eb-toolbox-chevron-svg) {
    width: 17px;
    height: 17px;
    display: block;
  }

  #blockly :global(.eb-toolbox-collapsible:hover .eb-toolbox-chevron) {
    color: #3a405a;
  }

  #blockly :global(.eb-toolbox-chevron.eb-chevron-open) {
    transform: rotate(90deg);
    color: var(--category-accent, #505bda);
  }

  /* Nested subcategories tree */
  #blockly :global(.eb-toolbox-subcategories) {
    margin: 3px 0 6px 19px;
    padding-left: 8px;
    border-left: 2px solid #e7eaf4;
    gap: 2px;
  }

  #blockly :global(.eb-toolbox-subcategories > .blocklyToolboxCategoryContainer + .blocklyToolboxCategoryContainer) {
    margin-top: 2px;
  }

  #blockly :global(.blocklyToolboxCategory.eb-toolbox-row.eb-toolbox-nested) {
    min-height: 31px;
    padding: 4px 8px;
    border-radius: 8px;
  }

  #blockly :global(.eb-toolbox-row.eb-toolbox-nested::before) {
    top: 7px;
    bottom: 7px;
  }

  #blockly :global(.eb-toolbox-row.eb-toolbox-nested .blocklyTreeRowContentContainer) {
    gap: 8px;
  }

  #blockly :global(.eb-toolbox-nested .eb-toolbox-icon-badge) {
    width: 21px;
    height: 21px;
    border-radius: 6px;
  }

  #blockly :global(.eb-toolbox-nested .eb-toolbox-icon-svg) {
    width: 13px;
    height: 13px;
  }

  #blockly :global(.eb-toolbox-nested .blocklyToolboxCategoryLabel) {
    font-size: 0.78rem;
    color: #4c536e;
  }

  #blockly :global(.eb-toolbox-nested:hover .blocklyToolboxCategoryLabel),
  #blockly :global(.eb-toolbox-nested.blocklyToolboxSelected .blocklyToolboxCategoryLabel) {
    color: #16192c;
  }

  /* Section separator */
  #blockly :global(.blocklyTreeSeparator) {
    height: 1px;
    border-bottom: none;
    background-color: #e8ebf4;
    margin: 8px 6px;
  }

  /* Flyout drawer polish */
  #blockly :global(.blocklyToolboxFlyout) {
    filter: drop-shadow(4px 0 12px rgba(22, 25, 44, 0.08));
  }

  #blockly :global(.blocklyToolboxFlyout .blocklyFlyoutBackground) {
    stroke: #e3e6f0;
    stroke-width: 1px;
  }
</style>
