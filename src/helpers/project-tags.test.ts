import { describe, expect, it } from "vitest";
import type { Project } from "../firebase/model";
import {
  MAX_TAGS_PER_PROJECT,
  MAX_TAG_LENGTH,
  addTagToList,
  filterProjects,
  getTagPalette,
  getTagSummaries,
  getUntaggedCount,
  hasTag,
  normalizeTag,
  normalizeTags,
  removeTagFromList,
  renameTagInList,
} from "./project-tags";

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    userId: "user-1",
    name: "Untitled",
    description: "",
    created: new Date("2026-01-01"),
    updated: new Date("2026-01-02"),
    canShare: false,
    ...overrides,
  };
}

describe("project-tags helpers", () => {
  it("normalizes single tags by trimming, removing leading #, collapsing spaces, and capping length", () => {
    expect(normalizeTag("  #Robotics   Lab  ")).toBe("Robotics Lab");
    expect(normalizeTag("###   ")).toBe("");
    expect(normalizeTag("a".repeat(MAX_TAG_LENGTH + 10))).toHaveLength(
      MAX_TAG_LENGTH
    );
  });

  it("normalizes tag arrays safely and deduplicates case-insensitively", () => {
    expect(normalizeTags(undefined)).toEqual([]);
    expect(normalizeTags(null)).toEqual([]);
    expect(normalizeTags(["LEDs", " leds ", "#LEDs", "Sensors", ""])).toEqual([
      "LEDs",
      "Sensors",
    ]);

    const manyTags = Array.from({ length: MAX_TAGS_PER_PROJECT + 5 }, (_, i) => `tag-${i}`);
    expect(normalizeTags(manyTags)).toHaveLength(MAX_TAGS_PER_PROJECT);
  });

  it("adds tags with validation for empty, duplicate, and max limit", () => {
    expect(addTagToList(["LEDs"], "  ")).toEqual({
      tags: ["LEDs"],
      added: false,
      reason: "empty",
    });

    expect(addTagToList(["LEDs"], "leds")).toEqual({
      tags: ["LEDs"],
      added: false,
      reason: "duplicate",
    });

    expect(addTagToList(["LEDs"], "#Motors")).toEqual({
      tags: ["LEDs", "Motors"],
      added: true,
      tag: "Motors",
    });

    const fullList = Array.from({ length: MAX_TAGS_PER_PROJECT }, (_, i) => `t${i}`);
    expect(addTagToList(fullList, "extra")).toEqual({
      tags: fullList,
      added: false,
      reason: "limit",
    });
  });

  it("removes and renames tags case-insensitively and merges duplicates on rename", () => {
    expect(removeTagFromList(["LEDs", "Motors"], "leds")).toEqual(["Motors"]);
    expect(renameTagInList(["robotcs", "LEDs"], "ROBOTCS", "Robotics")).toEqual([
      "Robotics",
      "LEDs",
    ]);
    expect(renameTagInList(["led", "LEDs"], "led", "LEDs")).toEqual(["LEDs"]);
    expect(renameTagInList(["Robotics", "Arduino"], "Arduino", "robotics")).toEqual([
      "robotics",
    ]);
    expect(hasTag(["Robotics", "LEDs"], "robotics")).toBe(true);
    expect(hasTag(undefined, "robotics")).toBe(false);
  });

  it("summarizes tags by count descending then alphabetically and counts untagged projects", () => {
    const projects: [Project, string][] = [
      [makeProject({ name: "Blink", tags: ["LEDs", "Beginner"] }), "1"],
      [makeProject({ name: "Traffic", tags: ["leds", "Classwork"] }), "2"],
      [makeProject({ name: "Arm", tags: ["Classwork"] }), "3"],
      [makeProject({ name: "Draft" }), "4"],
    ];

    expect(getTagSummaries(projects)).toEqual([
      { tag: "Classwork", count: 2 },
      { tag: "LEDs", count: 2 },
      { tag: "Beginner", count: 1 },
    ]);
    expect(getUntaggedCount(projects)).toBe(1);
  });

  it("filters projects by search (name, description, tags), selected tags, and untagged", () => {
    const projects: [Project, string][] = [
      [
        makeProject({
          name: "Smart Lamp",
          description: "Light sensor trigger",
          tags: ["LEDs", "Sensors"],
        }),
        "1",
      ],
      [
        makeProject({
          name: "Rover",
          description: "DC motor car",
          tags: ["Robotics", "Sensors"],
        }),
        "2",
      ],
      [
        makeProject({
          name: "Scratchpad",
          description: "Quick test",
        }),
        "3",
      ],
    ];

    // Search matches tag
    expect(
      filterProjects(projects, {
        search: "robotics",
        selectedTags: [],
        untaggedOnly: false,
      }).map(([, id]) => id)
    ).toEqual(["2"]);

    // Multi-tag AND filter
    expect(
      filterProjects(projects, {
        search: "",
        selectedTags: ["sensors", "leds"],
        untaggedOnly: false,
      }).map(([, id]) => id)
    ).toEqual(["1"]);

    // Untagged filter
    expect(
      filterProjects(projects, {
        search: "",
        selectedTags: [],
        untaggedOnly: true,
      }).map(([, id]) => id)
    ).toEqual(["3"]);

    // Untagged + search
    expect(
      filterProjects(projects, {
        search: "quick",
        selectedTags: [],
        untaggedOnly: true,
      }).map(([, id]) => id)
    ).toEqual(["3"]);
  });

  it("returns deterministic palettes regardless of casing", () => {
    expect(getTagPalette("Robotics")).toEqual(getTagPalette("robotics"));
  });
});
