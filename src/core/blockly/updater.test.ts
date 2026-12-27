import { expect, it, vi } from "vitest";
import * as Blockly from "blockly";
import { ActionType, type DisableBlock, type EnableBlock } from "./actions/actions";
import { getBlockById } from "./helpers/block.helper";
import { updater } from "./updater";

vi.mock("./helpers/block.helper", () => ({ getBlockById: vi.fn() }));

it("clears the validation reason and warning when the block becomes valid", () => {
  const workspace = new Blockly.WorkspaceSvg(new Blockly.Options({}));
  try {
    const block = workspace.newBlock("math_number");
    vi.mocked(getBlockById).mockReturnValue(block);
    const blockId = block.id;
    const disable: DisableBlock = {
      blockId,
      type: ActionType.DISABLE_BLOCK,
      warningText: "Missing setup",
      stopCompiling: true,
    };
    updater(disable);
    expect(block.isEnabled()).toBe(false);
    expect(block.getIcon(Blockly.icons.WarningIcon.TYPE)?.getText()).toBe("Missing setup");

    const enable: EnableBlock = { blockId, type: ActionType.ENABLE_BLOCK };
    updater(enable);
    expect(block.isEnabled()).toBe(true);
    expect(block.getIcon(Blockly.icons.WarningIcon.TYPE)).toBeFalsy();
  } finally {
    workspace.dispose();
  }
});
