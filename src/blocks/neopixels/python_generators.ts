import type { Block, CodeGenerator } from "blockly";

export const neo_pixel_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  return "# NeoPixels are not supported in Python.\n";
};

export const neo_pixel_set_color = neo_pixel_setup;
