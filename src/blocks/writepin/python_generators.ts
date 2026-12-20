import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const digital_write = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");
  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.digital_write_config(${pin})\n`;

  const ledState = state === "ON" ? "1" : "0";
  return `eb.digital_write(${pin}, ${ledState}) # Turns the led ${state.toLowerCase()}\n`;
};

export const analog_write = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  // Grab the value plugged into the WRITE_VALUE input (0.0–1.0)
  const value =
    pythonGenerator.valueToCode(
      block,
      "WRITE_VALUE",
      PythonOrder.ATOMIC
    ) || "0";

  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.analog_write_config(${pin})`;

  return `eb.analog_write(${pin}, ${value})\n`;
};
