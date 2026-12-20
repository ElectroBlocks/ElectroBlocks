import {
  isVariableBeingUsed,
} from '../helpers/variable.helper';
import type { IVariableModel, IVariableState, VariableModel } from 'blockly';
import type { VariableData, VariableTypes } from '../dto/variable.type';

export const transformVariable = (variable: IVariableModel<IVariableState>): VariableData => {
  return {
    isBeingUsed: isVariableBeingUsed(variable.getId()),
    name: variable.getName(),
    id: variable.getId(),
    type: variable.getType() as VariableTypes,
  };
};
