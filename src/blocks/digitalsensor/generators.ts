import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoGenerator, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

arduinoGenerator["digital_read_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");

  arduinoSetupCode[
    "digital_read" + pin
  ] = `   pinMode(${pin}, INPUT); // Configures defined pin as an input \n`;

  return "";
};

pythonGenerator["digital_read_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "config_digital_read_" + pin
  ] = `eb.config_digital_read(${pin}) # Set up digital read for pin ${pin}.\n`;

  return "";
};

pythonGenerator["digital_read"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const sensorType =
    arduinoGenerator.information_["digital_read" + pin]?.sensorType ??
    "SENSOR";
  if (sensorType == "IR_SENSOR") {
    return [`not eb.digital_read(${pin})`, PythonOrder.ATOMIC];
  }
  return [`eb.digital_read(${pin})`, PythonOrder.ATOMIC];
};

arduinoGenerator["digital_read"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const sensorType =
    arduinoGenerator.information_["digital_read" + pin]?.sensorType ??
    "SENSOR";
  console.log(sensorType, 'sensorType');
  if (sensorType == "IR_SENSOR") {
    return ["!digitalRead(" + pin + ")", ArduinoOrder.ATOMIC];
  }
  return ["digitalRead(" + pin + ")", ArduinoOrder.ATOMIC];
};
