import type { Project } from "../firebase/model";

export const MAX_TAG_LENGTH = 24;
export const MAX_TAGS_PER_PROJECT = 10;

export interface TagSummary {
  tag: string;
  count: number;
}

export interface ProjectFilterOptions {
  search: string;
  selectedTags: string[];
  untaggedOnly: boolean;
}

export interface TagPalette {
  bg: string;
  border: string;
  text: string;
  activeBg: string;
}

export interface AddTagResult {
  tags: string[];
  added: boolean;
  tag?: string;
  reason?: "empty" | "duplicate" | "limit";
}

const TAG_PALETTES: TagPalette[] = [
  { bg: "#eef0ff", border: "#d4d9fb", text: "#434ec4", activeBg: "#505bda" },
  { bg: "#e6f6f5", border: "#bce7e4", text: "#0f6e6d", activeBg: "#0e7c7b" },
  { bg: "#fffbeb", border: "#fde68a", text: "#9a4a08", activeBg: "#b45309" },
  { bg: "#fff1f2", border: "#fecdd3", text: "#be123c", activeBg: "#e11d48" },
  { bg: "#ecfdf5", border: "#bbf7d0", text: "#157347", activeBg: "#15803d" },
  { bg: "#f5f3ff", border: "#ddd6fe", text: "#6d28d9", activeBg: "#7c3aed" },
  { bg: "#f0f9ff", border: "#bae6fd", text: "#0369a1", activeBg: "#0284c7" },
  { bg: "#fff7ed", border: "#fed7aa", text: "#c2410c", activeBg: "#ea580c" },
];

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_TAG_LENGTH)
    .trim();
}

export function normalizeTags(
  tags: unknown,
  maxCount: number = MAX_TAGS_PER_PROJECT
): string[] {
  if (!Array.isArray(tags)) return [];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of tags) {
    if (typeof item !== "string") continue;
    const normalized = normalizeTag(item);
    if (!normalized) continue;

    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    result.push(normalized);

    if (result.length >= maxCount) {
      break;
    }
  }

  return result;
}

export function addTagToList(
  tags: string[] | undefined,
  rawTag: string
): AddTagResult {
  const current = normalizeTags(tags);
  const candidate = normalizeTag(rawTag);

  if (!candidate) {
    return { tags: current, added: false, reason: "empty" };
  }

  const candidateKey = candidate.toLowerCase();
  if (current.some((tag) => tag.toLowerCase() === candidateKey)) {
    return { tags: current, added: false, reason: "duplicate" };
  }

  if (current.length >= MAX_TAGS_PER_PROJECT) {
    return { tags: current, added: false, reason: "limit" };
  }

  return {
    tags: [...current, candidate],
    added: true,
    tag: candidate,
  };
}

export function removeTagFromList(
  tags: string[] | undefined,
  tagToRemove: string
): string[] {
  const targetKey = normalizeTag(tagToRemove).toLowerCase();
  if (!targetKey) return normalizeTags(tags);

  return normalizeTags(tags).filter((tag) => tag.toLowerCase() !== targetKey);
}

export function renameTagInList(
  tags: string[] | undefined,
  oldTag: string,
  newRawTag: string
): string[] {
  const oldKey = normalizeTag(oldTag).toLowerCase();
  const nextTag = normalizeTag(newRawTag);
  const current = normalizeTags(tags);

  if (!oldKey || !nextTag) {
    return current;
  }

  const nextKey = nextTag.toLowerCase();
  const replaced = current.map((tag) => {
    const tagKey = tag.toLowerCase();
    return tagKey === oldKey || tagKey === nextKey ? nextTag : tag;
  });
  return normalizeTags(replaced);
}

export function hasTag(
  tags: string[] | undefined,
  tagName: string
): boolean {
  const targetKey = normalizeTag(tagName).toLowerCase();
  if (!targetKey) return false;
  return normalizeTags(tags).some((tag) => tag.toLowerCase() === targetKey);
}

export function getTagSummaries(projects: [Project, string][]): TagSummary[] {
  const counts = new Map<string, TagSummary>();

  for (const [project] of projects) {
    const projectTags = normalizeTags(project.tags);
    for (const tag of projectTags) {
      const key = tag.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { tag, count: 1 });
      }
    }
  }

  return Array.from(counts.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.tag.localeCompare(b.tag, undefined, { sensitivity: "base" });
  });
}

export function getUntaggedCount(projects: [Project, string][]): number {
  let count = 0;
  for (const [project] of projects) {
    if (normalizeTags(project.tags).length === 0) {
      count += 1;
    }
  }
  return count;
}

export function filterProjects(
  projects: [Project, string][],
  options: ProjectFilterOptions
): [Project, string][] {
  const query = options.search.trim().toLowerCase();
  const selectedKeys = normalizeTags(options.selectedTags, Infinity).map((t) =>
    t.toLowerCase()
  );

  return projects.filter(([project]) => {
    const projectTags = normalizeTags(project.tags);
    const projectTagKeys = projectTags.map((t) => t.toLowerCase());

    if (options.untaggedOnly) {
      if (projectTagKeys.length > 0) return false;
    } else if (selectedKeys.length > 0) {
      const matchesAll = selectedKeys.every((selected) =>
        projectTagKeys.includes(selected)
      );
      if (!matchesAll) return false;
    }

    if (query) {
      const name = project.name?.toLowerCase() ?? "";
      const description = project.description?.toLowerCase() ?? "";
      const tagMatch = projectTagKeys.some((tag) => tag.includes(query));
      return name.includes(query) || description.includes(query) || tagMatch;
    }

    return true;
  });
}

export function getTagPalette(tag: string): TagPalette {
  const key = normalizeTag(tag).toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return TAG_PALETTES[hash % TAG_PALETTES.length];
}

export function getTagStyleVars(tag: string): string {
  const palette = getTagPalette(tag);
  return `--tag-bg: ${palette.bg}; --tag-border: ${palette.border}; --tag-text: ${palette.text}; --tag-active-bg: ${palette.activeBg};`;
}
