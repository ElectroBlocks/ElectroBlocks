import { type Block, type CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const button_setup = function (block: Block, pythonGenerator: CodeGenerator) : [string, PythonOrder] {
  const pin = block.getFieldValue("PIN");

  pythonSetupCode[
    "button_setup"
  ] = `eb.config_button(${pin}) # Set up button for pin ${pin}.\n`;
  return ["", PythonOrder.ATOMIC];
};

export const is_button_pressed = function (block: Block, pythonGenerator: CodeGenerator) : [string, PythonOrder] {
  const pin = block.getFieldValue("PIN");

  return [`eb.is_button_pressed(${pin})`, PythonOrder.ATOMIC];
};



export const release_button = function (block: Block, pythonGenerator: CodeGenerator) : [string, PythonOrder] {
  return ["", PythonOrder.ATOMIC];
};
