import { common, getMainWorkspace } from "blockly";
import { get } from "svelte/store";
import { simulatorStore, portStateStoreSub } from "../src/stores/arduino.store";
import currentFrame from "../src/stores/currentFrame.store";
import currentStep from "../src/stores/currentStep.store";
import frames from "../src/stores/frame.store";

export function snapshot() {
  const workspace = getMainWorkspace();
  const selected = common.getSelected();
  const frame = get(currentFrame);
  const program = get(frames);

  return {
    Simulation: {
      board: program.board,
      mode: get(simulatorStore),
      port: get(portStateStoreSub),
      step: get(currentStep),
      frames: program.frames.length,
      error: program.error,
    },
    Workspace: {
      blocks: workspace?.getAllBlocks(false).map(({ type, id }) => ({ type, id })),
      selected: selected?.id ?? null,
    },
    "Arduino frame": frame ?? null,
  };
}
