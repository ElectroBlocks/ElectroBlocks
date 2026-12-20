import type { Block, CodeGenerator } from "blockly";
import * as Blockly from "blockly";
import * as _ from "lodash";
import { arduinoLibraries, ArduinoOrder } from "../../core/blockly/generators/arduino";

export const controls_repeat_ext = function (block: Block, arduinoGenerator: CodeGenerator): string {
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

export const controls_for = function (block: Block, arduinoGenerator: CodeGenerator): string {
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

export const controls_whileUntil = function (block: Block, arduinoGenerator: CodeGenerator): string {
  // Do while/until loop.
  const until = block.getFieldValue("MODE") === "UNTIL";
  let argument0 =
    arduinoGenerator.valueToCode(
      block,
      "BOOL",
      ArduinoOrder.LOGICAL_AND
    ) || "false";
  let branch = arduinoGenerator.statementToCode(block, "DO");
  branch = arduinoGenerator.addLoopTrap(branch, block);
  if (until) {
    argument0 = "!" + argument0;
  }
  return "\twhile (" + argument0 + ") {\n" + branch + "\t}\n";
};

export const controls_flow_statements = function (block: Block, arduinoGenerator: CodeGenerator): string {
  // Flow statements: continue, break.
  switch (block.getFieldValue("FLOW")) {
    case "BREAK":
      return "break;\n";
    case "CONTINUE":
      return "continue;\n";
  }
  throw Error("Unknown flow statement.");
};
