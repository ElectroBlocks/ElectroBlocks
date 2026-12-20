import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const motor_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const numberOfMotors = +block.getFieldValue("NUMBER_OF_COMPONENTS");
  const pinEn1 = block.getFieldValue("PIN_EN1");
  const pinIn1 = block.getFieldValue("PIN_IN1");
  const pinIn2 = block.getFieldValue("PIN_IN2");
  const pinEn2 = block.getFieldValue("PIN_EN2");
  const pinIn3 = block.getFieldValue("PIN_IN3");
  const pinIn4 = block.getFieldValue("PIN_IN4");

  if (numberOfMotors == 1) {
    pythonSetupCode[
      "motor"
    ] = `eb.config_motor(${pinEn1}, ${pinIn1}, ${pinIn2})\n`;
  } else {
    pythonSetupCode[
      "motor"
    ] = `eb.config_motor(${pinEn1}, ${pinIn1}, ${pinIn2}, ${pinEn2}, ${pinIn3}, ${pinIn4})\n`;
  }

  return "";
};

export const stop_motor = function (block: Block, pythonGenerator: CodeGenerator): string {
  const motorNumber = block.getFieldValue("MOTOR");
  return `eb.stop_motor(${motorNumber})\n`;
};

export const move_motor = function (block: Block, pythonGenerator: CodeGenerator): string {
  const motorNumber = block.getFieldValue("MOTOR");
  const speed = pythonGenerator.valueToCode(
    block,
    "SPEED",
    PythonOrder.ATOMIC
  );
  const direction = block.getFieldValue("DIRECTION").toLowerCase();

  return `eb.move_motor(${motorNumber}, ${speed}, "${direction}")
`;
};
