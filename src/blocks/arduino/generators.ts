import * as Blockly from "blockly";
import { Block } from "blockly";
import _ from "lodash";
import { getBlockByType } from "../../core/blockly/helpers/block.helper";
import { arduinoGenerator } from "../../core/blockly/generators/arduino";
import { pythonGenerator } from "../../core/blockly/generators/python";

pythonGenerator["arduino_setup"] = function (block: Block) {
    const statementsSetup = pythonGenerator.statementToCode(block, "setup");

    return `def setup():
${statementsSetup}

# Call Setup Function to do what the arduino does. Only gets called once.
setup() 
`;
};

arduinoGenerator["arduino_setup"] = function (block: Block) {
  const statementsSetup = arduinoGenerator.statementToCode(block, "setup");

  return (
    "\n// Initialise the program settings and configurations" +
    "\nvoid setup() { \n" +
    "__REPLACE_WITH_SETUP_CODE" +
    statementsSetup +
    "}\n"
  );
};

pythonGenerator["arduino_loop"] = function (block: Block) {
  const statementsLoop = pythonGenerator.statementToCode(block, "loop");
  return `
while True:
${statementsLoop}
`;
};

arduinoGenerator["arduino_loop"] = function (block: Block) {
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

  if (getBlockByType("message_setup")?.isEnabled()) {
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

  return (
    "// The void loop function runs over and over again forever." +
    "\nvoid loop() { \n" +
    setSerialMessageDEV +
    rfidSensorCheckCall +
    statementsLoop +
    resetBluetoothVariable +
    resetMessageVariable +
    resetIrRemoteCode +
    setJoyStickValues +
    "  delay(10); // stops serial flooding.\n" +
    "}"
  );
};
