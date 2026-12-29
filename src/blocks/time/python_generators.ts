import type { Block, CodeGenerator } from "blockly";
import { pythonDefintions, pythonImports, PythonOrder } from "../../core/blockly/generators/python";

export const time_seconds = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  pythonDefintions["start_time"] =
    "arduino_start_time = time.time() # Start time of the Arduino program\n";

  return [
    "(time.time() - arduino_start_time)",
    PythonOrder.ATOMIC,
  ];
};

export const delay_block = function (block: Block, pythonGenerator: CodeGenerator): string {
  pythonImports["delay"] =
    "import time # imports the time library\n";
  let delay =
    pythonGenerator.valueToCode(
      block,
      "DELAY",
      PythonOrder.ATOMIC
    ) || 1;

  return `time.sleep(${delay}) # Wait for the given/defined seconds.\n`;
};

export const time_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  return "";
};
