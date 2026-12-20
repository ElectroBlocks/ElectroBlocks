import type { Block, CodeGenerator } from "blockly";
import { pythonFunctions } from "../../core/blockly/generators/python";

export const procedures_defreturn = function (block: Block, pythonGenerator: CodeGenerator): null {
  // Define a procedure with a return value.
  const funcName = pythonGenerator.nameDB_.getDistinctName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );
  const branch = pythonGenerator.statementToCode(block, "STACK");

  let code = `def ${funcName}():
${branch}
`;
  code = pythonGenerator.scrub_(block, code);
  // Add % so as not to collide with helper functions in definitions list.
  pythonFunctions["%" + funcName] = code;
  return null;
};

export const procedures_defnoreturn = procedures_defreturn;

export const procedures_callnoreturn = function (block: Block, pythonGenerator: CodeGenerator): string {
  // Call a procedure with no return value.
  const funcName = pythonGenerator.nameDB_.getDistinctName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );

  return funcName + "()\n";
};
