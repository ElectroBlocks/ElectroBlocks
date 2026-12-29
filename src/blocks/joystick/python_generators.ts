import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const joystick_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  var pinX = block.getFieldValue("PIN_X");
  var pinY = block.getFieldValue("PIN_Y");
  var pinButton = block.getFieldValue("PIN_BUTTON");

  pythonSetupCode[
    "joystick"
  ] = `eb.config_joystick("${pinX}", "${pinY}", ${pinButton}) # Configures the joystick\n`;
  return "";
};

export const joystick_angle = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.joystick_angle()", PythonOrder.ATOMIC,];
};

export const joystick_button = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.is_joystick_button_pressed()", PythonOrder.ATOMIC];
};

export const joystick_engaged = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.is_joystick_engaged()", PythonOrder.ATOMIC];
};
