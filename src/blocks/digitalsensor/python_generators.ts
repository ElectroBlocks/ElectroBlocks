import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const digital_read_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "config_digital_read_" + pin
  ] = `eb.config_digital_read(${pin}) # Set up digital read for pin ${pin}.\n`;

  return "";
};

export const digital_read = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const pin = block.getFieldValue("PIN");
  const sensorType =
    block.workspace.getBlocksByType("digital_read_setup", false)
      .find(setup => setup.getFieldValue("PIN") === pin)?.getFieldValue("TYPE") ?? "SENSOR";
  if (sensorType == "IR_SENSOR") {
    return [`not eb.digital_read(${pin})`, PythonOrder.ATOMIC];
  }
  return [`eb.digital_read(${pin})`, PythonOrder.ATOMIC];
};
