import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";



export const analog_read_setup = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder]  {
  const pin = block.getFieldValue("PIN");

  arduinoSetupCode[
    "analog_read" + pin
  ] = `   pinMode(${pin}, INPUT); // Configures defined pin as an input \n`;

  return ["", ArduinoOrder.ATOMIC];
};

export const analog_read = function (block: Block, arduinoGenerator: CodeGenerator):  [string, ArduinoOrder]   {
  const pin = block.getFieldValue("PIN");

  return ["(double)analogRead(" + pin + ")", ArduinoOrder.ATOMIC];
};
