import * as Blockly from "blockly";
import { installAllBlocks } from "@blockly/field-colour";
import { COLOR_THEME } from "../../core/blockly/constants/colors";
import ColorWheelField from "blockly-field-color-wheel";

installAllBlocks();

Blockly.Blocks["color_picker_custom"] = {
  init: function () {
    this.appendDummyInput().appendField(
      new ColorWheelField("#ff00ff"),
      "COLOR"
    );
    this.setOutput(true, "Colour");
    this.setColour(COLOR_THEME.VALUES);
    this.setTooltip("");
    this.setHelpUrl("");
  },
};
