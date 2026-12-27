import type { BlockEvent } from "../../dto/event.type";
import { type DisableBlock, ActionType } from "../actions";
import { multipleTopBlocks } from "../../dto/block.type";
import { ARDUINO_PINS } from "../../../microcontroller/selectBoard";

export const disableSetupBlocksUsingSamePinNumbers = (
  event: BlockEvent
): DisableBlock[] => {
  const setups = event.blocks.filter(
    (block) =>
      multipleTopBlocks.includes(block.blockName) &&
      block.blockName !== "procedures_defnoreturn"
  );

  const actions: DisableBlock[] = [];
  for (const block of setups) {
    const outOfPins = block.pins.includes(ARDUINO_PINS.NO_PINS);
    const duplicate = block.pins.find((pin) =>
      setups.some(
        (other) =>
          other.id !== block.id &&
          other.blockName === block.blockName &&
          other.pins.includes(pin)
      )
    );
    if (!outOfPins && duplicate === undefined) continue;

    actions.push({
      blockId: block.id,
      warningText: outOfPins
        ? "Arduino is out of pins"
        : `Another setup block already uses pin ${duplicate}. Choose a different pin.`,
      type: ActionType.DISABLE_BLOCK,
      stopCompiling: true,
    });
  }
  return actions;
};
