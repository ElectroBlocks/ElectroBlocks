import * as Blockly from "blockly";
import { arduinoFunctions, arduinoGenerator, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonGenerator, pythonDefintions, pythonImports } from "../../core/blockly/generators/python";


export function isPureNumber(str) {
  // Check if the string matches a valid number pattern
  const numberPattern = /^[+-]?\d+(\.\d+)?$/; // Matches integers and decimals
  return numberPattern.test(str);
}

arduinoGenerator["time_seconds"] = function (block) {
  arduinoFunctions["secondsArduinoBeenOn"] =
    "double secondsArduinoBeenOn() {\n" +
    "\treturn millis() / 1000.0;\n" +
    "}\n";

  return ["secondsArduinoBeenOn()", ArduinoOrder.ATOMIC];
};

pythonGenerator["time_seconds"] = function (block) {
  pythonDefintions["start_time"] =
    "arduino_start_time = time.time() # Start time of the Arduino program\n";

  return [
    "(time.time() - arduino_start_time)",
    ArduinoOrder.ATOMIC,
  ];
};

arduinoGenerator["delay_block"] = function (block) {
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

pythonGenerator["delay_block"] = function (block) {
  pythonImports["delay"] =
    "import time # imports the time library\n";
  let delay =
    arduinoGenerator.valueToCode(
      block,
      "DELAY",
      ArduinoOrder.ATOMIC
    ) || 1;

  return `time.sleep(${delay}) # Wait for the given/defined seconds.\n`;
};

arduinoGenerator["time_setup"] = function () {
  return "";
};

pythonGenerator["time_setup"] = function () {
  return "";
};
