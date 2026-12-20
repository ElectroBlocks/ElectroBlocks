import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const ultra_sonic_sensor_motion = function (block: Block, pythonGenerator: CodeGenerator): [string, PythonOrder] {
  return ["eb.motion_distance_cm()", PythonOrder.ATOMIC];
};

export const ultra_sonic_sensor_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const echoPin = block.getFieldValue("PIN_ECHO");
  const trigPin = block.getFieldValue("PIN_TRIG");

  pythonSetupCode[
    "ultra_sonic_sensor_setup"
  ] = `eb.config_motion_sensor(${echoPin}, ${trigPin}) # Setup Motion Sensor. EchoPin = ${echoPin} TrigPin = ${trigPin}\n`;

  return "";
};
