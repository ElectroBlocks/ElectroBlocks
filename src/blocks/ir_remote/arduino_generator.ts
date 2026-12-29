import type { Block, CodeGenerator } from "blockly";
import { arduinoFunctions, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const ir_remote_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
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

export const ir_remote_has_code_receive = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  return ["developer_ir_remote_found", ArduinoOrder.ATOMIC];
};

export const ir_remote_get_code = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  return ["developer_ir_remote_command", ArduinoOrder.ATOMIC];
};
