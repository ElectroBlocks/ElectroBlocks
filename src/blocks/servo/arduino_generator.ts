import type { Block, CodeGenerator } from 'blockly';
import { arduinoLibraries, ArduinoOrder, arduinoSetupCode } from '../../core/blockly/generators/arduino';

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

export const rotate_servo = function (block: Block, arduinoGenerator: CodeGenerator): string {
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

export const servo_read_degrees = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  const pin = block.getFieldValue('PIN');

  servoSetup(pin);
  return ['servo_' + pin + '.read()', ArduinoOrder.ATOMIC];
};

export const servo_move_adafruit_tico = function (block: Block, arduinoGenerator: CodeGenerator): string {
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
