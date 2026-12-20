import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const digital_write = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");

  arduinoSetupCode["digital_write_" + pin] =
    "   pinMode(" + pin + ", OUTPUT);  // Configures led pin as an output\n";

  const state = block.getFieldValue("STATE") === "ON" ? "HIGH" : "LOW";

  return "digitalWrite(" + pin + ", " + state + "); \n";
};

export const analog_write = function (block: Block, arduinoGenerator: CodeGenerator): string {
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
