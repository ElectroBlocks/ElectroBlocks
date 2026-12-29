import *  as FieldColorEv  from "@blockly/field-colour";

// This is prevent the coloring stuff from rendering
FieldColorEv.FieldColour.prototype['doValueUpdate_'] = function (newValue) {
  this.value_ = newValue;
};
