import * as Blockly from "blockly";
import { selectBoardBlockly } from "../../core/microcontroller/selectBoard";
import { arduinoSetupCode, arduinoFunctions, arduinoGenerator } from "../../core/blockly/generators/arduino";
import { pythonGenerator, pythonSetupCode, pythonImports, PythonOrder } from "../../core/blockly/generators/python";

export function stepSerialBegin() {
  arduinoSetupCode["serial_begin"] =
    "   Serial.begin(" +
    selectBoardBlockly().serial_baud_rate +
    "); \n" +
    "   Serial.setTimeout(100);\n";
  
    arduinoFunctions["setSerialMessage"] =
      `void setSerialMessage() {
  if (Serial.available() > 0) {
      serialMessageDEV = Serial.readStringUntil('|');
      serialMessageDEV.trim();      
  }
}
  `;
}
pythonGenerator["message_setup"] = () => "";
arduinoGenerator["message_setup"] = function () {
  stepSerialBegin();

  return "";
};

pythonGenerator["arduino_get_message"] = function (block) {
  pythonSetupCode["print_warning"] =
    'print("ℹ️ Input and message receiving are not available in Python mode yet.")\n';
  return [
    "'⚠️ Receiving messages isn’t supported in Python mode yet.'",
    PythonOrder.ATOMIC,
  ];
};

arduinoGenerator["arduino_get_message"] = function (block) {
  arduinoGenerator.information_["message_recieve_block"] = true;
  return ["serialMessageDEV", ArduinoOrder.ATOMIC];
};

pythonGenerator["arduino_receive_message"] = () => {
  pythonImports["print_warning"] = ``;
  pythonSetupCode["print_warning"] =
    'print("ℹ️ Input and message receiving are not available in Python mode yet.")\n';

  return ["False", PythonOrder.ATOMIC,];
};

arduinoGenerator["arduino_receive_message"] = function (block) {
  arduinoGenerator.information_["message_recieve_block"] = true;
  return ["(serialMessageDEV.length() > 0)", ArduinoOrder.ATOMIC];
};
pythonGenerator["arduino_send_message"] = function (block) {
  const message = pythonGenerator.valueToCode(
    block,
    "MESSAGE",
    PythonOrder.ATOMIC,
  );

  return `print(${message})\n`;
};

arduinoGenerator["arduino_send_message"] = function (block) {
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
