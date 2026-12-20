import type { Block, CodeGenerator } from "blockly";
import { PythonOrder, pythonSetupCode } from "../../core/blockly/generators/python";

export const passive_buzzer_note = function (block: Block, pythonGenerator: CodeGenerator): string {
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

export const passive_buzzer_tone = function (block: Block, pythonGenerator: CodeGenerator): string {
  var tone = pythonGenerator.valueToCode(
    block,
    "TONE",
    PythonOrder.ATOMIC
  );
  var pin = block.getFieldValue("PIN");
  // This will not work because arduino only supports one tone
  pythonSetupCode[
    "tone_" + pin
  ] = `eb.config_passive_buzzer(${pin})`;

  return `eb.play_passive_buzzer(${pin}, ${tone})
`;
};

export const passive_buzzer_simple = passive_buzzer_note;
