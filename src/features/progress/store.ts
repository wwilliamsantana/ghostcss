import { createStore } from "zustand/vanilla";
import { z } from "zod";
import { exercises } from "../challenges/catalog";

export const storageKey = "ghostcss:v1";
const schema = z.object({
  catalogVersion: z.literal(1),
  currentId: z.string(),
  completed: z.array(z.string()),
  drafts: z.record(z.string(), z.string()),
});
type Progress = z.infer<typeof schema>;
const initial = (): Progress => ({
  catalogVersion: 1, currentId: exercises[0].id, completed: [], drafts: {},
});

export function restore(raw: string | null): Progress {
  if (!raw) return initial();
  try {
    const saved = schema.parse(JSON.parse(raw));
    const progress = initial();
    for (const item of exercises) {
      if (!saved.completed.includes(item.id)) break;
      progress.completed.push(item.id);
    }
    const unlocked = exercises.slice(0, progress.completed.length + 1);
    if (unlocked.some(item => item.id === saved.currentId)) progress.currentId = saved.currentId;
    for (const { id } of unlocked) {
      if (Object.hasOwn(saved.drafts, id)) progress.drafts[id] = saved.drafts[id];
    }
    return progress;
  } catch {
    return initial();
  }
}

export function createProgressStore() {
  const store = createStore(() => ({ progress: initial(), ready: false, storageError: false }));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let dirty = false;
  function flush() {
    clearTimeout(timer);
    if (!dirty) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(store.getState().progress));
      dirty = false;
      store.setState({ storageError: false });
    } catch {
      store.setState({ storageError: true });
    }
  }
  function update(progress: Progress, immediate: boolean) {
    store.setState({ progress });
    dirty = true;
    clearTimeout(timer);
    if (immediate) flush();
    else timer = setTimeout(flush, 250);
  }
  return {
    store, flush,
    hydrate() {
      if (store.getState().ready) return;
      try {
        store.setState({ progress: restore(window.localStorage.getItem(storageKey)), ready: true });
      } catch {
        store.setState({ ready: true, storageError: true });
      }
    },
    edit(value: string) {
      const { progress } = store.getState();
      update({ ...progress, drafts: { ...progress.drafts, [progress.currentId]: value } }, false);
    },
    select(id: string) {
      const { progress } = store.getState();
      const index = exercises.findIndex(item => item.id === id);
      if (index < 0 || (index > 0 && !progress.completed.includes(exercises[index-1].id))) return;
      update({ ...progress, currentId: id }, true);
    },
    complete(id: string) {
      const { progress } = store.getState();
      if (!progress.completed.includes(id)) update({ ...progress, completed: [...progress.completed, id] }, true);
    },
    reset() { update(initial(), true); },
  };
}
