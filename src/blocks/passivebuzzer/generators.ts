import * as Blockly from "blockly";
import { arduinoGenerator, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, pythonSetupCode } from "../../core/blockly/generators/python";

pythonGenerator["passive_buzzer_note"] = function (block) {
  var tone = Number.isNaN(+block.getFieldValue("TONE"))
    ? block.getFieldValue("TONE")
    : +block.getFieldValue("TONE");

  var pin = block.getFieldValue("PIN");
  // This will not work because arduino only supports one tone
  pythonSetupCode[
    "tone_" + pin
  ] = `eb.config_passive_buzzer(${pin})`;

  return `eb.play_passive_buzzer(${pin}, ${tone})
`;
};
arduinoGenerator["passive_buzzer_note"] = function (block) {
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

pythonGenerator["passive_buzzer_tone"] = function (block) {
  var tone = arduinoGenerator.valueToCode(
    block,
    "TONE",
    ArduinoOrder.ATOMIC
  );
  var pin = block.getFieldValue("PIN");
  // This will not work because arduino only supports one tone
  pythonSetupCode[
    "tone_" + pin
  ] = `eb.config_passive_buzzer(${pin})`;

  return `eb.play_passive_buzzer(${pin}, ${tone})
`;
};

arduinoGenerator["passive_buzzer_tone"] = function (block) {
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

arduinoGenerator["passive_buzzer_simple"] =
  arduinoGenerator["passive_buzzer_note"];

pythonGenerator["passive_buzzer_simple"] =
  pythonGenerator["passive_buzzer_note"];