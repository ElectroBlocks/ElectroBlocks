import { getWorkspace } from './workspace.helper';
import * as Blockly from 'blockly';
export const deleteVariable = (id: string) => {
  getWorkspace().getVariableMap().deleteVariable(getWorkspace().getVariableMap().getVariableById(id));
};

export const getAllVariables = () => {
  return getWorkspace().getVariableMap().getAllVariables();
};

export const isVariableBeingUsed = (id: string) => {
  return Blockly.Variables.getVariableUsesById(getWorkspace(), id).length > 0;
};

export const getVariableByName = (variableName: string) => {
  const variable = getWorkspace()
    .getVariableMap()
    .getAllVariables()
    .find((variable) => variable.getName() === variableName);

  return variable;
};
