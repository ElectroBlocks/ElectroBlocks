import * as Blockly from "blockly";
import _ from "lodash";
import { getWorkspace } from "../helpers/workspace.helper";
export let pythonSetupCode: {[key: string] : string} = {};
export let pythonLibraries: {[key: string] : string} = {};
export let pythonFunctions: {[key: string] : string} = {};
export let pythonImports: {[key: string] : string} = {};
export let pythonDefintions: {[key: string] : string} = {};

// Python Code generator
export let pythonGenerator = new Blockly.Generator("Python");

// Python Equivalent ReservedWords
pythonGenerator.addReservedWords(
  // Python keywords
  "False,None,True,and,as,assert,async,await,break,class,continue,def," +
    "del,elif,else,except,finally,for,from,global,if,import,in,is,lambda," +
    "nonlocal,not,or,pass,raise,return,try,while,with,yield," +
    // Common builtins
    "abs,all,any,bin,bool,bytearray,bytes,chr,complex,dict,dir,divmod," +
    "enumerate,eval,exec,filter,float,format,frozenset,getattr,globals," +
    "hasattr,hash,hex,id,input,int,isinstance,issubclass,iter,len,list,locals," +
    "map,max,memoryview,min,next,object,oct,open,ord,pow,print,property,range," +
    "repr,reversed,round,set,setattr,slice,sorted,staticmethod,str,sum,super," +
    "tuple,type,vars,zip," +
    // MicroPython specific
    "board,digitalio,analogio,time,neopixel,servo,busio,math,random," +
    "pin,pin_in,pin_out,analog_read,analog_write,digital_read,digital_write," +
    "sleep,sleep_ms,ticks_ms,ticks_us," +
    // Constants commonly used in Arduino that might be used in Python too
    "HIGH,LOW,INPUT,OUTPUT,INPUT_PULLUP,true,false"
);

export enum PythonOrder {
  ATOMIC = 0,             // 0 "" ...
  COLLECTION = 1,         // tuples, lists, dictionaries
  STRING_CONVERSION = 1,  // `expression...`
  MEMBER = 2.1,           // . []
  FUNCTION_CALL = 2.2,    // ()
  EXPONENTIATION = 3,     // **
  UNARY_SIGN = 4,         // + -
  BITWISE_NOT = 4,        // ~
  MULTIPLICATIVE = 5,     // * / // %
  ADDITIVE = 6,           // + -
  BITWISE_SHIFT = 7,      // << >>
  BITWISE_AND = 8,        // &
  MODULUS = 8.3,          // %
  BITWISE_XOR = 9,        // ^
  BITWISE_OR = 10,        // |
  RELATIONAL = 11,        // in, not in, is, is not, >, >=, <>, !=, ==
  LOGICAL_NOT = 12,       // not
  LOGICAL_AND = 13,       // and
  LOGICAL_OR = 14,        // or
  CONDITIONAL = 15,       // if else
  LAMBDA = 16,            // lambda
  ASSIGNMENT = 20,        // = += -= *= /= %= <<= >>= ...
  NONE = 99,              // (...)
}

  const generateVariableInitCode = () => {
    const variableMap = getWorkspace().getVariableMap();
    const numberVariables = variableMap.getVariablesOfType("Number");
    let i = 0;
    let variableCode = "";
    
    for (i = 0; i < numberVariables.length; i++) {
      variableCode +=
        pythonGenerator.getVariableName(numberVariables[i].getId()) +
        " = 0\n\n";
    }

    const stringVariables = variableMap.getVariablesOfType("String");
    for (i = 0; i < stringVariables.length; i++) {
      variableCode +=
        pythonGenerator.getVariableName(stringVariables[i].getId()) +
        ' = ""\n\n';
    }

    const booleanVariables = variableMap.getVariablesOfType("Boolean");
    for (i = 0; i < booleanVariables.length; i++) {
      variableCode +=
        pythonGenerator.getVariableName(booleanVariables[i].getId()) +
        " = False\n\n";
    }

    const colourVariables = variableMap.getVariablesOfType("Colour");
    for (i = 0; i < colourVariables.length; i++) {
      variableCode +=
        pythonGenerator.getVariableName(colourVariables[i].getId()) +
        " = RGB(0, 0, 0)\n\n";
    }

    const numberList = variableMap.getVariablesOfType("List Number");
    const stringList = variableMap.getVariablesOfType("List String");
    const booleanList = variableMap.getVariablesOfType("List Boolean");
    const colourList = variableMap.getVariablesOfType("List Colour");
    for (const variable of [
      ...numberList,
      ...stringList,
      ...booleanList,
      ...colourList,
    ]) {
      variableCode +=
        pythonGenerator.getVariableName(variable.getId()) + " = []\n\n";
    }

    return variableCode;
  }


  pythonGenerator.finish = function (code) {
    let libraryCode = ``;
    let functionsCode = "";
    let devVariables = "";
    let definitionsCode = "";

    for (const key in pythonImports) {
      libraryCode += pythonImports[key] + "\n";
    }

    for (const key in pythonFunctions) {
      functionsCode += pythonFunctions[key] + "\n";
    }

    for (const key in pythonDefintions) {
      definitionsCode += pythonDefintions[key] + "\n";
    }

    if (!_.isEmpty(pythonSetupCode["bluetooth_setup"])) {
      devVariables += 'bluetoothMessageDev = ""\n';
    }

    if (!_.isEmpty(pythonSetupCode["serial_begin"])) {
      devVariables += 'serialMessageDev = ""\n';
    }

    if (!_.isEmpty(pythonFunctions["do"]))
      devVariables += "stopDebugging = False\n";

    let setupCode = "";
    let setupCodeFunctionText = "";

    for (const key in pythonSetupCode) {
      setupCodeFunctionText += pythonSetupCode[key] || "";
    }

    if (!_.isEmpty(pythonSetupCode)) {
      setupCode =
        "\n# Initialise the program settings and configurations\n" +
        setupCodeFunctionText +
        "\n";
    }

    let completeCode =
      devVariables +
      libraryCode +
      definitionsCode +
      (functionsCode.length > 0 ? "# Function Code\n\n" : "") +
      functionsCode +
      generateVariableInitCode() +
      setupCode +
      "\n" +
      code +
      "\n\n";

    completeCode = completeCode.replace(
      "__REPLACE_WITH_SETUP_CODE",
      setupCodeFunctionText
    );


    return completeCode;
  };




