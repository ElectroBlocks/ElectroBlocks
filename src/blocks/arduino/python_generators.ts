import * as Blockly from "blockly";
import { Block } from "blockly";
import { PythonOrder } from "../../core/blockly/generators/python";

export const arduino_setup = function (block: Block, pythonGenerator: Blockly.CodeGenerator): string {
    const statementsSetup = pythonGenerator.statementToCode(block, "setup");

    return `def setup():
${statementsSetup}

# Call Setup Function to do what the arduino does. Only gets called once.
setup()
`;
};



export const arduino_loop = function (block: Block, pythonGenerator: Blockly.CodeGenerator): string {
  const statementsLoop = pythonGenerator.statementToCode(block, "loop");
  return `
while True:
${statementsLoop}
`;
};
