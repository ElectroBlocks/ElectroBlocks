import * as Blockly from "blockly";
import type { Block } from "blockly";
import { arduinoFunctions, arduinoGenerator, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonFunctions, pythonGenerator } from "../../core/blockly/generators/python";

pythonGenerator["procedures_defreturn"] = function (block: Block | any) {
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

arduinoGenerator["procedures_defreturn"] = function (block: Block | any) {
  // Define a procedure with a return value.
  const funcName = arduinoGenerator.nameDB_.getDistinctName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );
  const branch = arduinoGenerator.statementToCode(block, "STACK");
  const returnType = block.getFieldValue("RETURN TYPE") || "void";

  let returnValue =
    arduinoGenerator.valueToCode(
      block,
      "RETURN",
      ArduinoOrder.NONE
    ) || "";
  if (returnValue) {
    returnValue = "   return " + returnValue + ";\n";
  }

  let code =
    translateType(returnType) +
    " " +
    funcName +
    "() {\n" +
    branch +
    returnValue +
    "}";
  code = arduinoGenerator.scrub_(block, code);
  // Add % so as not to collide with helper functions in definitions list.
  arduinoFunctions["%" + funcName] = code;
  return null;
};

function translateType(type) {
  switch (type) {
    case "Number":
      return "double";
    case "String":
      return "String";
    case "Boolean":
      return "boolean";
    case "void":
      return "void";
    default:
      throw new Error("Invalid Parameter Type");
  }
}

arduinoGenerator["procedures_defnoreturn"] =
  arduinoGenerator["procedures_defreturn"];

pythonGenerator["procedures_defnoreturn"] =
  pythonGenerator["procedures_defreturn"];

arduinoGenerator["procedures_callnoreturn"] = function (block: Block | any) {
  // Call a procedure with no return value.
  const funcName = arduinoGenerator.nameDB_.getDistinctName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );

  console.log(funcName, "funcName");

  return funcName + "();\n";
};

pythonGenerator["procedures_callnoreturn"] = function (block: Block | any) {
  // Call a procedure with no return value.
  const funcName = arduinoGenerator.nameDB_.getDistinctName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );

  return funcName + "()\n";
};