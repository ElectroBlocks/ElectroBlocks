import type { Block, CodeGenerator } from 'blockly';
import { PythonOrder, pythonSetupCode } from '../../core/blockly/generators/python';

function servoSetupPython(pin) {
  pythonSetupCode[
    "setup_servo_" + pin
  ] = `eb.config_servo(${pin}) # Configures the servo motor on pin ${pin}\n`;
}

export const rotate_servo = function (block: Block, pythonGenerator: CodeGenerator): string {
    const pin = block.getFieldValue("PIN");
    const degrees = pythonGenerator.valueToCode(
      block,
      "DEGREE",
      PythonOrder.ATOMIC
    );
    servoSetupPython(pin);

    return `eb.move_servo(${pin}, ${degrees}) # Rotate servo position to ${degrees} degrees\n`;
};
