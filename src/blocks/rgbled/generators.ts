import * as Blockly from 'blockly';
import { Block } from "blockly";
import _ from "lodash";
import {
  hexToRgb,
  rgbToColorStruct,
  rgbToHex,
  rgbToColorStructPy
} from "../../core/blockly/helpers/color.helper";
import { createColorStructPy } from "../color/generators";
import { arduinoLibraries, arduinoSetupCode, arduinoFunctions, arduinoGenerator, ArduinoOrder } from '../../core/blockly/generators/arduino';
import { pythonGenerator, pythonSetupCode, PythonOrder } from '../../core/blockly/generators/python';

arduinoGenerator["rgb_led_setup"] = function (block: Block) {
  const redPin = block.getFieldValue("PIN_RED_1");
  const greenPin = block.getFieldValue("PIN_GREEN_1");
  const bluePin = block.getFieldValue("PIN_BLUE_1");

  const redPin2 = block.getFieldValue("PIN_RED_2");
  const greenPin2 = block.getFieldValue("PIN_GREEN_2");
  const bluePin2 = block.getFieldValue("PIN_BLUE_2");

  arduinoLibraries["color_struct"] = `struct DevColor {
    double red;
    double green;
    double blue;
};`;

  arduinoSetupCode[
    "led_pin_" + redPin
  ] = `   pinMode(RED_PIN_1, OUTPUT); // Set the red LED pin as an output \n`;
  arduinoSetupCode[
    "led_pin_" + greenPin
  ] = `   pinMode(GREEN_PIN_1, OUTPUT); // Set the green LED pin as an output \n`;
  arduinoSetupCode[
    "led_pin_" + bluePin
  ] = `   pinMode(BLUE_PIN_1, OUTPUT); // Set the blue LED pin as an output\n`;

  arduinoLibraries["color_pin_blue_1"] =
    "int BLUE_PIN_1 = " + bluePin + "; // Define pin number for the blue LED";

  arduinoLibraries["color_pin_red_1"] =
    "int RED_PIN_1 = " + redPin + "; // Define pin number for the red LED";

  arduinoLibraries["color_pin_green_1"] =
    "int GREEN_PIN_1 = " +
    greenPin +
    "; // Define pin number for the green LED";

  arduinoFunctions[
    "_setLedColor"
  ] = `// Set the brightness of each LED based on the RGB color values provided
void setLedColor(RGB color) {
    analogWrite(RED_PIN_1, color.red);  // Adjust the red LED brightness
    analogWrite(GREEN_PIN_1, color.green); // Adjust the green LED brightness
    analogWrite(BLUE_PIN_1, color.blue); // Adjust the blue LED brightness
}`;

  if (block.getFieldValue("NUMBER_OF_COMPONENTS") == "2") {
    arduinoFunctions[
      "_setLedColor"
    ] = `// Set the brightness of each LED based on the RGB color values provided
  void setLedColor(RGB color, int ledNumber) {
    if (ledNumber == 1) {
      analogWrite(RED_PIN_1, color.red);  // Adjust the red 1st LED brightness
      analogWrite(GREEN_PIN_1, color.green); // Adjust the lst green LED brightness
      analogWrite(BLUE_PIN_1, color.blue); // Adjust the 1st blue LED brightness
    } else {
      analogWrite(RED_PIN_2, color.red);  // Adjust the 2nd red LED brightness
      analogWrite(GREEN_PIN_2, color.green); // Adjust the 2nd green LED brightness
      analogWrite(BLUE_PIN_2, color.blue); // Adjust the 2nd blue LED brightness
    }
  }`;

    arduinoSetupCode[
      "led_pin_" + redPin
    ] = `   pinMode(RED_PIN_1, OUTPUT); // Set the 1st red LED pin as an output \n`;
    arduinoSetupCode[
      "led_pin_" + greenPin
    ] = `   pinMode(GREEN_PIN_1, OUTPUT); // Set the 1st green LED pin as an output \n`;
    arduinoSetupCode[
      "led_pin_" + bluePin
    ] = `   pinMode(BLUE_PIN_1, OUTPUT); // Set the 1st blue LED pin as an output\n`;

    arduinoSetupCode[
      "led_pin_" + redPin2
    ] = `   pinMode(RED_PIN_2, OUTPUT); // Set the 2nd red LED pin as an output \n`;
    arduinoSetupCode[
      "led_pin_" + greenPin2
    ] = `   pinMode(GREEN_PIN_2, OUTPUT); // Set the 2nd green LED pin as an output \n`;
    arduinoSetupCode[
      "led_pin_" + bluePin2
    ] = `   pinMode(BLUE_PIN_2, OUTPUT); // Set the 2nd LED blue pin as an output\n`;

    arduinoLibraries["color_pin_blue_1"] =
      "int BLUE_PIN_1 = " +
      bluePin +
      "; // Define pin number for the blue lst LED";

    arduinoLibraries["color_pin_red_1"] =
      "int RED_PIN_1 = " +
      redPin +
      "; // Define pin number for the red lst LED";

    arduinoLibraries["color_pin_green_1"] =
      "int GREEN_PIN_1 = " +
      greenPin +
      "; // Define pin number for the green lst LED";

    arduinoLibraries["color_pin_blue_2"] =
      "int BLUE_PIN_2 = " +
      bluePin2 +
      "; // Define pin number for the blue 2nd LED";

    arduinoLibraries["color_pin_red_2"] =
      "int RED_PIN_2 = " +
      redPin2 +
      "; // Define pin number for the red 2nd LED";

    arduinoLibraries["color_pin_green_2"] =
      "int GREEN_PIN_2 = " +
      greenPin2 +
      "; // Define pin number for the green 2nd LED";
  }

  return "";
};

arduinoGenerator["set_color_led"] = function (block: Block) {
  let color =
    block.type == "set_color_led"
      ? arduinoGenerator.valueToCode(
          block,
          "COLOR",
          ArduinoOrder.ATOMIC
        )
      : rgbToColorStruct(hexToRgb(block.getFieldValue("COLOR")));

  if (_.isEmpty(color)) {
    color = "{ 0, 0, 0 }";
  }

  if (arduinoLibraries["color_pin_green_2"] !== undefined) {
    const ledNumber = +block.getFieldValue("WHICH_COMPONENT");
    return `setLedColor(${color}, ${ledNumber}); // Sets the ${
      ledNumber == 1 ? "1st" : "2nd"
    } RGB LED colour. \n`;
  }

  return `setLedColor(${color}); // Set the RGB LED colour. \n`;
};

pythonGenerator["rgb_led_setup"] = function (block: Block) {
  const redPin = block.getFieldValue("PIN_RED_1");
  const greenPin = block.getFieldValue("PIN_GREEN_1");
  const bluePin = block.getFieldValue("PIN_BLUE_1");

  pythonSetupCode[
    "rgb_setup"
  ] = `eb.config_rgbled(${redPin}, ${greenPin}, ${bluePin}) # Configures the RGB LED pins\n`;
  return "";
};

pythonGenerator["set_color_led"] = function (block: Block) {
  createColorStructPy();
  let color =
    block.type == "set_color_led"
      ? pythonGenerator.valueToCode(
          block,
          "COLOR",
          PythonOrder.ATOMIC
        )
      : rgbToColorStructPy(hexToRgb(block.getFieldValue("COLOR")));

  if (_.isEmpty(color)) {
    color = "RGB(0,0,0)";
  }

  return `dev_color = ${color} # Create the RGB color object.
eb.set_color_rgbled(dev_color.red, dev_color.green, dev_color.blue) # Set the RGB LED color on the Arduino.\n`;
};

arduinoGenerator["set_simple_color_led"] =
  arduinoGenerator["set_color_led"];

pythonGenerator["set_simple_color_led"] =
  pythonGenerator["set_color_led"];
