import * as Blockly from "blockly";
import type { Block } from "blockly";
import { createDoubleToStringCFunc } from "../debug/generators";
import * as _ from "lodash";
import { arduinoGenerator, ArduinoOrder, arduinoFunctions } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder, pythonFunctions } from "../../core/blockly/generators/python";

arduinoGenerator["text"] = function (block: Block) {
  // Text value.
  const code =
    "String(" + block.getFieldValue("TEXT") + ")";
  return [code, ArduinoOrder.ATOMIC];
};

pythonGenerator["text"] = function (block: Block)  {
  const code = `"${block.getFieldValue("TEXT")}"`;
  return [code, PythonOrder.ATOMIC];
}

/**
 * Regular expression to detect a single-quoted string literal.
 */
const arduinoStrRegExp = /^\s*'([^']|\\')*'\s*$/;
const pytonStrRegExp = /^(['"])(?:\\.|[^\\])*?\1$/;

/**
 * Enclose the provided value in 'String(...)' function.
 * Leave string literals alone.
 * @param {string} value Code evaluating to a value.
 * @return {string} Code evaluating to a string.
 */
const arduinoGeneratorForceString_ = function (value) {
  if (arduinoStrRegExp.test(value)) {
    return value;
  }
  return "String(" + value + ")";
};

const pythonGeneratorForceString = function (value) {
  if (pytonStrRegExp.test(value)) {
    return value;
  }
  return `str(${value})`;
};

arduinoGenerator["text_join"] = function (block: Block | any) {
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

pythonGenerator["text_join"] = function (block) {
  if (block.itemCount_ === 0) {
    return ['""', PythonOrder.ATOMIC];
  }

  if (block.itemCount_ === 1) {
    const element = pythonGenerator.valueToCode(
      block,
      "ADD0",
      PythonOrder.NONE
    ) || '""';
    return [
      pythonGeneratorForceString(element),
      PythonOrder.ATOMIC,
    ];
  }

  const parts = [];

  for (let i = 0; i < block.itemCount_; i++) {
    const part = pythonGenerator.valueToCode(
      block,
      "ADD" + i,
      PythonOrder.NONE
    );
    if (part && part.length > 0) {
      parts.push(pythonGeneratorForceString(part));
    }
  }

  const code = parts.join(" + ");
  return [code, PythonOrder.ADDITIVE];
};



arduinoGenerator["text_length"] = function (block: Block | any) {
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

pythonGenerator["text_length"] = function (block) {
  const str = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.NONE
  ) || '""';

  return [`len(${str})`, PythonOrder.FUNCTION_CALL];
};


arduinoGenerator["text_isEmpty"] = function (block: Block | any) {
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

pythonGenerator["text_isEmpty"] = function (block) {
  const str = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.NONE
  ) || '""';

  return [`(len(${str}) == 0)`, PythonOrder.CONDITIONAL];
};


arduinoGenerator["number_to_string"] = function (block: Block | any) {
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

pythonGenerator["number_to_string"] = function (block) {
  const numberOfDecimals = block.getFieldValue("PRECISION");
  const number = pythonGenerator.valueToCode(
    block,
    "NUMBER",
    PythonOrder.NONE
  ) || "0";

  const code = `f"{${number}:.${numberOfDecimals}f}"`;

  return [code, PythonOrder.ATOMIC];
};


arduinoGenerator["text_changeCase"] = function (block: Block | any) {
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

pythonGenerator["text_changeCase"] = function (block) {
  const transformType = block.getFieldValue("CASE");
  const text = pythonGenerator.valueToCode(
    block,
    "TEXT",
    PythonOrder.FUNCTION_CALL
  ) || '""';

  if (transformType === "UPPERCASE") {
    return [`${text}.upper()`, PythonOrder.FUNCTION_CALL];
  } else {
    return [`${text}.lower()`, PythonOrder.FUNCTION_CALL];
  }
};


arduinoGenerator["parse_string_block"] = function (block: Block | any) {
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

// pythonGenerator["parse_string_block"] = function (block) {
//   const text = pythonGenerator.valueToCode(
//     block,
//     "VALUE",
//     PythonOrder.NONE
//   ) || '""';

//   const delimiter = pythonGenerator.quote_(block.getFieldValue("DELIMITER"));
//   let position = pythonGenerator.valueToCode(
//     block,
//     "POSITION",
//     PythonOrder.NONE
//   ) || "0";

//   // Adjust to zero-based index like in the Arduino version
//   position = `max(0, (${position}) - 1)`;

//   // Expanded multi-line version using triple quotes for readability
//   const code = `(lambda text=${text}, delim=${delimiter}, pos=${position}: 
//     parts = text.split(delim)
//     if 0 <= pos < len(parts):
//         return parts[pos]
//     else:
//         return ""
// )()`;  // Immediately invoke the lambda function

//   return [code, PythonOrder.NONE];
// };

pythonGenerator["parse_string_block"] = function (block) {
  pythonFunctions[
    "parse_string_block"
  ] = `def get_parse_value(data: str, separator: str, index: int, default: str = "") -> str:
    parts = data.split(separator)
    return parts[index] if 0 <= index < len(parts) else default
`;
  const text = pythonGenerator.valueToCode(
    block,
    "VALUE",
    PythonOrder.NONE
  ) || '""';
  const delimiter = "'" + block.getFieldValue("DELIMITER") + "'";
  let position = pythonGenerator.valueToCode(
    block,
    "POSITION",
    PythonOrder.NONE
  ) || "0";
  // Adjust to zero-based index like in the Arduino version
  position = `max(0, (${position}) - 1)`;
  // Expanded multi-line version using triple quotes for readability
  const code = `get_parse_value(${text}, ${delimiter}, ${position})`;
  return [code, PythonOrder.NONE];
};