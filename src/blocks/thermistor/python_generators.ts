import type { CodeGenerator } from "blockly";
import { Block } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const thermistor_read = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  var unit = block.getFieldValue("UNIT");
  if (unit == "C") {
    return [`eb.thermistor_celsius()`, PythonOrder.ATOMIC];
  }

  return [`eb.thermistor_fahrenheit()`, PythonOrder.ATOMIC];
};

export const thermistor_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "thermistor_setup"
  ] = `eb.config_thermistor('${pin}') # Set's up the thermistor.\n`;

  return "";
};
