import * as Blockly from "blockly";
import { arduinoGenerator, arduinoLibraries, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonImports, pythonDefintions, pythonGenerator, PythonOrder } from "../../core/blockly/generators/python";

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

export function createColorStructPy() {
  pythonImports["import_dataclass"] = `
from dataclasses import dataclass`;
  pythonDefintions["color_struct"] = `  
@dataclass
class RGB:
  red: float
  green: float
  blue: float
  `;
}

arduinoGenerator["color_picker_custom"] = function (block) {
  const rgb = hexToRgb(block.getFieldValue("COLOR"));
  createColorStruct();
  return [
    "{ " + rgb.r + ", " + rgb.g + ", " + rgb.b + "}",
    ArduinoOrder.ATOMIC,
  ];
};

pythonGenerator["color_picker_custom"] = function (block) {
  const rgb = hexToRgb(block.getFieldValue("COLOR"));
  createColorStructPy();
  return [
    `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    PythonOrder.ATOMIC,
  ];
};



arduinoGenerator["colour_random"] = function (block) {
  createColorStruct();
  return [
    "{ random(0, 255), random(0, 255), random(0, 255)}",
    ArduinoOrder.ATOMIC,
  ];
};

pythonGenerator["colour_random"] = function (block) {
  createColorStructPy();

  pythonImports["import_random"] = "import random";

  return [
    "RGB(random.randint(0, 255), random.randint(0,255), random.randint(0,255))",
    PythonOrder.ATOMIC,
  ];
};

arduinoGenerator["colour_rgb"] = function (block) {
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

pythonGenerator["colour_rgb"] = function (block) {
  createColorStructPy();
  const red = pythonGenerator.valueToCode(
    block,
    "RED",
    PythonOrder.ATOMIC
  );
  const green = pythonGenerator.valueToCode(
    block,
    "GREEN",
    PythonOrder.ATOMIC
  );
  const blue = pythonGenerator.valueToCode(
    block,
    "BLUE",
    PythonOrder.ATOMIC
  );
  
  return [
    `RGB(${red}, ${green}, ${blue})`,
    PythonOrder.ATOMIC
  ];
};


