import type { CodeGenerator } from "blockly";
import { type Block } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const digital_display_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  let dioPin = block.getFieldValue("DIO_PIN");
  let clkPin = block.getFieldValue("CLK_PIN");
  pythonSetupCode[
    "tm"
  ] = `eb.config_digital_display(${dioPin}, ${clkPin})\n`;

  return "";
};

export const digital_display_set = function (block: Block, pythonGenerator: CodeGenerator): string {
  let text = pythonGenerator.valueToCode(
    block,
    "TEXT",
    PythonOrder.ATOMIC
  );
  let colonOn = block.getFieldValue("COLON") == "TRUE" ? "True" : "False";

  return `eb.set_digital_display(${colonOn}, ${text})\n`;
};
