import * as Blockly from 'blockly';
import _ from 'lodash';
import { hexToRgb } from '../../core/blockly/helpers/color.helper';
import { createColorStruct } from "../color/generators";
import { arduinoFunctions, arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from '../../core/blockly/generators/arduino';
import { pythonGenerator, PythonOrder, pythonSetupCode } from '../../core/blockly/generators/python';

pythonGenerator["fastled_setup"] = function (block) {
  const numberOfLeds = block.getFieldValue("NUMBER_LEDS");
  const pin = block.getFieldValue("PIN");
  const brightness = block.getFieldValue("BRIGHTNESS");
  const colorOrder = block.getFieldValue("COLOR_ORDER");
  const chipSet = block.getFieldValue("CHIP_SET");
  pythonGenerator["fastled_info"].numberOfLeds = numberOfLeds;

  pythonSetupCode[
    "fastled"
  ] = `eb.config_rgb_strip("${pin}", ${numberOfLeds}, "${colorOrder}", ${brightness}) # Configures the NEOPIXEL strip\n`;

  return "";
};

pythonGenerator["fastled_set_all_colors"] = function (block) {
  const maxLeds = pythonGenerator["fastled_info"].numberOfLeds;
  let code = "eb.rgb_strip_set_all_colors([\n\t";
  for (let position = 1; position <= maxLeds; position += 1) {
    const hexColor = block.getFieldValue(getRowColId(position));
    const rgbColor = hexToRgb(hexColor);
    code += `(${rgbColor.red}, ${rgbColor.green}, ${rgbColor.blue})${
      position == maxLeds ? "" : ","
    }`;
    if (position % 3 == 0 && position < maxLeds) {
      code += "\n\t";
    }
  }
  code += "\n])\n";
  return code;
};

pythonGenerator["fastled_show_all_colors"] = function (block) {
  return `eb.rgb_strip_show_all() # Sets the color the led strip.\n`;
};

pythonGenerator["fastled_set_color"] = function (block) {
  const color = pythonGenerator.valueToCode(
    block,
    "COLOR",
    PythonOrder.ATOMIC
  );
  const position = pythonGenerator.valueToCode(
    block,
    "POSITION",
    PythonOrder.ATOMIC
  );
  console.log(color);
  return `developer_temp_color = ${
    color == "" ? `RGB(0,0,0)` : color
  } # create a variable to store the color
eb.rgb_strip_set_color(${position}, developer_temp_color.red, developer_temp_color.green, developer_temp_color.blue)\n`;
};

arduinoGenerator["fastled_setup"] = function (block) {
  createColorStruct();

  const numberOfLeds = block.getFieldValue("NUMBER_LEDS");
  const pin = block.getFieldValue("PIN");
  const brightness = block.getFieldValue("BRIGHTNESS");
  const colorOrder = block.getFieldValue("COLOR_ORDER");
  const chipSet = block.getFieldValue("CHIP_SET");
  arduinoGenerator["fastled_info"] = { numberOfLeds };
  // This done to know when to cut off the loop
  arduinoLibraries["define_fastled"] = `
#include <FastLED.h>  // Includes the FastLED library for controlling LED strips
#define NUM_LEDS ${numberOfLeds} // Defines the number of LEDs in the strip
#define DATA_PIN ${pin} // Creates an array to hold the LED colors
CRGB developer_leds[NUM_LEDS]; // Creates an array to hold the LED colors
DevColor developer_temp_color = { 0, 0, 0};
`;
  arduinoFunctions["fastled_setColorFunction"] = `
// Sets the color of a specific LED at the given position
void setFastLEDColor(int pos, double red, double green, double blue) {
    pos = pos <= 0 ? 0 : pos; // Ensures the position is not negative
    pos = pos >= 1 ? pos - 1 : pos;  // Adjusts position to fit within the array bounds
    developer_leds[pos].setRGB((int)red, (int)green, (int)blue); // Sets the LED color
}
`;

  arduinoSetupCode["fastled"] = `
   // Initializes the LED strip
   FastLED.addLeds<${chipSet}, DATA_PIN, ${colorOrder}>(developer_leds, NUM_LEDS);
   // Sets the brightness of the LEDs
   FastLED.setBrightness(${brightness});    
`;
  return "";
};

const getRowColId = (position: number): string => {
  const row = Math.ceil(position / 12);

  return `${row}-${position - (row - 1) * 12}`;
};

arduinoGenerator["fastled_set_all_colors"] = function (block) {
  createColorStruct();

  const maxLeds = arduinoGenerator["fastled_info"].numberOfLeds;
  const statements = [`// Set all Colors for led strip \n`];
  for (let position = 1; position <= maxLeds; position += 1) {
    const hexColor = block.getFieldValue(getRowColId(position));
    const rgbColor = hexToRgb(hexColor);
    statements.push(
      "setFastLEDColor(" +
        position +
        "," +
        `${rgbColor.red}, ${rgbColor.green}, ${rgbColor.blue}` +
        ");\n",
    );
  }
  statements.push(`// End of setting all the colors for the led strip. \n\n`);
  return statements.join("");
};

arduinoGenerator["fastled_show_all_colors"] = function (block) {
  return `FastLED.show(); // Sets the color the led strip.\n`;
};

arduinoGenerator["fastled_set_color"] = function (block) {
  const color = arduinoGenerator.valueToCode(
    block,
    "COLOR",
    ArduinoOrder.ATOMIC
  );

  const position = arduinoGenerator.valueToCode(
    block,
    "POSITION",
    ArduinoOrder.ATOMIC
  );

  const fallbackColor = "{0,0,0}";
  const safeColor = color == "" ? fallbackColor : color;

  return `developer_temp_color = ${safeColor};
setFastLEDColor(${position}, developer_temp_color.red, developer_temp_color.green, developer_temp_color.blue);`;
};
