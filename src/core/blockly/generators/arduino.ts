import * as Blockly from "blockly";
import _ from "lodash";
import { getBlockByType } from "../helpers/block.helper";
import { getWorkspace } from "../helpers/workspace.helper";
import {
  analog_read_setup,
  analog_read,
} from "../../../blocks/analogsensor/arduino_generator";
import {
  arduino_setup,
  arduino_loop,
} from "../../../blocks/arduino/arduino_generator";
import {
  bluetooth_setup,
  bluetooth_get_message,
  bluetooth_has_message,
  bluetooth_send_message,
} from "../../../blocks/bluetooth/arduino_generator";
import {
  button_setup,
  is_button_pressed,
  release_button,
} from "../../../blocks/button/arduino_generator";
import {
  color_picker_custom,
  colour_random,
  colour_rgb,
} from "../../../blocks/color/arduino_generator";
import {
  debug_block,
} from "../../../blocks/debug/arduino_generator";
import {
  digital_display_setup,
  digital_display_set,
} from "../../../blocks/digit4display/arduino_generator";
import {
  digital_read_setup,
  digital_read,
} from "../../../blocks/digitalsensor/arduino_generator";
import {
  fastled_setup,
  fastled_set_all_colors,
  fastled_show_all_colors,
  fastled_set_color,
} from "../../../blocks/fastled/arduino_generator";
import {
  procedures_defreturn,
  procedures_defnoreturn,
  procedures_callnoreturn,
} from "../../../blocks/functions/arduino_generator";
import {
  ir_remote_setup,
  ir_remote_has_code_receive,
  ir_remote_get_code,
} from "../../../blocks/ir_remote/arduino_generator";
import {
  joystick_setup,
  joystick_angle,
  joystick_button,
  joystick_engaged,
} from "../../../blocks/joystick/arduino_generator";
import {
  lcd_setup,
  lcd_scroll,
  lcd_screen_simple_print,
  lcd_backlight,
  lcd_screen_clear,
  lcd_screen_print,
  lcd_blink,
} from "../../../blocks/lcd_screen/arduino_generator";
import {
  led,
  led_fade,
} from "../../../blocks/led/arduino_generator";
import {
  led_matrix_setup,
  led_matrix_make_draw,
  led_matrix_turn_one_on_off,
} from "../../../blocks/led_matrix/arduino_generator";
import {
  create_list_number_block,
  create_list_string_block,
  create_list_boolean_block,
  create_list_colour_block,
  set_string_list_block,
  set_boolean_list_block,
  set_number_list_block,
  set_colour_list_block,
  get_string_from_list,
  get_boolean_from_list,
  get_number_from_list,
  get_colour_from_list,
} from "../../../blocks/list/arduino_generator";
import {
  logic_boolean,
  logic_compare,
  logic_operation,
  control_if,
  controls_ifelse,
  logic_negate,
} from "../../../blocks/logic/arduino_generator";
import {
  controls_repeat_ext,
  controls_for,
  controls_whileUntil,
  controls_flow_statements,
} from "../../../blocks/loops/arduino_generator";
import {
  math_number,
  math_number_property,
  math_arithmetic,
  math_modulo,
  math_random_int,
  math_round,
  string_to_number,
} from "../../../blocks/math/arduino_generator";
import {
  message_setup,
  arduino_get_message,
  arduino_receive_message,
  arduino_send_message,
} from "../../../blocks/message/arduino_generator";
import {
  motor_setup,
  stop_motor,
  move_motor,
} from "../../../blocks/motors/arduino_generator";
import {
  neo_pixel_setup,
  neo_pixel_set_color,
} from "../../../blocks/neopixels/arduino_generator";
import {
  passive_buzzer_note,
  passive_buzzer_tone,
  passive_buzzer_simple,
} from "../../../blocks/passivebuzzer/arduino_generator";
import {
  rfid_scan,
  rfid_tag,
  rfid_setup,
} from "../../../blocks/rfid/arduino_generator";
import {
  rgb_led_setup,
  set_color_led,
  set_simple_color_led,
} from "../../../blocks/rgbled/arduino_generator";
import {
  rotate_servo,
  servo_read_degrees,
  servo_move_adafruit_tico,
} from "../../../blocks/servo/arduino_generator";
import {
  stepper_motor_setup,
  stepper_motor_move,
} from "../../../blocks/steppermotor/arduino_generator";
import {
  temp_setup,
  temp_get_temp,
  temp_get_humidity,
} from "../../../blocks/temperature/arduino_generator";
import {
  text,
  text_join,
  text_length,
  text_isEmpty,
  number_to_string,
  text_changeCase,
  parse_string_block,
} from "../../../blocks/text/arduino_generator";
import {
  thermistor_setup,
  thermistor_read,
} from "../../../blocks/thermistor/arduino_generator";
import {
  time_seconds,
  delay_block,
  time_setup,
} from "../../../blocks/time/arduino_generator";
import {
  ultra_sonic_sensor_motion,
  ultra_sonic_sensor_setup,
} from "../../../blocks/ultrasonic_sensor/arduino_generator";
import {
  variables_set_number,
  variables_set_boolean,
  variables_set_string,
  variables_set_colour,
  variables_get_number,
  variables_get_boolean,
  variables_get_string,
  variables_get_colour,
} from "../../../blocks/variables/arduino_generator";
import {
  digital_write,
  analog_write,
} from "../../../blocks/writepin/arduino_generator";

export class ArduinoGenerator extends Blockly.CodeGenerator {
  init(workspace) {
    super.init(workspace);

    if (!this.nameDB_) {
      this.nameDB_ = new Blockly.Names(this.RESERVED_WORDS_);
    } else {
      this.nameDB_.reset();
    }
    this.nameDB_.setVariableMap(workspace.getVariableMap());
    this.nameDB_.populateVariables(workspace);
    this.nameDB_.populateProcedures(workspace);

    this.isInitialized = true;

  }

  scrub_(block: Blockly.Block, code: string, thisOnly = false): string {

    const nextBlock =
      block.nextConnection && block.nextConnection.targetBlock();
    const nextCode = this.blockToCode(nextBlock);
    console.log(block, code, thisOnly, 'scrub_');
    return code + nextCode;
  }

  finish(code: string): string {

    let libraryCode = "";
    let functionsCode = "";
    let devVariables = "";

    for (const key in arduinoLibraries) {
      libraryCode += arduinoLibraries[key] + "\n";
    }

    for (const key in arduinoGenerator.provideFunction_) {
      functionsCode += arduinoGenerator.provideFunction_[key] + "\n";
    }

    if (!_.isEmpty(arduinoSetupCode["bluetooth_setup"])) {
      devVariables += 'String bluetoothMessageDEV = ""; \n';
    }

    if (!_.isEmpty(arduinoSetupCode["serial_begin"])) {
      devVariables += 'String serialMessageDEV = ""; \n';
    }

    if (!_.isEmpty(arduinoFunctions["double_to_string_debug"])) {
      devVariables += "boolean stopDebugging = false; \n";
    }

    let setupCode = "";
    let setupCodeFunctionText = "";

    for (const key in arduinoSetupCode) {
      setupCodeFunctionText += arduinoSetupCode[key] || "";
    }

    // If the setup block does not exist and the setup function is still required.
    if (
      getBlockByType("arduino_setup") === undefined &&
      !_.isEmpty(arduinoSetupCode)
    ) {
      setupCode =
        "\n// Initialise the program settings and configurations" +
        "\nvoid setup() { \n" +
        setupCodeFunctionText +
        "\n}\n";
    }
    // If setup block does not exist an empty setup function is required for things to compile
    else if (
      getBlockByType("arduino_setup") === undefined &&
      _.isEmpty(arduinoSetupCode)
    ) {
      setupCode =
        "\n// Initialise the program settings and configurations" +
        "\nvoid setup() { \n\n}\n";
    }
    // Convert the definitions dictionary into a list.
    code =
      devVariables +
      libraryCode +
      "\n" +
      getArduinoVariables() +
      "\n" +
      setupCode +
      "\n" +
      code +
      "\n\n" +
      functionsCode;

    // This is so that setup functions need to run are there
    // This only happens when the setup block is in place
    code = code.replace("__REPLACE_WITH_SETUP_CODE", setupCodeFunctionText);
    arduinoLibraries = {};
    arduinoSetupCode = {};
    arduinoFunctions = {};
    arduinoListVariables = {};
    return code;
  };
}

/**
 * Arduino code generator.
 * @type !Blockly.Generator
 */
export let arduinoGenerator = new ArduinoGenerator("Arduino");
export let arduinoSetupCode: { [key: string]: string } = {};
export let arduinoLibraries: { [key: string]: string } = {};
export let arduinoFunctions: { [key: string]: string } = {};
export let arduinoListVariables: { [key: string]: string } = {};

export enum ArduinoOrder {
  ATOMIC = 0,             // 0 "" ...
  CLONE = 1,              // clone
  NEW = 1,                // new
  MEMBER = 2.1,           // []
  FUNCTION_CALL = 2.2,    // ()
  POWER = 3,              // **
  INCREMENT = 4,          // ++
  DECREMENT = 4,          // --
  BITWISE_NOT = 4,        // ~
  CAST = 4,               // (int) (float) (string) (array) ...
  SUPPRESS_ERROR = 4,     // @
  INSTANCEOF = 5,         // instanceof
  LOGICAL_NOT = 6,        // !
  UNARY_PLUS = 7.1,       // +
  UNARY_NEGATION = 7.2,   // -
  MULTIPLICATION = 8.1,   // *
  DIVISION = 8.2,         // /
  MODULUS = 8.3,          // %
  ADDITION = 9.1,         // +
  SUBTRACTION = 9.2,      // -
  STRING_CONCAT = 9.3,    // .
  BITWISE_SHIFT = 10,     // << >>
  RELATIONAL = 11,        // < <= > >=
  EQUALITY = 12,          // == != === !== <> <=>
  REFERENCE = 13,         // &
  BITWISE_AND = 13,       // &
  BITWISE_XOR = 14,       // ^
  BITWISE_OR = 15,        // |
  LOGICAL_AND = 16,       // &&
  LOGICAL_OR = 17,        // ||
  IF_NULL = 18,           // ??
  CONDITIONAL = 19,       // ?:
  ASSIGNMENT = 20,        // = += -= *= /= %= <<= >>= ...
  LOGICAL_AND_WEAK = 21,  // and
  LOGICAL_XOR = 22,       // xor
  LOGICAL_OR_WEAK = 23,   // or
  NONE = 99,              // (...)
}

/**
 * List of illegal variable names.
 * This is not intended to be a security feature.  Blockly is 100% client-side,
 * so bypassing this list is trivial.  This is intended to prevent users from
 * accidentally clobbering a built-in object or function.
 * @private
 */
arduinoGenerator.addReservedWords(
  // http://arduino.cc/en/Reference/HomePage
  "setup,loop,if,else,for,switch,case,while," +
  "do,break,continue,return,goto,define,include," +
  "HIGH,LOW,INPUT,OUTPUT,INPUT_PULLUP,true,false," +
  "interger, constants,floating,point,void,bookean,char," +
  "unsigned,byte,int,word,long,float,double,string,String,array," +
  "static, volatile,const,sizeof,pinMODULUSe,digitalWrite,digitalRead," +
  "analogReference,analogRead,analogWrite,tone,noTone,shiftOut,shitIn," +
  "pulseIn,millis,micros,delay,delayMicroseconds,min,max,abs,constrain," +
  "map,pow,sqrt,sin,cos,tan,randomSeed,random,lowByte,highByte,bitRead," +
  "bitWrite,bitSet,bitClear,ultraSonicDistance,parseDouble,setNeoPixelColor," +
  "bit,attachInterrupt,detachInterrupt,interrupts,noInterrupts,short,isBtnPressed",
);

arduinoGenerator.forBlock = {
  analog_read_setup,
  analog_read,

  arduino_setup,
  arduino_loop,

  bluetooth_setup,
  bluetooth_get_message,
  bluetooth_has_message,
  bluetooth_send_message,

  button_setup,
  is_button_pressed,
  release_button,

  color_picker_custom,
  colour_random,
  colour_rgb,

  debug_block,

  digital_display_setup,
  digital_display_set,

  digital_read_setup,
  digital_read,

  fastled_setup,
  fastled_set_all_colors,
  fastled_show_all_colors,
  fastled_set_color,

  procedures_defreturn,
  procedures_defnoreturn,
  procedures_callnoreturn,

  ir_remote_setup,
  ir_remote_has_code_receive,
  ir_remote_get_code,

  joystick_setup,
  joystick_angle,
  joystick_button,
  joystick_engaged,

  lcd_setup,
  lcd_scroll,
  lcd_screen_simple_print,
  lcd_backlight,
  lcd_screen_clear,
  lcd_screen_print,
  lcd_blink,

  led,
  led_fade,

  led_matrix_setup,
  led_matrix_make_draw,
  led_matrix_turn_one_on_off,

  create_list_number_block,
  create_list_string_block,
  create_list_boolean_block,
  create_list_colour_block,
  set_string_list_block,
  set_boolean_list_block,
  set_number_list_block,
  set_colour_list_block,
  get_string_from_list,
  get_boolean_from_list,
  get_number_from_list,
  get_colour_from_list,

  logic_boolean,
  logic_compare,
  logic_operation,
  control_if,
  controls_ifelse,
  logic_negate,

  controls_repeat_ext,
  controls_for,
  controls_whileUntil,
  controls_flow_statements,

  math_number,
  math_number_property,
  math_arithmetic,
  math_modulo,
  math_random_int,
  math_round,
  string_to_number,

  message_setup,
  arduino_get_message,
  arduino_receive_message,
  arduino_send_message,

  motor_setup,
  stop_motor,
  move_motor,

  neo_pixel_setup,
  neo_pixel_set_color,

  passive_buzzer_note,
  passive_buzzer_tone,
  passive_buzzer_simple,

  rfid_scan,
  rfid_tag,
  rfid_setup,

  rgb_led_setup,
  set_color_led,
  set_simple_color_led,

  rotate_servo,
  servo_read_degrees,
  servo_move_adafruit_tico,

  stepper_motor_setup,
  stepper_motor_move,

  temp_setup,
  temp_get_temp,
  temp_get_humidity,

  text,
  text_join,
  text_length,
  text_isEmpty,
  number_to_string,
  text_changeCase,
  parse_string_block,

  thermistor_setup,
  thermistor_read,

  time_seconds,
  delay_block,
  time_setup,

  ultra_sonic_sensor_motion,
  ultra_sonic_sensor_setup,

  variables_set_number,
  variables_set_boolean,
  variables_set_string,
  variables_set_colour,
  variables_get_number,
  variables_get_boolean,
  variables_get_string,
  variables_get_colour,

  digital_write,
  analog_write,
};


/**
 * Initialise the database of variable names.
 * @param {!Blockly.Workspace} workspace Workspace to generate code from.
 */
// So everything will have to be stored in definitions_

function getArduinoVariables() {
  const variableMap = getWorkspace().getVariableMap();
  const doubleVariables = variableMap.getVariablesOfType("double");
  let i = 0;
  let variableCode = "";
  for (i = 0; i < doubleVariables.length; i += 1) {
    variableCode +=
      "double " +
      arduinoGenerator.getVariableName(doubleVariables[i].getId()) +
      " = 0; \n\n";
  }

  const stringVariables = variableMap.getVariablesOfType("String");
  for (i = 0; i < stringVariables.length; i += 1) {
    variableCode +=
      "String " +
      arduinoGenerator.getVariableName(stringVariables[i].getId()) +
      ' = ""; \n\n';
  }

  const booleanVariables = variableMap.getVariablesOfType("Boolean");
  for (i = 0; i < booleanVariables.length; i += 1) {
    variableCode +=
      "boolean " +
      arduinoGenerator.getVariableName(booleanVariables[i].getId()) +
      " = false; \n\n";
  }

  const colourVariables = variableMap.getVariablesOfType("Color");
  for (i = 0; i < colourVariables.length; i += 1) {
    variableCode +=
      "struct DevColor " +
      arduinoGenerator.getVariableName(colourVariables[i].getId()) +
      " = {0, 0, 0}; \n\n";
  }

  for (let variableId in arduinoListVariables) {
    variableCode += arduinoListVariables[variableId];
  }

  return variableCode;
}

