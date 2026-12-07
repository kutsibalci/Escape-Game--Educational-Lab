// Node'da tarayıcı localStorage'ının küçük bir taklidi (yalnızca testler için).
export function installStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  const storage = {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
    clear: () => data.clear(),
    _data: data,
  };
  globalThis.window = { localStorage: storage };
  return storage;
}
