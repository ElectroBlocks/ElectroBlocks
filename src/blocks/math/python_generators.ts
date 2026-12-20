import type { Block } from "blockly";
import * as Blockly from "blockly";
import { PythonOrder, pythonFunctions, pythonImports } from "../../core/blockly/generators/python";


export const math_number = function (block: Block, pythonGenerator: Blockly.CodeGenerator): [string, PythonOrder]  {
  return [
    parseFloat(block.getFieldValue("NUM")).toString(),
    PythonOrder.ATOMIC,
  ];
};


export const math_arithmetic = function (block: Block, pythonGenerator: Blockly.CodeGenerator): [string, PythonOrder]  {
  const OPERATORS = {
    ADD: [" + ", PythonOrder.ASSIGNMENT],
    MINUS: [" - ", PythonOrder.ASSIGNMENT],
    MULTIPLY: [" * ", PythonOrder.ASSIGNMENT],
    DIVIDE: [" / ", PythonOrder.ASSIGNMENT],
    POWER: [" ** ", PythonOrder.ASSIGNMENT],
  };
  const tuple = OPERATORS[block.getFieldValue("OP")];
  const operator = tuple[0];
  const order = tuple[1];
  const argument0 = pythonGenerator.valueToCode(block, "A", order) || "0";
  const argument1 = pythonGenerator.valueToCode(block, "B", order) || "0";
  let code;
  code = argument0 + operator + argument1;
  return [code, order];
};



export const math_round = function (block: Block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder] {
  const operator = block.getFieldValue("OP");
  const arg =
    pythonGenerator.valueToCode(
      block,
      "NUM",
      PythonOrder.NONE
  ) || "0";
  let code;
  switch (operator) {
    case "ROUND":
      code = `round(${arg})`;
      break;
    case "ROUNDUP":
      pythonImports["import_math"] = "import math";
      code = `math.ceil(${arg})`
      break;
    case "ROUNDDOWN":
      pythonImports["import_math"] = "import math";
      code = `math.floor(${arg})`
      break;
    default:
      throw Error("No option for this operator: " + operator);
  }

  return [code, PythonOrder.FUNCTION_CALL];
};



export const math_modulo = function (block: Block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder]  {
  const dividend =
    pythonGenerator.valueToCode(
      block,
      "DIVIDEND",
      PythonOrder.MODULUS
    ) || "0";
  const divisor =
    pythonGenerator.valueToCode(
      block,
      "DIVISOR",
      PythonOrder.MODULUS
    ) || "0";

  const code = "(" + dividend + " % " + divisor + ")";

  return [code, PythonOrder.MODULUS];
};



export const math_number_property = function (block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder]  {
  const number = pythonGenerator.valueToCode(
    block,
    "NUMBER_TO_CHECK",
    PythonOrder.MODULUS
  ) || "0";

  const checkBy = block.getFieldValue("PROPERTY");

  let code;

  if (checkBy === "EVEN") {
    code = `(${number} % 2 == 0)`;
  } else if (checkBy === "ODD") {
    code = `(${number} % 2 == 1)`;
  } else if (checkBy === "POSITIVE") {
    code = `(${number} > 0)`;
  } else if (checkBy === "NEGATIVE") {
    code = `(${number} < 0)`;
  } else if (checkBy === "DIVISIBLE_BY") {
    const divisor = pythonGenerator.valueToCode(
      block,
      "DIVISOR",
      PythonOrder.MODULUS
    ) || "1";
    code = `(${number} % ${divisor} == 0)`;
  } else {
    code = "False";
  }

  return [code, PythonOrder.MODULUS];
};



export const math_random_int = function (block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder]  {
  pythonImports["import_random"] = "import random";

  const start =
    pythonGenerator.valueToCode(
      block,
      "FROM",
      PythonOrder.NONE
    ) || "0";

  const finish =
    pythonGenerator.valueToCode(
      block,
      "TO",
      PythonOrder.NONE
    ) || "1";

  // Python's random.randint handles cases where start > finish internally
  const code = `random.randint(${start}, ${finish})`;

  return [code, PythonOrder.FUNCTION_CALL];
};


export const string_to_number = function (block, pythonGenerator: Blockly.CodeGenerator) : [string, PythonOrder]  {
  pythonFunctions["to_float"] = `def to_float(s):
    try:
        return float(s)
    except ValueError:
        return 0.0
`;
  const string = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.ATOMIC
  ) || "''";

  const code = `to_float(${string})`;
  return [code, PythonOrder.FUNCTION_CALL];
};
