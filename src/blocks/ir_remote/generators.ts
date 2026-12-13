import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoFunctions, arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

arduinoGenerator["ir_remote_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN") || "2";
  arduinoLibraries[
    "define_ir_remote"
  ] = `#include <IRremote.hpp> // Include the IRremote library for infrared communication
bool developer_ir_remote_found = false; // whether ir remote was pressed
int developer_ir_remote_command = -1; // the button pressed by the ir remote
`;

  arduinoSetupCode[
    "setup_ir_remote"
  ] = `   IrReceiver.begin(${pin}, true); // \n`;
  arduinoFunctions[
    "ir_remote_scan"
  ] = `void irRemoteLoopScan() {
  if (!IrReceiver.decode()) {
    developer_ir_remote_found = false;
    developer_ir_remote_command = -1;
    IrReceiver.resume();
    return;
  }

  // Short-circuit noisy/overflow frames
  if (IrReceiver.decodedIRData.flags & IRDATA_FLAGS_WAS_OVERFLOW) {
    // Too long/garbled signal, skip
    IrReceiver.resume();
    developer_ir_remote_found = false;
    developer_ir_remote_command = -1;
    return;
  }

  // Ignore repeat frames (user holding the button)
  if (IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT) {
    IrReceiver.resume();
    developer_ir_remote_found = false;
    developer_ir_remote_command = -1;
    return;
  }

  developer_ir_remote_found = true;
  developer_ir_remote_command = IrReceiver.decodedIRData.command;
  IrReceiver.resume();
}`;

  return "";
};

arduinoGenerator["ir_remote_has_code_receive"] = function () {
  return ["developer_ir_remote_found", ArduinoOrder.ATOMIC];
};

arduinoGenerator["ir_remote_get_code"] = function () {
  return ["developer_ir_remote_command", ArduinoOrder.ATOMIC];
};

pythonGenerator["ir_remote_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN") || "2";
  pythonSetupCode[
    "ir"
  ] = `eb.config_ir_remote(${pin}) # IR Remote Config\n`;

  return "";
};

pythonGenerator["ir_remote_has_code_receive"] = function (block: Block) {
  return ["eb.ir_remote_has_sensed_code()", PythonOrder.ATOMIC];
};

pythonGenerator["ir_remote_get_code"] = function (block: Block) {
  return ["eb.ir_remote_get_code()", PythonOrder.ATOMIC];
};
