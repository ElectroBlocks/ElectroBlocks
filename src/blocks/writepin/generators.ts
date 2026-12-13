import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoGenerator, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, pythonSetupCode, PythonOrder } from "../../core/blockly/generators/python";

arduinoGenerator["digital_write"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");

  arduinoSetupCode["digital_write_" + pin] =
    "   pinMode(" + pin + ", OUTPUT);  // Configures led pin as an output\n";

  const state = block.getFieldValue("STATE") === "ON" ? "HIGH" : "LOW";

  return "digitalWrite(" + pin + ", " + state + "); \n";
};

pythonGenerator["digital_write"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");
  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.digital_write_config(${pin})\n`;

  const ledState = state === "ON" ? "1" : "0";
  return `eb.digital_write(${pin}, ${ledState}) # Turns the led ${state.toLowerCase()}\n`;
};

arduinoGenerator["analog_write"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  arduinoSetupCode["analog_write_" + pin] =
    "   pinMode(" + pin + ", OUTPUT);  // Configures led pin as an output\n";

  const numberToSend = arduinoGenerator.valueToCode(
    block,
    "WRITE_VALUE",
    ArduinoOrder.ATOMIC
  );

  return "analogWrite(" + pin + ", " + numberToSend + "); \n";
};

pythonGenerator["analog_write"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  // Grab the value plugged into the WRITE_VALUE input (0.0–1.0)
  const value =
    pythonGenerator.valueToCode(
      block,
      "WRITE_VALUE",
      PythonOrder.ATOMIC
    ) || "0";

  pythonSetupCode[
    "write_pin_" + pin
  ] = `eb.analog_write_config(${pin})`;

  return `eb.analog_write(${pin}, ${value})\n`;
};

