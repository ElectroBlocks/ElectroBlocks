<script lang="ts">
  import { mdiClose, mdiPlus } from "@mdi/js";
  import Icon from "../Icon.svelte";
  import {
    MAX_TAGS_PER_PROJECT,
    MAX_TAG_LENGTH,
    addTagToList,
    getTagStyleVars,
    normalizeTag,
    normalizeTags,
    removeTagFromList,
  } from "../../helpers/project-tags";

  interface Props {
    tags: string[];
    suggestions?: string[];
    draft?: string;
    disabled?: boolean;
    compact?: boolean;
    id?: string;
    placeholder?: string;
    onChange: (nextTags: string[]) => boolean | void | Promise<boolean | void>;
  }

  let {
    tags,
    suggestions = [],
    draft = $bindable(""),
    disabled = false,
    compact = false,
    id = undefined,
    placeholder = "Add a tag and press Enter...",
    onChange,
  }: Props = $props();

  let helperNote = $state<string | null>(null);

  let normalizedCurrent = $derived(normalizeTags(tags));
  let tagsSignature = $derived(normalizedCurrent.join("\0"));
  let atLimit = $derived(normalizedCurrent.length >= MAX_TAGS_PER_PROJECT);

  $effect(() => {
    void tagsSignature;
    helperNote = null;
  });

  $effect(() => {
    if (!draft.trim()) {
      helperNote = null;
    }
  });

  let availableSuggestions = $derived.by(() => {
    const existingKeys = new Set(normalizedCurrent.map((t) => t.toLowerCase()));
    const query = normalizeTag(draft).toLowerCase();

    return normalizeTags(suggestions, Infinity)
      .filter((suggestion) => {
        const key = suggestion.toLowerCase();
        if (existingKeys.has(key)) return false;
        if (query && !key.includes(query)) return false;
        return true;
      })
      .slice(0, 8);
  });

  async function commitTag(rawValue: string) {
    if (disabled) return;
    const result = addTagToList(normalizedCurrent, rawValue);
    if (!result.added) {
      if (result.reason === "empty" && rawValue.trim()) {
        helperNote = "Enter letters or numbers for a tag name.";
      } else if (result.reason === "duplicate") {
        helperNote = `"${normalizeTag(rawValue)}" is already added.`;
      } else if (result.reason === "limit") {
        helperNote = `You can add up to ${MAX_TAGS_PER_PROJECT} tags per project.`;
      }
      return;
    }

    const previousDraft = draft;
    draft = "";
    helperNote = null;
    const outcome = await onChange(result.tags);
    if (outcome === false && !draft) {
      draft = previousDraft || result.tag || "";
    }
  }

  function removeTag(tag: string) {
    if (disabled) return;
    helperNote = null;
    onChange(removeTagFromList(normalizedCurrent, tag));
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === ",") {
      if (draft.trim()) {
        event.preventDefault();
        commitTag(draft);
      } else if (event.key === ",") {
        event.preventDefault();
      }
      return;
    }

    if (event.key === "Backspace" && !draft && normalizedCurrent.length > 0) {
      event.preventDefault();
      removeTag(normalizedCurrent[normalizedCurrent.length - 1]);
    }
  }
</script>

<div class={["tag-input-root", { compact, disabled }]}>
  {#if normalizedCurrent.length > 0}
    <div class="tag-chips" aria-label="Assigned tags">
      {#each normalizedCurrent as tag (tag.toLowerCase())}
        <span class="tag-chip" style={getTagStyleVars(tag)}>
          <span class="tag-label">{tag}</span>
          <button
            type="button"
            class="tag-remove-btn"
            aria-label="Remove tag {tag}"
            {disabled}
            onclick={() => removeTag(tag)}
          >
            <Icon path={mdiClose} size={13} />
          </button>
        </span>
      {/each}
    </div>
  {/if}

  <div class="tag-entry-row">
    <input
      {id}
      type="text"
      bind:value={draft}
      maxlength={MAX_TAG_LENGTH}
      placeholder={atLimit ? `Limit of ${MAX_TAGS_PER_PROJECT} tags reached` : placeholder}
      disabled={disabled || atLimit}
      aria-label="Add project tag"
      oninput={() => {
        if (helperNote) helperNote = null;
      }}
      onkeydown={handleKeydown}
    />
    <button
      type="button"
      class="tag-add-btn"
      disabled={disabled || atLimit || !normalizeTag(draft)}
      onclick={() => commitTag(draft)}
      aria-label="Add tag"
    >
      <Icon path={mdiPlus} size={15} />
      <span>Add</span>
    </button>
  </div>

  {#if helperNote}
    <p class="tag-helper-note" role="status">{helperNote}</p>
  {/if}

  {#if !atLimit && availableSuggestions.length > 0}
    <div class="tag-suggestions">
      <span class="suggestions-label">Quick add:</span>
      <div class="suggestion-list">
        {#each availableSuggestions as suggestion (suggestion.toLowerCase())}
          <button
            type="button"
            class="suggestion-pill"
            {disabled}
            onclick={() => commitTag(suggestion)}
          >
            <Icon path={mdiPlus} size={12} />
            <span>{suggestion}</span>
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .tag-input-root {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .tag-input-root.compact {
    gap: 0.45rem;
  }

  .tag-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .tag-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.18rem 0.35rem 0.18rem 0.55rem;
    border-radius: 999px;
    background: var(--tag-bg);
    border: 1px solid var(--tag-border);
    color: var(--tag-text);
    font-size: 0.76rem;
    font-weight: 700;
    line-height: 1.25;
    max-width: 100%;
  }

  .tag-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tag-remove-btn {
    width: 18px;
    height: 18px;
    padding: 0;
    border: none;
    border-radius: 999px;
    background: transparent;
    color: inherit;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    opacity: 0.78;
    transition: background 0.15s ease, opacity 0.15s ease;
  }

  .tag-remove-btn:hover:not(:disabled) {
    background: rgba(22, 25, 44, 0.1);
    opacity: 1;
  }

  .tag-remove-btn:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  .tag-entry-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  .tag-entry-row input {
    flex: 1;
    min-width: 0;
    height: 36px;
    padding: 0 0.72rem;
    border-radius: 9px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    font-family: inherit;
    font-size: 0.84rem;
    color: #16192c;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .compact .tag-entry-row input {
    height: 32px;
    padding: 0 0.6rem;
    font-size: 0.8rem;
  }

  .tag-entry-row input:focus {
    outline: none;
    border-color: #505bda;
    box-shadow: 0 0 0 3px rgba(80, 91, 218, 0.14);
  }

  .tag-entry-row input:disabled {
    background: #f4f6fc;
    color: #8b92ad;
    cursor: not-allowed;
  }

  .tag-add-btn {
    height: 36px;
    padding: 0 0.72rem;
    border-radius: 9px;
    border: 1px solid #d5daf0;
    background: #f4f6ff;
    color: #505bda;
    font-size: 0.8rem;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 0.22rem;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  }

  .compact .tag-add-btn {
    height: 32px;
    padding: 0 0.6rem;
    font-size: 0.76rem;
  }

  .tag-add-btn:hover:not(:disabled) {
    background: #505bda;
    border-color: #505bda;
    color: #ffffff;
  }

  .tag-add-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .tag-helper-note {
    margin: 0;
    font-size: 0.76rem;
    font-weight: 600;
    color: #b45309;
  }

  .tag-suggestions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .suggestions-label {
    font-size: 0.74rem;
    font-weight: 700;
    color: #6b728e;
  }

  .suggestion-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .suggestion-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.18rem;
    padding: 0.16rem 0.5rem;
    border-radius: 999px;
    border: 1px dashed #cfd5ec;
    background: #ffffff;
    color: #4b5270;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;
  }

  .suggestion-pill:hover:not(:disabled) {
    border-style: solid;
    border-color: #505bda;
    background: #eef0ff;
    color: #505bda;
  }

  .suggestion-pill:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
</style>
