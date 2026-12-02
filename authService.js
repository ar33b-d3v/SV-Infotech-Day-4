// MOCK auth service. Replace the bodies of login/logout/getSession with real
// fetch() calls later. Keep the return shapes and nothing else needs to change:
//   login   -> { token, user: { name, email }, expiresAt }  or throws { code, message }
//   logout  -> void
//   getSession -> session | null
export const SESSION_KEY = "mock_session";
const SESSION_MS = 30 * 60 * 1000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let memorySession = null; // fallback when storage is blocked

const store = {
  get() {
    try {
      const v = localStorage.getItem(SESSION_KEY);
      return v ? JSON.parse(v) : memorySession;
    } catch {
      return memorySession;
    }
  },
  set(s) {
    memorySession = s;
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* ignore */ }
  },
  clear() {
    memorySession = null;
    try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
  },
};

export const authService = {
  async login(email, password) {
    await wait(1000);
    if (email === "offline@example.com")
      throw { code: "NETWORK", message: "Can’t reach the server. Check your connection and try again." };
    if (email === "locked@example.com")
      throw { code: "LOCKED", message: "This account is locked. Reset your password or contact support." };
    if (email !== "demo@example.com" || password !== "Password123")
      throw { code: "INVALID", message: "Email or password is incorrect." };

    const session = {
      token: "mock." + Math.random().toString(36).slice(2),
      user: { name: "Demo User", email },
      expiresAt: Date.now() + SESSION_MS,
    };
    store.set(session);
    return session;
  },

  async logout() {
    await wait(500);
    store.clear();
  },

  async getSession() {
    const s = store.get();
    if (!s) return null;
    if (s.expiresAt <= Date.now()) {
      store.clear();
      return null;
    }
    return s;
  },

  // Test helper for the mock only; remove when integrating a backend.
  expireNow() {
    const s = store.get();
    if (s) store.set({ ...s, expiresAt: Date.now() - 1 });
  },
};
