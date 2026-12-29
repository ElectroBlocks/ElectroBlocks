import type { Block, CodeGenerator } from "blockly";
import { arduinoFunctions, ArduinoOrder } from "../../core/blockly/generators/arduino";

export const procedures_defreturn = function (block: Block, arduinoGenerator: CodeGenerator): null {
  // Define a procedure with a return value.
  const funcName = arduinoGenerator.nameDB_.getName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );
  const branch = arduinoGenerator.statementToCode(block, "STACK");
  const returnType = block.getFieldValue("RETURN TYPE") || "void";

  let returnValue = block.getInput("RETURN") &&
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

export const procedures_defnoreturn = procedures_defreturn;

export const procedures_callnoreturn = function (block: Block, arduinoGenerator: CodeGenerator): string {
  // Call a procedure with no return value.
  const funcName = arduinoGenerator.nameDB_.getName(
    block.getFieldValue("NAME"), "PROCEDURE"
  );

  console.log(funcName, "funcName");

  return funcName + "();\n";
};
