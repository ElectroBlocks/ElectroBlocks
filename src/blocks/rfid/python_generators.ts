import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from '../../core/blockly/generators/python';

export const rfid_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const txPin = block.getFieldValue("PIN_TX");
  const rxPin = block.getFieldValue("PIN_RX");

  pythonSetupCode[
    "rfid"
  ] = `eb.config_rfid(${rxPin}, ${txPin}) # Setup RFID Sensor. Recieve Pin = ${rxPin} Transmit Pn = ${txPin}\n`;

  return "";
};

export const rfid_scan = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.rfid_sensed_card()", PythonOrder.ATOMIC];
};

export const rfid_tag = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.rfid_tag_number()", PythonOrder.ATOMIC];
};
