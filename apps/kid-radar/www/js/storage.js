/* Tiny localStorage wrapper. Storage can be missing or throw (private mode, some WebViews) - never crash on it. */
window.KR = window.KR || {};

KR.store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* ignore */ }
  }
};
