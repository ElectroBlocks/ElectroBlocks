import type { Block } from "blockly";
import { CodeGenerator } from "blockly";
import { pythonImports, PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";
import { numberToCode } from "../../core/blockly/helpers/number-code.helper";
import { getWorkspace } from "../../core/blockly/helpers/workspace.helper";

export const lcd_setup = function (block: Block, pythonGenerator: CodeGenerator): string {
  const size = block.getFieldValue("SIZE");
  const memoryType = block.getFieldValue("MEMORY_TYPE") == "0x3F" ? 63 : 39;

  const numberOfRows = size === "16 x 2" ? 2 : 4;
  const numberOfColumns = size === "16 x 2" ? 16 : 20;
  pythonSetupCode[
    "rgb_setup"
  ] = `eb.config_lcd(${numberOfRows}, ${numberOfColumns}, ${memoryType}) # Configures the LCD Screen pins\n`;
  return "";
};

export const lcd_scroll = function (block: Block, pythonGenerator: CodeGenerator): string {
  const dropdown_dir = block.getFieldValue("DIR");
  if (dropdown_dir === "RIGHT") {
    return "eb.lcd_scrollright() \n";
  } else {
    return "eb.lcd_scrollleft() \n";
  }
};

export const lcd_screen_simple_print = function (block: Block, pythonGenerator: CodeGenerator): string {
  pythonImports["delay"] =
    "import time # imports the time library\n";

  const textRow1 = pythonGenerator.valueToCode(
    block,
    "ROW_1",
    PythonOrder.ATOMIC
  );
  const textRow2 = pythonGenerator.valueToCode(
    block,
    "ROW_2",
    PythonOrder.ATOMIC
  );
  const workspace = getWorkspace();
  const setupblock = workspace
    .getAllBlocks()
    .find((b) => b.type === "lcd_setup");
  let numRows = 2;
  if (setupblock) {
    const size = setupblock.getFieldValue("SIZE");
    numRows = size === "16 x 2" ? 2 : 4;
  }

  const textRow3 = pythonGenerator.valueToCode(
    block,
    "ROW_3",
    PythonOrder.ATOMIC
  );
  const textRow4 = pythonGenerator.valueToCode(
    block,
    "ROW_4",
    PythonOrder.ATOMIC
  );
  const seconds = pythonGenerator.valueToCode(
    block,
    "DELAY",
    PythonOrder.ATOMIC
  );

  if (numRows == 2) {
    return `eb.lcd_clear() #clear screen
eb.lcd_print(0, 0, ${textRow1}) # Print the first row text on the LCD screen
eb.lcd_print(1, 0, ${textRow2}) # Print the second row text on the LCD screen
time.sleep(${seconds}) # Pause / Wait
eb.lcd_clear() # clear screen\n`;
  }

  return `eb.lcd_clear() #clear screen
eb.lcd_print(0, 0, ${textRow1}) # Print the first row text on the LCD screen
eb.lcd_print(1, 0, ${textRow2}) # Print the second row text on the LCD screen
eb.lcd_print(2, 0, ${textRow3}) # Print the third row text on the LCD screen
eb.lcd_print(3, 0, ${textRow4}) # Print the fourth row text on the LCD screen
time.sleep(${seconds}) # Wait for ${seconds} seconds
eb.lcd_clear() # clear screen\n`;
};

export const lcd_backlight = function (block: Block, pythonGenerator: CodeGenerator): string {
  return block.getFieldValue("BACKLIGHT").toUpperCase() === "ON"
    ? "eb.lcd_toggle_backlight(True) # Turn on the LCD backlight\n"
    : "eb.lcd_toggle_backlight(False) # Turn off the LCD backlight\n";
};

export const lcd_screen_clear = function (block: Block, pythonGenerator: CodeGenerator): string {
  return "eb.lcd_clear() # Clear the LCD screen\n";
};

export const lcd_screen_print = function (block: Block, pythonGenerator: CodeGenerator): string {
  let row = numberToCode(
    pythonGenerator.valueToCode(block, "ROW", PythonOrder.ATOMIC)
  );
  let column = numberToCode(
    pythonGenerator.valueToCode(
      block,
      "COLUMN",
      PythonOrder.ATOMIC
    )
  );
  const message = pythonGenerator.valueToCode(
    block,
    "PRINT",
    PythonOrder.ATOMIC
  );

  return `eb.lcd_print(${row}, ${column}, ${message}) # Print a message on the LCD screen at specified row and column\n`;
};

export const lcd_blink = function (block: Block, pythonGenerator: CodeGenerator): string {
  let row = numberToCode(
    pythonGenerator.valueToCode(
      block,
      "ROW",
      PythonOrder.ATOMIC
    )
  );
  let column = numberToCode(
    pythonGenerator.valueToCode(
      block,
      "COLUMN",
      PythonOrder.ATOMIC
    )
  );
  const blink = block.getFieldValue("BLINK").toUpperCase() === "BLINK";

  return `eb.lcd_blink_curor(${row}, ${column}, ${
    blink ? "True" : "False"
  }) # Turn ${blink ? "on" : "off"} the blink.\n`;
};
