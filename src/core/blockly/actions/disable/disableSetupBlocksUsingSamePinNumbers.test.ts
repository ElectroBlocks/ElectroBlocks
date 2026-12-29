import { describe, it, beforeEach, afterEach, expect } from "vitest";

import "../../blocks";
import type { Workspace } from "blockly";
import { ARDUINO_PINS } from "../../../microcontroller/selectBoard";
import { ActionType } from "../actions";
import { disableSetupBlocksUsingSamePinNumbers } from "./disableSetupBlocksUsingSamePinNumbers";
import {
  createArduinoAndWorkSpace,
  createTestEvent,
} from "../../../../tests/tests.helper";

describe("disableSetupBlocksUsingSamePinNumbers", () => {
  let workspace: Workspace;
  let arduinoBlock;

  beforeEach(() => {
    [workspace, arduinoBlock] = createArduinoAndWorkSpace();
  });

  afterEach(() => {
    workspace.dispose();
  });

  it.each([
    ["button_setup", ARDUINO_PINS.PIN_5, ARDUINO_PINS.PIN_6],
    ["digital_read_setup", ARDUINO_PINS.PIN_5, ARDUINO_PINS.PIN_6],
    ["analog_read_setup", ARDUINO_PINS.PIN_A0, ARDUINO_PINS.PIN_A1],
  ])("disables conflicting %s blocks until their pins differ", (name, pin, freePin) => {
    const first = workspace.newBlock(name);
    const second = workspace.newBlock(name);
    first.setFieldValue(pin, "PIN");
    second.setFieldValue(pin, "PIN");

    const validate = () =>
      disableSetupBlocksUsingSamePinNumbers(createTestEvent(arduinoBlock.id));
    const actions = validate();
    expect(actions.map((action) => action.blockId).sort()).toEqual(
      [first.id, second.id].sort()
    );
    for (const action of actions) {
      expect(action.type).toBe(ActionType.DISABLE_BLOCK);
      expect(action.stopCompiling).toBe(true);
      expect(action.warningText).toContain(pin);
    }

    second.setFieldValue(freePin, "PIN");
    expect(validate()).toEqual([]);
  });

  it("should disable blocks with NO_PINS in the pin dropdown", () => {
    workspace.newBlock("analog_read_setup");
    workspace.newBlock("analog_read_setup");
    workspace.newBlock("analog_read_setup");
    workspace.newBlock("analog_read_setup");
    workspace.newBlock("analog_read_setup");
    workspace.newBlock("analog_read_setup");
    workspace.newBlock("analog_read_setup"); // because there are only 6 analog pins the last block should be disabled

    const event = createTestEvent(arduinoBlock.id);
    const actions = disableSetupBlocksUsingSamePinNumbers(event);
    expect(actions.length).toBe(1);
    expect(actions[0].blockId).toBeDefined();
    expect(actions[0].warningText).toBeDefined();
    expect(actions[0].type).toBe(ActionType.DISABLE_BLOCK);
  });
});
