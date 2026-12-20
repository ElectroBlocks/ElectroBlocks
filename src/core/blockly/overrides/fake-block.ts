import * as Blockly from "blockly";
import *  as FieldColorEv  from "@blockly/field-colour";

// This is prevent the coloring stuff from rendering
FieldColorEv.FieldColour.prototype['doValueUpdate_'] = function (newValue) {
  this.value_ = newValue;
};

class FieldColorPicker {
  constructor(color: string) {}
  public doValueUpdate_(newValue: string) {}
}

(Blockly as any).FieldColorPicker = FieldColorPicker;
