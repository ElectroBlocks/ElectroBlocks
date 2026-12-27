import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as Blockly from "blockly";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { diffLinesRaw, DIFF_EQUAL, DIFF_DELETE } from "jest-diff";
import "../blocks";
import * as helpers from "../helpers/workspace.helper";
import { arduinoGenerator } from "./arduino";
import { pythonGenerator } from "./python";

function normalize(code: string, python = false) {
  const lines = code.split(/\r?\n/)
    .map(line => python ? line.trimEnd() : line.trim())
    .filter(line => line.trim());

  // Independent numeric declarations can appear in a different XML order.
  const declaration = python ? /^\w+ = 0$/ : /^double \w+ = 0;$/;
  const start = lines.findIndex(line => declaration.test(line));
  if (start >= 0) {
    let end = start;
    while (end < lines.length && declaration.test(lines[end])) end++;
    lines.splice(start, end - start, ...lines.slice(start, end).sort());
  }
  return lines.join("\n");
}

const projects = Object.keys(import.meta.glob("./fixtures/**/project.xml"))
  .map(path => path.slice("./fixtures/".length, -"/project.xml".length))
  .sort();

describe.each(projects)("%s", (project) => {
  const readFixture = (file: string) =>
    readFileSync(join(__dirname, "fixtures", project, file), "utf8");

  let workspace: Blockly.Workspace;

  beforeEach(() => {
    workspace = new Blockly.Workspace();
    vi.spyOn(helpers, "getWorkspace")
      .mockReturnValue(workspace as Blockly.WorkspaceSvg);
    const xml = Blockly.utils.xml.textToDom(readFixture("project.xml"));
    Blockly.Xml.domToWorkspace(xml, workspace);
  });

  afterEach(() => {
    workspace.dispose();
    vi.restoreAllMocks();
  });

  function checkOutput(file: string, generated: string, discrepancy?: string) {
    const python = file.endsWith(".py");
    const expected = normalize(readFixture(file), python);
    const actual = normalize(generated, python);
    if (!discrepancy) {
      expect(actual).toBe(expected);
      return;
    }

    // Pin only existing differences. Any new mismatch or resolved discrepancy
    // requires review, even for projects whose reference files are out of sync.
    const changes: string[] = [];
    let line = 1;
    const diff = diffLinesRaw(expected.split("\n"), actual.split("\n"));
    for (const part of diff) {
      if (part[0] !== DIFF_EQUAL) {
        changes.push(`${line} ${part[0] === DIFF_DELETE ? "-" : "+"} ${part[1]}`);
      }
      if (part[0] === DIFF_EQUAL || part[0] === DIFF_DELETE) line++;
    }
    expect(changes.length).toBeGreaterThan(0);
    expect(changes.join("\n")).toMatchSnapshot(discrepancy);
  }

  const shared: Record<string, string> = {
    motor: "XML omits two stop and delay pairs",
    "text/upper_lower_case": "XML omits the unused text variable",
    variables: "XML contains one fewer delay",
  };
  const arduino: Record<string, string> = {
    ...shared,
    joystick: "Generator uses a different joystick calculation",
    "lists/simple": "Arduino reference contains the variables example",
  };
  const python: Record<string, string> = {
    ...shared,
    led_matrix: "Repeat counter avoids collision with i",
    servos: "XML includes initial servo positions in setup",
  };

  it("generates the Arduino sketch", () => {
    checkOutput("c_code.ino", arduinoGenerator.workspaceToCode(workspace), arduino[project]);
  });

  it("generates the Python script", () => {
    checkOutput("python_code.py", pythonGenerator.workspaceToCode(workspace), python[project]);
  });
});

it("generates Arduino Bluetooth setup and echoes the received message", () => {
  const workspace = new Blockly.Workspace();
  const spy = vi.spyOn(helpers, "getWorkspace")
    .mockReturnValue(workspace as Blockly.WorkspaceSvg);
  try {
    workspace.newBlock("bluetooth_setup");
    workspace.newBlock("arduino_setup");
    const loop = workspace.newBlock("arduino_loop");
    const send = workspace.newBlock("bluetooth_send_message");
    const message = workspace.newBlock("bluetooth_get_message");
    loop.getInput("loop")!.connection!.connect(send.previousConnection!);
    send.getInput("MESSAGE")!.connection!.connect(message.outputConnection!);

    const code = arduinoGenerator.workspaceToCode(workspace);
    expect(code).toContain("blueToothSerial.begin(");
    expect(code).toContain("blueToothSerial.println(getBluetoothMessage());");
  } finally {
    workspace.dispose();
    spy.mockRestore();
  }
});

it("emits no Python code for unsupported Bluetooth blocks", () => {
  const workspace = new Blockly.Workspace();
  const spy = vi.spyOn(helpers, "getWorkspace")
    .mockReturnValue(workspace as Blockly.WorkspaceSvg);
  try {
    const baseline = pythonGenerator.workspaceToCode(workspace);
    workspace.newBlock("bluetooth_setup");
    workspace.newBlock("bluetooth_send_message");
    workspace.newBlock("bluetooth_get_message");
    workspace.newBlock("bluetooth_has_message");
    expect(pythonGenerator.workspaceToCode(workspace)).toBe(baseline);
  } finally {
    workspace.dispose();
    spy.mockRestore();
  }
});
