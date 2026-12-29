import type { Block, CodeGenerator } from "blockly";
import { arduinoLibraries, ArduinoOrder } from "../../core/blockly/generators/arduino";

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

export function createColorStruct() {

  arduinoLibraries["color_struct"] = `struct DevColor {
    double red;
    double green;
    double blue;
};`;
}

export const color_picker_custom = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  const rgb = hexToRgb(block.getFieldValue("COLOR"));
  createColorStruct();
  return [
    "{ " + rgb.r + ", " + rgb.g + ", " + rgb.b + "}",
    ArduinoOrder.ATOMIC,
  ];
};

export const colour_random = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  createColorStruct();
  return [
    "{ random(0, 255), random(0, 255), random(0, 255)}",
    ArduinoOrder.ATOMIC,
  ];
};

export const colour_rgb = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  createColorStruct();
  const red = arduinoGenerator.valueToCode(
    block,
    "RED",
    ArduinoOrder.ATOMIC
  );
  const green = arduinoGenerator.valueToCode(
    block,
    "GREEN",
    ArduinoOrder.ATOMIC
  );
  const blue = arduinoGenerator.valueToCode(
    block,
    "BLUE",
    ArduinoOrder.ATOMIC
  );

  return [
    "{ " + red + ", " + green + ", " + blue + "}",
    ArduinoOrder.ATOMIC,
  ];
};
