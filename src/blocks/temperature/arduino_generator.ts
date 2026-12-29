import type { CodeGenerator } from "blockly";
import { Block } from "blockly";
import { arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";

export const temp_setup = function (block: Block, arduinoGenerator: CodeGenerator): string {
  arduinoLibraries[
    "temp_setup"
  ] = `#define DHTPIN ${block.getFieldValue(
    "PIN"
  )} // Define pin  for the DHT sensor data
#define DHTTYPE ${block.getFieldValue("TYPE")} // Define the type of DHT sensor.
#include <DHT.h>; // Include the DHT library for temperature and humidity sensor
DHT dht(DHTPIN, DHTTYPE); // Initialize the DHT sensor using the defined pin and type`;
  arduinoSetupCode[
    "temp_setup"
  ] = `   dht.begin(); // Initialize the DHT sensor
`;

  return "";
};

export const temp_get_temp = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  return ["(double)dht.readTemperature()", ArduinoOrder.ATOMIC];
};

export const temp_get_humidity = function (block: Block, arduinoGenerator: CodeGenerator): [string, ArduinoOrder] {
  return ["(double)dht.readHumidity()", ArduinoOrder.ATOMIC];
};
