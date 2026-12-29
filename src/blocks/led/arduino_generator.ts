import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const led = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  const state = block.getFieldValue("STATE");

  arduinoSetupCode["led_pin" + pin] =
    "   pinMode(" + pin + ", OUTPUT);  // Configures led pin as an output\n";
  const ledState = state === "ON" ? "HIGH" : "LOW";
  return `digitalWrite(${pin}, ${ledState}); // Set defined pin to ${
    ledState == "HIGH" ? "HIGH (turn it on)." : "LOW (turn it off)."
  }\n`;
};

export const led_fade = function (block: Block, arduinoGenerator: CodeGenerator): string {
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
