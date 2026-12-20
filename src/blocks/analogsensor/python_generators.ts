import type { Block } from "blockly";
import * as Blockly from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";



export const analog_read = function (block: Block, pythonGenerator: Blockly.CodeGenerator): [string, PythonOrder] {
  const pin = block.getFieldValue("PIN");

  return ["eb.analog_read('" + pin + "')", PythonOrder.ATOMIC];
};

export const analog_read_setup = function (block: Block, pythonGenerator: Blockly.CodeGenerator): [string, PythonOrder] {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "analog_read_config" + pin
  ] = `eb.analog_read_config('${pin}') # Set up analog read for pin ${pin}.\n`;

  return ["", PythonOrder.ATOMIC];
};
