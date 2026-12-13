import * as Blockly from "blockly";
import { selectBoardBlockly } from "../../core/microcontroller/selectBoard";
import { arduinoFunctions, arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder } from "../../core/blockly/generators/python";

pythonGenerator["bluetooth_setup"] = function (block) {
  return "# Bluetooth is not supported in Python.";
};

arduinoGenerator["bluetooth_setup"] = function (block) {
  const rxPin = block.getFieldValue("PIN_RX");
  const txPin = block.getFieldValue("PIN_TX");
  arduinoLibraries["SoftwareSerial"] =
    "#include <SoftwareSerial.h>\n";

  arduinoLibraries["define_bluetooth"] =
    "\nSoftwareSerial blueToothSerial(" + txPin + ", " + rxPin + "); \n\n";
  arduinoFunctions[
    "getBluetoothMessage"
  ] = `String getBluetoothMessage() {
   if (bluetoothMessageDEV.length() > 0) {
     return bluetoothMessageDEV;
   }

   bluetoothMessageDEV = blueToothSerial.readStringUntil('|');

   return bluetoothMessageDEV;
};`;

  arduinoSetupCode["bluetooth_setup"] =
    "\tblueToothSerial.begin(" +
    selectBoardBlockly().serial_baud_rate +
    "); \n" +
    "\tdelay(1000); \n";

  return "";
};

arduinoGenerator["bluetooth_get_message"] = function (block) {
  return ["getBluetoothMessage()", ArduinoOrder.ATOMIC];
};

pythonGenerator["bluetooth_get_message"] = function (block) {
  return ["", PythonOrder.ATOMIC];
};

arduinoGenerator["bluetooth_has_message"] = function (block) {
  // available() returns the number of bytes.  Because 0 will return false
  // we can return 0 as false and greater than 0 as true for the blocks.
  return [
    "getBluetoothMessage().length() > 0",
    ArduinoOrder.ATOMIC,
  ];
};

pythonGenerator["bluetooth_has_message"] = function (block) {
  return [false, PythonOrder.ATOMIC];
};

arduinoGenerator["bluetooth_send_message"] = function (block) {
  const message = arduinoGenerator.valueToCode(
    block,
    "MESSAGE",
    ArduinoOrder.ATOMIC
  );

  return "blueToothSerial.println(" + message + ");\n";
};

pythonGenerator["bluetooth_send_message"] = function (block) {
  return "";
};