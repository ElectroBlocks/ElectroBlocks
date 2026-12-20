import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const led = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");
  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.digital_write_config(${pin})\n`;

  const ledState = state === "ON" ? "1" : "0";
  return `eb.digital_write(${pin}, ${ledState}) # Turns the led ${state.toLowerCase()}\n`;
};

export const led_fade = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  const fadeNumber = pythonGenerator.valueToCode(
    block,
    "FADE",
    PythonOrder.ATOMIC
  );

  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.analog_write_config(${pin})`;

  return `eb.analog_write(${pin}, ${fadeNumber})\n`;
};
