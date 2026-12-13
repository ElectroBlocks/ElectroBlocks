import * as Blockly from "blockly";
import { arduinoFunctions, arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, pythonSetupCode } from "../../core/blockly/generators/python";

pythonGenerator["joystick_setup"] = function (block) {
  var pinX = block.getFieldValue("PIN_X");
  var pinY = block.getFieldValue("PIN_Y");
  var pinButton = block.getFieldValue("PIN_BUTTON");

  pythonSetupCode[
    "joystick"
  ] = `eb.config_joystick("${pinX}", "${pinY}", ${pinButton}) # Configures the joystick\n`;
  return "";
};

arduinoGenerator["joystick_setup"] = function (block) {
  var dropdown_pin_x = block.getFieldValue("PIN_X");
  var dropdown_pin_y = block.getFieldValue("PIN_Y");
  var dropdown_pin_button = block.getFieldValue("PIN_BUTTON");
  arduinoLibraries["joystick"] = `
#include <math.h>

#define Y_PIN ${dropdown_pin_y}  
#define X_PIN ${dropdown_pin_x} 
#define SW_PIN ${dropdown_pin_button}

boolean internal_variable_isJoystickButtonPressed = false;
boolean internal_variable_isJoyStickEngaged = false;
int internal_variable_degrees = 0;
`;
  arduinoFunctions["joystick"] = `void setJoyStickValues() {

    int xRaw = analogRead(X_PIN);
    int yRaw = analogRead(Y_PIN);
    bool btnPressed = (digitalRead(SW_PIN) == LOW); // LOW means pressed

    // 2. Center the values (-512 to 512)
    int x = xRaw - 512;
    int y = yRaw - 512;

    // 3. Check if Engaged (Deadzone check)
    // If the stick is moved more than 100 units from center
    bool isEngaged = (abs(x) > 100 || abs(y) > 100);

    // 4. Calculate 360 Degree Angle
    float radians = atan2(y, x);
    float degrees = radians * (180.0 / PI);
    
    // Convert -180/180 to a clean 0-360
    if (degrees < 0) degrees += 360;

  internal_variable_degrees = isEngaged ? degrees : 0;
  internal_variable_isJoyStickEngaged = isEngaged;
  internal_variable_isJoystickButtonPressed = btnPressed;
  
}`;
  arduinoSetupCode["joystick"] = `
    pinMode(SW_PIN, INPUT);
    pinMode(Y_PIN, INPUT);
    pinMode(X_PIN, INPUT);
    digitalWrite(SW_PIN, HIGH);
  `;

  return "";
};

arduinoGenerator["joystick_angle"] = function (block) {
  return ["internal_variable_degrees", ArduinoOrder.ATOMIC];
};
pythonGenerator["joystick_angle"] = function (block) {
  return ["eb.joystick_angle()", ArduinoOrder.ATOMIC,];
};
arduinoGenerator["joystick_button"] = function (block) {
  return [
    "internal_variable_isJoystickButtonPressed",
    ArduinoOrder.ATOMIC,,
  ];
};

pythonGenerator["joystick_button"] = function (block) {
  return ["eb.is_joystick_button_pressed()", ArduinoOrder.ATOMIC];
};

arduinoGenerator["joystick_engaged"] = function (block) {
  return [
    "internal_variable_isJoyStickEngaged",
    ArduinoOrder.ATOMIC,
  ];
};

pythonGenerator["joystick_engaged"] = function (block) {
  return ["eb.is_joystick_engaged()", ArduinoOrder.ATOMIC];
};