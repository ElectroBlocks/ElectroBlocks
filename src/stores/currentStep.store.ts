import { writable } from 'svelte/store';

const currentFrameNumber = writable(0);
const manualStepSelection = writable(0);

export const manualStepSelectionStore = {
  subscribe: manualStepSelection.subscribe,
};

export default {
  subscribe: currentFrameNumber.subscribe,
  update: currentFrameNumber.update,
  set: currentFrameNumber.set,
  selectStep: (index: number) => {
    currentFrameNumber.set(index);
    manualStepSelection.update((count) => count + 1);
  },
};
