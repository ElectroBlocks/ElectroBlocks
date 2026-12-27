import type { Block } from "blockly";
import { CodeGenerator } from "blockly";
import { arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { numberToCode } from "../../core/blockly/helpers/number-code.helper";
import { getWorkspace } from "../../core/blockly/helpers/workspace.helper";
import { isPureNumber } from "../time/arduino_generator";

export const lcd_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const size = block.getFieldValue("SIZE");
  const memoryAddressLCDType = block.getFieldValue("MEMORY_TYPE").toUpperCase();

  const numberOfRows = size === "16 x 2" ? 2 : 4;
  const numberOfColumns = size === "16 x 2" ? 16 : 20;
  arduinoLibraries["define_wire"] =
    "#include <Wire.h>;  // Include the Wire library for I2C communication.";
  arduinoLibraries["define_liquid_crystal_i2c_big"] =
    "#include <LiquidCrystal_I2C.h>;  // Include the LiquidCrystal_I2C library for controlling the LCD";
  arduinoLibraries["liquid_crystal_ic2_lcd_object"] =
    "LiquidCrystal_I2C lcd(" +
    memoryAddressLCDType +
    "," +
    numberOfRows +
    "," +
    numberOfColumns +
    `); // Create an LCD object with I2C address ${memoryAddressLCDType}, ${numberOfRows} rows, and ${numberOfColumns} columns`;

  arduinoSetupCode[
    "liquid_crystal_ic2_lcd"
  ] = `   lcd.init(); // Initialize the LCD
   lcd.backlight(); // Turn on the LCD backlight\n`;

  return "";
};

export const lcd_scroll = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const dropdown_dir = block.getFieldValue("DIR");

  if (dropdown_dir === "RIGHT") {
    return "lcd.scrollDisplayRight(); \n";
  } else {
    return "lcd.scrollDisplayLeft(); \n";
  }
};

export const lcd_screen_simple_print = function (block: Block, arduinoGenerator: CodeGenerator): string {
  const textRow1 = arduinoGenerator.valueToCode(
    block,
    "ROW_1",
    ArduinoOrder.ATOMIC
  );
  const textRow2 = arduinoGenerator.valueToCode(
    block,
    "ROW_2",
    ArduinoOrder.ATOMIC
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
  const textRow3 = arduinoGenerator.valueToCode(
    block,
    "ROW_3",
    ArduinoOrder.ATOMIC
  );
  const textRow4 = arduinoGenerator.valueToCode(
    block,
    "ROW_4",
    ArduinoOrder.ATOMIC
  );
  let seconds: string|number = arduinoGenerator.valueToCode(
    block,
    "DELAY",
    ArduinoOrder.ATOMIC
  );

  function printRow(row, textRow) {
    if (textRow !== '""' && textRow !== "") {
      return `lcd.setCursor(0, ${row}); // Print a message on the LCD screen
lcd.print(${textRow}); // Prints a message on LCD Screen.`;
    }
    return "";
  }

  const row3 = numRows === 2 ? "" : printRow(2, textRow3);
  const row4 = numRows === 2 ? "" : printRow(3, textRow4);
  const waitComment = isPureNumber(seconds) ? ` // Wait ${seconds} seconds` : "";
  if (isPureNumber(seconds)) {
    seconds = Math.ceil(+seconds * 1000);
  } else {
    seconds = `round(${seconds} * 1000)`;
  }
  let code = `lcd.clear(); // Clear LCD Screen
${printRow(0, textRow1)}
${printRow(1, textRow2)}`;

  if (row3 !== "") {
    code += `\n${row3}`;
  }
  if (row4 !== "") {
    code += `\n${row4}`;
  }
  code += `\ndelay(${seconds});${waitComment}
lcd.clear(); // Clear LCD Screen

`;
  return code;
};

export const lcd_backlight = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return block.getFieldValue("BACKLIGHT").toUpperCase() === "ON"
    ? "lcd.backlight(); // Turn on backlight\n"
    : "lcd.noBacklight(); // Turn off backlight\n";
};

export const lcd_screen_clear = function (block: Block, arduinoGenerator: CodeGenerator): string {
  return "lcd.clear(); // Clear LCD Screen.\n";
};

export const lcd_screen_print = function (block: Block, arduinoGenerator: CodeGenerator): string {
  let row = numberToCode(
    arduinoGenerator.valueToCode(
      block,
      "ROW",
      ArduinoOrder.ATOMIC
    )
  );
  let column = numberToCode(
    arduinoGenerator.valueToCode(
      block,
      "COLUMN",
      ArduinoOrder.ATOMIC
    )
  );
  const message = arduinoGenerator.valueToCode(
    block,
    "PRINT",
    ArduinoOrder.ATOMIC
  );

  return `lcd.setCursor(${column}, ${row}); // Set position to print on the LCD screen
lcd.print(${message}); // Print a message on the LCD screen\n`;
};

export const lcd_blink = function (block: Block, arduinoGenerator: CodeGenerator): string {
  let row = numberToCode(
    arduinoGenerator.valueToCode(
      block,
      "ROW",
      ArduinoOrder.ATOMIC
    )
  );
  let column = numberToCode(
    arduinoGenerator.valueToCode(
      block,
      "COLUMN",
      ArduinoOrder.ATOMIC
    )
  );
  const blink = block.getFieldValue("BLINK").toUpperCase() === "BLINK";

  let code = "lcd.setCursor(" + column + ", " + row + ");\n";
  code += blink ? "lcd.blink();\n" : "lcd.noBlink();\n";

  return code;
};
