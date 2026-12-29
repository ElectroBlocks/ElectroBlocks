import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoFunctions, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { selectBoardBlockly } from "../../core/microcontroller/selectBoard";

export function stepSerialBegin() {
  arduinoSetupCode["serial_begin"] =
    "   Serial.begin(" +
    selectBoardBlockly().serial_baud_rate +
    "); \n" +
    "   Serial.setTimeout(100);\n";

}

function addSerialReader() {
  arduinoFunctions["setSerialMessage"] =
      `void setSerialMessage() {
  if (Serial.available() > 0) {
      serialMessageDEV = Serial.readStringUntil('|');
      serialMessageDEV.trim();
  }
}
  `;
}

export const message_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  stepSerialBegin();

  return "";
};

export const arduino_get_message = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  addSerialReader();
  return ["serialMessageDEV", ArduinoOrder.ATOMIC];
};

export const arduino_receive_message = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  addSerialReader();
  return ["(serialMessageDEV.length() > 0)", ArduinoOrder.ATOMIC];
};

export const arduino_send_message = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const message = arduinoGenerator.valueToCode(
    block,
    "MESSAGE",
    ArduinoOrder.ATOMIC
  );

  return (
    "Serial.println(" +
    message +
    ");\n" +
    "Serial.flush(); // Waits until outgoing buffer is empty \n"
  );
};
