import type { Sensor } from "../../core/blockly/dto/sensors.type";
import type { ArduinoComponentState } from "../../core/frames/arduino.frame";

export interface ThermistorState extends ArduinoComponentState {
  temp: number;
  tempC: number;
  tempF: number;
  externalResistorsOhms: number;
}

export interface ThermistorSensor extends Sensor {
  temp: number;
}
