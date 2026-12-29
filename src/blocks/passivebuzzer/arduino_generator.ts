import type { Block, CodeGenerator } from "blockly";
import { ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const passive_buzzer_note = function (block: Block, arduinoGenerator: CodeGenerator): string {
  var tone = Number.isNaN(+block.getFieldValue("TONE"))
    ? block.getFieldValue("TONE")
    : +block.getFieldValue("TONE");
  var pin = block.getFieldValue("PIN");
  arduinoSetupCode["tone_pin_" + pin] =
    "\tpinMode(" + pin + ", OUTPUT); \n";

  if (tone === 0) {
    return `noTone(${pin});\n`;
  }

  return `tone(${pin}, ${tone});\n`;
};

export const passive_buzzer_tone = function (block: Block, arduinoGenerator: CodeGenerator): string {
  var rawTone = arduinoGenerator.valueToCode(
    block,
    "TONE",
    ArduinoOrder.ATOMIC,
  );
  var tone = Number.isNaN(+rawTone) ? rawTone : +rawTone;
  var pin = block.getFieldValue("PIN");
  arduinoSetupCode["tone_pin_" + pin] =
    "\tpinMode(" + pin + ", OUTPUT); \n";

  if (tone === 0) {
    return `noTone(${pin});\n`;
  }

  return `tone(${pin}, ${tone});\n`;
};

export const passive_buzzer_simple = passive_buzzer_note;
