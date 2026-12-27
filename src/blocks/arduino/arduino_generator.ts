import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder } from "../../core/blockly/generators/arduino";
import { getBlockByType } from "../../core/blockly/helpers/block.helper";


export const arduino_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const statementsSetup = arduinoGenerator.statementToCode(block, "setup");

  return  "\n// Initialise the program settings and configurations" +
    "\nvoid setup() { \n" +
    "__REPLACE_WITH_SETUP_CODE" +
    statementsSetup +
    "}\n"
;
};

export const arduino_loop = function (block: Block, arduinoGenerator: CodeGenerator): string  {
  const statementsLoop = arduinoGenerator.statementToCode(block, "loop");

  let resetBluetoothVariable = "";
  let resetMessageVariable = "";
  let resetIrRemoteCode = "";
  let getNewTempReading = "";
  let setJoyStickValues = "";
  let setSerialMessageDEV = "";
  let rfidSensorCheckCall = "";

  if (getBlockByType("bluetooth_setup")?.isEnabled()) {
    resetBluetoothVariable = '\tbluetoothMessageDEV = ""; \n';
  }

  if (getBlockByType("joystick_setup")?.isEnabled()) {
    setJoyStickValues = "\tsetJoyStickValues(); \n";
  }

  if (block.workspace.getAllBlocks(false).some(b =>
    b.isEnabled() && ["arduino_get_message", "arduino_receive_message"].includes(b.type)
  )) {
    resetMessageVariable = '  serialMessageDEV= ""; \n';
    setSerialMessageDEV = "  setSerialMessage();\n";
  }

  if (getBlockByType("ir_remote_setup")?.isEnabled()) {
    resetIrRemoteCode =
      "  irRemoteLoopScan(); // Checks for then ir loop scan. \n";
  }

  if (getBlockByType("rfid_setup")?.isEnabled()) {
    rfidSensorCheckCall = "   updateRFIDState();\n";
  }

  return  "// The void loop function runs over and over again forever." +
    "\nvoid loop() { \n" +
    setSerialMessageDEV +
    rfidSensorCheckCall +
    statementsLoop +
    resetBluetoothVariable +
    resetMessageVariable +
    resetIrRemoteCode +
    setJoyStickValues +
    (setSerialMessageDEV ? "  delay(10); // stops serial flooding.\n" : "") +
    "}";
};
