import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const ir_remote_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN") || "2";
  pythonSetupCode[
    "ir"
  ] = `eb.config_ir_remote(${pin}) # IR Remote Config\n`;

  return "";
};

export const ir_remote_has_code_receive = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.ir_remote_has_sensed_code()", PythonOrder.ATOMIC];
};

export const ir_remote_get_code = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.ir_remote_get_code()", PythonOrder.ATOMIC];
};
