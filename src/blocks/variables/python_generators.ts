import type { Block, CodeGenerator } from "blockly";
import { PythonOrder } from "../../core/blockly/generators/python";

const setVariableFunctionPy = function (defaultValue) {
  return function (block: Block, generator: CodeGenerator) {
    const variableName = generator.getVariableName(block.getFieldValue("VAR"));
    const variableValue = generator.valueToCode(
      block,
      "VALUE",
      PythonOrder.ATOMIC
    );

    return variableName + " = " + (variableValue || defaultValue) + "\n";
  };
};

const getVariableFunctionPy = function (block: Block, generator: CodeGenerator): [string, PythonOrder] {
  const variableName = generator.getVariableName(block.getFieldValue("VAR"));

  return [variableName, PythonOrder.ATOMIC];
};

export const variables_set_number = setVariableFunctionPy(10);

export const variables_set_boolean = setVariableFunctionPy("True");

export const variables_set_string = setVariableFunctionPy("''");

export const variables_set_colour = setVariableFunctionPy("(22,  0,  22)");

export const variables_get_number = getVariableFunctionPy;

export const variables_get_boolean = getVariableFunctionPy;

export const variables_get_string = getVariableFunctionPy;

export const variables_get_colour = getVariableFunctionPy;
