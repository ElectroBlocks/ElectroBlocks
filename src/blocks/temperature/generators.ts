import * as Blockly from "blockly";
import { Block } from "blockly";
import { arduinoGenerator, arduinoLibraries, ArduinoOrder, arduinoSetupCode } from "../../core/blockly/generators/arduino";
import { pythonGenerator, pythonSetupCode, PythonOrder } from "../../core/blockly/generators/python";

pythonGenerator["temp_setup"] = function (block: Block) {
  const pin = block.getFieldValue("PIN");
  pythonSetupCode[
    "temp_dht"
  ] = `eb.config_dht_temp(${pin}, '${block.getFieldValue("TYPE")}')\n`;
  return "";
};
arduinoGenerator["temp_setup"] = function (block: Block) {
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

arduinoGenerator["temp_get_temp"] = function () {
  return ["(double)dht.readTemperature()", ArduinoOrder.ATOMIC];
};

arduinoGenerator["temp_get_humidity"] = function () {
  return ["(double)dht.readHumidity()", ArduinoOrder.ATOMIC];
};

pythonGenerator["temp_get_temp"] = function () {
  return ["eb.dht_temp_celcius()", PythonOrder.ATOMIC];
};

pythonGenerator["temp_get_humidity"] = function () {
  return ["eb.dht_temp_humidity()", PythonOrder.ATOMIC];
};
