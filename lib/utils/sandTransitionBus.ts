export interface SandTriggerPayload {
  origin: DOMRect;
  color?: string;
}

type Listener = (payload: SandTriggerPayload) => void;

const listeners = new Set<Listener>();

export const sandTransitionBus = {
  on(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  emit(payload: SandTriggerPayload) {
    listeners.forEach((fn) => fn(payload));
  },
};

export function triggerSandTransition(payload: SandTriggerPayload) {
  sandTransitionBus.emit(payload);
}
