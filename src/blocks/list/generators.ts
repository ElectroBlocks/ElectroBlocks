import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoFunctions, arduinoGenerator, arduinoListVariables, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonFunctions, pythonGenerator, PythonOrder } from "../../core/blockly/generators/python";
import { getWorkspace } from "../../core/blockly/helpers/workspace.helper";

export const setZeroIndexAdjustFunc = () => {
  arduinoFunctions[
    "zeroIndexAdjustNumber"
  ] = `\nint zeroIndexAdjustNumber(double pos) {
	pos = pos <= 0 ? 0 : pos;
	return pos >= 1 ? pos - 1 : pos;
}`;
};

export const setZeroIndexAdjustFuncPython = () => {
  arduinoFunctions[
    "zeroIndexAdjustNumber"
  ] = `def safe_index(pos, length):
    return max(0, min(int(pos) - 1, length - 1))`;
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

const setListVariableC = function (block: Block) {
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

const getListVariableC = function (block: Block) {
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

const getListVariablePython = function (block: Block, defaultValue: string) {
  const variableId = block.getFieldValue("VAR");

  const position = pythonGenerator.valueToCode(
    block,
    "POSITION",
    PythonOrder.ATOMIC
  );
  const varName = pythonGenerator.getVariableName(variableId);

  return [
    `get_item_from_list(${varName}, ${position}, ${defaultValue})`,
    PythonOrder.ATOMIC,
  ];
};

const setListVariablePython = function (block: Block, defaultValue: string) {
  const position = pythonGenerator.valueToCode(
    block,
    "POSITION",
    PythonOrder.ATOMIC
  );

  const variableId = block.getFieldValue("VAR");

  const value = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.ATOMIC
  );
  const varName = arduinoGenerator.getVariableName(variableId);
  return `set_item_in_list(${varName}, ${position}, ${value}, ${defaultValue})\n`;
};

arduinoGenerator["create_list_number_block"] = function (block: Block) {
  return initListVariableC(block, "double");
};

arduinoGenerator["create_list_string_block"] = function (block: Block) {
  return initListVariableC(block, "String");
};

arduinoGenerator["create_list_boolean_block"] = function (block: Block) {
  return initListVariableC(block, "boolean");
};

arduinoGenerator["create_list_colour_block"] = function (block: Block) {
  return initListVariableC(block, "DevColor");
};

arduinoGenerator["set_string_list_block"] = setListVariableC;
arduinoGenerator["set_boolean_list_block"] = setListVariableC;
arduinoGenerator["set_number_list_block"] = setListVariableC;
arduinoGenerator["set_colour_list_block"] = setListVariableC;

arduinoGenerator["get_string_from_list"] = getListVariableC;
arduinoGenerator["get_boolean_from_list"] = getListVariableC;
arduinoGenerator["get_number_from_list"] = getListVariableC;
arduinoGenerator["get_colour_from_list"] = getListVariableC;

pythonGenerator["get_string_from_list"] = (block: Block) =>
  getListVariablePython(block, '""');
pythonGenerator["get_boolean_from_list"] = (block: Block) =>
  getListVariablePython(block, "False");
pythonGenerator["get_number_from_list"] = (block: Block) =>
  getListVariablePython(block, "-1");
pythonGenerator["get_colour_from_list"] = (block: Block) =>
  getListVariablePython(block, "DevColor(0,0,0)");

pythonGenerator["set_string_list_block"] = (block: Block) =>
  setListVariablePython(block, '""');
pythonGenerator["set_boolean_list_block"] = (block: Block) =>
  setListVariablePython(block, "False");
pythonGenerator["set_number_list_block"] = (block: Block) =>
  setListVariablePython(block, "-1");
pythonGenerator["set_colour_list_block"] = (block: Block) =>
  setListVariablePython(block, "DevColor(0,0,0)");

pythonGenerator["create_list_number_block"] = function (block: Block) {
  pythonFunctions[
    "set_item_from_list"
  ] = `def set_item_in_list(lst, pos, value, fill=None):
    """
    Sets a 1-based position in a list.
    Grows the list if needed using the fill value.
    """
    idx = max(0, int(pos) - 1)

    while idx >= len(lst):
        lst.append(fill)

    lst[idx] = value

`;
  pythonFunctions[
    "get_item_from_list"
  ] = `def get_item_from_list(lst, pos, default=None):
    """
    Gets a 1-based position from a list.
    Returns default if the position is out of range or the list is empty.
    """
    idx = max(0, int(pos) - 1)
    if 0 <= idx < len(lst):
        return lst[idx]
    return default

`;
  return "";
};
pythonGenerator["create_list_string_block"] =
  pythonGenerator["create_list_number_block"];
pythonGenerator["create_list_boolean_block"] =
  pythonGenerator["create_list_number_block"];
pythonGenerator["create_list_colour_block"] =
  pythonGenerator["create_list_number_block"];

