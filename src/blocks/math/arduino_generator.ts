import { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoFunctions } from "../../core/blockly/generators/arduino";


export const math_number = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // Numeric value.
  return [
    parseFloat(block.getFieldValue("NUM")).toString(),
    ArduinoOrder.ATOMIC,
  ];
};

export const math_arithmetic = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder]  {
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


export const math_modulo = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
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

export const math_number_property = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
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

export const math_random_int = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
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


export const math_round = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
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

export const string_to_number = function (block: Block, arduinoGenerator: CodeGenerator) : [string, ArduinoOrder] {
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