import * as Blockly from 'blockly';
import type { Block } from 'blockly';
import { arduinoGenerator, ArduinoOrder } from '../../core/blockly/generators/arduino';
import { pythonGenerator, PythonOrder } from '../../core/blockly/generators/python';

arduinoGenerator['logic_boolean'] = function(block: Block) {
  // Boolean values true and false.
  const code = block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false';
  return [code, ArduinoOrder.ATOMIC];
};

pythonGenerator['logic_boolean'] = function(block: Block) {
  const code = block.getFieldValue('BOOL') == 'TRUE' ? 'True' : 'False';
  return [code, PythonOrder.ATOMIC];
}


arduinoGenerator['logic_compare'] = function(block: Block) {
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

pythonGenerator['logic_compare'] = function(block: Block) {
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
}

arduinoGenerator['logic_operation'] = function(block: Block) {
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

pythonGenerator['logic_operation'] = function(block: Block) {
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
}

arduinoGenerator["control_if"] = function (block: Block) {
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

pythonGenerator['control_if'] = function(block: Block) {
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

arduinoGenerator['controls_ifelse'] = arduinoGenerator['control_if'];

pythonGenerator['controls_ifelse'] = pythonGenerator['control_if'];

arduinoGenerator['logic_negate'] = function(block: Block) {
  // Negation.
  const order = ArduinoOrder.UNARY_NEGATION;
  const argument0 =
    arduinoGenerator.valueToCode(block, 'BOOL', order) || 'true';
  const code = '!' + argument0;
  return [code, order];
};

pythonGenerator['logic_negate'] = function(block: Block) {
  // Negation.
  const order = PythonOrder.LOGICAL_NOT;
  const argument0 =
    pythonGenerator.valueToCode(block, 'BOOL', order) || 'True';
  const code = 'not ' + argument0;
  return [code, order];
};
