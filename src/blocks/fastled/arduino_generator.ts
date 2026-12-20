import type { Block, CodeGenerator } from "blockly";
import { arduinoFunctions, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from '../../core/blockly/generators/arduino';
import { hexToRgb } from '../../core/blockly/helpers/color.helper';
import { createColorStruct } from "../color/arduino_generator";

export const fastled_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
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

export const fastled_set_all_colors = function (block: Block, arduinoGenerator: CodeGenerator): string {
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

export const fastled_show_all_colors = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return `FastLED.show(); // Sets the color the led strip.\n`;
};

export const fastled_set_color = function (block: Block, arduinoGenerator: CodeGenerator): string {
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
