import type { Block, CodeGenerator } from "blockly";
import { arduinoFunctions, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const neo_pixel_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const numberOfLeds = block.getFieldValue("NUMBER_LEDS");
  const pin = block.getFieldValue("PIN");

  arduinoLibraries["define_neo_pixel"] =
    "#include <Adafruit_NeoPixel.h>;\n" +
    "#ifdef __AVR__ \n" +
    "" +
    "\t#include <avr/power.h>; \n" +
    "#endif\n";
  arduinoLibraries["neo_pixel_setup"] =
    `double brightness = ${block.getFieldValue("BRIGHTNESS")}.0 / 20.0;\n\n` +
    "Adafruit_NeoPixel pixels = Adafruit_NeoPixel(" +
    numberOfLeds +
    ", " +
    pin +
    ", NEO_GRB + NEO_KHZ800);\n\n";

  arduinoSetupCode["neo_pixel"] = "\tpixels.begin();\n";

  return "";
};

export const neo_pixel_set_color = function (block: Block, arduinoGenerator: CodeGenerator): string {
  arduinoFunctions["set_color"] =
    "\n\nvoid setNeoPixelColor(double pos, DevColor color) {\n" +
    "\tpos = pos <= 0 ? 0 : pos;\n" +
    "\tpos = pos >= 1 ? pos - 1 : pos;\n" +
    "\tpixels.setPixelColor((int)pos, color.red * brightness, color.green * brightness, color.blue * brightness);\n" +
    "\tpixels.show();\n" +
    "}\n";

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

  return "\tsetNeoPixelColor(" + position + "," + color + ");\n";
};
