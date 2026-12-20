import type { CodeGenerator } from "blockly";
import { type Block } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const stepper_motor_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const totalSteps = block.getFieldValue("TOTAL_STEPS");
  const speed = block.getFieldValue("SPEED");

  const pin1 = block.getFieldValue("PIN_1");
  const pin2 = block.getFieldValue("PIN_2");
  const pin3 = block.getFieldValue("PIN_3");
  const pin4 = block.getFieldValue("PIN_4");
  pythonSetupCode[
    "stepper_motor_set_speed"
  ] = `eb.config_stepper_motor(${pin1}, ${pin2}, ${pin3}, ${pin4}, ${totalSteps}, ${speed})
`;

  return "";
};

export const stepper_motor_move = function (block: Block, pythonGenerator: CodeGenerator): string {
  const steps = pythonGenerator.valueToCode(
    block,
    "STEPS",
    PythonOrder.ATOMIC
  );
  return `eb.move_stepper_motor(${steps})
`;
};
