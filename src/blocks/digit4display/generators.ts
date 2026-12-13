import Blockly, { type Block } from "blockly";
import { arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

pythonGenerator["digital_display_setup"] = function (block: Block) {
  let dioPin = block.getFieldValue("DIO_PIN");
  let clkPin = block.getFieldValue("CLK_PIN");
  pythonSetupCode[
    "tm"
  ] = `eb.config_digital_display(${dioPin}, ${clkPin})\n`;

  return "";
};

arduinoGenerator["digital_display_setup"] = function (block: Block) {
  let dioPin = block.getFieldValue("DIO_PIN");
  let clkPin = block.getFieldValue("CLK_PIN");

  arduinoLibraries["define_digital_display"] = `
#include <TM1637.h>  // Includes the library for the TM1637 7-segment display
const byte PIN_CLK = ${clkPin};   // Defines CLK pin for the display
const byte PIN_DIO = ${dioPin};   // Defines DIO pin for the display
// Initializes the 7-segment display with CLK and DIO pins
TM1637    tm(PIN_CLK, PIN_DIO);`;

  arduinoSetupCode["digital_display_setup"] = `  tm.begin();
  tm.setBrightness(100);
  tm.clearScreen();
`;

  let code = "";
  return code;
};

pythonGenerator["digital_display_set"] = function (block) {
  let text = pythonGenerator.valueToCode(
    block,
    "TEXT",
    PythonOrder.ATOMIC
  );
  let colonOn = block.getFieldValue("COLON") == "TRUE" ? "True" : "False";

  return `eb.set_digital_display(${colonOn}, ${text})\n`;
};

arduinoGenerator["digital_display_set"] = function (block) {
  let text = arduinoGenerator.valueToCode(
    block,
    "TEXT",
    ArduinoOrder.ATOMIC
  );
  let colonOn = block.getFieldValue("COLON") == "TRUE";

  // This has to 4 in order to get the colons to work
  let code = `
tm.clearScreen();
${colonOn ? "tm.colonOn();" : "tm.colonOff();"}
tm.display(${text});
`;
  return code;
};
