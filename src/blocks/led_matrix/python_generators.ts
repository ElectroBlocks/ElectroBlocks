import type { Block, CodeGenerator } from "blockly";
import { PythonOrder } from "../../core/blockly/generators/python";

export const led_matrix_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const dataPin = block.getFieldValue("PIN_DATA");
  const clkPin = block.getFieldValue("PIN_CLK");
  const csPin = block.getFieldValue("PIN_CS");
  const isBreadboard = block.getFieldValue("BREADBOARD") === "TRUE";

  return `eb.config_led_matrix(${dataPin},${csPin},${clkPin}, ${
    isBreadboard ? "True" : "False"
  })`;
};

export const led_matrix_make_draw = function (block: Block, pythonGenerator: CodeGenerator): string {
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

export const led_matrix_turn_one_on_off = function (block: Block, pythonGenerator: CodeGenerator): string {
  const row = pythonGenerator.valueToCode(
    block,
    "ROW",
    PythonOrder.ATOMIC
  );
  let column = pythonGenerator.valueToCode(
    block,
    "COLUMN",
    PythonOrder.ATOMIC
  );

  const state = block.getFieldValue("STATE") === "ON";

  return `eb.set_led_matrix_led(${row}, ${column}, ${
    state ? "True" : "False"
  }) \n`;
};
