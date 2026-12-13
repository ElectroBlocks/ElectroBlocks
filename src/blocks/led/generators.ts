import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoGenerator, arduinoSetupCode, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

arduinoGenerator["led"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");

  arduinoSetupCode["led_pin" + pin] =
    "   pinMode(" + pin + ", OUTPUT);  // Configures led pin as an output\n";
  const ledState = state === "ON" ? "HIGH" : "LOW";
  return `digitalWrite(${pin}, ${ledState}); // Set defined pin to ${
    ledState == "HIGH" ? "HIGH (turn it on)." : "LOW (turn it off)."
  }\n`;
};

pythonGenerator["led"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");
  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.digital_write_config(${pin})\n`;

  const ledState = state === "ON" ? "1" : "0";
  return `eb.digital_write(${pin}, ${ledState}) # Turns the led ${state.toLowerCase()}\n`;
};

pythonGenerator["led_fade"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const fadeNumber = pythonGenerator.valueToCode(
    block,
    "FADE",
    PythonOrder.ATOMIC
  );

  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.analog_write_config(${pin})`;

  return `eb.analog_write(${pin}, ${fadeNumber})\n`;
};


arduinoGenerator["led_fade"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const fadeNumber = arduinoGenerator.valueToCode(
    block,
    "FADE",
    ArduinoOrder.ATOMIC
  );

  arduinoSetupCode["led_pin" + pin] =
    "   pinMode(" + pin + ", OUTPUT); // Configures led pin as an output\n";

  return "analogWrite(" + pin + ", " + (fadeNumber || 1) + "); \n";
};
