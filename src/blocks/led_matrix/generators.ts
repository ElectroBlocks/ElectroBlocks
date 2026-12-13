import * as Blockly from "blockly";
import { arduinoGenerator, arduinoLibraries, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder } from "../../core/blockly/generators/python";
// TODO REPLACE WITH THIS -> https://github.com/valmat/LedMatrix

pythonGenerator["led_matrix_setup"] = function (block) {
  const dataPin = block.getFieldValue("PIN_DATA");
  const clkPin = block.getFieldValue("PIN_CLK");
  const csPin = block.getFieldValue("PIN_CS");
  const isBreadboard = block.getFieldValue("BREADBOARD") === "TRUE";

  return `eb.config_led_matrix(${dataPin},${csPin},${clkPin}, ${
    isBreadboard ? "True" : "False"
  })`;
};
arduinoGenerator["led_matrix_setup"] = function (block) {
  const dataPin = block.getFieldValue("PIN_DATA");
  const clkPin = block.getFieldValue("PIN_CLK");
  const csPin = block.getFieldValue("PIN_CS");
  const usingBreadboard = block.getFieldValue("BREADBOARD") === "TRUE";

  arduinoLibraries[
    "define_led_matrix"
  ] = `// This a wrapper library on LedControl that allows us to rotate for breadboards
#include "LedMatrix.h";`;
  arduinoLibraries["ledObject"] = `
LedMatrix lm(${dataPin}, ${clkPin}, ${csPin}, LedMatrix::R0, ${usingBreadboard});
byte developer_ledmatrix_image[8] = {
    B00000000,
    B00000000,
    B00000000,
    B00000000,
    B00000000,
    B00000000,
    B00000000,
    B00000000
};`;

  return "";
};

pythonGenerator["led_matrix_make_draw"] = function (block) {
  let code = "\neb.draw_led_matrix([\n";
  for (let i = 1; i <= 8; i += 1) {
    code += '\t"b';
    for (let j = 1; j <= 8; j += 1) {
      const lightState =
        block.getFieldValue(i + "," + j).toLowerCase() === "true";
      code += lightState ? "1" : "0";
    }
    code += '",\n';
  }
  code += "])\n\n";
  return code;
};
arduinoGenerator["led_matrix_make_draw"] = function (block) {
  let code = "\n";
  for (let i = 1; i <= 8; i += 1) {
    code += `developer_ledmatrix_image[${i - 1}] = B`;
    for (let j = 1; j <= 8; j += 1) {
      const lightState =
        block.getFieldValue(i + "," + j).toLowerCase() === "true";
      code += lightState ? "1" : "0";
    }
    code += `;\n`;
  }

  code += "lm.setImage(developer_ledmatrix_image); // Turns on the leds\n\n";
  return code;
};

pythonGenerator["led_matrix_turn_one_on_off"] = function (block) {
  const row = arduinoGenerator.valueToCode(
    block,
    "ROW",
    PythonOrder.ATOMIC
  );
  let column = arduinoGenerator.valueToCode(
    block,
    "COLUMN",
    PythonOrder.ATOMIC
  );

  const state = block.getFieldValue("STATE") === "ON";

  return `eb.set_led_matrix_led(${row}, ${column}, ${
    state ? "True" : "False"
  }) \n`;
};

arduinoGenerator["led_matrix_turn_one_on_off"] = function (block) {
  // todo fix code with variables
  const row = arduinoGenerator.valueToCode(
    block,
    "ROW",
    ArduinoOrder.ATOMIC
  );
  let column = arduinoGenerator.valueToCode(
    block,
    "COLUMN",
    ArduinoOrder.ATOMIC
  );

  const state = block.getFieldValue("STATE") === "ON" ? "true" : "false";

  return `\nlm.setPixel(${column}, ${row}, ${state}); // change one pixel in the buffer. 
lm.setImage(); // changes the pixels on the device\n
`;
};
