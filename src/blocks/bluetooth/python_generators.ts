import { PythonOrder } from "../../core/blockly/generators/python";

// Python does not support Bluetooth. Preserve Blockly's statement and value types.
export const bluetooth_setup = (): string => "";
export const bluetooth_send_message = (): string => "";
export const bluetooth_get_message = (): [string, PythonOrder] => ["", PythonOrder.ATOMIC];
export const bluetooth_has_message = (): [string, PythonOrder] => ["", PythonOrder.ATOMIC];
