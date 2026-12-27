import type { BlockEvent } from "../dto/event.type";
import { ActionType, type DisableBlock } from "./actions";

export const disableRecievingMessageBlocksForLiveModeAndPython = (
  event: BlockEvent,
  isLiveMode: boolean = false,
): DisableBlock[] => {
  // enableBlocks handles blocks that pass all validation rules.
  if (!isLiveMode) return [];

  const { blocks } = event;
  let blocksNames = [
    "arduino_get_message",
    "arduino_receive_message",
    "bluetooth_get_message",
    "bluetooth_has_message",
    "bluetooth_send_message",
    "bluetooth_setup",
  ];
  if (!blocks.find((x) => x.blockName == "message_setup")) {
    blocksNames = blocksNames.filter((x) => !x.includes("arduino_"));
  }

  return blocks
    .filter((b) => blocksNames.includes(b.blockName))
    .map((b) => {
      return {
        blockId: b.id,
        type: ActionType.DISABLE_BLOCK,
        warningText: `Not available in Python or Live mode yet. You can still use Print to show messages.`,
        stopCompiling: true,
      };
    });
};
