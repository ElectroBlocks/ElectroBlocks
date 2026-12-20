import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const digital_read_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");

  arduinoSetupCode[
    "digital_read" + pin
  ] = `   pinMode(${pin}, INPUT); // Configures defined pin as an input \n`;

  return "";
};

export const digital_read = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  const pin = block.getFieldValue("PIN");
  const sensorType =
    block.workspace.getBlocksByType("digital_read_setup", false)
      .find(setup => setup.getFieldValue("PIN") === pin)?.getFieldValue("TYPE") ?? "SENSOR";
  if (sensorType == "IR_SENSOR") {
    return ["!digitalRead(" + pin + ")", ArduinoOrder.ATOMIC];
  }
  return ["digitalRead(" + pin + ")", ArduinoOrder.ATOMIC];
};
