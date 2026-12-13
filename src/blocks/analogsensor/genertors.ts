import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoGenerator, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

arduinoGenerator["analog_read_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");

  arduinoSetupCode[
    "analog_read" + pin
  ] = `   pinMode(${pin}, INPUT); // Configures defined pin as an input \n`;

  return "";
};

arduinoGenerator["analog_read"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");

  return ["(double)analogRead(" + pin + ")", ArduinoOrder.ATOMIC];
};

pythonGenerator["analog_read"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");

  return ["eb.analog_read('" + pin + "')", PythonOrder.ATOMIC];
};

pythonGenerator["analog_read_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "analog_read_config" + pin
  ] = `eb.analog_read_config('${pin}') # Set up analog read for pin ${pin}.\n`;

  return "";
};
