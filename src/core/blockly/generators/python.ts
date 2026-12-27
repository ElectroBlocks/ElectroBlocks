import * as Blockly from "blockly";
import _ from "lodash";
import { getWorkspace } from "../helpers/workspace.helper";
import {
  analog_read,
  analog_read_setup,
} from "../../../blocks/analogsensor/python_generators";
import {
  arduino_setup,
  arduino_loop,
} from "../../../blocks/arduino/python_generators";
import {
  bluetooth_setup,
  bluetooth_get_message,
  bluetooth_has_message,
  bluetooth_send_message,
} from "../../../blocks/bluetooth/python_generators";
import {
  button_setup,
  is_button_pressed,
  release_button,
} from "../../../blocks/button/python_generators";
import {
  color_picker_custom,
  colour_random,
  colour_rgb,
} from "../../../blocks/color/python_generators";
import {
  debug_block,
} from "../../../blocks/debug/python_generators";
import {
  digital_display_setup,
  digital_display_set,
} from "../../../blocks/digit4display/python_generators";
import {
  digital_read_setup,
  digital_read,
} from "../../../blocks/digitalsensor/python_generators";
import {
  fastled_setup,
  fastled_set_all_colors,
  fastled_show_all_colors,
  fastled_set_color,
} from "../../../blocks/fastled/python_generators";
import {
  procedures_defreturn,
  procedures_defnoreturn,
  procedures_callnoreturn,
} from "../../../blocks/functions/python_generators";
import {
  ir_remote_setup,
  ir_remote_has_code_receive,
  ir_remote_get_code,
} from "../../../blocks/ir_remote/python_generators";
import {
  joystick_setup,
  joystick_angle,
  joystick_button,
  joystick_engaged,
} from "../../../blocks/joystick/python_generators";
import {
  lcd_setup,
  lcd_scroll,
  lcd_screen_simple_print,
  lcd_backlight,
  lcd_screen_clear,
  lcd_screen_print,
  lcd_blink,
} from "../../../blocks/lcd_screen/python_generators";
import {
  led,
  led_fade,
} from "../../../blocks/led/python_generators";
import {
  led_matrix_setup,
  led_matrix_make_draw,
  led_matrix_turn_one_on_off,
} from "../../../blocks/led_matrix/python_generators";
import {
  get_string_from_list,
  get_boolean_from_list,
  get_number_from_list,
  get_colour_from_list,
  set_string_list_block,
  set_boolean_list_block,
  set_number_list_block,
  set_colour_list_block,
  create_list_number_block,
  create_list_string_block,
  create_list_boolean_block,
  create_list_colour_block,
} from "../../../blocks/list/python_generators";
import {
  logic_boolean,
  logic_compare,
  logic_operation,
  control_if,
  controls_ifelse,
  logic_negate,
} from "../../../blocks/logic/python_generators";
import {
  controls_repeat_ext,
  controls_for,
  controls_whileUntil,
  controls_flow_statements,
} from "../../../blocks/loops/python_generators";
import {
  math_number,
  math_arithmetic,
  math_round,
  math_modulo,
  math_number_property,
  math_random_int,
  string_to_number,
} from "../../../blocks/math/python_generators";
import {
  message_setup,
  arduino_get_message,
  arduino_receive_message,
  arduino_send_message,
} from "../../../blocks/message/python_generators";
import {
  motor_setup,
  stop_motor,
  move_motor,
} from "../../../blocks/motors/python_generators";
import { neo_pixel_setup, neo_pixel_set_color } from "../../../blocks/neopixels/python_generators";
import {
  passive_buzzer_note,
  passive_buzzer_tone,
  passive_buzzer_simple,
} from "../../../blocks/passivebuzzer/python_generators";
import {
  rfid_setup,
  rfid_scan,
  rfid_tag,
} from "../../../blocks/rfid/python_generators";
import {
  rgb_led_setup,
  set_color_led,
  set_simple_color_led,
} from "../../../blocks/rgbled/python_generators";
import {
  rotate_servo,
} from "../../../blocks/servo/python_generators";
import {
  stepper_motor_setup,
  stepper_motor_move,
} from "../../../blocks/steppermotor/python_generators";
import {
  temp_setup,
  temp_get_temp,
  temp_get_humidity,
} from "../../../blocks/temperature/python_generators";
import {
  text,
  text_join,
  text_length,
  text_isEmpty,
  number_to_string,
  text_changeCase,
  parse_string_block,
} from "../../../blocks/text/python_generators";
import {
  thermistor_read,
  thermistor_setup,
} from "../../../blocks/thermistor/python_generators";
import {
  time_seconds,
  delay_block,
  time_setup,
} from "../../../blocks/time/python_generators";
import {
  ultra_sonic_sensor_motion,
  ultra_sonic_sensor_setup,
} from "../../../blocks/ultrasonic_sensor/python_generators";
import {
  variables_set_number,
  variables_set_boolean,
  variables_set_string,
  variables_set_colour,
  variables_get_number,
  variables_get_boolean,
  variables_get_string,
  variables_get_colour,
} from "../../../blocks/variables/python_generators";
import {
  digital_write,
  analog_write,
} from "../../../blocks/writepin/python_generators";

export let pythonSetupCode: { [key: string]: string } = {};
export let pythonLibraries: { [key: string]: string } = {};
export let pythonFunctions: { [key: string]: string } = {};
export let pythonImports: { [key: string]: string } = {};
export let pythonDefintions: { [key: string]: string } = {};

export class PythonGenerator extends Blockly.CodeGenerator {
  init(workspace) {
      super.init(workspace);
      pythonSetupCode = {};
      pythonLibraries = {};
      pythonFunctions = {};
      pythonImports = {};
      pythonDefintions = {};
  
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
    return thisOnly ? code : code + this.blockToCode(block.getNextBlock());
  }

  finish = function (code) {
    let libraryCode = "";
    let functionsCode = "";
    let devVariables = "";
    let definitionsCode = "";

    for (const key in pythonImports) {
      libraryCode += pythonImports[key] + "\n";
    }

    for (const key in pythonFunctions) {
      functionsCode += pythonFunctions[key] + "\n";
    }

    for (const key in pythonDefintions) {
      definitionsCode += pythonDefintions[key] + "\n";
    }

    if (!_.isEmpty(pythonSetupCode["bluetooth_setup"])) {
      devVariables += 'bluetoothMessageDev = ""\n';
    }

    if (!_.isEmpty(pythonSetupCode["serial_begin"])) {
      devVariables += 'serialMessageDev = ""\n';
    }

    if (!_.isEmpty(pythonFunctions["do"]))
      devVariables += "stopDebugging = False\n";

    let setupCode = "";
    let setupCodeFunctionText = "";

    for (const key in pythonSetupCode) {
      setupCodeFunctionText += pythonSetupCode[key] || "";
    }

    libraryCode =
      "#Import ElectroBlocks library\nfrom electroblocks import ElectroBlocks\n" +
      libraryCode;
    setupCode =
      "\n# Initialise the program settings and configurations\n" +
      "eb = ElectroBlocks() # Create an instance of the ElectroBlocks class\n" +
      setupCodeFunctionText + "\n";

    let completeCode =
      devVariables +
      libraryCode +
      definitionsCode +
      (functionsCode.length > 0 ? "# Function Code\n\n" : "") +
      functionsCode +
      generateVariableInitCode() +
      setupCode +
      "\n" +
      code +
      "\n\n";

    completeCode = completeCode.replace(
      "__REPLACE_WITH_SETUP_CODE",
      setupCodeFunctionText
    );


    return completeCode;
  }



}

// Python Code generator
export let pythonGenerator = new PythonGenerator("Python");

// Python Equivalent ReservedWords
pythonGenerator.addReservedWords(
  "DevColor," +
  // Python keywords
  "False,None,True,and,as,assert,async,await,break,class,continue,def," +
  "del,elif,else,except,finally,for,from,global,if,import,in,is,lambda," +
  "nonlocal,not,or,pass,raise,return,try,while,with,yield," +
  // Common builtins
  "abs,all,any,bin,bool,bytearray,bytes,chr,complex,dict,dir,divmod," +
  "enumerate,eval,exec,filter,float,format,frozenset,getattr,globals," +
  "hasattr,hash,hex,id,input,int,isinstance,issubclass,iter,len,list,locals," +
  "map,max,memoryview,min,next,object,oct,open,ord,pow,print,property,range," +
  "repr,reversed,round,set,setattr,slice,sorted,staticmethod,str,sum,super," +
  "tuple,type,vars,zip," +
  // MicroPython specific
  "board,digitalio,analogio,time,neopixel,servo,busio,math,random," +
  "pin,pin_in,pin_out,analog_read,analog_write,digital_read,digital_write," +
  "sleep,sleep_ms,ticks_ms,ticks_us," +
  // Constants commonly used in Arduino that might be used in Python too
  "HIGH,LOW,INPUT,OUTPUT,INPUT_PULLUP,true,false"
);

pythonGenerator.forBlock = {
  analog_read,
  analog_read_setup,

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

  get_string_from_list,
  get_boolean_from_list,
  get_number_from_list,
  get_colour_from_list,
  set_string_list_block,
  set_boolean_list_block,
  set_number_list_block,
  set_colour_list_block,
  create_list_number_block,
  create_list_string_block,
  create_list_boolean_block,
  create_list_colour_block,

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
  math_arithmetic,
  math_round,
  math_modulo,
  math_number_property,
  math_random_int,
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

  rfid_setup,
  rfid_scan,
  rfid_tag,

  rgb_led_setup,
  set_color_led,
  set_simple_color_led,

  rotate_servo,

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

  thermistor_read,
  thermistor_setup,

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

export enum PythonOrder {
  ATOMIC = 0,             // 0 "" ...
  COLLECTION = 1,         // tuples, lists, dictionaries
  STRING_CONVERSION = 1,  // `expression...`
  MEMBER = 2.1,           // . []
  FUNCTION_CALL = 2.2,    // ()
  EXPONENTIATION = 3,     // **
  UNARY_SIGN = 4,         // + -
  BITWISE_NOT = 4,        // ~
  MULTIPLICATIVE = 5,     // * / // %
  ADDITIVE = 6,           // + -
  BITWISE_SHIFT = 7,      // << >>
  BITWISE_AND = 8,        // &
  MODULUS = 8.3,          // %
  BITWISE_XOR = 9,        // ^
  BITWISE_OR = 10,        // |
  RELATIONAL = 11,        // in, not in, is, is not, >, >=, <>, !=, ==
  LOGICAL_NOT = 12,       // not
  LOGICAL_AND = 13,       // and
  LOGICAL_OR = 14,        // or
  CONDITIONAL = 15,       // if else
  LAMBDA = 16,            // lambda
  ASSIGNMENT = 20,        // = += -= *= /= %= <<= >>= ...
  NONE = 99,              // (...)
}

const generateVariableInitCode = () => {
  const variableMap = getWorkspace().getVariableMap();
  const numberVariables = variableMap.getVariablesOfType("Number");
  let i = 0;
  let variableCode = "";

  for (i = 0; i < numberVariables.length; i++) {
    variableCode +=
      pythonGenerator.getVariableName(numberVariables[i].getId()) +
      " = 0\n\n";
  }

  const stringVariables = variableMap.getVariablesOfType("String");
  for (i = 0; i < stringVariables.length; i++) {
    variableCode +=
      pythonGenerator.getVariableName(stringVariables[i].getId()) +
      ' = ""\n\n';
  }

  const booleanVariables = variableMap.getVariablesOfType("Boolean");
  for (i = 0; i < booleanVariables.length; i++) {
    variableCode +=
      pythonGenerator.getVariableName(booleanVariables[i].getId()) +
      " = False\n\n";
  }

  const colourVariables = variableMap.getVariablesOfType("Colour");
  for (i = 0; i < colourVariables.length; i++) {
    variableCode +=
      pythonGenerator.getVariableName(colourVariables[i].getId()) +
      " = DevColor(0, 0, 0)\n\n";
  }

  const numberList = variableMap.getVariablesOfType("List Number");
  const stringList = variableMap.getVariablesOfType("List String");
  const booleanList = variableMap.getVariablesOfType("List Boolean");
  const colourList = variableMap.getVariablesOfType("List Colour");
  for (const variable of [
    ...numberList,
    ...stringList,
    ...booleanList,
    ...colourList,
  ]) {
    variableCode +=
      pythonGenerator.getVariableName(variable.getId()) + " = []\n\n";
  }

  return variableCode ? "# Variable Declaration\n" + variableCode : "";
}





