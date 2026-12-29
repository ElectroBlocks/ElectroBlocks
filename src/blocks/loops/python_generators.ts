import type { Block, CodeGenerator } from "blockly";
import * as Blockly from "blockly";
import { PythonOrder } from "../../core/blockly/generators/python";

export const controls_repeat_ext = function (block: Block, pythonGenerator: CodeGenerator): string {
  const repeats =
    pythonGenerator.valueToCode(
      block,
      "TIMES",
      PythonOrder.NONE
  ) || "0";

  let branch = pythonGenerator.statementToCode(block, "DO");
  const loopVar = pythonGenerator.nameDB_.getDistinctName(
    "i", "VARIABLE"
  );

  return `for ${loopVar} in range(1, ${repeats} + 1):\n${pythonGenerator.addLoopTrap(branch, block)}`;
};

export const controls_for = function (block: Block, pythonGenerator: CodeGenerator): string {
  const variableName = pythonGenerator.nameDB_.getName(
    block.getFieldValue("VAR"),
    Blockly.Names.NameType.VARIABLE
  );

  const startRaw = pythonGenerator.valueToCode(block, "FROM", PythonOrder.NONE) || "0";
  const endRaw = pythonGenerator.valueToCode(block, "TO", PythonOrder.NONE) || "0";
  const stepRaw = block.getFieldValue("BY") || "1";

  let start : string|number = startRaw;
  let end : string|number = endRaw;
  let step : string|number = stepRaw;

  const isNumeric = (v) => /^-?\d+(\.\d+)?$/.test(v);

  // Try to convert to numbers if possible
  const isStartNum = isNumeric(startRaw);
  const isEndNum = isNumeric(endRaw);
  const isStepNum = isNumeric(stepRaw);

  if (isStartNum && isEndNum && isStepNum) {
    const startNum = parseFloat(startRaw);
    const endNum = parseFloat(endRaw);
    const stepNum = parseFloat(stepRaw || 1);

    const increasing = startNum <= endNum;
    step = increasing ? stepNum : -Math.abs(stepNum);
    end = increasing ? endNum + 1 : endNum - 1;
  } else {
    // Keep it dynamic for runtime evaluation
    end = `(${end}) + (1 if ${start} <= ${end} else -1)`;
    step = `(${step}) if ${start} <= ${endRaw} else -(${step})`;
  }

  let branch = pythonGenerator.statementToCode(block, "DO");
  branch = pythonGenerator.addLoopTrap(branch, block);

  const code = `for ${variableName} in range(${start}, ${end}, ${step}):\n${branch}`;
  return code;
};

export const controls_whileUntil = function (block: Block, pythonGenerator: CodeGenerator): string {
 const mode = block.getFieldValue("MODE");
 let condition =
  pythonGenerator.valueToCode(
    block,
    "BOOL",
    PythonOrder.LOGICAL_NOT
  ) || "False";

  let branch = pythonGenerator.statementToCode(block, "DO");
  branch = pythonGenerator.addLoopTrap(branch, block);

  if (mode === "UNTIL") {
    condition = `not (${condition})`;
  }

  return `while ${condition}:\n${branch}`;
};

export const controls_flow_statements = function (block: Block, pythonGenerator: CodeGenerator): string {
  const flow = block.getFieldValue("FLOW");
  switch (flow) {
    case "BREAK":
      return "break\n";
    case "CONTINUE":
      return "continue\n";
  }
  throw Error("Unknown flow statement: " + flow);
};
