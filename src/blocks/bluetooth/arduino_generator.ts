import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoFunctions, arduinoLibraries, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { selectBoardBlockly } from "../../core/microcontroller/selectBoard";

export const bluetooth_setup = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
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

  return ["", ArduinoOrder.ATOMIC];
};

export const bluetooth_get_message = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  return ["getBluetoothMessage()", ArduinoOrder.ATOMIC];
};

export const bluetooth_has_message = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // available() returns the number of bytes.  Because 0 will return false
  // we can return 0 as false and greater than 0 as true for the blocks.
  return [
    "getBluetoothMessage().length() > 0",
    ArduinoOrder.ATOMIC,
  ];
};

export const bluetooth_send_message = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
  const message = arduinoGenerator.valueToCode(
    block,
    "MESSAGE",
    ArduinoOrder.ATOMIC
  );

  return ["blueToothSerial.println(" + message + ");\n", ArduinoOrder.ATOMIC];
};
