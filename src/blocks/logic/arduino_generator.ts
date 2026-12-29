import type { Block, CodeGenerator } from 'blockly';
import { ArduinoOrder } from '../../core/blockly/generators/arduino';

export const logic_boolean = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // Boolean values true and false.
  const code = block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false';
  return [code, ArduinoOrder.ATOMIC];
};

export const logic_compare = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // Comparison operator.
  const OPERATORS = {
    EQ: '==',
    NEQ: '!=',
    LT: '<',
    LTE: '<=',
    GT: '>',
    GTE: '>='
  };
  const operator = OPERATORS[block.getFieldValue('OP')];
  const order =
    operator === '==' || operator === '!='
      ? ArduinoOrder.EQUALITY
      : ArduinoOrder.RELATIONAL;
  const argument0 = arduinoGenerator.valueToCode(block, 'A', order) || '0';
  const argument1 = arduinoGenerator.valueToCode(block, 'B', order) || '0';
  const code = "(" + argument0 + " " + operator + " " + argument1 + ")";
  return [code, order];
};

export const logic_operation = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // Operations 'and', 'or'.
  const operator = block.getFieldValue('OP') === 'AND' ? '&&' : '||';
  const order =
    operator === '&&'
      ? ArduinoOrder.LOGICAL_AND
      : ArduinoOrder.LOGICAL_OR;
  let argument0 = arduinoGenerator.valueToCode(block, 'A', order);
  let argument1 = arduinoGenerator.valueToCode(block, 'B', order);
  if (!argument0 && !argument1) {
    // If there are no arguments, then the return value is false.
    argument0 = 'false';
    argument1 = 'false';
  } else {
    // Single missing arguments have no effect on the return value.
    const defaultArgument = operator === '&&' ? 'true' : 'false';
    if (!argument0) {
      argument0 = defaultArgument;
    }
    if (!argument1) {
      argument1 = defaultArgument;
    }
  }
  const code = argument0 + ' ' + operator + ' ' + argument1;
  return [code, order];
};

export const control_if = function (block: Block, arduinoGenerator: CodeGenerator): string {
  let code = "",
    branchCode,
    conditionCode;
  // If/elseif/else condition.
  let n = 0;

  do {
    conditionCode =
      arduinoGenerator.valueToCode(
        block,
        "IF" + n,
        ArduinoOrder.NONE
      ) || "false";
    branchCode = arduinoGenerator.statementToCode(block, "DO" + n);
    code +=
      (n > 0 ? " else " : "") +
      "if (" +
      conditionCode +
      ") {\n" +
      branchCode +
      "}";

    ++n;
  } while (block.getInput("IF" + n));

  if (block.getInput("ELSE")) {
    branchCode = arduinoGenerator.statementToCode(block, "ELSE");
    code += " else {\n" + branchCode + "}";
  }
  return code + "\n";
};

export const controls_ifelse = control_if;

export const logic_negate = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // Negation.
  const order = ArduinoOrder.UNARY_NEGATION;
  const argument0 =
    arduinoGenerator.valueToCode(block, 'BOOL', order) || 'true';
  const code = '!' + argument0;
  return [code, order];
};
