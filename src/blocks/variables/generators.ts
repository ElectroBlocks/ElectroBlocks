import Blockly, { CodeGenerator } from "blockly";
import { arduinoGenerator, ArduinoOrder } from "../../core/blockly/generators/arduino";
import { pythonGenerator, PythonOrder } from "../../core/blockly/generators/python";

const setVariableFunction = function (defaultValue) {
  return function (block, generator: CodeGenerator) {
    const variableName = generator.getVariableName(block.getFieldValue("VAR"));
    const variableValue = arduinoGenerator.valueToCode(
      block,
      "VALUE",
      ArduinoOrder.ATOMIC
    );

    return variableName + " = " + (variableValue || defaultValue) + ";\n";
  };
};

const getVariableFunction = function (block, generator: CodeGenerator) {
  const variableName = generator.getVariableName(block.getFieldValue("VAR"));

  return [variableName, ArduinoOrder.ATOMIC];
};

arduinoGenerator["variables_set_number"] = setVariableFunction(10);
arduinoGenerator["variables_set_boolean"] = setVariableFunction("true");
arduinoGenerator["variables_set_string"] = setVariableFunction('" "');
arduinoGenerator["variables_set_colour"] =
  setVariableFunction(`{ 22,  0,  22}`);

arduinoGenerator["variables_get_number"] = getVariableFunction;
arduinoGenerator["variables_get_boolean"] = getVariableFunction;
arduinoGenerator["variables_get_string"] = getVariableFunction;
arduinoGenerator["variables_get_colour"] = getVariableFunction;



const setVariableFunctionPy = function (defaultValue) {
  return function (block, generator: CodeGenerator){
    const variableName = generator.getVariableName(block.getFieldValue("VAR"));
    const variableValue = pythonGenerator.valueToCode(
      block,
      "VALUE",
      PythonOrder.ATOMIC
    );

    return variableName + " = " + (variableValue || defaultValue) + "\n";
  };
};


const getVariableFunctionPy = function (block, generator: CodeGenerator) {
  const variableName = generator.getVariableName(block.getFieldValue("VAR"));
  
  return [variableName, PythonOrder.ATOMIC];
};

pythonGenerator["variables_set_number"] = setVariableFunctionPy(10);
pythonGenerator["variables_set_boolean"] = setVariableFunctionPy("True");
pythonGenerator["variables_set_string"] = setVariableFunctionPy("''");
pythonGenerator["variables_set_colour"] =
  setVariableFunctionPy("(22,  0,  22)");

pythonGenerator["variables_get_number"] = getVariableFunctionPy;
pythonGenerator["variables_get_boolean"] = getVariableFunctionPy;
pythonGenerator["variables_get_string"] = getVariableFunctionPy;
pythonGenerator["variables_get_colour"] = getVariableFunctionPy;


