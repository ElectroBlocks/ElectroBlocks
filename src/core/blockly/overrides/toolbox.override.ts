import * as Blockly from "blockly";
import {
  mdiAccessPoint,
  mdiArrowDecisionOutline,
  mdiBluetooth,
  mdiCalculatorVariantOutline,
  mdiChevronRight,
  mdiChip,
  mdiClockOutline,
  mdiCodeTags,
  mdiCogOutline,
  mdiDotsGrid,
  mdiElectricSwitch,
  mdiEngineOutline,
  mdiFormatListBulleted,
  mdiFormatText,
  mdiGamepadVariantOutline,
  mdiGestureTapButton,
  mdiLedOn,
  mdiLedStripVariant,
  mdiLightbulbOutline,
  mdiMessageTextOutline,
  mdiMonitor,
  mdiMotionSensor,
  mdiNfc,
  mdiNumeric,
  mdiPaletteOutline,
  mdiPuzzleOutline,
  mdiRemote,
  mdiRepeat,
  mdiResistor,
  mdiRotateRight,
  mdiShapeOutline,
  mdiSineWave,
  mdiThermometer,
  mdiToggleSwitchOutline,
  mdiVariable,
  mdiVolumeHigh,
} from "@mdi/js";

const SVG_NS = "http://www.w3.org/2000/svg";
const DEFAULT_CATEGORY_COLOR = "#505bda";

const CATEGORY_ICON_MAP: Record<string, string> = {
  // Core programming categories
  logic: mdiArrowDecisionOutline,
  loops: mdiRepeat,
  loop: mdiRepeat,
  "my blocks": mdiPuzzleOutline,
  variables: mdiVariable,
  list: mdiFormatListBulleted,
  color: mdiPaletteOutline,
  math: mdiCalculatorVariantOutline,
  text: mdiFormatText,
  code: mdiCodeTags,
  message: mdiMessageTextOutline,
  time: mdiClockOutline,

  // Collapsible hardware groups
  "add-ons": mdiChip,
  sensors: mdiAccessPoint,

  // Add-on subcategories
  bluetooth: mdiBluetooth,
  "digit display": mdiNumeric,
  "digital display": mdiNumeric,
  fastled: mdiLedStripVariant,
  neopixels: mdiLedStripVariant,
  "lcd screen": mdiMonitor,
  led: mdiLightbulbOutline,
  "led matrix": mdiDotsGrid,
  motor: mdiEngineOutline,
  "passive buzzer": mdiVolumeHigh,
  pins: mdiElectricSwitch,
  "rgb led": mdiLedOn,
  servo: mdiRotateRight,
  servos: mdiRotateRight,
  "stepper motors": mdiCogOutline,

  // Sensor subcategories
  analog: mdiSineWave,
  button: mdiGestureTapButton,
  digital: mdiToggleSwitchOutline,
  "digital sensor": mdiToggleSwitchOutline,
  "ir remote": mdiRemote,
  joystick: mdiGamepadVariantOutline,
  motion: mdiMotionSensor,
  "motion sensor": mdiMotionSensor,
  rfid: mdiNfc,
  temp: mdiThermometer,
  "temperature/humidity": mdiThermometer,
  thermistor: mdiResistor,
};

function getCategoryIconPath(name: string): string {
  const key = (name || "").trim().toLowerCase();
  return CATEGORY_ICON_MAP[key] ?? mdiShapeOutline;
}

function createSvgIcon(pathData: string, className: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", className);

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", pathData);
  path.setAttribute("fill", "currentColor");
  svg.appendChild(path);

  return svg;
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, "");
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)
      ? null
      : [r, g, b];
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)
      ? null
      : [r, g, b];
  }
  return null;
}

/**
 * Computes a high-contrast companion accent for light category colors (e.g., #ffaac3)
 * while keeping darker category colors intact.
 */
function getReadableAccentColor(colour: string): string {
  const rgb = parseHexRgb(colour);
  if (!rgb) return colour || DEFAULT_CATEGORY_COLOR;

  const [r, g, b] = rgb.map((v) => v / 255);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (luminance <= 0.62) {
    return colour;
  }

  // Convert to HSL and lower lightness while keeping strong saturation for crisp contrast
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const s = d === 0 ? 0 : Math.min(0.85, Math.max(0.65, d / (1 - Math.abs(max + min - 1))));
  const l = 0.52;

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const toHex = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(hue2rgb(p, q, h + 1 / 3))}${toHex(hue2rgb(p, q, h))}${toHex(hue2rgb(p, q, h - 1 / 3))}`;
}

function applyCategoryColors(rowDiv: HTMLDivElement | null, colour: string) {
  if (!rowDiv) return;
  const baseColor = colour || DEFAULT_CATEGORY_COLOR;
  const accentColor = getReadableAccentColor(baseColor);
  rowDiv.style.borderLeft = "";
  rowDiv.style.borderRight = "";
  rowDiv.style.setProperty("--category-color", baseColor);
  rowDiv.style.setProperty("--category-accent", accentColor);
}

function createCategoryIconBadge(name: string): HTMLSpanElement {
  const badge = document.createElement("span");
  badge.className = "eb-toolbox-icon-badge";
  badge.appendChild(createSvgIcon(getCategoryIconPath(name), "eb-toolbox-icon-svg"));
  return badge;
}

class ElectroBlocksToolboxCategory extends Blockly.ToolboxCategory {
  protected override createRowContainer_(): HTMLDivElement {
    const rowDiv = document.createElement("div");
    if (this.cssConfig_.row) {
      rowDiv.classList.add(this.cssConfig_.row);
    }
    rowDiv.classList.add("eb-toolbox-row");
    if (this.getLevel() > 0) {
      rowDiv.classList.add("eb-toolbox-nested");
    }
    rowDiv.dataset.level = String(this.getLevel());
    return rowDiv;
  }

  protected override createIconDom_(): Element {
    return createCategoryIconBadge(this.name_);
  }

  protected override addColourBorder_(colour: string): void {
    applyCategoryColors(this.rowDiv_, colour);
  }

  override setSelected(isSelected: boolean): void {
    if (!this.rowDiv_) return;
    const selectedClass = this.cssConfig_.selected;
    this.rowDiv_.style.backgroundColor = "";
    if (isSelected) {
      if (selectedClass) this.rowDiv_.classList.add(selectedClass);
    } else {
      if (selectedClass) this.rowDiv_.classList.remove(selectedClass);
    }
    this.htmlDiv_?.setAttribute("aria-selected", String(isSelected));
  }
}

class ElectroBlocksCollapsibleCategory extends Blockly.CollapsibleToolboxCategory {
  private chevronDom_: HTMLSpanElement | null = null;

  protected override createRowContainer_(): HTMLDivElement {
    const rowDiv = document.createElement("div");
    if (this.cssConfig_.row) {
      rowDiv.classList.add(this.cssConfig_.row);
    }
    rowDiv.classList.add("eb-toolbox-row", "eb-toolbox-collapsible");
    rowDiv.dataset.level = String(this.getLevel());
    return rowDiv;
  }

  override createDom_(): HTMLDivElement {
    const container = super.createDom_();
    if (this.rowContents_) {
      this.chevronDom_ = document.createElement("span");
      this.chevronDom_.className = "eb-toolbox-chevron";
      this.chevronDom_.appendChild(
        createSvgIcon(mdiChevronRight, "eb-toolbox-chevron-svg")
      );
      this.rowContents_.appendChild(this.chevronDom_);
    }
    if (this.subcategoriesDiv_) {
      this.subcategoriesDiv_.classList.add("eb-toolbox-subcategories");
    }
    this.syncChevronState();
    return container;
  }

  override createIconDom_(): HTMLSpanElement {
    return createCategoryIconBadge(this.name_);
  }

  protected override addColourBorder_(colour: string): void {
    applyCategoryColors(this.rowDiv_, colour);
  }

  protected override openIcon_(_iconDiv: Element | null): void {
    this.syncChevronState(true);
  }

  protected override closeIcon_(_iconDiv: Element | null): void {
    this.syncChevronState(false);
  }

  private syncChevronState(expanded = this.expanded_): void {
    if (this.chevronDom_) {
      this.chevronDom_.classList.toggle("eb-chevron-open", expanded);
    }
    if (this.rowDiv_) {
      this.rowDiv_.classList.toggle("eb-collapsible-open", expanded);
    }
  }

  override setSelected(isSelected: boolean): void {
    if (!this.rowDiv_) return;
    const selectedClass = this.cssConfig_.selected;
    this.rowDiv_.style.backgroundColor = "";
    if (isSelected) {
      if (selectedClass) this.rowDiv_.classList.add(selectedClass);
    } else {
      if (selectedClass) this.rowDiv_.classList.remove(selectedClass);
    }
    this.htmlDiv_?.setAttribute("aria-selected", String(isSelected));
  }
}

Blockly.registry.register(
  Blockly.registry.Type.TOOLBOX_ITEM,
  Blockly.ToolboxCategory.registrationName,
  ElectroBlocksToolboxCategory,
  true
);

Blockly.registry.register(
  Blockly.registry.Type.TOOLBOX_ITEM,
  Blockly.CollapsibleToolboxCategory.registrationName,
  ElectroBlocksCollapsibleCategory,
  true
);
