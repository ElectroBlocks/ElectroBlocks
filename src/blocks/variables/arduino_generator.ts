import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder } from "../../core/blockly/generators/arduino";

const setVariableFunction = function (defaultValue) {
  return function (block: Block, generator: CodeGenerator) {
    const variableName = generator.getVariableName(block.getFieldValue("VAR"));
    const variableValue = generator.valueToCode(
      block,
      "VALUE",
      ArduinoOrder.ATOMIC
    );

    return variableName + " = " + (variableValue || defaultValue) + ";\n";
  };
};

const getVariableFunction = function (block: Block, generator: CodeGenerator): [string, ArduinoOrder] {
  const variableName = generator.getVariableName(block.getFieldValue("VAR"));

  return [variableName, ArduinoOrder.ATOMIC];
};

export const variables_set_number = setVariableFunction(10);

export const variables_set_boolean = setVariableFunction("true");

export const variables_set_string = setVariableFunction('" "');

export const variables_set_colour = setVariableFunction(`{ 22,  0,  22}`);

export const variables_get_number = getVariableFunction;

export const variables_get_boolean = getVariableFunction;

export const variables_get_string = getVariableFunction;

export const variables_get_colour = getVariableFunction;
