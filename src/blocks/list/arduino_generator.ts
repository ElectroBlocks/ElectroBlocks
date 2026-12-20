import type { Block, CodeGenerator } from "blockly";
import { arduinoFunctions, arduinoListVariables, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { getWorkspace } from "../../core/blockly/helpers/workspace.helper";

export const setZeroIndexAdjustFunc = () => {
  arduinoFunctions[
    "zeroIndexAdjustNumber"
  ] = `\nint zeroIndexAdjustNumber(double pos) {
	pos = pos <= 0 ? 0 : pos;
	return pos >= 1 ? pos - 1 : pos;
}`;
};

const initListVariableC = function (block: Block, type: string) {
  setZeroIndexAdjustFunc();

  const preStructBeforeVar = ["DevColor"].includes(type) ? "struct " : "";

  const size = block.getFieldValue("SIZE");

  const variableId = block.getFieldValue("VAR");
  const variable = getWorkspace().getVariableMap().getVariableById(variableId);
  arduinoListVariables[variableId] +=
    preStructBeforeVar +
    type.replace(" list", "") +
    " " +
    variable.getName() +
    "[" +
    size +
    "];\n";

  return "";
};

const setListVariableC = function (block: Block, arduinoGenerator: CodeGenerator) {
  const position = arduinoGenerator.valueToCode(
    block,
    "POSITION",
    ArduinoOrder.ATOMIC
  );

  const variableId = block.getFieldValue("VAR");

  const value = arduinoGenerator.valueToCode(
    block,
    "VALUE",
    ArduinoOrder.ATOMIC
  );

  return (
    arduinoGenerator.getVariableName(variableId) +
    "[zeroIndexAdjustNumber(" +
    position +
    ")] = " +
    value +
    ";\n"
  );
};

const getListVariableC = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  const variableId = block.getFieldValue("VAR");

  const position = arduinoGenerator.valueToCode(
    block,
    "POSITION",
    ArduinoOrder.ATOMIC
  );

  return [
    arduinoGenerator.getVariableName(variableId) +
      "[zeroIndexAdjustNumber(" +
      position +
      ")]",
    ArduinoOrder.ATOMIC,
  ];
};

export const create_list_number_block = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return initListVariableC(block, "double");
};

export const create_list_string_block = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return initListVariableC(block, "String");
};

export const create_list_boolean_block = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return initListVariableC(block, "boolean");
};

export const create_list_colour_block = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return initListVariableC(block, "DevColor");
};

export const set_string_list_block = setListVariableC;

export const set_boolean_list_block = setListVariableC;

export const set_number_list_block = setListVariableC;

export const set_colour_list_block = setListVariableC;

export const get_string_from_list = getListVariableC;

export const get_boolean_from_list = getListVariableC;

export const get_number_from_list = getListVariableC;

export const get_colour_from_list = getListVariableC;
