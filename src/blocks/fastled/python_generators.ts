import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from '../../core/blockly/generators/python';
import { hexToRgb } from '../../core/blockly/helpers/color.helper';

export const fastled_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const numberOfLeds = block.getFieldValue("NUMBER_LEDS");
  const pin = block.getFieldValue("PIN");
  const brightness = block.getFieldValue("BRIGHTNESS");
  const colorOrder = block.getFieldValue("COLOR_ORDER");
  const chipSet = block.getFieldValue("CHIP_SET");
  pythonGenerator["fastled_info"] = { numberOfLeds };

  pythonSetupCode[
    "fastled"
  ] = `eb.config_rgb_strip("${pin}", ${numberOfLeds}, "${colorOrder}", ${brightness}) # Configures the NEOPIXEL strip\n`;

  return "";
};

export const fastled_set_all_colors = function (block: Block, pythonGenerator: CodeGenerator): string {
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

export const fastled_show_all_colors = function (block: Block, pythonGenerator: CodeGenerator): string {
  return `eb.rgb_strip_show_all() # Sets the color the led strip.\n`;
};

export const fastled_set_color = function (block: Block, pythonGenerator: CodeGenerator): string {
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
    color == "" ? `DevColor(0,0,0)` : color
  } # create a variable to store the color
eb.rgb_strip_set_color(${position}, developer_temp_color.red, developer_temp_color.green, developer_temp_color.blue)\n`;
};

const getRowColId = (position: number): string => {
  const row = Math.ceil(position / 12);

  return `${row}-${position - (row - 1) * 12}`;
};
