import type { Block, CodeGenerator } from "blockly";
import { pythonFunctions, PythonOrder } from "../../core/blockly/generators/python";

const getListVariablePython = function (block: Block, pythonGenerator: CodeGenerator, defaultValue: string): [string, PythonOrder] {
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

const setListVariablePython = function (block: Block, pythonGenerator: CodeGenerator, defaultValue: string) {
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
  const varName = pythonGenerator.getVariableName(variableId);
  return `set_item_in_list(${varName}, ${position}, ${value}, ${defaultValue})\n`;
};

export const get_string_from_list = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  getListVariablePython(block, pythonGenerator, '""');

export const get_boolean_from_list = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  getListVariablePython(block, pythonGenerator, "False");

export const get_number_from_list = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  getListVariablePython(block, pythonGenerator, "-1");

export const get_colour_from_list = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  getListVariablePython(block, pythonGenerator, "DevColor(0,0,0)");

export const set_string_list_block = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  setListVariablePython(block, pythonGenerator, '""');

export const set_boolean_list_block = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  setListVariablePython(block, pythonGenerator, "False");

export const set_number_list_block = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  setListVariablePython(block, pythonGenerator, "-1");

export const set_colour_list_block = (block: Block, pythonGenerator: CodeGenerator): string | [string, PythonOrder] =>
  setListVariablePython(block, pythonGenerator, "DevColor(0,0,0)");

export const create_list_number_block = function (block: Block, pythonGenerator: CodeGenerator): string {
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

export const create_list_string_block = create_list_number_block;

export const create_list_boolean_block = create_list_number_block;

export const create_list_colour_block = create_list_number_block;
