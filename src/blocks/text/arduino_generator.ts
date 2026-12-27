import type { Block, CodeGenerator } from "blockly";
import * as _ from "lodash";
import { ArduinoOrder, arduinoFunctions } from "../../core/blockly/generators/arduino";
import { createDoubleToStringCFunc } from "../debug/arduino_generator";

export const text = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  // Text value.
  const code =
    "String(" + JSON.stringify(block.getFieldValue("TEXT")) + ")";
  return [code, ArduinoOrder.ATOMIC];
};

const arduinoStrRegExp = /^\s*'([^']|\\')*'\s*$/;

const arduinoGeneratorForceString_ = function (value) {
  if (arduinoStrRegExp.test(value)) {
    return value;
  }
  return "String(" + value + ")";
};

export const text_join = function (block: Block & { itemCount_: number }, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  if (block.itemCount_ === 0) {
    return ['""', ArduinoOrder.ATOMIC];
  }

  if (block.itemCount_ === 1) {
    const element =
      arduinoGenerator.valueToCode(
        block,
        "ADD0",
        ArduinoOrder.NONE
      ) || '""';
    return [
      arduinoGeneratorForceString_(element),
      ArduinoOrder.ATOMIC,
    ];
  }

  const parts = [];

  for (let i = 0; i < block.itemCount_; i += 1) {
    const part = arduinoGenerator.valueToCode(
      block,
      "ADD" + i,
      ArduinoOrder.ATOMIC
    );
    if (part.length > 0) {
      parts.push(part);
    }
  }

  const code = parts.join(" + ");

  return [code, ArduinoOrder.ATOMIC];
};

export const text_length = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  arduinoFunctions["textLength"] =
    "double textLength(String str) {\n" +
    "\t return (double)str.length(); \n" +
    "}\n";

  const str = arduinoGenerator.valueToCode(
    block,
    "VALUE",
    ArduinoOrder.ATOMIC
  );

  return ["textLength(" + str + ")", ArduinoOrder.ATOMIC];
};

export const text_isEmpty = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  arduinoFunctions["textLength"] =
    "double textLength(String str) {\n" +
    "\t return (double)str.length(); \n" +
    "}\n";

  const str = arduinoGenerator.valueToCode(
    block,
    "VALUE",
    ArduinoOrder.ATOMIC
  );

  return ["(textLength(" + str + ") == 0)", ArduinoOrder.ATOMIC];
};

export const number_to_string = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  arduinoFunctions["double_to_string_debug"] =
    createDoubleToStringCFunc();

  const numberOfDecimals = block.getFieldValue("PRECISION");
  const number = arduinoGenerator.valueToCode(
    block,
    "NUMBER",
    ArduinoOrder.ATOMIC
  );
  return [
    "double2string(" + number + ", " + numberOfDecimals + ")",
    ArduinoOrder.NONE,
  ];
};

export const text_changeCase = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  arduinoFunctions["upperCaseString"] =
    "\nString upperCaseString(String str) {\n" +
    "\tstr.toUpperCase(); \n" +
    "\treturn str;\n" +
    "}\n";

  arduinoFunctions["lowerCaseString"] =
    "\nString lowerCaseString(String str) {\n" +
    "\tstr.toLowerCase(); \n" +
    "\treturn str;\n" +
    "}\n";

  const transformType = block.getFieldValue("CASE");
  const text = arduinoGenerator.valueToCode(
    block,
    "TEXT",
    ArduinoOrder.ATOMIC
  );

  if (transformType === "UPPERCASE") {
    return ["upperCaseString(" + text + ")", ArduinoOrder.ATOMIC];
  } else {
    return ["lowerCaseString(" + text + ")", ArduinoOrder.ATOMIC];
  }
};

export const parse_string_block = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  arduinoFunctions["text_get_part_of_string"] =
    "\nString getParseValue(String data, char separator, int index) { \n" +
    "\tint found = 0;" +
    "\tint strIndex[] = {0, -1}; \n" +
    "\tint maxIndex = data.length()-1; \n" +
    "\tfor(int i=0; i<=maxIndex && found<=index; i++){   \n" +
    "\t    if(data.charAt(i) == separator || i == maxIndex){    \n" +
    "\t        found++;                      \n" +
    "\t        strIndex[0] = strIndex[1]+1;    \n" +
    "\t        strIndex[1] = (i == maxIndex) ? i+1 : i;    \n" +
    "\t    }                            \n" +
    "\t}                     \n" +
    '\treturn found>index ? data.substring(strIndex[0], strIndex[1]) : ""; \n' +
    "}\n";

  const text = arduinoGenerator.valueToCode(
    block,
    "VALUE",
    ArduinoOrder.ATOMIC
  );
  const delimiter = "'" + block.getFieldValue("DELIMITER") + "'";
  let position : string|number = arduinoGenerator.valueToCode(
    block,
    "POSITION",
    ArduinoOrder.ATOMIC
  );

  if (_.isNumber(position)) {
    position = Math.round(+position);
    position = Math.abs(position);
    position = position > 0 ? position - 1 : position;
  }

  return [
    "getParseValue(" + text + ", " + delimiter + ", " + position + ")",
    ArduinoOrder.ATOMIC,
  ];
};
