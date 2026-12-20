import type { Block, CodeGenerator } from 'blockly';
import { PythonOrder } from '../../core/blockly/generators/python';

export const logic_boolean = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  const code = block.getFieldValue('BOOL') == 'TRUE' ? 'True' : 'False';
  return [code, PythonOrder.ATOMIC];
};

export const logic_compare = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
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
  const argument0 = pythonGenerator.valueToCode(block, 'A', PythonOrder.RELATIONAL) || '0';
  const argument1 = pythonGenerator.valueToCode(block, 'B', PythonOrder.RELATIONAL) || '0';
  const code = "(" + argument0 + " " + operator + " " + argument1 + ")";
  return [code, PythonOrder.RELATIONAL];
};

export const logic_operation = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  // Operations 'and', 'or'.
  const operator = block.getFieldValue('OP') === 'AND' ? 'and' : 'or';
  const order =
    operator === 'and'
      ? PythonOrder.LOGICAL_AND
      : PythonOrder.LOGICAL_OR;
  let argument0 = pythonGenerator.valueToCode(block, 'A', order);
  let argument1 = pythonGenerator.valueToCode(block, 'B', order);
  if (!argument0 && !argument1) {
    // If there are no arguments, then the return value is False.
    argument0 = 'False';
    argument1 = 'False';
  } else {
    // Single missing arguments have no effect on the return value.
    const defaultArgument = operator === 'and' ? 'True' : 'False';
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

export const control_if = function (block: Block, pythonGenerator: CodeGenerator): string {
  let code = "",
  branchCode,
  conditionCode;
  // If/elseif/else condition.
  let n = 0;

  do{
    conditionCode =
      pythonGenerator.valueToCode(block, 'IF' + n, PythonOrder.NONE) || 'False';
    branchCode = pythonGenerator.statementToCode(block, 'DO' + n);
    code +=
      (n > 0 ? 'elif ' : 'if ') +
      conditionCode + ':\n' +
      branchCode;
    ++n;
  } while (block.getInput('IF' + n));

  if (block.getInput('ELSE')) {
    branchCode = pythonGenerator.statementToCode(block, 'ELSE');
    code += 'else:\n' + branchCode;
  }
  return code + '\n';
};

export const controls_ifelse = control_if;

export const logic_negate = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  // Negation.
  const order = PythonOrder.LOGICAL_NOT;
  const argument0 =
    pythonGenerator.valueToCode(block, 'BOOL', order) || 'True';
  const code = 'not ' + argument0;
  return [code, order];
};
