import { type Block, type CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";



export const button_setup = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
  const pin = block.getFieldValue("PIN");
  const inputType = "INPUT_PULLUP";

  arduinoSetupCode[
    "btn_pin_" + pin
  ] = `   // button pin uses internal pull-up resistor.  LOW mean on and HIGH means off.
   pinMode(${pin}, ${inputType}); \n`;

  return ["", ArduinoOrder.ATOMIC];
};

export const is_button_pressed = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
  const pin = block.getFieldValue("PIN");
  return [`(digitalRead(${pin}) == LOW)`, ArduinoOrder.ATOMIC];
};

// This is a simulation only block
export const release_button = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
  return ["", ArduinoOrder.ATOMIC];
};
