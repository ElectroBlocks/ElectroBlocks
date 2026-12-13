import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoGenerator, arduinoLibraries, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder } from "../../core/blockly/generators/python";
import * as _ from "lodash";

arduinoGenerator["controls_repeat_ext"] = function (block: Block) {
  // Repeat n times.
  arduinoLibraries["controls_repeat_ext"] =
    "int simple_loop_variable = 0;";
  const repeats =
    arduinoGenerator.valueToCode(
      block,
      "TIMES",
      ArduinoOrder.ASSIGNMENT
    ) || "0";

  let branch = arduinoGenerator.statementToCode(block, "DO");
  branch = arduinoGenerator.addLoopTrap(branch, block);
  let code = "";
  const loopVar = "simple_loop_variable";
  code +=
    "for (" +
    loopVar +
    " = 1; " +
    loopVar +
    " <= " +
    repeats +
    "; " +
    loopVar +
    " += 1) {\n" +
    branch +
    "}\n";

  return code;
};

pythonGenerator["controls_repeat_ext"] = function (block: Block) {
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


arduinoGenerator["controls_for"] = function (block: Block) {
  const loopIndexVariable = Blockly.getMainWorkspace().getVariableMap().getVariableById(
    block.getFieldValue("VAR")
  ).getName();

  const branch = arduinoGenerator.statementToCode(block, "DO");
  let startNumberStr = arduinoGenerator.valueToCode(
    block,
    "FROM",
    ArduinoOrder.ASSIGNMENT
  );
  const startNumber = !_.isNumber(startNumberStr)
    ? startNumberStr
    : parseInt(startNumberStr || 0) || 0;

  let toNumberStr = arduinoGenerator.valueToCode(
    block,
    "TO",
    ArduinoOrder.ASSIGNMENT
  );
  const toNumber = !_.isNumber(toNumberStr)
    ? toNumberStr
    : parseInt(toNumberStr || "0") || 0;

  let byNumber = Math.abs(parseInt(block.getFieldValue("BY")));

  if (!_.isNumber(toNumberStr) && !_.isNumber(startNumberStr)) {
    byNumber = byNumber === 0 ? 1 : byNumber;
    const addingSub = startNumber < toNumber ? "+" : "-";
    const sign = startNumber < toNumber ? "<=" : ">=";

    return `for (${loopIndexVariable} = ${startNumber}; ${loopIndexVariable} ${sign} ${toNumber}; ${loopIndexVariable} ${addingSub}= ${byNumber}) {
${branch}
}
`;
  }
  arduinoLibraries[
    "controls_for_dev_var"
  ] = `bool dev_forloopdirection = false;`;

  return `
dev_forloopdirection = ${toNumber} > ${startNumber};
${loopIndexVariable} = ${startNumber};
while ((dev_forloopdirection && ${loopIndexVariable} <= ${toNumber}) || (!dev_forloopdirection && ${loopIndexVariable} >= ${toNumber})) {
${branch}
  ${loopIndexVariable} += dev_forloopdirection ? ${byNumber} : -${byNumber};
}
`;
};

// Some AI help for this :(
pythonGenerator["controls_for"] = function (block) {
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
  branch = pythonGenerator.addLoopTrap(branch, block.id);

  const code = `for ${variableName} in range(${start}, ${end}, ${step}):\n${branch}`;
  return code;
};


arduinoGenerator["controls_whileUntil"] = function (block: Block) {
  // Do while/until loop.
  const until = block.getFieldValue("MODE") === "UNTIL";
  let argument0 =
    arduinoGenerator.valueToCode(
      block,
      "BOOL",
      PythonOrder.LOGICAL_AND
    ) || "false";
  let branch = arduinoGenerator.statementToCode(block, "DO");
  branch = arduinoGenerator.addLoopTrap(branch, block);
  if (until) {
    argument0 = "!" + argument0;
  }
  return "\twhile (" + argument0 + ") {\n" + branch + "\t}\n";
};

pythonGenerator["controls_whileUntil"] = function (block: Block) {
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

arduinoGenerator["controls_flow_statements"] = function (block: Block) {
  // Flow statements: continue, break.
  switch (block.getFieldValue("FLOW")) {
    case "BREAK":
      return "break;\n";
    case "CONTINUE":
      return "continue;\n";
  }
  throw Error("Unknown flow statement.");
};

pythonGenerator["controls_flow_statements"] = function (block: Block) {
  const flow = block.getFieldValue("FLOW");
  switch (flow) {
    case "BREAK":
      return "break\n";
    case "CONTINUE":
      return "continue\n";
  }
  throw Error("Unknown flow statement: " + flow);
};
