import type { Block, CodeGenerator } from "blockly";
import { pythonDefintions, pythonImports, PythonOrder } from "../../core/blockly/generators/python";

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

export function createColorStructPy() {
  pythonImports["import_dataclass"] = `
from dataclasses import dataclass`;
  pythonDefintions["color_struct"] = `
@dataclass
class DevColor:
  red: float
  green: float
  blue: float
  `;
}

export const color_picker_custom = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const rgb = hexToRgb(block.getFieldValue("COLOR"));
  createColorStructPy();
  return [
    `DevColor(${rgb.r}, ${rgb.g}, ${rgb.b})`,
    PythonOrder.ATOMIC,
  ];
};

export const colour_random = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  createColorStructPy();

  pythonImports["import_random"] = "import random";

  return [
    "DevColor(random.randint(0, 255), random.randint(0,255), random.randint(0,255))",
    PythonOrder.ATOMIC,
  ];
};

export const colour_rgb = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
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
    `DevColor(${red}, ${green}, ${blue})`,
    PythonOrder.ATOMIC
  ];
};
