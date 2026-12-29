import type { CodeGenerator } from "blockly";
import { type Block } from "blockly";
import { arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const stepper_motor_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const totalSteps = block.getFieldValue("TOTAL_STEPS");
  const speed = block.getFieldValue("SPEED");

  const pin1 = block.getFieldValue("PIN_1");
  const pin2 = block.getFieldValue("PIN_2");
  const pin3 = block.getFieldValue("PIN_3");
  const pin4 = block.getFieldValue("PIN_4");
  arduinoLibraries["stepper_motor"] = `
// Include the Stepper library for controlling stepper motors
#include <Stepper.h>
// Define the number of steps per revolution for the stepper motor
const int stepsPerRevolution = ${totalSteps};
// Initialize the stepper motor with the number of steps per revolution
// and the defined/given control pins
// Pins listed in motor phase (spin) order
Stepper stepperMotor(stepsPerRevolution, ${pin1}, ${pin3}, ${pin2}, ${pin4});
  `;
  arduinoSetupCode[
    "stepper_motor_set_speed"
  ] = `   // Set the speed of the stepper motor to defined/given speed in RPM.
   stepperMotor.setSpeed(${speed});\n`;

  return "";
};

export const stepper_motor_move = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const steps = arduinoGenerator.valueToCode(
    block,
    "STEPS",
    ArduinoOrder.ATOMIC
  );
  return `stepperMotor.step(${steps}); \n`;
};
