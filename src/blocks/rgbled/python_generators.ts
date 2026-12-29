import type { CodeGenerator } from "blockly";
import { Block } from "blockly";
import _ from "lodash";
import { PythonOrder, pythonSetupCode } from '../../core/blockly/generators/python';
import {
hexToRgb,
rgbToColorStructPy
} from "../../core/blockly/helpers/color.helper";
import { createColorStructPy } from "../color/python_generators";

export const rgb_led_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const redPin = block.getFieldValue("PIN_RED_1");
  const greenPin = block.getFieldValue("PIN_GREEN_1");
  const bluePin = block.getFieldValue("PIN_BLUE_1");

  pythonSetupCode[
    "rgb_setup"
  ] = `eb.config_rgbled(${redPin}, ${greenPin}, ${bluePin}) # Configures the RGB LED pins\n`;
  return "";
};

export const set_color_led = function (block: Block, pythonGenerator: CodeGenerator): string {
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
    color = "DevColor(0,0,0)";
  }

  return `dev_color = ${color} # Create the RGB color object.
eb.set_color_rgbled(dev_color.red, dev_color.green, dev_color.blue) # Set the RGB LED color on the Arduino.\n`;
};

export const set_simple_color_led = set_color_led;
