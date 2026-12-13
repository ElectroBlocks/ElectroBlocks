import Blockly, { type BlockSvg } from "blockly";
import { arduinoGenerator, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

arduinoGenerator["button_setup"] = function (block: BlockSvg) {
  const pin = block.getFieldValue("PIN");
  const inputType = "INPUT_PULLUP";

  arduinoSetupCode[
    "btn_pin_" + pin
  ] = `   // button pin uses internal pull-up resistor.  LOW mean on and HIGH means off.
   pinMode(${pin}, ${inputType}); \n`;

  return "";
};

pythonGenerator["button_setup"] = function (block: BlockSvg) {
  const pin = block.getFieldValue("PIN");

  pythonSetupCode[
    "button_setup"
  ] = `eb.config_button(${pin}) # Set up button for pin ${pin}.\n`;
  return "";
};

pythonGenerator["is_button_pressed"] = function (block: BlockSvg) {
  const pin = block.getFieldValue("PIN");

  return [`eb.is_button_pressed(${pin})`, PythonOrder.ATOMIC];
};

arduinoGenerator["is_button_pressed"] = function (block: BlockSvg) {
  const pin = block.getFieldValue("PIN");
  return [`(digitalRead(${pin}) == LOW)`, ArduinoOrder.ATOMIC];
};

// This is a simulation only block
arduinoGenerator["release_button"] = function (block: BlockSvg) {
  return "";
};

pythonGenerator["release_button"] = function (block: BlockSvg) {
  return "";
};
