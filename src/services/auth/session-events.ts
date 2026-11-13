type Listener = () => void;

const listeners = new Set<Listener>();

/** Lets code outside React (the query cache) tell the auth provider the server rejected the session. */
export function onSessionExpired(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function emitSessionExpired(): void {
  listeners.forEach((listener) => listener());
}
