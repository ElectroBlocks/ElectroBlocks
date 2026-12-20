import * as Blockly from "blockly";
import { PythonOrder } from "../../core/blockly/generators/python";

export const  bluetooth_setup = function (block: Blockly.Block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder] {
  return ["# Bluetooth is not supported in Python.", PythonOrder.ATOMIC];
};



export const bluetooth_get_message = function (block: Blockly.Block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder] {
  return ["", PythonOrder.ATOMIC];
};



export const bluetooth_has_message = function (block: Blockly.Block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder] {
  return ["False", PythonOrder.ATOMIC];
};



export const bluetooth_send_message = function (block: Blockly.Block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder] {
  return ["", PythonOrder.ATOMIC];
};
