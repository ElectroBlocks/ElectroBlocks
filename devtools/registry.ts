import { onMount } from "svelte";

type ReadState = () => Record<string, unknown>;
const instances = new Map<number, { path: string; read: ReadState }>();
let nextId = 0;
let channel: BroadcastChannel | undefined;

// Bound each binding separately so a large frame list cannot hide sibling fields.
function preview(state: Record<string, unknown>) {
  const ancestors = new WeakSet<object>();
  let remaining = 0;
  let ancestorsDepth = 0;

  function read(value: unknown): unknown {
    if (value === null || typeof value === "boolean" || typeof value === "number") return value;
    if (typeof value !== "object") return String(value).slice(0, 1000);
    if (value instanceof Node) return value.nodeName;
    if (ancestors.has(value)) return "[Circular]";
    if (ancestorsDepth >= 16) return "[Depth limit]";
    ancestors.add(value);
    ancestorsDepth++;
    try {
      if (Array.isArray(value)) {
        const items: unknown[] = [];
        for (let i = 0; i < value.length; i++) {
          if (remaining <= 0) {
            items.push(`[… ${value.length - i} more items]`);
            break;
          }
          items.push(field(value, String(i)));
        }
        return items;
      }
      const result = Object.create(null);
      for (const key of Object.keys(value)) {
        if (remaining <= 0) {
          result["…"] = "[Preview limit]";
          break;
        }
        result[key] = field(value, key);
      }
      return result;
    } finally {
      ancestors.delete(value);
      ancestorsDepth--;
    }
  }

  function field(object: object, key: string): unknown {
    remaining--;
    if (/password|secret|token|credential/i.test(key)) return "[hidden]";
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    if (!descriptor) return "undefined";
    return "value" in descriptor ? read(descriptor.value) : "[getter]";
  }

  return Object.fromEntries(Object.keys(state).map((key) => {
    remaining = 50000;
    try {
      return [key, field(state, key)];
    } catch {
      return [key, "[Unavailable]"];
    }
  }));
}

function connect() {
  const bus = new BroadcastChannel("electroblocks-state");
  const source = crypto.randomUUID();
  bus.onmessage = async ({ data }) => {
    if (data?.type !== "inspect" || (data.source && data.source !== source)) return;
    const { snapshot } = await import("./snapshot");
    if (bus !== channel) return;
    const components = [...instances].map(([id, { path }]) => ({ id, path }));
    const selected = instances.get(data.id);
    const sections = snapshot();
    bus.postMessage({
      source, components, id: data.id,
      sections: { Component: selected ? preview(selected.read()) : null, ...sections },
    });
  };
  return bus;
}

export function register(path: string, read: ReadState) {
  onMount(() => {
    if (typeof BroadcastChannel === "undefined") return;
    channel ??= connect();
    const id = ++nextId;
    instances.set(id, { path, read });
    return () => {
      instances.delete(id);
      if (!instances.size) {
        channel?.close();
        channel = undefined;
      }
    };
  });
}
