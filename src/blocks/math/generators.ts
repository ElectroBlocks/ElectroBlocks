import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoGenerator, ArduinoOrder, arduinoFunctions } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonImports, pythonFunctions } from "../../core/blockly/generators/python";

arduinoGenerator["math_number"] = function (block: Block) {
  // Numeric value.
  return [
    parseFloat(block.getFieldValue("NUM")),
    ArduinoOrder.ATOMIC,
  ];
};

pythonGenerator["math_number"] = function (block: Block) {
  return [
    parseFloat(block.getFieldValue("NUM")),
    PythonOrder.ATOMIC,
  ];
};

arduinoGenerator["math_arithmetic"] = function (block: Block) {
  // Basic arithmetic operators, and power.
  const OPERATORS = {
    ADD: [" + ", ArduinoOrder.ASSIGNMENT],
    MINUS: [" - ", ArduinoOrder.ASSIGNMENT],
    MULTIPLY: [" * ", ArduinoOrder.ASSIGNMENT],
    DIVIDE: [" / ", ArduinoOrder.ASSIGNMENT],
    POWER: [null, ArduinoOrder.ASSIGNMENT], // Handle power separately.
  };
  const tuple = OPERATORS[block.getFieldValue("OP")];
  const operator = tuple[0];
  const order = tuple[1];
  const argument0 = arduinoGenerator.valueToCode(block, "A", order) || "0";
  const argument1 = arduinoGenerator.valueToCode(block, "B", order) || "0";
  let code;
  // Power in Arduino requires a special case since it has no operator.
  if (!operator) {
    code = "pow(" + argument0 + ", " + argument1 + ")";
    return [code, ArduinoOrder.ASSIGNMENT];
  }
  code = argument0 + operator + argument1;
  return [code, order];
};

pythonGenerator["math_arithmetic"] = function (block: Block) {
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

arduinoGenerator["math_round"] = function (block: Block) {
  const operator = block.getFieldValue("OP");
  const arg =
    arduinoGenerator.valueToCode(
      block,
      "NUM",
      ArduinoOrder.NONE
    ) || "0";
  let code = "";
  switch (operator) {
    case "ROUND":
      code = "(double)round(" + arg + ")";
      break;
    case "ROUNDUP":
      code = "(double)ceil(" + arg + ")";
      break;
    case "ROUNDDOWN":
      code = "(double)floor(" + arg + ")";
      break;
    default:
      throw Error("No option for this operator: " + operator);
  }

  return [code, ArduinoOrder.UNARY_NEGATION];
};

pythonGenerator["math_round"] = function (block: Block) {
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

arduinoGenerator["math_modulo"] = function (block: Block) {
  const dividend =
    arduinoGenerator.valueToCode(
      block,
      "DIVIDEND",
      ArduinoOrder.MODULUS
    ) || "0";
  const divisor =
    arduinoGenerator.valueToCode(
      block,
      "DIVISOR",
      ArduinoOrder.MODULUS
    ) || "0";

  const code = "(double)((int)" + dividend + " % (int)" + divisor + ")";

  return [code, ArduinoOrder.MODULUS];
};

pythonGenerator["math_modulo"] = function (block: Block) {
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

arduinoGenerator["math_number_property"] = function (block: Block) {
  const number =
    arduinoGenerator.valueToCode(
      block,
      "NUMBER_TO_CHECK",
      ArduinoOrder.MODULUS
    ) || 1;

  const checkBy = block.getFieldValue("PROPERTY");

  if (checkBy === "EVEN") {
    const code = "((int)" + number + " % 2 == 0)";
    return [code, ArduinoOrder.MODULUS];
  }

  if (checkBy === "ODD") {
    const code = "((int)" + number + " % 2 == 1)";
    return [code, ArduinoOrder.MODULUS];
  }

  if (checkBy === "POSITIVE") {
    const code = "(" + number + " > 0)";
    return [code, ArduinoOrder.MODULUS];
  }

  if (checkBy === "NEGATIVE") {
    const code = "(" + number + " < 0)";
    return [code, ArduinoOrder.MODULUS];
  }

  if (checkBy === "DIVISIBLE_BY") {
    const divisor =
      arduinoGenerator.valueToCode(
        block,
        "DIVISOR",
        ArduinoOrder.MODULUS
      ) || 1;
    const code = "((int)" + number + " % (int)" + divisor + " == 0)";
    return [code, ArduinoOrder.MODULUS];
  }

  return ["false", ArduinoOrder.MODULUS];
};

pythonGenerator["math_number_property"] = function (block) {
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


arduinoGenerator["math_random_int"] = function (block: Block) {
  const start =
    arduinoGenerator.valueToCode(
      block,
      "FROM",
      ArduinoOrder.MODULUS
    ) || 0;

  const finish =
    arduinoGenerator.valueToCode(
      block,
      "TO",
      ArduinoOrder.MODULUS
    ) || 1;

  let code = "";
  if (start > finish) {
    code = "(double)random(" + finish + ", " + start + ")";
  } else {
    code = "(double)random(" + start + ", " + finish + ")";
  }

  return [code, ArduinoOrder.UNARY_NEGATION];
};

pythonGenerator["math_random_int"] = function (block) {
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


arduinoGenerator["string_to_number"] = function (block: Block) {
  arduinoFunctions["parseDouble"] =
    "\ndouble parseDouble(String num) {\n" +
    "\t // Use num.toDouble() instead of this.  Doing this because of arduino is compiling on a linux server.  \n" +
    "\tchar str[40];\n" +
    "\tnum.toCharArray(str, num.length() + 1);\n" +
    "\treturn atof(str);\n" +
    "}\n";

  const string = arduinoGenerator.valueToCode(
    block,
    "VALUE",
    ArduinoOrder.ATOMIC
  );

  return ["parseDouble(" + string + ")", ArduinoOrder.ATOMIC];
};

pythonGenerator["string_to_number"] = function (block) {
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

