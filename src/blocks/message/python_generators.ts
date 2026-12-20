import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonImports, pythonSetupCode } from "../../core/blockly/generators/python";

export const message_setup = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] => "";

export const arduino_get_message = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  pythonSetupCode["print_warning"] =
    'print("ℹ️ Input and message receiving are not available in Python mode yet.")\n';
  return [
    "'⚠️ Receiving messages isn’t supported in Python mode yet.'",
    PythonOrder.ATOMIC,
  ];
};

export const arduino_receive_message = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] => {
  pythonImports["print_warning"] = ``;
  pythonSetupCode["print_warning"] =
    'print("ℹ️ Input and message receiving are not available in Python mode yet.")\n';

  return ["False", PythonOrder.ATOMIC,];
};

export const arduino_send_message = function (block: Block, pythonGenerator: CodeGenerator): string {
  const message = pythonGenerator.valueToCode(
    block,
    "MESSAGE",
    PythonOrder.ATOMIC,
  );

  return `print(${message})\n`;
};
