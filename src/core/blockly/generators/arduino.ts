import * as Blockly from "blockly";
import _ from "lodash";
import { getBlockByType } from "../helpers/block.helper";
import { getWorkspace } from "../helpers/workspace.helper";

/**
 * Arduino code generator.
 * @type !Blockly.Generator
 */
export let arduinoGenerator = new Blockly.CodeGenerator("Arduino");
export let arduinoSetupCode: {[key: string] : string} = {};
export let arduinoLibraries: {[key: string] : string} = {};
export let arduinoFunctions: {[key: string] : string} = {};
export let arduinoListVariables: {[key: string] : string} = {};

export enum ArduinoOrder {
  ATOMIC = 0,             // 0 "" ...
  CLONE = 1,              // clone
  NEW = 1,                // new
  MEMBER = 2.1,           // []
  FUNCTION_CALL = 2.2,    // ()
  POWER = 3,              // **
  INCREMENT = 4,          // ++
  DECREMENT = 4,          // --
  BITWISE_NOT = 4,        // ~
  CAST = 4,               // (int) (float) (string) (array) ...
  SUPPRESS_ERROR = 4,     // @
  INSTANCEOF = 5,         // instanceof
  LOGICAL_NOT = 6,        // !
  UNARY_PLUS = 7.1,       // +
  UNARY_NEGATION = 7.2,   // -
  MULTIPLICATION = 8.1,   // *
  DIVISION = 8.2,         // /
  MODULUS = 8.3,          // %
  ADDITION = 9.1,         // +
  SUBTRACTION = 9.2,      // -
  STRING_CONCAT = 9.3,    // .
  BITWISE_SHIFT = 10,     // << >>
  RELATIONAL = 11,        // < <= > >=
  EQUALITY = 12,          // == != === !== <> <=>
  REFERENCE = 13,         // &
  BITWISE_AND = 13,       // &
  BITWISE_XOR = 14,       // ^
  BITWISE_OR = 15,        // |
  LOGICAL_AND = 16,       // &&
  LOGICAL_OR = 17,        // ||
  IF_NULL = 18,           // ??
  CONDITIONAL = 19,       // ?:
  ASSIGNMENT = 20,        // = += -= *= /= %= <<= >>= ...
  LOGICAL_AND_WEAK = 21,  // and
  LOGICAL_XOR = 22,       // xor
  LOGICAL_OR_WEAK = 23,   // or
  NONE = 99,              // (...)
}

/**
 * List of illegal variable names.
 * This is not intended to be a security feature.  Blockly is 100% client-side,
 * so bypassing this list is trivial.  This is intended to prevent users from
 * accidentally clobbering a built-in object or function.
 * @private
 */
arduinoGenerator.addReservedWords(
  // http://arduino.cc/en/Reference/HomePage
  "setup,loop,if,else,for,switch,case,while," +
    "do,break,continue,return,goto,define,include," +
    "HIGH,LOW,INPUT,OUTPUT,INPUT_PULLUP,true,false," +
    "interger, constants,floating,point,void,bookean,char," +
    "unsigned,byte,int,word,long,float,double,string,String,array," +
    "static, volatile,const,sizeof,pinMODULUSe,digitalWrite,digitalRead," +
    "analogReference,analogRead,analogWrite,tone,noTone,shiftOut,shitIn," +
    "pulseIn,millis,micros,delay,delayMicroseconds,min,max,abs,constrain," +
    "map,pow,sqrt,sin,cos,tan,randomSeed,random,lowByte,highByte,bitRead," +
    "bitWrite,bitSet,bitClear,ultraSonicDistance,parseDouble,setNeoPixelColor," +
    "bit,attachInterrupt,detachInterrupt,interrupts,noInterrupts,short,isBtnPressed",
);


/**
 * Initialise the database of variable names.
 * @param {!Blockly.Workspace} workspace Workspace to generate code from.
 */
// So everything will have to be stored in definitions_

function getArduinoVariables()
{
  const variableMap = getWorkspace().getVariableMap();
  const doubleVariables = variableMap.getVariablesOfType("double");
  let i = 0;
  let variableCode = "";
  for (i = 0; i < doubleVariables.length; i += 1) {
    variableCode +=
      "double " +
      arduinoGenerator.getVariableName(doubleVariables[i].getId()) +
      " = 0; \n\n";
  }

  const stringVariables = variableMap.getVariablesOfType("String");
  for (i = 0; i < stringVariables.length; i += 1) {
    variableCode +=
      "String " +
      arduinoGenerator.getVariableName(stringVariables[i].getId()) +
      ' = ""; \n\n';
  }

  const booleanVariables = variableMap.getVariablesOfType("Boolean");
  for (i = 0; i < booleanVariables.length; i += 1) {
    variableCode +=
      "boolean " +
      arduinoGenerator.getVariableName(booleanVariables[i].getId()) +
      " = false; \n\n";
  }

  const colourVariables = variableMap.getVariablesOfType("Color");
  for (i = 0; i < colourVariables.length; i += 1) {
    variableCode +=
      "struct DevColor " +
      arduinoGenerator.getVariableName(colourVariables[i].getId()) +
      " = {0, 0, 0}; \n\n";
  }

  for (let variableId in arduinoListVariables) {
      variableCode += arduinoListVariables[variableId];
  }
  
  return variableCode;
}

/**
 * Prepend the generated code with the variable definitions.
 * @param {string} code Generated code.
 * @return {string} Completed code.
 */
arduinoGenerator.finish = function (code) {
  let libraryCode = "";
  let functionsCode = "";
  let devVariables = "";

  for (const key in arduinoLibraries) {
    libraryCode += arduinoLibraries[key] + "\n";
  }

  for (const key in arduinoGenerator.provideFunction_) {
    functionsCode += arduinoGenerator.provideFunction_[key] + "\n";
  }

  if (!_.isEmpty(arduinoLibraries["bluetooth_setup"])) {
    devVariables += 'String bluetoothMessageDEV = ""; \n';
  }

  if (!_.isEmpty(arduinoLibraries["serial_begin"])) {
    devVariables += 'String serialMessageDEV = ""; \n';
  }

  if (!_.isEmpty(arduinoFunctions["double_to_string_debug"])) {
    devVariables += "boolean stopDebugging = false; \n";
  }

  let setupCode = "";
  let setupCodeFunctionText = "";

  for (const key in arduinoLibraries) {
    setupCodeFunctionText += arduinoLibraries[key] || "";
  }

  // If the setup block does not exist and the setup function is still required.
  if (
    getBlockByType("arduino_setup") === undefined &&
    !_.isEmpty(arduinoLibraries)
  ) {
    setupCode =
      "\n// Initialise the program settings and configurations" +
      "\nvoid setup() { \n" +
      setupCodeFunctionText +
      "\n}\n";
  }
  // If setup block does not exist an empty setup function is required for things to compile
  else if (
    getBlockByType("arduino_setup") === undefined &&
    _.isEmpty(arduinoLibraries)
  ) {
    setupCode =
      "\n// Initialise the program settings and configurations" +
      "\nvoid setup() { \n\n}\n";
  }
  // Convert the definitions dictionary into a list.
  code =
    devVariables +
    libraryCode +
    "\n" +
    getArduinoVariables() +
    "\n" +
    setupCode +
    "\n" +
    code +
    "\n\n" +
    functionsCode;

  // This is so that setup functions need to run are there
  // This only happens when the setup block is in place
  code = code.replace("__REPLACE_WITH_SETUP_CODE", setupCodeFunctionText);
  arduinoLibraries = {};
  arduinoSetupCode = {};
  arduinoFunctions = {};
  arduinoListVariables = {};
  return code;
};


