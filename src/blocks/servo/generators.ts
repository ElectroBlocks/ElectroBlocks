import * as Blockly from 'blockly';
import type { Block } from 'blockly';
import { arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from '../../core/blockly/generators/arduino';
import { pythonSetupCode, pythonGenerator } from '../../core/blockly/generators/python';

function servoSetup(pin) {
  arduinoLibraries["define_servo"] =
    "#include <Servo.h> // Includes the Servo library for controlling servo motors";
  arduinoLibraries[
    "var_servo" + pin
  ] = `Servo servo_${pin}; // Creates a servo object`;
  arduinoSetupCode[
    "setup_servo_" + pin
  ] = `   servo_${pin}.attach(${pin}); // Attaches the servo motor to defined pin
`;
}

function servoSetupPython(pin) {
  pythonSetupCode[
    "setup_servo_" + pin
  ] = `eb.config_servo(${pin}) # Configures the servo motor on pin ${pin}\n`;
}

pythonGenerator["rotate_servo"] = function (block: Block) {
    const pin = block.getFieldValue("PIN");
    const degrees = arduinoGenerator.valueToCode(
      block,
      "DEGREE",
      ArduinoOrder.ATOMIC
    );
    servoSetupPython(pin);

    return `eb.move_servo(${pin}, ${degrees}) # Rotate servo position to ${degrees} degrees\n`;
};

arduinoGenerator["rotate_servo"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  const degrees = arduinoGenerator.valueToCode(
    block,
    "DEGREE",
    ArduinoOrder.ATOMIC
  );
  servoSetup(pin);

  return (
    "servo_" +
    pin +
    ".write(" +
    degrees +
    "); // Rotate servo position to " +
    degrees +
    " degrees\n"
  );
};

arduinoGenerator['servo_read_degrees'] = function(block: Block) {
  const pin = block.getFieldValue('PIN');

  servoSetup(pin);
  return ['servo_' + pin + '.read()', ArduinoOrder.ATOMIC];
};

arduinoGenerator['servo_move_adafruit_tico'] = function(block: Block) {
  const pin = block.getFieldValue('PIN');
  const degree = arduinoGenerator.valueToCode(
    block,
    'DEGREE',
    ArduinoOrder.ATOMIC
  );

  arduinoLibraries['servo_move_adafruit_'] =
    '#include <Adafruit_TiCoServo.h>\n';
  arduinoLibraries['var_servo_adafruit_' + pin] =
    'Adafruit_TiCoServo servo_adafruit' + pin + ';\n';
  arduinoSetupCode['setup_servo_adafruit' + pin] =
    '\tservo_adafruit' + pin + '.attach(' + pin + ');\n';

  return 'servo_adafruit' + pin + '.write(' + degree + ');\n';
};
