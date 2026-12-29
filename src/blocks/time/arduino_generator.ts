import type { Block, CodeGenerator } from "blockly";
import { arduinoFunctions, ArduinoOrder } from "../../core/blockly/generators/arduino";

export function isPureNumber(str) {
  // Check if the string matches a valid number pattern
  const numberPattern = /^[+-]?\d+(\.\d+)?$/; // Matches integers and decimals
  return numberPattern.test(str);
}

export const time_seconds = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  arduinoFunctions["secondsArduinoBeenOn"] =
    "double secondsArduinoBeenOn() {\n" +
    "\treturn millis() / 1000.0;\n" +
    "}\n";

  return ["secondsArduinoBeenOn()", ArduinoOrder.ATOMIC];
};

export const delay_block = function (block: Block, arduinoGenerator: CodeGenerator): string {
  let delay =
    arduinoGenerator.valueToCode(
      block,
      "DELAY",
      ArduinoOrder.ATOMIC
    ) || 1;

  if (isPureNumber(delay)) {
    delay = Math.ceil(+delay * 1000);
    return `delay(${delay}); // Wait for the given/defined milliseconds.\n`;
  }
  return `delay(round(${delay} * 1000)); // Wait for the given/defined milliseconds.\n`;
};

export const time_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return "";
};
