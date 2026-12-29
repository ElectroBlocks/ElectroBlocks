import type { CodeGenerator } from "blockly";
import { Block } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const temp_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "temp_dht"
  ] = `eb.config_dht_temp(${pin}, '${block.getFieldValue("TYPE")}')\n`;
  return "";
};

export const temp_get_temp = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.dht_temp_celcius()", PythonOrder.ATOMIC];
};

export const temp_get_humidity = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.dht_temp_humidity()", PythonOrder.ATOMIC];
};
