import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonFunctions } from "../../core/blockly/generators/python";

export const text = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const code = `"${block.getFieldValue("TEXT")}"`;
  return [code, PythonOrder.ATOMIC];
};

const pytonStrRegExp = /^(['"])(?:\\.|[^\\])*?\1$/;

const pythonGeneratorForceString = function (value) {
  if (pytonStrRegExp.test(value)) {
    return value;
  }
  return `str(${value})`;
};

export const text_join = function (block: Block & { itemCount_: number }, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  if (block.itemCount_ === 0) {
    return ['""', PythonOrder.ATOMIC];
  }

  if (block.itemCount_ === 1) {
    const element = pythonGenerator.valueToCode(
      block,
      "ADD0",
      PythonOrder.NONE
    ) || '""';
    return [
      pythonGeneratorForceString(element),
      PythonOrder.ATOMIC,
    ];
  }

  const parts = [];

  for (let i = 0; i < block.itemCount_; i++) {
    const part = pythonGenerator.valueToCode(
      block,
      "ADD" + i,
      PythonOrder.NONE
    );
    if (part && part.length > 0) {
      parts.push(pythonGeneratorForceString(part));
    }
  }

  const code = parts.join(" + ");
  return [code, PythonOrder.ADDITIVE];
};

export const text_length = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const str = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.NONE
  ) || '""';

  return [`len(${str})`, PythonOrder.FUNCTION_CALL];
};

export const text_isEmpty = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const str = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.NONE
  ) || '""';

  return [`(len(${str}) == 0)`, PythonOrder.CONDITIONAL];
};

export const number_to_string = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const numberOfDecimals = block.getFieldValue("PRECISION");
  const number = pythonGenerator.valueToCode(
    block,
    "NUMBER",
    PythonOrder.NONE
  ) || "0";

  const code = `f"{${number}:.${numberOfDecimals}f}"`;

  return [code, PythonOrder.ATOMIC];
};

export const text_changeCase = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const transformType = block.getFieldValue("CASE");
  const text = pythonGenerator.valueToCode(
    block,
    "TEXT",
    PythonOrder.FUNCTION_CALL
  ) || '""';

  if (transformType === "UPPERCASE") {
    return [`${text}.upper()`, PythonOrder.FUNCTION_CALL];
  } else {
    return [`${text}.lower()`, PythonOrder.FUNCTION_CALL];
  }
};

export const parse_string_block = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  pythonFunctions[
    "parse_string_block"
  ] = `def get_parse_value(data: str, separator: str, index: int, default: str = "") -> str:
    parts = data.split(separator)
    return parts[index] if 0 <= index < len(parts) else default
`;
  const text = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.NONE
  ) || '""';
  const delimiter = JSON.stringify(block.getFieldValue("DELIMITER"));
  let position = pythonGenerator.valueToCode(
    block,
    "POSITION",
    PythonOrder.NONE
  ) || "0";
  // Adjust to zero-based index like in the Arduino version
  position = `max(0, (${position}) - 1)`;
  // Expanded multi-line version using triple quotes for readability
  const code = `get_parse_value(${text}, ${delimiter}, ${position})`;
  return [code, PythonOrder.NONE];
};
