import { useSyncExternalStore } from 'react';
import { ui, type UIState } from '../game/core/ui';

/** Subscribe to the game ↔ React UI store. */
export function useUI<T>(select: (s: UIState) => T): T {
  return useSyncExternalStore(
    ui.subscribe,
    () => select(ui.get()),
    () => select(ui.get()),
  );
}
